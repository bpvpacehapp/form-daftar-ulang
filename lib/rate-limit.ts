import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { prisma } from "./prisma";

export interface RateLimitConfig {
  windowSeconds: number;
  submitPerNik: number;
  submitPerSession: number;
  submitPerIp: number;
  ocrPerSession: number;
  ocrPerIp: number;
}

export function getRateLimitConfig(): RateLimitConfig {
  const num = (val: string | undefined, fallback: number) => {
    const parsed = Number(val);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
  };
  return {
    windowSeconds: num(process.env.RATE_LIMIT_WINDOW_SECONDS, 600),
    submitPerNik: num(process.env.RATE_LIMIT_SUBMIT_PER_NIK, 5),
    submitPerSession: num(process.env.RATE_LIMIT_SUBMIT_PER_SESSION, 5),
    submitPerIp: num(process.env.RATE_LIMIT_SUBMIT_PER_IP, 60),
    ocrPerSession: num(process.env.RATE_LIMIT_OCR_PER_SESSION, 5),
    ocrPerIp: num(process.env.RATE_LIMIT_OCR_PER_IP, 60),
  };
}

export function hashNikPaket(nik: string, paketId: string): string {
  const secret =
    process.env.RATE_LIMIT_HASH_SECRET?.trim() || "dev-only-insecure-secret";
  return crypto
    .createHmac("sha256", secret)
    .update(`${nik}:${paketId}`)
    .digest("hex");
}

export function getTrustedClientIp(req: NextRequest): string {
  const configured = (
    process.env.TRUSTED_PROXY_HEADERS || "x-forwarded-for,x-real-ip"
  )
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  for (const headerName of configured) {
    const val = req.headers.get(headerName);
    if (val) {
      const firstIp = val.split(",")[0]?.trim();
      if (firstIp) return firstIp;
    }
  }
  return "unknown";
}

// In-memory fallback HANYA untuk pengembangan lokal tanpa DATABASE_URL
const memoryCounters = new Map<string, { count: number; expiresAtMs: number }>();

export interface RateLimitCheckResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

/**
 * Menambah hitungan rate limit secara atomik di PostgreSQL (atau memori saat dev tanpa DB).
 */
export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitCheckResult> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowSeconds * 1000);

  const hasDatabase = Boolean(process.env.DATABASE_URL?.trim());
  if (!hasDatabase) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "DATABASE_URL wajib diisi di produksi untuk rate limiting."
      );
    }
    const nowMs = Date.now();
    const existing = memoryCounters.get(key);
    if (!existing || existing.expiresAtMs <= nowMs) {
      memoryCounters.set(key, {
        count: 1,
        expiresAtMs: nowMs + windowSeconds * 1000,
      });
      return { allowed: true, retryAfterSeconds: 0 };
    }
    existing.count += 1;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.expiresAtMs - nowMs) / 1000)
    );
    return {
      allowed: existing.count <= limit,
      retryAfterSeconds,
    };
  }

  const rows = await prisma.$queryRaw<
    Array<{ count: number; expires_at: Date }>
  >`
    INSERT INTO rate_limit_counters (key, count, expires_at, updated_at)
    VALUES (${key}, 1, ${expiresAt}, NOW())
    ON CONFLICT (key) DO UPDATE
    SET
      count = CASE
        WHEN rate_limit_counters.expires_at <= NOW() THEN 1
        ELSE rate_limit_counters.count + 1
      END,
      expires_at = CASE
        WHEN rate_limit_counters.expires_at <= NOW() THEN ${expiresAt}
        ELSE rate_limit_counters.expires_at
      END,
      updated_at = NOW()
    RETURNING count, expires_at
  `;

  const row = rows[0];
  if (!row) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((new Date(row.expires_at).getTime() - Date.now()) / 1000)
  );

  return {
    allowed: row.count <= limit,
    retryAfterSeconds,
  };
}

export function formatRetryAfterMinutesMessage(
  retryAfterSeconds: number
): string {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  return `Terlalu banyak percobaan. Silakan coba lagi dalam ${minutes} menit.`;
}
