"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, RotateCcw } from "lucide-react";
import { formatFileSize } from "@/lib/pdf-validation";
import type { SubmissionSuccessResult } from "@/lib/types";
import type { PersonalDataFormState } from "./PersonalDataStep";
import type { UploadFilesState } from "./UploadStep";

interface SuccessStepProps {
  result: SubmissionSuccessResult;
  personalData: PersonalDataFormState;
  files: UploadFilesState;
  onRestart: () => void;
}

function formatTanggalLahirIndo(dateStr: string): string {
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

interface AccordionSectionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function AccordionSection({
  title,
  isOpen,
  onToggle,
  children,
}: AccordionSectionProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-2xs">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-2 bg-slate-50 px-3 py-2.5 text-left text-xs font-bold text-slate-900 transition hover:bg-slate-100 sm:px-4 sm:py-3 sm:text-sm"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-600 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      {isOpen && <div className="border-t border-slate-200">{children}</div>}
    </div>
  );
}

export function SuccessStep({
  result,
  personalData,
  files,
  onRestart,
}: SuccessStepProps) {
  const [openStep, setOpenStep] = useState<"1" | "2" | "3" | null>("1");

  const toggle = (key: "1" | "2" | "3") => {
    setOpenStep((prev) => (prev === key ? null : key));
  };

  const uploadedList = [
    { label: "Ijazah Terakhir", file: files.ijazah },
    { label: "Hasil Asesmen", file: files.assesmen },
    { label: "Formulir Pendaftaran", file: files.formulirPendaftaran },
    { label: "Screenshot Instagram", file: files.screenshotInstagram },
  ].filter((item) => item.file !== null);

  return (
    <div className="space-y-5 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <CheckCircle2 className="h-8 w-8" />
      </div>

      <div>
        <h2 className="text-base font-bold text-slate-900 sm:text-lg">
          Pendaftaran Ulang Berhasil Dikirim
        </h2>
        <p className="mt-1 text-xs text-slate-700 sm:text-sm">
          Data Anda telah tersimpan. Klik tiap bagian di bawah untuk memeriksa
          kembali data yang dikirim.
        </p>
      </div>

      <div className="space-y-3">
        <AccordionSection
          title="1. Pelatihan yang Dipilih"
          isOpen={openStep === "1"}
          onToggle={() => toggle("1")}
        >
          <table className="w-full table-fixed border-collapse text-left text-xs sm:text-sm">
            <tbody className="divide-y divide-slate-200 bg-white">
              {[
                ["Batch Pelatihan", result.namaPaket],
                ["Program Pelatihan", result.namaProgramLengkap],
                ["Lokasi Pelatihan", result.namaLokasi],
                ["Waktu Kirim", result.createdAtWib],
              ].map(([label, val]) => (
                <tr key={label} className="even:bg-slate-50/70">
                  <th
                    scope="row"
                    className="w-[42%] px-2.5 py-2 align-top font-bold text-slate-900 sm:w-2/5 sm:px-4 sm:py-2.5"
                  >
                    {label}
                  </th>
                  <td className="w-[58%] px-2.5 py-2 align-top font-normal break-words [overflow-wrap:anywhere] text-slate-800 sm:w-3/5 sm:px-4 sm:py-2.5">
                    {val}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </AccordionSection>

        <AccordionSection
          title="2. Data Diri Peserta"
          isOpen={openStep === "2"}
          onToggle={() => toggle("2")}
        >
          <table className="w-full table-fixed border-collapse text-left text-xs sm:text-sm">
            <tbody className="divide-y divide-slate-200 bg-white">
              {[
                ["1. NIK", personalData.nik],
                ["2. Nama Lengkap", personalData.nama.trim().toUpperCase()],
                [
                  "3. Tempat Lahir",
                  personalData.tempatLahir.trim().toUpperCase(),
                ],
                [
                  "4. Tanggal Lahir",
                  formatTanggalLahirIndo(personalData.tanggalLahir),
                ],
                ["5. Jenis Kelamin", personalData.jenisKelamin],
                ["6. Alamat KTP", personalData.alamatKtp.trim()],
                ["7. Pendidikan Terakhir", personalData.pendidikanTerakhir],
                ["8. Provinsi", personalData.provinsiNama],
                ["9. Kabupaten/Kota", personalData.kabupatenNama],
                ["10. Kecamatan", personalData.kecamatanNama],
                ["11. Kelurahan/Desa", personalData.kelurahanNama],
                ["12. WhatsApp Aktif", personalData.noWhatsapp.trim()],
                ["13. Nomor Darurat", personalData.noDarurat.trim()],
                ["14. Email", personalData.email.trim().toLowerCase()],
              ].map(([label, val]) => (
                <tr key={label} className="even:bg-slate-50/70">
                  <th
                    scope="row"
                    className="w-[42%] px-2.5 py-2 align-top font-bold text-slate-900 sm:w-2/5 sm:px-4 sm:py-2.5"
                  >
                    {label}
                  </th>
                  <td className="w-[58%] px-2.5 py-2 align-top font-normal break-words [overflow-wrap:anywhere] text-slate-800 sm:w-3/5 sm:px-4 sm:py-2.5">
                    {val || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </AccordionSection>

        <AccordionSection
          title="3. Berkas yang Diunggah"
          isOpen={openStep === "3"}
          onToggle={() => toggle("3")}
        >
          <table className="w-full table-fixed border-collapse text-left text-xs sm:text-sm">
            <tbody className="divide-y divide-slate-200 bg-white">
              {uploadedList.map((item) => (
                <tr key={item.label} className="even:bg-slate-50/70">
                  <th
                    scope="row"
                    className="w-[42%] px-2.5 py-2 align-top font-bold text-slate-900 sm:w-2/5 sm:px-4 sm:py-2.5"
                  >
                    {item.label}
                  </th>
                  <td className="w-[58%] px-2.5 py-2 align-top font-normal break-words [overflow-wrap:anywhere] text-slate-800 sm:w-3/5 sm:px-4 sm:py-2.5">
                    {item.file
                      ? `${item.file.name} (${formatFileSize(item.file.size)})`
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </AccordionSection>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-left text-xs text-amber-950">
        <p className="font-semibold">Salah mengisi data atau NIK?</p>
        <p className="mt-1 text-amber-900">
          Jika terdapat kesalahan pengisian data, Anda dapat melakukan
          pendaftaran ulang kembali dari halaman awal.
        </p>
        <button
          type="button"
          onClick={onRestart}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 sm:w-auto"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Daftar Ulang Lagi</span>
        </button>
      </div>
    </div>
  );
}
