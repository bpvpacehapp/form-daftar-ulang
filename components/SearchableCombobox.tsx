"use client";

import { useMemo, useState } from "react";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";

export interface ComboboxOptionItem {
  value: string;
  label: string;
  badge?: string;
  sublabel?: string;
}

interface SearchableComboboxProps {
  id: string;
  label: string;
  placeholder: string;
  options: ComboboxOptionItem[];
  value: string;
  onChange: (item: ComboboxOptionItem | null) => void;
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
  error?: string;
  emptyText?: string;
}

export function SearchableCombobox({
  id,
  label,
  placeholder,
  options,
  value,
  onChange,
  disabled = false,
  loading = false,
  required = false,
  error,
  emptyText = "Data tidak ditemukan.",
}: SearchableComboboxProps) {
  const [query, setQuery] = useState("");

  const selectedItem = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  );

  const MAX_VISIBLE = 10;

  const { visibleOptions, totalMatches } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matched = !q
      ? options
      : options.filter(
          (opt) =>
            opt.label.toLowerCase().includes(q) ||
            (opt.badge && opt.badge.toLowerCase().includes(q)) ||
            (opt.sublabel && opt.sublabel.toLowerCase().includes(q))
        );
    return {
      visibleOptions: matched.slice(0, MAX_VISIBLE),
      totalMatches: matched.length,
    };
  }, [options, query]);

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-slate-800 sm:text-sm"
      >
        {label}
        {required && <span className="ml-1 text-red-600">*</span>}
      </label>
      <Combobox
        immediate
        value={selectedItem}
        onChange={(item) => {
          setQuery("");
          onChange(item);
        }}
        disabled={disabled || loading}
      >
        <div className="relative">
          <ComboboxInput
            id={id}
            className={`w-full rounded-xl border bg-white py-2.5 pl-3 pr-9 text-xs text-slate-900 shadow-xs transition outline-none focus:ring-2 sm:py-3 sm:pl-3.5 sm:pr-10 sm:text-sm ${
              error
                ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-100"
            } disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500`}
            displayValue={(item: ComboboxOptionItem | null) =>
              item ? item.label : ""
            }
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setQuery("")}
            placeholder={loading ? "Memuat data..." : placeholder}
            autoComplete="off"
          />
          <ComboboxButton
            aria-label={`Buka pilihan ${label}`}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            ) : (
              <ChevronsUpDown className="h-4 w-4" />
            )}
          </ComboboxButton>

          <ComboboxOptions className="visible-scrollbar absolute left-0 right-0 z-50 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 text-xs shadow-lg empty:invisible sm:text-sm">
            {visibleOptions.length === 0 ? (
              <div className="px-3.5 py-2.5 text-slate-500">{emptyText}</div>
            ) : (
              <div>
                {visibleOptions.map((opt) => (
                  <ComboboxOption
                    key={opt.value}
                    value={opt}
                    className="group flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-slate-800 select-none data-focus:bg-blue-50 data-focus:text-blue-900"
                  >
                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <span className="truncate font-medium">{opt.label}</span>
                      {opt.badge && (
                        <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 group-data-focus:bg-blue-100 group-data-focus:text-blue-800">
                          {opt.badge}
                        </span>
                      )}
                      {opt.sublabel && (
                        <span className="w-full truncate text-xs text-slate-500 group-data-focus:text-blue-700">
                          {opt.sublabel}
                        </span>
                      )}
                    </div>
                    <Check className="h-4 w-4 shrink-0 text-blue-600 opacity-0 group-data-selected:opacity-100" />
                  </ComboboxOption>
                ))}
                {totalMatches > MAX_VISIBLE && (
                  <div className="border-t border-slate-100 bg-slate-50 px-3.5 py-2 text-[11px] font-medium text-slate-600">
                    Menampilkan {MAX_VISIBLE} dari {totalMatches} pilihan — ketik
                    untuk mencari lainnya
                  </div>
                )}
              </div>
            )}
          </ComboboxOptions>
        </div>
      </Combobox>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
