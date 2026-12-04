export interface KtpExtractedData {
  nik: string | null;
  nama: string | null;
  tempatLahir: string | null;
  tanggalLahir: string | null; // YYYY-MM-DD
  jenisKelamin: "LAKI-LAKI" | "PEREMPUAN" | null;
  alamatKtp: string | null;
  provinsiNama: string | null;
  kabupatenNama: string | null;
  kecamatanNama: string | null;
  kelurahanNama: string | null;
  uncertainFields?: string[];
}

export interface KtpExtractor {
  readonly providerName: string;
  extract(fileBuffer: Buffer, mimeType: string): Promise<KtpExtractedData>;
}

export function isKtpOcrEnabled(): boolean {
  return process.env.KTP_OCR_ENABLED?.trim().toLowerCase() === "true";
}

/**
 * Mengembalikan extractor sesuai konfigurasi env jika KTP_OCR_ENABLED="true".
 * Saat ini belum ada SDK provider yang dipasang; mengembalikan null jika nonaktif
 * atau belum dikonfigurasi tanpa menimbulkan error.
 */
export function getKtpExtractor(): KtpExtractor | null {
  if (!isKtpOcrEnabled()) {
    return null;
  }

  const provider = process.env.KTP_OCR_PROVIDER?.trim();
  const apiKey = process.env.KTP_OCR_API_KEY?.trim();
  const model = process.env.KTP_OCR_MODEL?.trim();

  if (!provider || !apiKey || !model) {
    return null;
  }

  // Provider implementasi akan ditambahkan setelah disetujui.
  return null;
}
