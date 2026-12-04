import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import type {
  JenisBerkas,
  PaketPelatihanItem,
  PaketProgramItem,
  SubmissionSuccessResult,
} from "./types";
import type { DataDiriOutput } from "./validation";

export interface ValidatedUploadFile {
  jenis: JenisBerkas;
  namaAsli: string;
  ukuran: number;
  extension: string;
  buffer: Buffer;
}

export interface CreateSubmissionInput {
  paket: PaketPelatihanItem;
  program: PaketProgramItem;
  dataDiri: DataDiriOutput;
  waktuPersetujuan: Date;
  idempotencyKey: string | null;
  files: ValidatedUploadFile[];
}

export class SubmissionConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SubmissionConflictError";
  }
}

export class SubmissionNotImplementedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SubmissionNotImplementedError";
  }
}

export interface SubmissionRepository {
  submit(input: CreateSubmissionInput): Promise<SubmissionSuccessResult>;
}

function formatWibDateTime(date: Date): string {
  return (
    new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date) + " WIB"
  );
}

function generateNomorBukti(): string {
  const now = new Date();
  const ymd = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(now)
    .replace(/-/g, "");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `DU-${ymd}-${suffix}`;
}

function getUploadDir(): string {
  const configured = process.env.UPLOAD_DIR?.trim() || "./storage/uploads";
  return path.resolve(process.cwd(), configured);
}

class LocalSubmissionRepository implements SubmissionRepository {
  async submit(input: CreateSubmissionInput): Promise<SubmissionSuccessResult> {
    if (!process.env.DATABASE_URL?.trim()) {
      throw new Error(
        "DATABASE_URL belum dikonfigurasi. Penyimpanan lokal memerlukan database PostgreSQL."
      );
    }

    // Cek idempotency key lebih dulu
    if (input.idempotencyKey) {
      const existingByKey = await prisma.submission.findUnique({
        where: { idempotencyKey: input.idempotencyKey },
      });
      if (existingByKey) {
        return {
          nomorBukti: existingByKey.nomorBukti,
          nama: existingByKey.nama,
          namaPaket: existingByKey.namaPaket,
          namaProgramLengkap: existingByKey.namaProgramLengkap,
          namaLokasi: existingByKey.namaLokasi,
          createdAtWib: formatWibDateTime(existingByKey.createdAt),
        };
      }
    }

    const uploadDir = getUploadDir();
    await fs.mkdir(uploadDir, { recursive: true });

    const savedPaths: string[] = [];
    const fileRecords: Array<{
      jenis: JenisBerkas;
      namaAsli: string;
      path: string;
      ukuran: number;
    }> = [];

    try {
      for (const file of input.files) {
        const safeExt = file.extension.startsWith(".")
          ? file.extension
          : `.${file.extension}`;
        const randomName = `${crypto.randomUUID()}${safeExt}`;
        const fullPath = path.join(uploadDir, randomName);
        await fs.writeFile(fullPath, file.buffer);
        savedPaths.push(fullPath);
        fileRecords.push({
          jenis: file.jenis,
          namaAsli: file.namaAsli,
          path: fullPath,
          ukuran: file.ukuran,
        });
      }

      const nomorBukti = generateNomorBukti();
      const created = await prisma.$transaction(async (tx) => {
        const submission = await tx.submission.create({
          data: {
            nomorBukti,
            paketId: input.paket.id,
            paketPelatihanProgramId: input.program.id,
            namaPaket: input.paket.namaPaket,
            namaProgramLengkap: input.program.namaProgramLengkap,
            namaLokasi: input.program.lokasi.namaLokasi,
            tglMulaiPelatihan: input.program.tglMulaiPelatihan,
            tglAkhirDaftarUlang: input.paket.tglAkhirDaftarUlang,

            nik: input.dataDiri.nik,
            nama: input.dataDiri.nama,
            tempatLahir: input.dataDiri.tempatLahir,
            tanggalLahir: new Date(`${input.dataDiri.tanggalLahir}T00:00:00Z`),
            jenisKelamin: input.dataDiri.jenisKelamin,
            alamatKtp: input.dataDiri.alamatKtp,
            pendidikanTerakhir: input.dataDiri.pendidikanTerakhir,

            provinsiKode: input.dataDiri.provinsiKode,
            provinsiNama: input.dataDiri.provinsiNama,
            kabupatenKode: input.dataDiri.kabupatenKode,
            kabupatenNama: input.dataDiri.kabupatenNama,
            kecamatanKode: input.dataDiri.kecamatanKode,
            kecamatanNama: input.dataDiri.kecamatanNama,
            kelurahanKode: input.dataDiri.kelurahanKode,
            kelurahanNama: input.dataDiri.kelurahanNama,

            noWhatsapp: input.dataDiri.noWhatsapp,
            noDarurat: input.dataDiri.noDarurat,
            email: input.dataDiri.email,

            waktuPersetujuan: input.waktuPersetujuan,
            idempotencyKey: input.idempotencyKey,
            files: {
              create: fileRecords,
            },
          },
        });
        return submission;
      });

      return {
        nomorBukti: created.nomorBukti,
        nama: created.nama,
        namaPaket: created.namaPaket,
        namaProgramLengkap: created.namaProgramLengkap,
        namaLokasi: created.namaLokasi,
        createdAtWib: formatWibDateTime(created.createdAt),
      };
    } catch (error) {
      // Hapus file yang sudah terunggah jika transaksi DB gagal
      await Promise.allSettled(savedPaths.map((p) => fs.unlink(p)));

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        // Jika race condition pada idempotencyKey, kembalikan hasil yang sama
        if (input.idempotencyKey) {
          const existing = await prisma.submission.findUnique({
            where: { idempotencyKey: input.idempotencyKey },
          });
          if (existing) {
            return {
              nomorBukti: existing.nomorBukti,
              nama: existing.nama,
              namaPaket: existing.namaPaket,
              namaProgramLengkap: existing.namaProgramLengkap,
              namaLokasi: existing.namaLokasi,
              createdAtWib: formatWibDateTime(existing.createdAt),
            };
          }
        }
        throw new SubmissionConflictError(
          "NIK ini sudah terdaftar ulang pada batch pelatihan yang dipilih. Data yang sudah dikirim tidak dapat diubah."
        );
      }
      throw error;
    }
  }
}

class SimpelSubmissionRepository implements SubmissionRepository {
  async submit(): Promise<SubmissionSuccessResult> {
    throw new SubmissionNotImplementedError(
      "Mode penyimpanan SUBMISSION_TARGET=simpel belum tersedia karena endpoint POST di SIMPEL-BPVP belum dibuat. Gunakan SUBMISSION_TARGET=local."
    );
  }
}

export function getSubmissionRepository(): SubmissionRepository {
  const target = (process.env.SUBMISSION_TARGET || "local")
    .trim()
    .toLowerCase();
  if (target === "simpel") {
    return new SimpelSubmissionRepository();
  }
  return new LocalSubmissionRepository();
}
