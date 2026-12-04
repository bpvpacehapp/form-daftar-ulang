"use client";

import { AlertCircle, Calendar, MapPin, RefreshCw } from "lucide-react";
import type { PaketPelatihanItem, PaketProgramItem } from "@/lib/types";
import {
  SearchableCombobox,
  type ComboboxOptionItem,
} from "./SearchableCombobox";

interface TrainingStepProps {
  pakets: PaketPelatihanItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  selectedPaketId: string;
  selectedProgramId: string;
  onSelectPaket: (paketId: string) => void;
  onSelectProgram: (programId: string) => void;
  onBack: () => void;
  onNext: () => void;
}

function formatTanggalIndo(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const date = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function TrainingStep({
  pakets,
  loading,
  error,
  onRetry,
  selectedPaketId,
  selectedProgramId,
  onSelectPaket,
  onSelectProgram,
  onBack,
  onNext,
}: TrainingStepProps) {
  const selectedPaket = pakets.find((p) => p.id === selectedPaketId) ?? null;
  const selectedProgram: PaketProgramItem | null =
    selectedPaket?.programs.find((pr) => pr.id === selectedProgramId) ?? null;

  const batchOptions: ComboboxOptionItem[] = pakets.map((p) => ({
    value: p.id,
    label: p.namaPaket,
    sublabel: `Batas daftar ulang: ${formatTanggalIndo(p.tglAkhirDaftarUlang)}`,
  }));

  const programOptions: ComboboxOptionItem[] = (
    selectedPaket?.programs ?? []
  ).map((pr) => ({
    value: pr.id,
    label: pr.namaProgramLengkap,
    badge: pr.lokasi.namaLokasi,
  }));

  if (error) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">Gagal Memuat Data Pelatihan</p>
              <p className="mt-1 text-red-800">{error}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Kembali
          </button>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (!loading && pakets.length === 0) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center text-sm text-amber-950">
          <p className="text-base font-semibold">
            Pendaftaran Ulang Belum Dibuka atau Sudah Ditutup
          </p>
          <p className="mt-1.5 text-amber-900/90">
            Saat ini tidak ada batch pelatihan yang berada dalam periode daftar
            ulang. Silakan periksa kembali secara berkala atau hubungi panitia
            BPVP.
          </p>
        </div>
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Kembali
          </button>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-800 hover:bg-blue-100"
          >
            <RefreshCw className="h-4 w-4" />
            Muat Ulang
          </button>
        </div>
      </div>
    );
  }

  const canContinue = Boolean(selectedPaket && selectedProgram);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Tahap 1: Pilih Batch dan Program Pelatihan
        </h2>
        <p className="mt-0.5 text-xs text-slate-600">
          Pilih batch pelatihan dan program kejuruan sesuai kelulusan Anda.
        </p>
      </div>

      <SearchableCombobox
        id="batch-pelatihan"
        label="Batch Pelatihan"
        placeholder="Cari atau pilih batch pelatihan..."
        options={batchOptions}
        value={selectedPaketId}
        loading={loading}
        required
        onChange={(item) => onSelectPaket(item ? item.value : "")}
      />

      <SearchableCombobox
        id="program-pelatihan"
        label="Program Pelatihan"
        placeholder={
          selectedPaket
            ? "Cari atau pilih program pelatihan..."
            : "Pilih batch pelatihan terlebih dahulu"
        }
        options={programOptions}
        value={selectedProgramId}
        disabled={!selectedPaket}
        required
        onChange={(item) => onSelectProgram(item ? item.value : "")}
      />

      {/* Lokasi Pelatihan (read-only) */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-800">
          Lokasi Pelatihan
        </label>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800">
          {selectedProgram ? (
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
              <div className="min-w-0">
                <p className="font-semibold text-slate-900">
                  {selectedProgram.lokasi.namaLokasi}
                </p>
                {(selectedProgram.lokasi.kabupatenNama ||
                  selectedProgram.lokasi.provinsiNama) && (
                  <p className="text-xs text-slate-600">
                    {[
                      selectedProgram.lokasi.kabupatenNama,
                      selectedProgram.lokasi.provinsiNama,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}
                {selectedProgram.lokasi.alamatLengkap && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {selectedProgram.lokasi.alamatLengkap}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <span className="text-slate-400">
              Otomatis terisi setelah memilih program pelatihan
            </span>
          )}
        </div>
      </div>

      {/* Ringkasan Jadwal */}
      {selectedPaket && selectedProgram && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 text-xs text-slate-700">
          <div className="flex items-start gap-2.5">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
            <div className="space-y-1">
              <p>
                <span className="font-medium text-slate-900">
                  Tanggal Mulai Pelatihan:
                </span>{" "}
                {formatTanggalIndo(selectedProgram.tglMulaiPelatihan)}
              </p>
              <p>
                <span className="font-medium text-slate-900">
                  Batas Akhir Daftar Ulang:
                </span>{" "}
                {formatTanggalIndo(selectedPaket.tglAkhirDaftarUlang)}
              </p>
              {selectedPaket.membutuhkanAssesment && (
                <p className="text-blue-900">
                  Paket ini{" "}
                  <strong>
                    {selectedPaket.assesmentWajib
                      ? "mewajibkan"
                      : "menyediakan (opsional)"}
                  </strong>{" "}
                  unggah Hasil Asesmen (PDF) pada Tahap 3.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Kembali
        </button>
        <button
          type="button"
          disabled={!canContinue}
          onClick={onNext}
          className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Lanjutkan
        </button>
      </div>
    </div>
  );
}
