import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyInternalOrExternalApiKey } from "@/lib/public-auth";

const MIME_BY_EXT: Record<string, string> = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  const authError = verifyInternalOrExternalApiKey(req);
  if (authError) return authError;

  const { fileId } = await context.params;
  if (!fileId || !fileId.trim()) {
    return NextResponse.json(
      { success: false, message: "ID berkas tidak valid." },
      { status: 400 }
    );
  }

  try {
    const fileRecord = await prisma.submissionFile.findUnique({
      where: { id: fileId.trim() },
    });

    if (!fileRecord) {
      return NextResponse.json(
        { success: false, message: "Berkas tidak ditemukan." },
        { status: 404 }
      );
    }

    const buffer = await fs.readFile(fileRecord.path);
    const ext = path.extname(fileRecord.path).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";
    const safeDownloadName = fileRecord.namaAsli.replace(/["\r\n]/g, "_");

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(buffer.length),
        "Content-Disposition": `inline; filename="${safeDownloadName}"`,
      },
    });
  } catch (error) {
    console.error("[API PUBLIC PESERTA FILE GET] Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal membaca berkas peserta." },
      { status: 500 }
    );
  }
}
