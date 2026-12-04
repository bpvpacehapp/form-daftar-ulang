import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { validateUploadFileServer } from "@/lib/pdf-validation";
import {
  consumeRateLimit,
  formatRetryAfterMinutesMessage,
  getRateLimitConfig,
  getTrustedClientIp,
} from "@/lib/rate-limit";
import { fetchPaketDetail, SimpelApiError } from "@/lib/simpel-api";
import {
  getSubmissionRepository,
  SubmissionConflictError,
  SubmissionNotImplementedError,
  type ValidatedUploadFile,
} from "@/lib/submission-repository";
import type { JenisBerkas } from "@/lib/types";
import { submissionPayloadSchema } from "@/lib/validation";

const SESSION_COOKIE_NAME = "daftar_ulang_sid";
const MAX_TOTAL_REQUEST_BYTES = 5 * 1024 * 1024; // 5 MB (4 PDF x 1 MB + metadata)

export async function POST(req: NextRequest) {
  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > MAX_TOTAL_REQUEST_BYTES) {
    return NextResponse.json(
      {
        success: false,
        message: "Ukuran total permintaan melebihi batas maksimal 5 MB.",
      },
      { status: 413 }
    );
  }

  let sessionId = req.cookies.get(SESSION_COOKIE_NAME)?.value?.trim();
  const isNewSession = !sessionId;
  if (!sessionId) {
    sessionId = crypto.randomUUID();
  }

  const attachSessionCookie = (res: NextResponse) => {
    if (isNewSession && sessionId) {
      res.cookies.set(SESSION_COOKIE_NAME, sessionId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24,
      });
    }
    return res;
  };

  const rlConfig = getRateLimitConfig();
  const clientIp = getTrustedClientIp(req);

  try {
    // 1. Cek rate limit IP (sangat longgar, tidak membatasi daftar ulang per NIK/sesi)
    const ipLimit = await consumeRateLimit(
      `submit:ip:${clientIp}`,
      rlConfig.submitPerIp,
      rlConfig.windowSeconds
    );
    if (!ipLimit.allowed) {
      const res = NextResponse.json(
        {
          success: false,
          message: formatRetryAfterMinutesMessage(ipLimit.retryAfterSeconds),
        },
        {
          status: 429,
          headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
        }
      );
      return attachSessionCookie(res);
    }

    // 2. Parse multipart form-data
    const formData = await req.formData();
    const rawPayload = formData.get("payload");
    if (typeof rawPayload !== "string") {
      return attachSessionCookie(
        NextResponse.json(
          { success: false, message: "Data pendaftaran tidak ditemukan." },
          { status: 400 }
        )
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawPayload);
    } catch {
      return attachSessionCookie(
        NextResponse.json(
          { success: false, message: "Format data pendaftaran tidak valid." },
          { status: 400 }
        )
      );
    }

    const parsed = submissionPayloadSchema.safeParse(parsedJson);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return attachSessionCookie(
        NextResponse.json(
          {
            success: false,
            message: firstIssue?.message || "Data diri belum lengkap atau tidak valid.",
            errors: parsed.error.flatten(),
          },
          { status: 400 }
        )
      );
    }

    const { paketId, paketPelatihanProgramId, waktuPersetujuan, dataDiri } =
      parsed.data;

    // 3. Verifikasi ulang paket & program langsung ke API SIMPEL-BPVP
    const paket = await fetchPaketDetail(paketId);
    if (!paket.isDaftarUlangAktif) {
      return attachSessionCookie(
        NextResponse.json(
          {
            success: false,
            message:
              "Periode daftar ulang untuk batch pelatihan ini sudah ditutup atau belum dibuka.",
          },
          { status: 400 }
        )
      );
    }

    const selectedProgram = paket.programs.find(
      (p) => p.id === paketPelatihanProgramId
    );
    if (!selectedProgram) {
      return attachSessionCookie(
        NextResponse.json(
          {
            success: false,
            message:
              "Program pelatihan yang dipilih tidak terdaftar pada batch ini.",
          },
          { status: 400 }
        )
      );
    }

    // 5. Validasi berkas PDF di server
    const ijazahEntry = formData.get("ijazah");
    const assesmenEntry = formData.get("assesmen");
    const formulirEntry = formData.get("formulirPendaftaran");
    const igEntry = formData.get("screenshotInstagram");

    const fileSpecs: Array<{
      jenis: JenisBerkas;
      label: string;
      entry: FormDataEntryValue | null;
      required: boolean;
    }> = [
      {
        jenis: "IJAZAH",
        label: "Ijazah",
        entry: ijazahEntry,
        required: true,
      },
      {
        jenis: "ASSESMEN",
        label: "Hasil Assesmen",
        entry: paket.membutuhkanAssesment ? assesmenEntry : null,
        required: paket.membutuhkanAssesment && paket.assesmentWajib,
      },
      {
        jenis: "FORMULIR_PENDAFTARAN",
        label: "Formulir Pendaftaran",
        entry: formulirEntry,
        required: true,
      },
      {
        jenis: "SCREENSHOT_INSTAGRAM",
        label: "Screenshot Dukungan Instagram",
        entry: igEntry,
        required: true,
      },
    ];

    const validatedFiles: ValidatedUploadFile[] = [];

    for (const spec of fileSpecs) {
      const isFile = spec.entry instanceof File && spec.entry.size > 0;
      if (!isFile) {
        if (spec.required) {
          return attachSessionCookie(
            NextResponse.json(
              {
                success: false,
                message: `Berkas ${spec.label} wajib diunggah.`,
              },
              { status: 400 }
            )
          );
        }
        continue;
      }

      const fileObj = spec.entry as File;
      const check = await validateUploadFileServer(fileObj);
      if (!check.valid) {
        return attachSessionCookie(
          NextResponse.json(
            {
              success: false,
              message: `${spec.label}: ${check.error}`,
            },
            { status: 400 }
          )
        );
      }

      validatedFiles.push({
        jenis: spec.jenis,
        namaAsli: fileObj.name,
        ukuran: check.buffer.length,
        extension: check.extension,
        buffer: check.buffer,
      });
    }

    // 6. Simpan melalui SubmissionRepository
    const idempotencyKey =
      req.headers.get("idempotency-key")?.trim() || null;

    const repository = getSubmissionRepository();
    const result = await repository.submit({
      paket,
      program: selectedProgram,
      dataDiri,
      waktuPersetujuan: new Date(waktuPersetujuan),
      idempotencyKey,
      files: validatedFiles,
    });

    return attachSessionCookie(
      NextResponse.json({
        success: true,
        data: result,
      })
    );
  } catch (error) {
    if (error instanceof SimpelApiError) {
      return attachSessionCookie(
        NextResponse.json(
          { success: false, message: error.message },
          { status: error.statusCode }
        )
      );
    }
    if (error instanceof SubmissionConflictError) {
      return attachSessionCookie(
        NextResponse.json(
          { success: false, message: error.message },
          { status: 409 }
        )
      );
    }
    if (error instanceof SubmissionNotImplementedError) {
      return attachSessionCookie(
        NextResponse.json(
          { success: false, message: error.message },
          { status: 501 }
        )
      );
    }

    console.error("[API SUBMISSIONS POST] Error:", error);
    return attachSessionCookie(
      NextResponse.json(
        {
          success: false,
          message:
            "Gagal menyimpan pendaftaran ulang. Silakan coba lagi beberapa saat.",
        },
        { status: 500 }
      )
    );
  }
}
