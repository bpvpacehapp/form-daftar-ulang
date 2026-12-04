import { NextResponse } from "next/server";
import { fetchActivePakets, SimpelApiError } from "@/lib/simpel-api";

export async function GET() {
  try {
    const data = await fetchActivePakets();
    return NextResponse.json({
      success: true,
      total: data.length,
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
        message: "Terjadi kesalahan saat mengambil data paket pelatihan.",
      },
      { status: 500 }
    );
  }
}
