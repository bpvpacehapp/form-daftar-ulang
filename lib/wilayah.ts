import {
  getDistricts,
  getProvinces,
  getRegencies,
  getVillages,
} from "idn-area-data";
import type { WilayahItem } from "./types";

export type WilayahLevel =
  | "provinsi"
  | "kabupaten"
  | "kecamatan"
  | "kelurahan";

interface WilayahCache {
  provinces: WilayahItem[];
  regenciesByProvince: Map<string, WilayahItem[]>;
  districtsByRegency: Map<string, WilayahItem[]>;
  villagesByDistrict: Map<string, WilayahItem[]>;
}

let cachePromise: Promise<WilayahCache> | null = null;

async function loadCache(): Promise<WilayahCache> {
  const [provs, regs, dists, vils] = await Promise.all([
    getProvinces(),
    getRegencies(),
    getDistricts(),
    getVillages(),
  ]);

  const provinces: WilayahItem[] = provs
    .map((p) => ({ kode: p.code, nama: p.name }))
    .sort((a, b) => a.nama.localeCompare(b.nama, "id"));

  const regenciesByProvince = new Map<string, WilayahItem[]>();
  for (const r of regs) {
    const list = regenciesByProvince.get(r.province_code) ?? [];
    list.push({ kode: r.code, nama: r.name });
    regenciesByProvince.set(r.province_code, list);
  }
  for (const list of regenciesByProvince.values()) {
    list.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  }

  const districtsByRegency = new Map<string, WilayahItem[]>();
  for (const d of dists) {
    const list = districtsByRegency.get(d.regency_code) ?? [];
    list.push({ kode: d.code, nama: d.name });
    districtsByRegency.set(d.regency_code, list);
  }
  for (const list of districtsByRegency.values()) {
    list.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  }

  const villagesByDistrict = new Map<string, WilayahItem[]>();
  for (const v of vils) {
    const list = villagesByDistrict.get(v.district_code) ?? [];
    list.push({ kode: v.code, nama: v.name });
    villagesByDistrict.set(v.district_code, list);
  }
  for (const list of villagesByDistrict.values()) {
    list.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  }

  return {
    provinces,
    regenciesByProvince,
    districtsByRegency,
    villagesByDistrict,
  };
}

function getCache(): Promise<WilayahCache> {
  if (!cachePromise) {
    cachePromise = loadCache();
  }
  return cachePromise;
}

export async function getWilayahList(
  level: WilayahLevel,
  parentKode?: string
): Promise<WilayahItem[]> {
  const cache = await getCache();
  switch (level) {
    case "provinsi":
      return cache.provinces;
    case "kabupaten":
      return parentKode ? cache.regenciesByProvince.get(parentKode) ?? [] : [];
    case "kecamatan":
      return parentKode ? cache.districtsByRegency.get(parentKode) ?? [] : [];
    case "kelurahan":
      return parentKode ? cache.villagesByDistrict.get(parentKode) ?? [] : [];
  }
}

/**
 * Normalisasi nama wilayah untuk pencocokan toleran dari hasil KTP.
 * Mempertahankan jenis ("KABUPATEN" vs "KOTA") agar tidak tertukar.
 */
export function normalizeWilayahName(raw: string): {
  kind: "KABUPATEN" | "KOTA" | null;
  core: string;
} {
  const upper = raw.trim().toUpperCase().replace(/\s+/g, " ");
  if (/^(KAB\.?|KABUPATEN)\s+/.test(upper)) {
    return {
      kind: "KABUPATEN",
      core: upper.replace(/^(KAB\.?|KABUPATEN)\s+/, "").trim(),
    };
  }
  if (/^KOTA\s+/.test(upper)) {
    return {
      kind: "KOTA",
      core: upper.replace(/^KOTA\s+/, "").trim(),
    };
  }
  return { kind: null, core: upper };
}

/**
 * Mencocokkan nama wilayah secara toleran tanpa menukar Kabupaten dan Kota bernama sama.
 * Mengembalikan null jika tidak ada kecocokan yang cukup yakin.
 */
export function matchWilayahItem(
  candidates: WilayahItem[],
  query: string | null
): WilayahItem | null {
  if (!query || !query.trim()) return null;
  const target = normalizeWilayahName(query);

  const exactMatches = candidates.filter((item) => {
    const candidate = normalizeWilayahName(item.nama);
    if (target.kind && candidate.kind && target.kind !== candidate.kind) {
      return false;
    }
    return candidate.core === target.core;
  });

  if (exactMatches.length === 1) {
    return exactMatches[0];
  }

  return null;
}
