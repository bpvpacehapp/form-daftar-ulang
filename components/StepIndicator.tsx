"use client";

import { Check } from "lucide-react";

export type FormStep =
  | "pengumuman"
  | "pelatihan"
  | "data-diri"
  | "upload"
  | "selesai";

const STEPS: Array<{ key: FormStep; label: string; short: string }> = [
  { key: "pengumuman", label: "Pengumuman", short: "Info" },
  { key: "pelatihan", label: "Pilih Pelatihan", short: "1. Pelatihan" },
  { key: "data-diri", label: "Data Diri", short: "2. Data" },
  { key: "upload", label: "Upload Berkas", short: "3. Berkas" },
  { key: "selesai", label: "Selesai", short: "Selesai" },
];

export function StepIndicator({ currentStep }: { currentStep: FormStep }) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <nav aria-label="Tahapan Pendaftaran Ulang" className="w-full">
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {STEPS.map((step, idx) => {
          const isDone = idx < currentIndex || currentStep === "selesai";
          const isActive = idx === currentIndex && currentStep !== "selesai";
          return (
            <li key={step.key} className="flex flex-col items-center">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition sm:h-8 sm:w-8 ${
                  isDone
                    ? "bg-emerald-600 text-white"
                    : isActive
                      ? "bg-blue-700 text-white ring-4 ring-blue-100"
                      : "bg-slate-200 text-slate-600"
                }`}
              >
                {isDone ? <Check className="h-4 w-4" /> : idx + 1}
              </div>
              <span
                className={`mt-1.5 text-center text-[10px] leading-tight font-medium sm:text-xs ${
                  isActive
                    ? "text-blue-800"
                    : isDone
                      ? "text-emerald-700"
                      : "text-slate-500"
                }`}
              >
                <span className="sm:hidden">{step.short}</span>
                <span className="hidden sm:inline">{step.label}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
