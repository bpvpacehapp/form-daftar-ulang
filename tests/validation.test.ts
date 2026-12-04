import assert from "node:assert/strict";
import test from "node:test";
import {
  detectAllowedFileExtension,
  hasPdfMagicBytes,
  MAX_PDF_BYTES,
  validatePdfFileClient,
  validateUploadFileClient,
} from "../lib/pdf-validation";
import { consumeRateLimit } from "../lib/rate-limit";
import {
  dataDiriSchema,
  isValidIndoPhone,
  normalizeIndoPhone,
} from "../lib/validation";
import { matchWilayahItem } from "../lib/wilayah";

const VALID_BASE = {
  nik: "1171012304980001",
  nama: "Budi Santoso",
  tempatLahir: "Banda Aceh",
  tanggalLahir: "1998-04-23",
  jenisKelamin: "LAKI-LAKI",
  alamatKtp: "Jl. Kesatria No. 1, RT 001 / RW 002",
  pendidikanTerakhir: "SMA/SMK/MA",
  provinsiKode: "11",
  provinsiNama: "Aceh",
  kabupatenKode: "11.71",
  kabupatenNama: "Kota Banda Aceh",
  kecamatanKode: "11.71.01",
  kecamatanNama: "Baiturrahman",
  kelurahanKode: "11.71.01.2001",
  kelurahanNama: "Kampung Baru",
  noWhatsapp: "081234567890",
  noDarurat: "085212345678",
  email: "  Budi.Santoso@Example.COM ",
};

test("dataDiriSchema normalizes uppercase, phones, and email", () => {
  const parsed = dataDiriSchema.parse(VALID_BASE);
  assert.equal(parsed.nama, "BUDI SANTOSO");
  assert.equal(parsed.tempatLahir, "BANDA ACEH");
  assert.equal(parsed.noWhatsapp, "6281234567890");
  assert.equal(parsed.noDarurat, "6285212345678");
  assert.equal(parsed.email, "budi.santoso@example.com");
});

test("dataDiriSchema rejects same WhatsApp and emergency phone", () => {
  const res = dataDiriSchema.safeParse({
    ...VALID_BASE,
    noWhatsapp: "081234567890",
    noDarurat: "081234567890",
  });
  assert.equal(res.success, false);
});

test("dataDiriSchema rejects non-16-digit NIK, future birth date, and age under 17", () => {
  assert.equal(
    dataDiriSchema.safeParse({ ...VALID_BASE, nik: "12345" }).success,
    false
  );
  assert.equal(
    dataDiriSchema.safeParse({ ...VALID_BASE, tanggalLahir: "2099-01-01" })
      .success,
    false
  );
  assert.equal(
    dataDiriSchema.safeParse({ ...VALID_BASE, tanggalLahir: "2015-01-01" })
      .success,
    false
  );
});

test("upload validation supports PDF and JPG/PNG/WebP magic bytes", () => {
  assert.equal(
    detectAllowedFileExtension(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])),
    ".jpg"
  );
  assert.equal(
    detectAllowedFileExtension(
      new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    ),
    ".png"
  );
  const jpgFile = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], "foto.jpg", {
    type: "image/jpeg",
  });
  assert.equal(validateUploadFileClient(jpgFile).valid, true);
});

test("phone helpers validate and normalize Indonesian mobile numbers (08 only)", () => {
  assert.equal(isValidIndoPhone("0812345678"), true);
  assert.equal(isValidIndoPhone("+6281234567890"), false);
  assert.equal(isValidIndoPhone("07123456789"), false);
  assert.equal(normalizeIndoPhone("0812-3456-7890"), "6281234567890");
});

test("PDF validation checks magic bytes, extension, and size", () => {
  assert.equal(hasPdfMagicBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d])), true);
  assert.equal(hasPdfMagicBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d])), false);

  const validFile = new File(["%PDF-1.4 test"], "ijazah.pdf", {
    type: "application/pdf",
  });
  assert.equal(validatePdfFileClient(validFile).valid, true);

  const wrongExt = new File(["%PDF-1.4"], "ijazah.exe", { type: "application/x-msdownload" });
  assert.equal(validatePdfFileClient(wrongExt).valid, false);

  const bigBuffer = new Uint8Array(MAX_PDF_BYTES + 1);
  const tooBig = new File([bigBuffer], "big.pdf", { type: "application/pdf" });
  assert.equal(validatePdfFileClient(tooBig).valid, false);
});

test("matchWilayahItem distinguishes Kabupaten and Kota with the same name", () => {
  const candidates = [
    { kode: "32.01", nama: "Kabupaten Bogor" },
    { kode: "32.71", nama: "Kota Bogor" },
  ];
  assert.equal(matchWilayahItem(candidates, "KOTA BOGOR")?.kode, "32.71");
  assert.equal(matchWilayahItem(candidates, "KAB. BOGOR")?.kode, "32.01");
  // Ambigu tanpa awalan Kabupaten/Kota harus mengembalikan null
  assert.equal(matchWilayahItem(candidates, "BOGOR"), null);
});

test("consumeRateLimit blocks requests after exceeding limit in dev memory fallback", async () => {
  const key = `test:rl:${Date.now()}`;
  const r1 = await consumeRateLimit(key, 2, 60);
  const r2 = await consumeRateLimit(key, 2, 60);
  const r3 = await consumeRateLimit(key, 2, 60);
  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, true);
  assert.equal(r3.allowed, false);
  assert.ok(r3.retryAfterSeconds > 0);
});
