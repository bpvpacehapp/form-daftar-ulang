"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { Calendar, Lock, UploadCloud } from "lucide-react";
import type { WilayahItem } from "@/lib/types";
import {
  dataDiriSchema,
  getMaxBirthDate17,
  JENIS_KELAMIN_OPTIONS,
  PENDIDIKAN_OPTIONS,
} from "@/lib/validation";
import {
  SearchableCombobox,
  type ComboboxOptionItem,
} from "./SearchableCombobox";

export interface PersonalDataFormState {
  nik: string;
  nama: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: string;
  alamatKtp: string;
  pendidikanTerakhir: string;
  provinsiKode: string;
  provinsiNama: string;
  kabupatenKode: string;
  kabupatenNama: string;
  kecamatanKode: string;
  kecamatanNama: string;
  kelurahanKode: string;
  kelurahanNama: string;
  noWhatsapp: string;
  noDarurat: string;
  email: string;
}

interface PersonalDataStepProps {
  value: PersonalDataFormState;
  onChange: (next: PersonalDataFormState) => void;
  onBack: () => void;
  onConfirmedNext: () => void;
}

type FieldErrors = Partial<Record<keyof PersonalDataFormState, string>>;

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

function isoToDdMmYyyy(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function ddMmYyyyToIso(display: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(display.trim());
  if (!match) return "";
  const [, d, m, y] = match;
  return `${y}-${m}-${d}`;
}

function formatDateTyping(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function PersonalDataStep({
  value,
  onChange,
  onBack,
  onConfirmedNext,
}: PersonalDataStepProps) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [dateInputText, setDateInputText] = useState(() =>
    isoToDdMmYyyy(value.tanggalLahir)
  );
  const nativeDateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (value.tanggalLahir) {
      const formatted = isoToDdMmYyyy(value.tanggalLahir);
      if (formatted) setDateInputText(formatted);
    } else if (ddMmYyyyToIso(dateInputText)) {
      setDateInputText("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value.tanggalLahir]);

  const [provinces, setProvinces] = useState<WilayahItem[]>([]);
  const [regencies, setRegencies] = useState<WilayahItem[]>([]);
  const [districts, setDistricts] = useState<WilayahItem[]>([]);
  const [villages, setVillages] = useState<WilayahItem[]>([]);

  const [loadingProv, setLoadingProv] = useState(false);
  const [loadingReg, setLoadingReg] = useState(false);
  const [loadingDist, setLoadingDist] = useState(false);
  const [loadingVil, setLoadingVil] = useState(false);

  const updateField = <K extends keyof PersonalDataFormState>(
    key: K,
    val: string
  ) => {
    onChange({ ...value, [key]: val });
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  useEffect(() => {
    let active = true;
    setLoadingProv(true);
    fetch("/api/wilayah?level=provinsi")
      .then((r) => r.json())
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data)) {
          setProvinces(json.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingProv(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!value.provinsiKode) {
      setRegencies([]);
      return;
    }
    let active = true;
    setLoadingReg(true);
    fetch(
      `/api/wilayah?level=kabupaten&parentKode=${encodeURIComponent(
        value.provinsiKode
      )}`
    )
      .then((r) => r.json())
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data)) {
          setRegencies(json.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingReg(false);
      });
    return () => {
      active = false;
    };
  }, [value.provinsiKode]);

  useEffect(() => {
    if (!value.kabupatenKode) {
      setDistricts([]);
      return;
    }
    let active = true;
    setLoadingDist(true);
    fetch(
      `/api/wilayah?level=kecamatan&parentKode=${encodeURIComponent(
        value.kabupatenKode
      )}`
    )
      .then((r) => r.json())
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data)) {
          setDistricts(json.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingDist(false);
      });
    return () => {
      active = false;
    };
  }, [value.kabupatenKode]);

  useEffect(() => {
    if (!value.kecamatanKode) {
      setVillages([]);
      return;
    }
    let active = true;
    setLoadingVil(true);
    fetch(
      `/api/wilayah?level=kelurahan&parentKode=${encodeURIComponent(
        value.kecamatanKode
      )}`
    )
      .then((r) => r.json())
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data)) {
          setVillages(json.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingVil(false);
      });
    return () => {
      active = false;
    };
  }, [value.kecamatanKode]);

  const toOptions = (items: WilayahItem[]): ComboboxOptionItem[] =>
    items.map((w) => ({ value: w.kode, label: w.nama }));

  const handleValidateAndOpenModal = () => {
    const parsed = dataDiriSchema.safeParse(value);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof PersonalDataFormState | undefined;
        if (field && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      if (firstKey) {
        const el = document.getElementById(`field-${firstKey}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    setErrors({});
    setConfirmOpen(true);
  };

  return (
      <div className="space-y-4 sm:space-y-5">
      <div>
        <h2 className="text-sm font-semibold text-slate-900 sm:text-base">
          Tahap 2: Data Diri Peserta
        </h2>
        <p className="mt-0.5 text-xs text-slate-700">
          Lengkapi seluruh 14 data diri sesuai KTP dan informasi kontak aktif.
        </p>
      </div>

      {/* Area Unggah KTP (NONAKTIF) */}
      <div
        aria-disabled="true"
        className="rounded-2xl border border-dashed border-slate-300 bg-slate-100/80 p-4 text-center opacity-80 select-none"
      >
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-slate-500">
          <UploadCloud className="h-5 w-5" />
        </div>
        <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Lock className="h-3.5 w-3.5" />
          <span>Unggah / Foto KTP (Segera Tersedia)</span>
        </div>
        <p className="mt-1 text-xs text-slate-700">
          Pengisian otomatis dari KTP segera tersedia. Silakan isi data secara
          manual.
        </p>
      </div>

      {/* 1. NIK */}
      <div>
        <label
          htmlFor="field-nik"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          1. NIK <span className="text-red-600">*</span>
        </label>
        <input
          id="field-nik"
          type="text"
          inputMode="numeric"
          maxLength={16}
          value={value.nik}
          onChange={(e) =>
            updateField("nik", e.target.value.replace(/\D/g, "").slice(0, 16))
          }
          placeholder="16 digit angka sesuai KTP"
          className={`w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:ring-2 ${
            errors.nik
              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
              : "border-slate-300 focus:border-blue-600 focus:ring-blue-100"
          }`}
        />
        {errors.nik && (
          <p className="mt-1 text-xs text-red-600">{errors.nik}</p>
        )}
      </div>

      {/* 2. Nama */}
      <div>
        <label
          htmlFor="field-nama"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          2. Nama Lengkap <span className="text-red-600">*</span>
        </label>
        <input
          id="field-nama"
          type="text"
          value={value.nama}
          onChange={(e) => updateField("nama", e.target.value.toUpperCase())}
          placeholder="NAMA LENGKAP SESUAI KTP"
          className={`w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-slate-900 uppercase outline-none focus:ring-2 ${
            errors.nama
              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
              : "border-slate-300 focus:border-blue-600 focus:ring-blue-100"
          }`}
        />
        {errors.nama && (
          <p className="mt-1 text-xs text-red-600">{errors.nama}</p>
        )}
      </div>

      {/* 3. Tempat Lahir & 4. Tanggal Lahir */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="field-tempatLahir"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            3. Tempat Lahir <span className="text-red-600">*</span>
          </label>
          <input
            id="field-tempatLahir"
            type="text"
            value={value.tempatLahir}
            onChange={(e) =>
              updateField("tempatLahir", e.target.value.toUpperCase())
            }
            placeholder="KOTA / KABUPATEN LAHIR"
            className={`w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-slate-900 uppercase outline-none focus:ring-2 ${
              errors.tempatLahir
                ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-100"
            }`}
          />
          {errors.tempatLahir && (
            <p className="mt-1 text-xs text-red-600">{errors.tempatLahir}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="field-tanggalLahir"
            className="block text-sm font-medium text-slate-800"
          >
            4. Tanggal Lahir <span className="text-red-600">*</span>
          </label>
          <p className="mt-0.5 mb-1.5 text-xs text-slate-700">
            Format DD/MM/YYYY, minimal usia 17 tahun.
          </p>
          <div className="relative">
            <input
              id="field-tanggalLahir"
              type="text"
              inputMode="numeric"
              maxLength={10}
              value={dateInputText}
              onChange={(e) => {
                const formatted = formatDateTyping(e.target.value);
                setDateInputText(formatted);
                const iso = ddMmYyyyToIso(formatted);
                updateField("tanggalLahir", iso);
              }}
              placeholder="DD/MM/YYYY"
              autoComplete="off"
              className={`w-full rounded-xl border bg-white py-3 pr-10 pl-3.5 text-sm text-slate-900 outline-none focus:ring-2 ${
                errors.tanggalLahir
                  ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                  : "border-slate-300 focus:border-blue-600 focus:ring-blue-100"
              }`}
            />
            <input
              ref={nativeDateRef}
              type="date"
              tabIndex={-1}
              aria-hidden="true"
              max={getMaxBirthDate17()}
              value={value.tanggalLahir}
              onChange={(e) => {
                const iso = e.target.value;
                updateField("tanggalLahir", iso);
                setDateInputText(isoToDdMmYyyy(iso));
              }}
              className="pointer-events-none absolute right-2 bottom-0 h-0 w-0 opacity-0"
            />
            <button
              type="button"
              aria-label="Pilih tanggal lahir dari kalender"
              onClick={() => {
                const el = nativeDateRef.current;
                if (!el) return;
                if (typeof el.showPicker === "function") {
                  el.showPicker();
                } else {
                  el.focus();
                  el.click();
                }
              }}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-blue-700"
            >
              <Calendar className="h-4 w-4" />
            </button>
          </div>
          {errors.tanggalLahir && (
            <p className="mt-1 text-xs text-red-600">{errors.tanggalLahir}</p>
          )}
        </div>
      </div>

      {/* 5. Jenis Kelamin & 7. Pendidikan Terakhir */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div id="field-jenisKelamin">
          <span className="mb-1.5 block text-sm font-medium text-slate-800">
            5. Jenis Kelamin <span className="text-red-600">*</span>
          </span>
          <div
            role="radiogroup"
            aria-label="Jenis Kelamin"
            className="grid grid-cols-2 gap-2.5"
          >
            {JENIS_KELAMIN_OPTIONS.map((jk) => {
              const checked = value.jenisKelamin === jk;
              return (
                <label
                  key={jk}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold transition sm:text-sm ${
                    checked
                      ? "border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-100"
                      : errors.jenisKelamin
                        ? "border-red-400 bg-white text-slate-800 hover:bg-slate-50"
                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="jenisKelamin"
                    value={jk}
                    checked={checked}
                    onChange={(e) => updateField("jenisKelamin", e.target.value)}
                    className="h-4 w-4 shrink-0 border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span className="truncate">{jk}</span>
                </label>
              );
            })}
          </div>
          {errors.jenisKelamin && (
            <p className="mt-1 text-xs text-red-600">{errors.jenisKelamin}</p>
          )}
        </div>

        <div id="field-pendidikanTerakhir">
          <SearchableCombobox
            id="pendidikan-terakhir"
            label="7. Pendidikan Terakhir"
            placeholder="Pilih pendidikan terakhir..."
            options={PENDIDIKAN_OPTIONS.map((pend) => ({
              value: pend,
              label: pend,
            }))}
            value={value.pendidikanTerakhir}
            required
            error={errors.pendidikanTerakhir}
            onChange={(item) =>
              updateField("pendidikanTerakhir", item ? item.value : "")
            }
          />
        </div>
      </div>

      {/* 6. Alamat sesuai KTP */}
      <div>
        <label
          htmlFor="field-alamatKtp"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          6. Alamat sesuai KTP (termasuk RT/RW){" "}
          <span className="text-red-600">*</span>
        </label>
        <textarea
          id="field-alamatKtp"
          rows={3}
          value={value.alamatKtp}
          onChange={(e) => updateField("alamatKtp", e.target.value)}
          placeholder="Contoh: Jl. Merdeka No. 12, RT 002 / RW 004"
          className={`w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:ring-2 ${
            errors.alamatKtp
              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
              : "border-slate-300 focus:border-blue-600 focus:ring-blue-100"
          }`}
        />
        {errors.alamatKtp && (
          <p className="mt-1 text-xs text-red-600">{errors.alamatKtp}</p>
        )}
      </div>

      {/* 8-11. Wilayah Bertingkat */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div id="field-provinsiKode">
          <SearchableCombobox
            id="wilayah-provinsi"
            label="8. Asal Provinsi"
            placeholder="Cari provinsi..."
            options={toOptions(provinces)}
            value={value.provinsiKode}
            loading={loadingProv}
            required
            error={errors.provinsiKode}
            onChange={(item) => {
              onChange({
                ...value,
                provinsiKode: item?.value ?? "",
                provinsiNama: item?.label ?? "",
                kabupatenKode: "",
                kabupatenNama: "",
                kecamatanKode: "",
                kecamatanNama: "",
                kelurahanKode: "",
                kelurahanNama: "",
              });
              setErrors((prev) => ({ ...prev, provinsiKode: undefined }));
            }}
          />
        </div>

        <div id="field-kabupatenKode">
          <SearchableCombobox
            id="wilayah-kabupaten"
            label="9. Asal Kabupaten/Kota"
            placeholder={
              value.provinsiKode
                ? "Cari kabupaten/kota..."
                : "Pilih provinsi dulu"
            }
            options={toOptions(regencies)}
            value={value.kabupatenKode}
            disabled={!value.provinsiKode}
            loading={loadingReg}
            required
            error={errors.kabupatenKode}
            onChange={(item) => {
              onChange({
                ...value,
                kabupatenKode: item?.value ?? "",
                kabupatenNama: item?.label ?? "",
                kecamatanKode: "",
                kecamatanNama: "",
                kelurahanKode: "",
                kelurahanNama: "",
              });
              setErrors((prev) => ({ ...prev, kabupatenKode: undefined }));
            }}
          />
        </div>

        <div id="field-kecamatanKode">
          <SearchableCombobox
            id="wilayah-kecamatan"
            label="10. Asal Kecamatan"
            placeholder={
              value.kabupatenKode
                ? "Cari kecamatan..."
                : "Pilih kabupaten/kota dulu"
            }
            options={toOptions(districts)}
            value={value.kecamatanKode}
            disabled={!value.kabupatenKode}
            loading={loadingDist}
            required
            error={errors.kecamatanKode}
            onChange={(item) => {
              onChange({
                ...value,
                kecamatanKode: item?.value ?? "",
                kecamatanNama: item?.label ?? "",
                kelurahanKode: "",
                kelurahanNama: "",
              });
              setErrors((prev) => ({ ...prev, kecamatanKode: undefined }));
            }}
          />
        </div>

        <div id="field-kelurahanKode">
          <SearchableCombobox
            id="wilayah-kelurahan"
            label="11. Asal Kelurahan/Desa"
            placeholder={
              value.kecamatanKode
                ? "Cari kelurahan/desa..."
                : "Pilih kecamatan dulu"
            }
            options={toOptions(villages)}
            value={value.kelurahanKode}
            disabled={!value.kecamatanKode}
            loading={loadingVil}
            required
            error={errors.kelurahanKode}
            onChange={(item) => {
              onChange({
                ...value,
                kelurahanKode: item?.value ?? "",
                kelurahanNama: item?.label ?? "",
              });
              setErrors((prev) => ({ ...prev, kelurahanKode: undefined }));
            }}
          />
        </div>
      </div>

      {/* 12. Nomor WhatsApp Aktif */}
      <div>
        <label
          htmlFor="field-noWhatsapp"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          12. Nomor WhatsApp Aktif <span className="text-red-600">*</span>
        </label>
        <input
          id="field-noWhatsapp"
          type="tel"
          inputMode="numeric"
          value={value.noWhatsapp}
          onChange={(e) => updateField("noWhatsapp", e.target.value)}
          placeholder="Contoh: 081234567890"
          className={`w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:ring-2 ${
            errors.noWhatsapp
              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
              : "border-slate-300 focus:border-blue-600 focus:ring-blue-100"
          }`}
        />
        {errors.noWhatsapp && (
          <p className="mt-1 text-xs text-red-600">{errors.noWhatsapp}</p>
        )}
      </div>

      {/* 13. Nomor Handphone/WhatsApp Darurat */}
      <div>
        <label
          htmlFor="field-noDarurat"
          className="block text-sm font-medium text-slate-800"
        >
          13. Nomor Handphone/WhatsApp Darurat{" "}
          <span className="text-red-600">*</span>
        </label>
        <p className="mt-0.5 mb-1.5 text-xs text-slate-700">
          Nomor Handphone atau WhatsApp anggota keluarga yang dapat dihubungi
          jika terjadi keadaan darurat atau konfirmasi data.
        </p>
        <input
          id="field-noDarurat"
          type="tel"
          inputMode="numeric"
          value={value.noDarurat}
          onChange={(e) => updateField("noDarurat", e.target.value)}
          placeholder="Contoh: 085212345678"
          className={`w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:ring-2 ${
            errors.noDarurat
              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
              : "border-slate-300 focus:border-blue-600 focus:ring-blue-100"
          }`}
        />
        {errors.noDarurat && (
          <p className="mt-1 text-xs text-red-600">{errors.noDarurat}</p>
        )}
      </div>

      {/* 14. Email */}
      <div>
        <label
          htmlFor="field-email"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          14. Email <span className="text-red-600">*</span>
        </label>
        <input
          id="field-email"
          type="email"
          maxLength={254}
          value={value.email}
          onChange={(e) => updateField("email", e.target.value)}
          placeholder="nama@email.com"
          className={`w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:ring-2 ${
            errors.email
              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
              : "border-slate-300 focus:border-blue-600 focus:ring-blue-100"
          }`}
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-600">{errors.email}</p>
        )}
      </div>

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
          onClick={handleValidateAndOpenModal}
          className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
        >
          Lanjutkan
        </button>
      </div>

      {/* Modal Konfirmasi 14 Data */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="shrink-0 border-b border-slate-200 px-4 pt-4 pb-2.5 sm:px-5 sm:pt-5 sm:pb-3">
              <DialogTitle className="text-base font-bold text-slate-900 sm:text-lg">
                Apakah data yang diisi sudah benar dan sesuai?
              </DialogTitle>
              <p className="mt-1 text-xs text-slate-700 sm:text-sm">
                Periksa kembali seluruh data berikut sebelum melanjutkan ke
                tahap upload berkas.
              </p>
            </div>

            <div className="visible-scrollbar flex-1 overflow-y-auto px-4 py-3 sm:px-5">
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full table-fixed border-collapse text-left text-xs sm:text-sm">
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {[
                      ["1. NIK", value.nik],
                      ["2. Nama Lengkap", value.nama.trim().toUpperCase()],
                      [
                        "3. Tempat Lahir",
                        value.tempatLahir.trim().toUpperCase(),
                      ],
                      [
                        "4. Tanggal Lahir",
                        formatTanggalLahirIndo(value.tanggalLahir),
                      ],
                      ["5. Jenis Kelamin", value.jenisKelamin],
                      ["6. Alamat KTP", value.alamatKtp.trim()],
                      ["7. Pendidikan Terakhir", value.pendidikanTerakhir],
                      ["8. Provinsi", value.provinsiNama],
                      ["9. Kabupaten/Kota", value.kabupatenNama],
                      ["10. Kecamatan", value.kecamatanNama],
                      ["11. Kelurahan/Desa", value.kelurahanNama],
                      ["12. WhatsApp Aktif", value.noWhatsapp.trim()],
                      ["13. Nomor Darurat", value.noDarurat.trim()],
                      ["14. Email", value.email.trim().toLowerCase()],
                    ].map(([label, val]) => (
                      <tr key={label} className="even:bg-slate-50/70">
                        <th
                          scope="row"
                          className="w-[42%] px-2.5 py-2 align-top font-bold text-slate-900 sm:w-2/5 sm:px-3.5 sm:py-2.5"
                        >
                          {label}
                        </th>
                        <td className="w-[58%] px-2.5 py-2 align-top font-normal break-words [overflow-wrap:anywhere] text-slate-800 sm:w-3/5 sm:px-3.5 sm:py-2.5">
                          {val || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 bg-white px-4 py-3 sm:flex-row sm:justify-end sm:gap-2.5 sm:px-5 sm:py-3.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  onConfirmedNext();
                }}
                className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Ya, Data Sudah Benar
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}
