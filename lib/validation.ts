import { z } from "zod";

export const PENDIDIKAN_OPTIONS = [
  "SD",
  "SMP",
  "SMA/SMK/MA",
  "D1",
  "D2",
  "D3",
  "D4/S1",
  "S2",
  "S3",
] as const;

export const JENIS_KELAMIN_OPTIONS = ["LAKI-LAKI", "PEREMPUAN"] as const;

/**
 * Normalisasi nomor HP Indonesia:
 * - Menghapus spasi, tanda hubung, titik
 * - Mengubah awalan `08...` menjadi `628...`
 */
export function normalizeIndoPhone(raw: string): string {
  const cleaned = raw.replace(/[\s\-().]/g, "");
  if (cleaned.startsWith("08")) {
    return `628${cleaned.slice(2)}`;
  }
  return cleaned;
}

/**
 * Validasi nomor HP Indonesia:
 * Harus diawali `08` dengan total 10–14 digit.
 */
export function isValidIndoPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s\-().]/g, "");
  return /^08\d{8,12}$/.test(cleaned);
}

export function getTodayWibString(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getMaxBirthDate17(): string {
  const [y, m, d] = getTodayWibString().split("-").map(Number);
  const maxDate = new Date(Date.UTC(y - 17, m - 1, d));
  return maxDate.toISOString().slice(0, 10);
}

export function isNotFutureDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  if (parsed.toISOString().slice(0, 10) !== dateStr) return false;

  return dateStr <= getTodayWibString();
}

export function isAtLeast17YearsOld(dateStr: string): boolean {
  if (!isNotFutureDate(dateStr)) return false;
  return dateStr <= getMaxBirthDate17();
}

export const dataDiriSchema = z
  .object({
    nik: z
      .string()
      .trim()
      .regex(/^\d{16}$/, "NIK harus tepat 16 digit angka."),
    nama: z
      .string()
      .trim()
      .min(1, "Nama lengkap wajib diisi.")
      .max(150, "Nama terlalu panjang.")
      .transform((v) => v.toUpperCase()),
    tempatLahir: z
      .string()
      .trim()
      .min(1, "Tempat lahir wajib diisi.")
      .max(100, "Tempat lahir terlalu panjang.")
      .transform((v) => v.toUpperCase()),
    tanggalLahir: z
      .string()
      .trim()
      .refine(isNotFutureDate, "Tanggal lahir tidak valid atau di masa depan.")
      .refine(isAtLeast17YearsOld, "Umur peserta minimal 17 tahun."),
    jenisKelamin: z.enum(JENIS_KELAMIN_OPTIONS, {
      errorMap: () => ({ message: "Jenis kelamin wajib dipilih." }),
    }),
    alamatKtp: z
      .string()
      .trim()
      .min(5, "Alamat sesuai KTP wajib diisi (termasuk RT/RW).")
      .max(500, "Alamat terlalu panjang."),
    pendidikanTerakhir: z.enum(PENDIDIKAN_OPTIONS, {
      errorMap: () => ({ message: "Pendidikan terakhir wajib dipilih." }),
    }),
    provinsiKode: z.string().trim().min(1, "Asal provinsi wajib dipilih."),
    provinsiNama: z.string().trim().min(1, "Asal provinsi wajib dipilih."),
    kabupatenKode: z
      .string()
      .trim()
      .min(1, "Asal kabupaten/kota wajib dipilih."),
    kabupatenNama: z
      .string()
      .trim()
      .min(1, "Asal kabupaten/kota wajib dipilih."),
    kecamatanKode: z.string().trim().min(1, "Asal kecamatan wajib dipilih."),
    kecamatanNama: z.string().trim().min(1, "Asal kecamatan wajib dipilih."),
    kelurahanKode: z
      .string()
      .trim()
      .min(1, "Asal kelurahan/desa wajib dipilih."),
    kelurahanNama: z
      .string()
      .trim()
      .min(1, "Asal kelurahan/desa wajib dipilih."),
    noWhatsapp: z
      .string()
      .trim()
      .refine(
        isValidIndoPhone,
        "Nomor WhatsApp harus diawali 08 (10–14 digit)."
      )
      .transform(normalizeIndoPhone),
    noDarurat: z
      .string()
      .trim()
      .refine(
        isValidIndoPhone,
        "Nomor darurat harus diawali 08 (10–14 digit)."
      )
      .transform(normalizeIndoPhone),
    email: z
      .string()
      .trim()
      .max(254, "Email maksimal 254 karakter.")
      .email("Format email tidak valid.")
      .transform((v) => v.toLowerCase()),
  })
  .refine((data) => data.noWhatsapp !== data.noDarurat, {
    message:
      "Nomor darurat tidak boleh sama dengan nomor WhatsApp aktif peserta.",
    path: ["noDarurat"],
  });

export type DataDiriInput = z.input<typeof dataDiriSchema>;
export type DataDiriOutput = z.output<typeof dataDiriSchema>;

export const submissionPayloadSchema = z.object({
  paketId: z.string().trim().min(1, "Batch pelatihan wajib dipilih."),
  paketPelatihanProgramId: z
    .string()
    .trim()
    .min(1, "Program pelatihan wajib dipilih."),
  waktuPersetujuan: z
    .string()
    .datetime({ message: "Waktu persetujuan pengumuman tidak valid." }),
  dataDiri: dataDiriSchema,
});
