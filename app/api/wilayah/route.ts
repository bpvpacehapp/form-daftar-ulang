import { NextRequest, NextResponse } from "next/server";
import { getWilayahList, type WilayahLevel } from "@/lib/wilayah";

const VALID_LEVELS = new Set<WilayahLevel>([
  "provinsi",
  "kabupaten",
  "kecamatan",
  "kelurahan",
]);

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const rawLevel = (sp.get("level") || "provinsi").trim().toLowerCase();
  const level = VALID_LEVELS.has(rawLevel as WilayahLevel)
    ? (rawLevel as WilayahLevel)
    : "provinsi";
  const parentKode = sp.get("parentKode")?.trim() || undefined;

  if (level !== "provinsi" && !parentKode) {
    return NextResponse.json(
      { success: false, message: "Parameter parentKode wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const data = await getWilayahList(level, parentKode);
    return NextResponse.json({
      success: true,
      level,
      parentKode: parentKode ?? null,
      data,
    });
  } catch (error) {
    console.error("[API WILAYAH] Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memuat data wilayah." },
      { status: 500 }
    );
  }
}
