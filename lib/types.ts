export interface LokasiProgram {
  id: string | null;
  namaLokasi: string;
  provinsiNama: string | null;
  kabupatenNama: string | null;
  alamatLengkap: string | null;
}

export interface ProgramDetail {
  id: string;
  code: string | null;
  title: string;
  version: number | null;
  totalModules: number | null;
  totalDuration: number | null;
  type: string | null;
  vocationalName: string | null;
  subVocationalName: string | null;
}

export interface PaketProgramItem {
  id: string; // paketPelatihanProgramId
  programId: string;
  kelas: number;
  kelasRomawi: string;
  namaProgramLengkap: string;
  tglMulaiPelatihan: string | null;
  sabtuMasuk: boolean;
  lokasi: LokasiProgram;
  program: ProgramDetail;
}

export interface PaketPelatihanItem {
  id: string;
  tahun: number;
  batch: number;
  batchRomawi: string;
  namaPaket: string;
  jenisPelatihan: {
    id: string;
    jenisPelatihan: string;
  };
  tglMulaiDaftarUlang: string | null;
  tglAkhirDaftarUlang: string | null;
  statusDaftarUlang: "BELUM_DIBUKA" | "DIBUKA" | "DITUTUP";
  isDaftarUlangAktif: boolean;
  tglMulaiPelatihan: string | null;
  jamPelatihanPerHari: number | null;
  sabtuMasuk: boolean;
  membutuhkanAssesment: boolean;
  assesmentWajib: boolean;
  formatFileAssesment: string;
  totalProgram: number;
  programs: PaketProgramItem[];
}

export interface WilayahItem {
  kode: string;
  nama: string;
}

export type JenisBerkas =
  | "IJAZAH"
  | "ASSESMEN"
  | "FORMULIR_PENDAFTARAN"
  | "SCREENSHOT_INSTAGRAM";

export interface SubmissionSuccessResult {
  nomorBukti: string;
  nama: string;
  namaPaket: string;
  namaProgramLengkap: string;
  namaLokasi: string;
  createdAtWib: string;
}
