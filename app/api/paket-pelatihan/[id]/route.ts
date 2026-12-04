import { NextRequest, NextResponse } from "next/server";
import { fetchPaketDetail, SimpelApiError } from "@/lib/simpel-api";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || !id.trim()) {
    return NextResponse.json(
      { success: false, message: "ID paket pelatihan tidak valid." },
      { status: 400 }
    );
  }

  try {
    const data = await fetchPaketDetail(id.trim());
    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    if (error instanceof SimpelApiError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat mengambil detail paket pelatihan.",
      },
      { status: 500 }
    );
  }
}
