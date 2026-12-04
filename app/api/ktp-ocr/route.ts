import { NextResponse } from "next/server";
import { getKtpExtractor, isKtpOcrEnabled } from "@/lib/ktp-ocr";

export async function POST() {
  if (!isKtpOcrEnabled()) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Fitur pembacaan KTP otomatis saat ini tidak aktif. Silakan isi data secara manual.",
      },
      { status: 403 }
    );
  }

  const extractor = getKtpExtractor();
  if (!extractor) {
    return NextResponse.json(
      {
        success: false,
        message: "Layanan pembacaan KTP belum dikonfigurasi.",
      },
      { status: 503 }
    );
  }

  return NextResponse.json(
    {
      success: false,
      message: "Layanan pembacaan KTP belum tersedia.",
    },
    { status: 503 }
  );
}
