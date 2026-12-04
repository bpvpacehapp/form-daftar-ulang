import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  formatDateDdMmYyyy,
  formatDateTimeWibDdMmYyyy,
  verifyInternalOrExternalApiKey,
} from "@/lib/public-auth";

export async function GET(req: NextRequest) {
  const authError = verifyInternalOrExternalApiKey(req);
  if (authError) return authError;

  try {
    const sp = req.nextUrl.searchParams;
    const paketId = sp.get("paketId")?.trim() || "";
    const paketPelatihanProgramId =
      sp.get("paketPelatihanProgramId")?.trim() || "";
    const nik = sp.get("nik")?.trim() || "";
    const q = sp.get("q")?.trim() || "";

    const page = Math.max(1, Number(sp.get("page") || "1") || 1);
    const limit = Math.min(
      200,
      Math.max(1, Number(sp.get("limit") || "50") || 50)
    );
    const skip = (page - 1) * limit;

    const where: Prisma.SubmissionWhereInput = {};
    if (paketId) {
      where.paketId = paketId;
    }
    if (paketPelatihanProgramId) {
      where.paketPelatihanProgramId = paketPelatihanProgramId;
    }
    if (nik) {
      where.nik = nik;
    }
    if (q) {
      where.OR = [
        { nama: { contains: q, mode: "insensitive" } },
        { nik: { contains: q } },
        { email: { contains: q, mode: "insensitive" } },
      ];
    }

    const [total, rows] = await Promise.all([
      prisma.submission.count({ where }),
      prisma.submission.findMany({
        where,
        include: {
          files: {
            select: {
              id: true,
              jenis: true,
              namaAsli: true,
              ukuran: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
    ]);

    const data = rows.map((row) => ({
      id: row.id,
      nomorBukti: row.nomorBukti,
      paketId: row.paketId,
      paketPelatihanProgramId: row.paketPelatihanProgramId,
      namaPaket: row.namaPaket,
      namaProgramLengkap: row.namaProgramLengkap,
      namaLokasi: row.namaLokasi,
      tglMulaiPelatihan: row.tglMulaiPelatihan,
      tglAkhirDaftarUlang: row.tglAkhirDaftarUlang,
      nik: row.nik,
      nama: row.nama,
      tempatLahir: row.tempatLahir,
      tanggalLahir: formatDateDdMmYyyy(row.tanggalLahir),
      tanggalLahirIso: row.tanggalLahir.toISOString().slice(0, 10),
      jenisKelamin: row.jenisKelamin,
      alamatKtp: row.alamatKtp,
      pendidikanTerakhir: row.pendidikanTerakhir,
      provinsiKode: row.provinsiKode,
      provinsiNama: row.provinsiNama,
      kabupatenKode: row.kabupatenKode,
      kabupatenNama: row.kabupatenNama,
      kecamatanKode: row.kecamatanKode,
      kecamatanNama: row.kecamatanNama,
      kelurahanKode: row.kelurahanKode,
      kelurahanNama: row.kelurahanNama,
      noWhatsapp: row.noWhatsapp,
      noDarurat: row.noDarurat,
      email: row.email,
      waktuPersetujuan: formatDateTimeWibDdMmYyyy(row.waktuPersetujuan),
      createdAt: formatDateTimeWibDdMmYyyy(row.createdAt),
      createdAtIso: row.createdAt.toISOString(),
      files: row.files.map((f) => ({
        id: f.id,
        jenis: f.jenis,
        namaAsli: f.namaAsli,
        ukuran: f.ukuran,
        downloadUrl: `/api/public/peserta/files/${f.id}`,
      })),
    }));

    return NextResponse.json({
      success: true,
      total,
      page,
      limit,
      data,
    });
  } catch (error) {
    console.error("[API PUBLIC PESERTA GET] Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data peserta pendaftaran ulang.",
      },
      { status: 500 }
    );
  }
}
