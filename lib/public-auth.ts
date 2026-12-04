import { NextRequest, NextResponse } from "next/server";

/**
 * Verifikasi API key untuk endpoint yang diakses oleh SIMPEL-BPVP.
 * Jika EXTERNAL_API_KEY diisi di .env, request wajib menyertakan
 * header `x-api-key` atau `Authorization: Bearer <key>`.
 */
export function verifyInternalOrExternalApiKey(
  req: NextRequest
): NextResponse | null {
  const expected = process.env.EXTERNAL_API_KEY?.trim();
  if (!expected) {
    return null;
  }

  const xApiKey = req.headers.get("x-api-key")?.trim();
  const authHeader = req.headers.get("authorization")?.trim();
  const bearer =
    authHeader && authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : "";

  if (xApiKey === expected || bearer === expected) {
    return null;
  }

  return NextResponse.json(
    {
      success: false,
      message: "API Key tidak valid atau tidak ditemukan.",
    },
    { status: 401 }
  );
}

/**
 * Format Date (UTC @db.Date) menjadi DD/MM/YYYY.
 */
export function formatDateDdMmYyyy(date: Date): string {
  const iso = date.toISOString().slice(0, 10); // YYYY-MM-DD
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/**
 * Format DateTime menjadi DD/MM/YYYY HH:mm:ss WIB.
 */
export function formatDateTimeWibDdMmYyyy(date: Date): string {
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  return `${get("day")}/${get("month")}/${get("year")} ${get("hour")}:${get("minute")}:${get("second")} WIB`;
}
