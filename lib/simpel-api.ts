import type { PaketPelatihanItem } from "./types";

const MOCK_PAKETS: PaketPelatihanItem[] = [
  {
    id: "mock-paket-pbk-1-2026",
    tahun: 2026,
    batch: 1,
    batchRomawi: "I",
    namaPaket: "PBK - Batch I (2026) [MOCK]",
    jenisPelatihan: {
      id: "mock-jenis-pbk",
      jenisPelatihan: "PBK",
    },
    tglMulaiDaftarUlang: "2026-12-01",
    tglAkhirDaftarUlang: "2026-12-20",
    statusDaftarUlang: "DIBUKA",
    isDaftarUlangAktif: true,
    tglMulaiPelatihan: "2026-12-28",
    jamPelatihanPerHari: 8,
    sabtuMasuk: false,
    membutuhkanAssesment: true,
    assesmentWajib: true,
    formatFileAssesment: "PDF",
    totalProgram: 2,
    programs: [
      {
        id: "mock-prog-roti-1",
        programId: "uuid-roti",
        kelas: 1,
        kelasRomawi: "I",
        namaProgramLengkap: "Pembuatan Roti dan Kue I",
        tglMulaiPelatihan: "2026-12-28",
        sabtuMasuk: false,
        lokasi: {
          id: null,
          namaLokasi: "BPVP Banda Aceh",
          provinsiNama: "Aceh",
          kabupatenNama: "Kota Banda Aceh",
          alamatLengkap:
            "Jl. Kesatria No. 1, Geuceu Komplek, Banda Raya, Kota Banda Aceh",
        },
        program: {
          id: "uuid-roti",
          code: "C.107100.01",
          title: "Pembuatan Roti dan Kue",
          version: 1,
          totalModules: 10,
          totalDuration: 240,
          type: "SKKNI",
          vocationalName: "Pariwisata",
          subVocationalName: "Tata Boga",
        },
      },
      {
        id: "mock-prog-las-1",
        programId: "uuid-las",
        kelas: 1,
        kelasRomawi: "I",
        namaProgramLengkap: "Juru Las (Welder) SMAW 3G I",
        tglMulaiPelatihan: "2026-12-29",
        sabtuMasuk: true,
        lokasi: {
          id: "mock-lok-2",
          namaLokasi: "Workshop Teknik Las BPVP Banda Aceh",
          provinsiNama: "Aceh",
          kabupatenNama: "Kabupaten Aceh Besar",
          alamatLengkap: "Jl. Soekarno Hatta, Lambaro, Aceh Besar",
        },
        program: {
          id: "uuid-las",
          code: "C.259200.01",
          title: "Juru Las (Welder) SMAW 3G",
          version: 1,
          totalModules: 8,
          totalDuration: 320,
          type: "SKKNI",
          vocationalName: "Teknik Las",
          subVocationalName: "Las Industri",
        },
      },
    ],
  },
  {
    id: "mock-paket-pbk-2-2026",
    tahun: 2026,
    batch: 2,
    batchRomawi: "II",
    namaPaket: "PBK - Batch II (2026) - Assesmen Opsional [MOCK]",
    jenisPelatihan: {
      id: "mock-jenis-pbk",
      jenisPelatihan: "PBK",
    },
    tglMulaiDaftarUlang: "2026-12-01",
    tglAkhirDaftarUlang: "2026-12-25",
    statusDaftarUlang: "DIBUKA",
    isDaftarUlangAktif: true,
    tglMulaiPelatihan: "2027-01-05",
    jamPelatihanPerHari: 8,
    sabtuMasuk: false,
    membutuhkanAssesment: true,
    assesmentWajib: false,
    formatFileAssesment: "PDF",
    totalProgram: 1,
    programs: [
      {
        id: "mock-prog-desain-1",
        programId: "uuid-desain",
        kelas: 1,
        kelasRomawi: "I",
        namaProgramLengkap: "Desain Grafis Muda I",
        tglMulaiPelatihan: "2027-01-05",
        sabtuMasuk: false,
        lokasi: {
          id: null,
          namaLokasi: "BPVP Banda Aceh",
          provinsiNama: "Aceh",
          kabupatenNama: "Kota Banda Aceh",
          alamatLengkap: null,
        },
        program: {
          id: "uuid-desain",
          code: "J.620100.01",
          title: "Desain Grafis Muda",
          version: 1,
          totalModules: 9,
          totalDuration: 200,
          type: "SKKNI",
          vocationalName: "Teknologi Informasi dan Komunikasi",
          subVocationalName: "Desain Komunikasi Visual",
        },
      },
    ],
  },
  {
    id: "mock-paket-mtu-1-2026",
    tahun: 2026,
    batch: 3,
    batchRomawi: "III",
    namaPaket: "MTU - Batch III (2026) - Tanpa Assesmen [MOCK]",
    jenisPelatihan: {
      id: "mock-jenis-mtu",
      jenisPelatihan: "MTU",
    },
    tglMulaiDaftarUlang: "2026-12-01",
    tglAkhirDaftarUlang: "2026-12-30",
    statusDaftarUlang: "DIBUKA",
    isDaftarUlangAktif: true,
    tglMulaiPelatihan: "2027-01-12",
    jamPelatihanPerHari: 8,
    sabtuMasuk: false,
    membutuhkanAssesment: false,
    assesmentWajib: false,
    formatFileAssesment: "PDF",
    totalProgram: 1,
    programs: [
      {
        id: "mock-prog-jahit-1",
        programId: "uuid-jahit",
        kelas: 1,
        kelasRomawi: "I",
        namaProgramLengkap: "Menjahit Pakaian dengan Mesin I",
        tglMulaiPelatihan: "2027-01-12",
        sabtuMasuk: false,
        lokasi: {
          id: "mock-lok-mtu",
          namaLokasi: "Kecamatan Baitussalam (MTU)",
          provinsiNama: "Aceh",
          kabupatenNama: "Kabupaten Aceh Besar",
          alamatLengkap: "Kantor Camat Baitussalam, Aceh Besar",
        },
        program: {
          id: "uuid-jahit",
          code: "C.141110.01",
          title: "Menjahit Pakaian dengan Mesin",
          version: 1,
          totalModules: 7,
          totalDuration: 180,
          type: "SKKNI",
          vocationalName: "Fashion Technology",
          subVocationalName: "Tata Busana",
        },
      },
    ],
  },
];

export class SimpelApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "SimpelApiError";
  }
}

function isMockModeEnabled(): boolean {
  // Mock tidak boleh aktif di produksi
  if (process.env.NODE_ENV === "production") return false;
  return process.env.USE_MOCK_API?.trim().toLowerCase() === "true";
}

function getSimpelHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  const apiKey = process.env.EXTERNAL_API_KEY?.trim();
  if (apiKey) {
    headers["x-api-key"] = apiKey;
  }
  return headers;
}

function getBaseUrl(): string {
  return (process.env.SIMPEL_API_BASE_URL || "http://localhost:8085").replace(
    /\/+$/,
    ""
  );
}

function mapHttpError(status: number, fallbackMessage?: string): SimpelApiError {
  if (status === 401) {
    return new SimpelApiError(
      "Koneksi ke server SIMPEL-BPVP tidak terotorisasi. Hubungi administrator.",
      401
    );
  }
  if (status === 404) {
    return new SimpelApiError(
      fallbackMessage || "Paket pelatihan tidak ditemukan atau sudah tidak aktif.",
      404
    );
  }
  return new SimpelApiError(
    fallbackMessage ||
      "Server data pelatihan sedang mengalami gangguan. Silakan coba lagi beberapa saat.",
    502
  );
}

export async function fetchActivePakets(): Promise<PaketPelatihanItem[]> {
  if (isMockModeEnabled()) {
    return MOCK_PAKETS.filter((p) => p.isDaftarUlangAktif);
  }

  const url = `${getBaseUrl()}/api/public/paket-pelatihan?aktifDaftarUlang=true`;
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: getSimpelHeaders(),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      let msg: string | undefined;
      try {
        const errJson = (await res.json()) as { message?: string };
        msg = errJson.message;
      } catch {
        // ignore JSON parse failure
      }
      throw mapHttpError(res.status, msg);
    }

    const json = (await res.json()) as {
      success?: boolean;
      data?: PaketPelatihanItem[];
    };

    if (!json?.success || !Array.isArray(json.data)) {
      throw new SimpelApiError(
        "Format data paket pelatihan tidak sesuai.",
        502
      );
    }

    return json.data.filter((p) => p.isDaftarUlangAktif === true);
  } catch (error) {
    if (error instanceof SimpelApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new SimpelApiError(
        "Koneksi ke server SIMPEL-BPVP habis waktu (timeout). Silakan coba lagi.",
        504
      );
    }
    throw new SimpelApiError(
      "Tidak dapat terhubung ke server SIMPEL-BPVP. Periksa koneksi dan coba lagi.",
      502
    );
  }
}

export async function fetchPaketDetail(
  paketId: string
): Promise<PaketPelatihanItem> {
  if (isMockModeEnabled()) {
    const found = MOCK_PAKETS.find((p) => p.id === paketId);
    if (!found) {
      throw new SimpelApiError(
        "Paket pelatihan tidak ditemukan atau sudah tidak aktif.",
        404
      );
    }
    return found;
  }

  const url = `${getBaseUrl()}/api/public/paket-pelatihan/${encodeURIComponent(
    paketId
  )}`;
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: getSimpelHeaders(),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      let msg: string | undefined;
      try {
        const errJson = (await res.json()) as { message?: string };
        msg = errJson.message;
      } catch {
        // ignore
      }
      throw mapHttpError(res.status, msg);
    }

    const json = (await res.json()) as {
      success?: boolean;
      data?: PaketPelatihanItem;
    };

    if (!json?.success || !json.data) {
      throw new SimpelApiError(
        "Format detail paket pelatihan tidak sesuai.",
        502
      );
    }

    return json.data;
  } catch (error) {
    if (error instanceof SimpelApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new SimpelApiError(
        "Koneksi ke server SIMPEL-BPVP habis waktu (timeout). Silakan coba lagi.",
        504
      );
    }
    throw new SimpelApiError(
      "Tidak dapat terhubung ke server SIMPEL-BPVP. Periksa koneksi dan coba lagi.",
      502
    );
  }
}
