"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileUp,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  formatFileSize,
  hasAllowedFileMagicBytes,
  validateUploadFileClient,
} from "@/lib/pdf-validation";
import type { PaketPelatihanItem } from "@/lib/types";

export interface UploadFilesState {
  ijazah: File | null;
  assesmen: File | null;
  formulirPendaftaran: File | null;
  screenshotInstagram: File | null;
}

interface UploadStepProps {
  paket: PaketPelatihanItem;
  files: UploadFilesState;
  onChangeFiles: (next: UploadFilesState) => void;
  submitting: boolean;
  submitError: string | null;
  onBack: () => void;
  onSubmit: () => void;
}

interface ExamplePreviewSpec {
  key: "assesmen" | "formulir";
  title: string;
  fallbackPath: string;
}

interface PdfDropFieldProps {
  id: string;
  title: string;
  required: boolean;
  file: File | null;
  disabled: boolean;
  onSelect: (file: File | null) => void;
  helper?: React.ReactNode;
  example?: ExamplePreviewSpec;
  onOpenExample?: (spec: ExamplePreviewSpec) => void;
}

function UploadField({
  id,
  title,
  required,
  file,
  disabled,
  onSelect,
  helper,
  example,
  onOpenExample,
}: PdfDropFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processPickedFile = async (picked: File | null) => {
    if (!picked || disabled) return;

    const basic = validateUploadFileClient(picked);
    if (!basic.valid) {
      setLocalError(basic.error || "File tidak valid.");
      return;
    }

    try {
      const head = await picked.slice(0, 16).arrayBuffer();
      if (!hasAllowedFileMagicBytes(new Uint8Array(head))) {
        setLocalError(
          "Isi file bukan dokumen PDF atau gambar (JPG/PNG/WebP) yang valid."
        );
        return;
      }
    } catch {
      setLocalError("Gagal membaca file. Silakan coba lagi.");
      return;
    }

    setLocalError(null);
    onSelect(picked);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] ?? null;
    e.target.value = "";
    await processPickedFile(picked);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    const dropped = e.dataTransfer.files?.[0] ?? null;
    await processPickedFile(dropped);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragEnter={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-2xl border p-4 shadow-2xs transition ${
        isDragging
          ? "border-blue-500 bg-blue-50/70 ring-2 ring-blue-200"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="text-sm font-semibold text-slate-900">
            {title}
            {required ? (
              <span className="ml-1 text-red-600">*</span>
            ) : (
              <span className="ml-1.5 text-xs font-normal text-slate-700">
                (Opsional)
              </span>
            )}
          </label>
          <p className="mt-0.5 text-xs text-slate-700">
            Format PDF atau gambar (JPG/PNG/WebP), maksimal 1 MB. Bisa klik,
            foto langsung, atau seret &amp; lepas file ke area ini.
          </p>
        </div>

        {example && onOpenExample && (
          <button
            type="button"
            onClick={() => onOpenExample(example)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800 transition hover:bg-blue-100"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Lihat Contoh</span>
          </button>
        )}
      </div>

      {helper && <div className="mt-2 text-xs text-slate-700">{helper}</div>}

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="application/pdf,.pdf,image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        disabled={disabled}
        onChange={handleFileChange}
        className="sr-only"
      />

      {file ? (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">
                {file.name}
              </p>
              <p className="text-[11px] text-slate-700">
                {formatFileSize(file.size)}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Ubah
            </button>
            <button
              type="button"
              disabled={disabled}
              aria-label={`Hapus ${title}`}
              onClick={() => {
                setLocalError(null);
                onSelect(null);
              }}
              className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className={`mt-3 flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed px-4 py-4 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            isDragging
              ? "border-blue-500 bg-blue-100/70 text-blue-900"
              : "border-slate-300 bg-slate-50 text-blue-700 hover:border-blue-400 hover:bg-blue-50/60"
          }`}
        >
          <FileUp className="h-5 w-5" />
          <span>
            {isDragging
              ? "Lepaskan file di sini"
              : "Pilih Foto / PDF atau Seret & Lepas File"}
          </span>
        </button>
      )}

      {localError && (
        <p className="mt-2 text-xs font-medium text-red-600">{localError}</p>
      )}
    </div>
  );
}

export function UploadStep({
  paket,
  files,
  onChangeFiles,
  submitting,
  submitError,
  onBack,
  onSubmit,
}: UploadStepProps) {
  const instagramUrl =
    process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() ||
    "https://www.instagram.com/blkbandaaceh/";
  const [previewExample, setPreviewExample] =
    useState<ExamplePreviewSpec | null>(null);
  const [zoom, setZoom] = useState(1);
  const [exampleUrls, setExampleUrls] = useState<{
    assesmen: string | null;
    formulir: string | null;
  }>({ assesmen: null, formulir: null });

  const openExampleModal = (spec: ExamplePreviewSpec) => {
    setZoom(1);
    setPreviewExample(spec);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/example-images")
      .then((r) => r.json())
      .then((json) => {
        if (active && json) {
          setExampleUrls({
            assesmen: json.assesmen ?? null,
            formulir: json.formulir ?? null,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const showAssesmen = paket.membutuhkanAssesment === true;
  const assesmenRequired = showAssesmen && paket.assesmentWajib === true;

  const allRequiredPresent =
    Boolean(files.ijazah) &&
    Boolean(files.formulirPendaftaran) &&
    Boolean(files.screenshotInstagram) &&
    (!assesmenRequired || Boolean(files.assesmen));

  const resolvedPreviewSrc = previewExample
    ? exampleUrls[previewExample.key]
    : null;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Tahap 3: Upload Berkas Persyaratan
        </h2>
        <p className="mt-0.5 text-xs text-slate-700">
          Berkas dapat berupa PDF atau gambar (JPG/PNG/WebP) dengan ukuran
          maksimal 1 MB per file.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <p className="font-medium">{submitError}</p>
          </div>
        </div>
      )}

      <UploadField
        id="file-ijazah"
        title="1. Ijazah Terakhir"
        required
        file={files.ijazah}
        disabled={submitting}
        onSelect={(f) => onChangeFiles({ ...files, ijazah: f })}
      />

      {showAssesmen && (
        <UploadField
          id="file-assesmen"
          title="2. Hasil Asesmen"
          required={assesmenRequired}
          file={files.assesmen}
          disabled={submitting}
          onSelect={(f) => onChangeFiles({ ...files, assesmen: f })}
          example={{
            key: "assesmen",
            title: "Contoh File Hasil Asesmen",
            fallbackPath: "public/images/contoh-asesmen.png",
          }}
          onOpenExample={openExampleModal}
          helper={
            <p>
              Diunduh dari SiapLatih:{" "}
              <a
                href="https://asesmensiaplatih.kemnaker.go.id/asesmen/hasil"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium break-all text-blue-700 underline underline-offset-2"
              >
                asesmensiaplatih.kemnaker.go.id/asesmen/hasil
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </p>
          }
        />
      )}

      <UploadField
        id="file-formulir"
        title={`${showAssesmen ? "3" : "2"}. Formulir Pendaftaran`}
        required
        file={files.formulirPendaftaran}
        disabled={submitting}
        onSelect={(f) => onChangeFiles({ ...files, formulirPendaftaran: f })}
        example={{
          key: "formulir",
          title: "Contoh File Formulir Pendaftaran",
          fallbackPath: "public/images/contoh-formulir-pendaftaran.png",
        }}
        onOpenExample={setPreviewExample}
        helper={
          <p>
            Diunduh dari akun SiapKerja:{" "}
            <a
              href="https://siapkerja.kemnaker.go.id/app/activity"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium break-all text-blue-700 underline underline-offset-2"
            >
              siapkerja.kemnaker.go.id/app/activity
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </p>
        }
      />

      <UploadField
        id="file-instagram"
        title={`${
          showAssesmen ? "4" : "3"
        }. Screenshot Dukungan Media Sosial Instagram`}
        required
        file={files.screenshotInstagram}
        disabled={submitting}
        onSelect={(f) => onChangeFiles({ ...files, screenshotInstagram: f })}
        helper={
          <p>
            Akun resmi:{" "}
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-blue-700 underline underline-offset-2"
            >
              Buka Instagram BPVP
              <ExternalLink className="h-3 w-3" />
            </a>
          </p>
        }
      />

      <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-between">
        <button
          type="button"
          disabled={submitting}
          onClick={onBack}
          className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Kembali
        </button>
        <button
          type="button"
          disabled={!allRequiredPresent || submitting}
          onClick={onSubmit}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>
            {submitting ? "Mengirim Pendaftaran..." : "Kirim Pendaftaran Ulang"}
          </span>
        </button>
      </div>

      {/* Modal Pratinjau Contoh File dengan Zoom */}
      <Dialog
        open={Boolean(previewExample)}
        onClose={() => setPreviewExample(null)}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" />
        <div className="fixed inset-0 flex items-center justify-center p-3 sm:p-4">
          <DialogPanel className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:px-5">
              <DialogTitle className="text-sm font-bold text-slate-900 sm:text-base">
                {previewExample?.title}
              </DialogTitle>
              <button
                type="button"
                onClick={() => setPreviewExample(null)}
                aria-label="Tutup pratinjau"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {resolvedPreviewSrc && (
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs">
                <span className="text-slate-600">
                  Ketuk gambar atau gunakan tombol untuk memperbesar
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1, z - 0.5))}
                    disabled={zoom <= 1}
                    aria-label="Perkecil gambar"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="min-w-[3.2rem] text-center font-semibold text-slate-800">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(3, z + 0.5))}
                    disabled={zoom >= 3}
                    aria-label="Perbesar gambar"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  {zoom > 1 && (
                    <button
                      type="button"
                      onClick={() => setZoom(1)}
                      aria-label="Reset zoom"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="visible-scrollbar flex-1 overflow-auto bg-slate-100 p-2 touch-pan-x touch-pan-y sm:p-3">
              {resolvedPreviewSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={resolvedPreviewSrc}
                  alt={previewExample?.title || "Contoh berkas"}
                  onClick={() => setZoom((z) => (z === 1 ? 2 : 1))}
                  style={
                    zoom === 1
                      ? undefined
                      : { width: `${zoom * 100}%`, maxWidth: "none" }
                  }
                  className={`mx-auto rounded-lg bg-white shadow-xs transition-all ${
                    zoom === 1
                      ? "w-full cursor-zoom-in object-contain"
                      : "cursor-zoom-out"
                  }`}
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-white p-8 text-center text-xs text-slate-700">
                  <ImageIcon className="h-10 w-10 text-slate-400" />
                  <p className="font-semibold text-slate-800">
                    Gambar contoh belum tersedia.
                  </p>
                  <p>
                    Letakkan file gambar pada{" "}
                    <code className="rounded bg-slate-200 px-1.5 py-0.5 text-[11px]">
                      {previewExample?.fallbackPath}
                    </code>{" "}
                    untuk menampilkannya di sini.
                  </p>
                </div>
              )}
            </div>

            <div className="flex shrink-0 justify-end border-t border-slate-200 bg-white px-4 py-3 sm:px-5">
              <button
                type="button"
                onClick={() => setPreviewExample(null)}
                className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Tutup
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}
