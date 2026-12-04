"use client";

import { ExternalLink, FileText, Info } from "lucide-react";

interface AnnouncementStepProps {
  acknowledged: boolean;
  onToggleAcknowledged: (checked: boolean) => void;
  onStart: () => void;
}

export function AnnouncementStep({
  acknowledged,
  onToggleAcknowledged,
  onStart,
}: AnnouncementStepProps) {
  const instagramUrl =
    process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() ||
    "https://www.instagram.com/blkbandaaceh/";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
          <div className="text-sm text-blue-950">
            <p className="font-semibold">
              Persiapkan Berkas Sebelum Memulai
            </p>
            <p className="mt-1 text-blue-900/90">
              Seluruh berkas dapat berupa <strong>PDF</strong> atau{" "}
              <strong>gambar (JPG, PNG, WebP)</strong> dengan ukuran maksimal{" "}
              <strong>1 MB per file</strong>.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Daftar Dokumen yang Harus Disiapkan
        </h2>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-start gap-3">
            <FileText className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-semibold text-slate-900">
                1. Hasil Asesmen{" "}
                <span className="font-normal text-slate-500">
                  (jika diwajibkan atau diminta oleh paket pelatihan)
                </span>
              </p>
              <p className="mt-1 text-slate-600">
                Unggah Hasil Asesmen yang ada di SiapLatih, dapat diakses
                melalui:
              </p>
              <a
                href="https://asesmensiaplatih.kemnaker.go.id/asesmen/hasil"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center gap-1.5 font-medium break-all text-blue-700 underline underline-offset-2 hover:text-blue-800"
              >
                <span>https://asesmensiaplatih.kemnaker.go.id/asesmen/hasil</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-start gap-3">
            <FileText className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-semibold text-slate-900">
                2. Formulir Pendaftaran
              </p>
              <p className="mt-1 text-slate-600">
                Unggah Formulir Pendaftaran yang ada di akun SiapKerja, dapat
                diakses melalui:
              </p>
              <a
                href="https://siapkerja.kemnaker.go.id/app/activity"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center gap-1.5 font-medium break-all text-blue-700 underline underline-offset-2 hover:text-blue-800"
              >
                <span>https://siapkerja.kemnaker.go.id/app/activity</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-start gap-3">
            <FileText className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-semibold text-slate-900">
                3. Berkas Pendukung Lainnya
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-600">
                <li>
                  Scan / foto Ijazah terakhir dalam format PDF atau gambar
                  (maks. 1 MB).
                </li>
                <li>
                  Screenshot dukungan media sosial Instagram resmi BPVP dalam
                  format PDF atau gambar (maks. 1 MB).
                  {instagramUrl && (
                    <>
                      {" "}
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-blue-700 underline underline-offset-2"
                      >
                        Buka Instagram
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </>
                  )}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-300 bg-slate-50 p-3.5 transition hover:bg-slate-100">
        <input
          type="checkbox"
          checked={acknowledged}
          onChange={(e) => onToggleAcknowledged(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
        />
        <span className="text-sm font-medium text-slate-800">
          Saya sudah membaca pengumuman dan memahami ketentuan berkas PDF atau
          gambar maksimal 1 MB.
        </span>
      </label>

      <button
        type="button"
        disabled={!acknowledged}
        onClick={onStart}
        className="w-full rounded-xl bg-blue-700 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Mulai Daftar Ulang
      </button>
    </div>
  );
}
