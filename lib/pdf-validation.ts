export const MAX_PDF_BYTES = 1_048_576; // 1 MB
export const MAX_UPLOAD_BYTES = MAX_PDF_BYTES;

export interface PdfValidationResult {
  valid: boolean;
  error?: string;
}

const ALLOWED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png", ".webp"] as const;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

/**
 * Validasi file PDF atau Gambar (JPG/PNG/WebP) di sisi klien.
 */
export function validateUploadFileClient(file: File): PdfValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  if (!hasAllowedExt) {
    return {
      valid: false,
      error: "File harus berformat PDF atau gambar (JPG, PNG, WebP).",
    };
  }

  if (file.type && !ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    return {
      valid: false,
      error:
        "Tipe file tidak valid. Hanya PDF atau gambar (JPG, PNG, WebP) yang diperbolehkan.",
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: "File kosong atau rusak." };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: "Ukuran file melebihi batas maksimal 1 MB.",
    };
  }

  return { valid: true };
}

/**
 * Alias kompatibilitas untuk PDF-only check.
 */
export function validatePdfFileClient(file: File): PdfValidationResult {
  return validateUploadFileClient(file);
}

/**
 * Validasi magic bytes `%PDF-`.
 */
export function hasPdfMagicBytes(buffer: Uint8Array): boolean {
  if (buffer.length < 5) return false;
  return (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  );
}

/**
 * Mendeteksi jenis file valid dari magic bytes: pdf, jpg, png, atau webp.
 */
export function detectAllowedFileExtension(
  buffer: Uint8Array
): ".pdf" | ".jpg" | ".png" | ".webp" | null {
  if (hasPdfMagicBytes(buffer)) {
    return ".pdf";
  }
  // JPEG: FF D8 FF
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return ".jpg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return ".png";
  }
  // WebP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return ".webp";
  }
  return null;
}

export function hasAllowedFileMagicBytes(buffer: Uint8Array): boolean {
  return detectAllowedFileExtension(buffer) !== null;
}

/**
 * Validasi file PDF atau Gambar lengkap di sisi server (ekstensi, MIME, ukuran, magic bytes).
 */
export async function validateUploadFileServer(
  file: File
): Promise<
  | { valid: true; buffer: Buffer; extension: ".pdf" | ".jpg" | ".png" | ".webp" }
  | { valid: false; error: string }
> {
  const clientCheck = validateUploadFileClient(file);
  if (!clientCheck.valid) {
    return { valid: false, error: clientCheck.error || "File tidak valid." };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: "Ukuran file melebihi batas maksimal 1 MB.",
    };
  }

  const extension = detectAllowedFileExtension(buffer);
  if (!extension) {
    return {
      valid: false,
      error: "Isi file bukan dokumen PDF atau gambar (JPG/PNG/WebP) yang valid.",
    };
  }

  return { valid: true, buffer, extension };
}

export async function validatePdfFileServer(file: File) {
  return validateUploadFileServer(file);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
