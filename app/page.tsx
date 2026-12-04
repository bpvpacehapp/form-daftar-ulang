"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnnouncementStep,
} from "@/components/AnnouncementStep";
import {
  PersonalDataStep,
  type PersonalDataFormState,
} from "@/components/PersonalDataStep";
import { StepIndicator, type FormStep } from "@/components/StepIndicator";
import { SuccessStep } from "@/components/SuccessStep";
import { TrainingStep } from "@/components/TrainingStep";
import {
  UploadStep,
  type UploadFilesState,
} from "@/components/UploadStep";
import type {
  PaketPelatihanItem,
  SubmissionSuccessResult,
} from "@/lib/types";

const INITIAL_PERSONAL_DATA: PersonalDataFormState = {
  nik: "",
  nama: "",
  tempatLahir: "",
  tanggalLahir: "",
  jenisKelamin: "",
  alamatKtp: "",
  pendidikanTerakhir: "",
  provinsiKode: "",
  provinsiNama: "",
  kabupatenKode: "",
  kabupatenNama: "",
  kecamatanKode: "",
  kecamatanNama: "",
  kelurahanKode: "",
  kelurahanNama: "",
  noWhatsapp: "",
  noDarurat: "",
  email: "",
};

const INITIAL_FILES: UploadFilesState = {
  ijazah: null,
  assesmen: null,
  formulirPendaftaran: null,
  screenshotInstagram: null,
};

export default function HomePage() {
  const [step, setStep] = useState<FormStep>("pengumuman");
  const [acknowledged, setAcknowledged] = useState(false);
  const [waktuPersetujuan, setWaktuPersetujuan] = useState<string>("");

  const [pakets, setPakets] = useState<PaketPelatihanItem[]>([]);
  const [hasLoadedPakets, setHasLoadedPakets] = useState(false);
  const [loadingPakets, setLoadingPakets] = useState(false);
  const [paketsError, setPaketsError] = useState<string | null>(null);

  const [selectedPaketId, setSelectedPaketId] = useState("");
  const [selectedProgramId, setSelectedProgramId] = useState("");

  const [personalData, setPersonalData] = useState<PersonalDataFormState>(
    INITIAL_PERSONAL_DATA
  );
  const [files, setFiles] = useState<UploadFilesState>(INITIAL_FILES);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successResult, setSuccessResult] =
    useState<SubmissionSuccessResult | null>(null);

  const idempotencyKeyRef = useRef<string>("");

  const loadPakets = useCallback(async () => {
    setLoadingPakets(true);
    setPaketsError(null);
    try {
      const res = await fetch("/api/paket-pelatihan", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(
          json?.message || "Gagal mengambil daftar batch pelatihan."
        );
      }
      setPakets(Array.isArray(json.data) ? json.data : []);
    } catch (err) {
      setPaketsError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungi server."
      );
    } finally {
      setHasLoadedPakets(true);
      setLoadingPakets(false);
    }
  }, []);

  useEffect(() => {
    if (
      step === "pelatihan" &&
      !hasLoadedPakets &&
      !loadingPakets &&
      !paketsError
    ) {
      loadPakets();
    }
  }, [step, hasLoadedPakets, loadingPakets, paketsError, loadPakets]);

  const selectedPaket = pakets.find((p) => p.id === selectedPaketId) ?? null;

  const handleStartFromAnnouncement = () => {
    if (!acknowledged) return;
    if (!waktuPersetujuan) {
      setWaktuPersetujuan(new Date().toISOString());
    }
    if (!idempotencyKeyRef.current && typeof crypto !== "undefined") {
      idempotencyKeyRef.current = crypto.randomUUID();
    }
    setStep("pelatihan");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectPaket = (nextPaketId: string) => {
    if (nextPaketId !== selectedPaketId) {
      setSelectedPaketId(nextPaketId);
      setSelectedProgramId("");
      setFiles((prev) => ({ ...prev, assesmen: null }));
    }
  };

  const handleSubmitAll = async () => {
    if (!selectedPaket || !selectedProgramId || submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    if (!idempotencyKeyRef.current && typeof crypto !== "undefined") {
      idempotencyKeyRef.current = crypto.randomUUID();
    }

    try {
      const payload = {
        paketId: selectedPaket.id,
        paketPelatihanProgramId: selectedProgramId,
        waktuPersetujuan: waktuPersetujuan || new Date().toISOString(),
        dataDiri: personalData,
      };

      const formData = new FormData();
      formData.append("payload", JSON.stringify(payload));
      if (files.ijazah) formData.append("ijazah", files.ijazah);
      if (selectedPaket.membutuhkanAssesment && files.assesmen) {
        formData.append("assesmen", files.assesmen);
      }
      if (files.formulirPendaftaran) {
        formData.append("formulirPendaftaran", files.formulirPendaftaran);
      }
      if (files.screenshotInstagram) {
        formData.append("screenshotInstagram", files.screenshotInstagram);
      }

      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: {
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: formData,
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(
          json?.message ||
            "Gagal mengirim pendaftaran ulang. Silakan coba lagi."
        );
      }

      setSuccessResult(json.data as SubmissionSuccessResult);
      setStep("selesai");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan jaringan. Silakan coba lagi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setStep("pengumuman");
    setAcknowledged(false);
    setWaktuPersetujuan("");
    setSelectedPaketId("");
    setSelectedProgramId("");
    setPersonalData(INITIAL_PERSONAL_DATA);
    setFiles(INITIAL_FILES);
    setSubmitError(null);
    setSuccessResult(null);
    if (typeof crypto !== "undefined") {
      idempotencyKeyRef.current = crypto.randomUUID();
    } else {
      idempotencyKeyRef.current = "";
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-3 py-5 sm:px-6 sm:py-8 md:max-w-3xl">
      <header className="mb-4 rounded-2xl bg-gradient-to-r from-blue-800 to-blue-700 p-4 text-white shadow-sm sm:p-5">
        <p className="text-[11px] font-semibold tracking-wider text-blue-100 uppercase">
          Balai Pelatihan Vokasi dan Produktivitas
        </p>
        <h1 className="mt-1 text-base font-bold leading-snug sm:text-xl">
          Formulir Pendaftaran Ulang Pelatihan
        </h1>
      </header>

      <section className="mb-4 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:p-4">
        <StepIndicator currentStep={step} />
      </section>

      <section className="flex-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        {step === "pengumuman" && (
          <AnnouncementStep
            acknowledged={acknowledged}
            onToggleAcknowledged={setAcknowledged}
            onStart={handleStartFromAnnouncement}
          />
        )}

        {step === "pelatihan" && (
          <TrainingStep
            pakets={pakets}
            loading={loadingPakets}
            error={paketsError}
            onRetry={loadPakets}
            selectedPaketId={selectedPaketId}
            selectedProgramId={selectedProgramId}
            onSelectPaket={handleSelectPaket}
            onSelectProgram={setSelectedProgramId}
            onBack={() => {
              setStep("pengumuman");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onNext={() => {
              setStep("data-diri");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {step === "data-diri" && (
          <PersonalDataStep
            value={personalData}
            onChange={setPersonalData}
            onBack={() => {
              setStep("pelatihan");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onConfirmedNext={() => {
              setStep("upload");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {step === "upload" && selectedPaket && (
          <UploadStep
            paket={selectedPaket}
            files={files}
            onChangeFiles={setFiles}
            submitting={submitting}
            submitError={submitError}
            onBack={() => {
              setStep("data-diri");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onSubmit={handleSubmitAll}
          />
        )}

        {step === "selesai" && successResult && (
          <SuccessStep
            result={successResult}
            personalData={personalData}
            files={files}
            onRestart={handleRestart}
          />
        )}
      </section>

      <footer className="mt-5 text-center text-[11px] text-slate-500">
        &copy; {new Date().getFullYear()} BPVP Banda Aceh &bull; Sistem
        Pendaftaran Ulang Peserta
      </footer>
    </main>
  );
}
