# Aplikasi Pendaftaran Ulang Pelatihan BPVP

Aplikasi web terpisah (*mobile-first*) untuk pendaftaran ulang peserta pelatihan BPVP. Terintegrasi dengan API publik **SIMPEL-BPVP** untuk daftar batch, program, lokasi, serta aturan berkas asesmen.

## Fitur Utama

- **Alur 5 Langkah:** Pengumuman → 1. Pilih Pelatihan → 2. Data Diri → 3. Upload Berkas → Selesai.
- **Integrasi SIMPEL-BPVP:** Mengambil batch aktif (`?aktifDaftarUlang=true`) dan memverifikasi ulang status aktif, program, dan aturan asesmen di sisi server saat submit.
- **Data Wilayah Kemendagri:** Menggunakan dataset lokal (`idn-area-data`) melalui endpoint internal `/api/wilayah`.
- **Pembacaan KTP (Saat Ini Nonaktif):** Antarmuka `KtpExtractor` dan komponen unggah sudah disiapkan dalam status *disabled* (`KTP_OCR_ENABLED="false"`).
- **Keamanan & Perlindungan Submit:** Validasi PDF di klien & server (ekstensi, MIME, magic bytes `%PDF-`, maks. 1 MB), rate limiting atomik (IP, sesi `httpOnly`, dan `HMAC(NIK + paketId)`), `Idempotency-Key`, dan *unique constraint* database pada `(nik, paket_id)`.

## Cara Menjalankan

1. Salin `.env.example` menjadi `.env` dan isi variabel yang diperlukan:
   ```bash
   cp .env.example .env
   ```
2. Pasang dependensi dan generate Prisma Client:
   ```bash
   npm install
   npx prisma generate
   ```
3. Jalankan migrasi database PostgreSQL (untuk mode `SUBMISSION_TARGET="local"`):
   ```bash
   npx prisma migrate dev --name init
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3005`.

### Pengembangan Tanpa Server SIMPEL-BPVP

Untuk pengembangan lokal tanpa menjalankan server SIMPEL-BPVP, set di `.env`:
```env
USE_MOCK_API="true"
```
> **Catatan:** Mock otomatis dinonaktifkan saat `NODE_ENV="production"`.

## Catatan Konfigurasi & Keamanan

- **`EXTERNAL_API_KEY` & `KTP_OCR_API_KEY`**: Hanya digunakan di sisi server (Route Handlers) dan tidak pernah dikirim ke browser.
- **`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`**: Variabel berawalan `NEXT_PUBLIC_` terlihat di browser. Pastikan API key Google Maps dibatasi (*restrict*) per **HTTP referrer / domain** dan per **API yang diizinkan** di Google Cloud Console.
- **Timezone `statusDaftarUlang` di SIMPEL-BPVP**: Saat ini SIMPEL-BPVP menghitung `statusDaftarUlang` berdasarkan tanggal **UTC** (di WIB pergantian hari terjadi pukul 07.00 WIB). Aplikasi ini tidak menghitung ulang status secara diam-diam. **Usulan perbaikan di SIMPEL-BPVP:** gunakan zona waktu `Asia/Jakarta` saat membandingkan `tglMulaiDaftarUlang` dan `tglAkhirDaftarUlang`.

## API Pengambilan Data Peserta (untuk SIMPEL-BPVP)

Aplikasi ini menyediakan endpoint untuk mengambil data peserta yang sudah mendaftar ulang berdasarkan paket dan program pelatihan:

### 1. Ambil Daftar Peserta

```http
GET /api/public/peserta?paketId={paketId}&paketPelatihanProgramId={programLinkId}
```

- **Header (wajib jika `EXTERNAL_API_KEY` diisi):** `x-api-key: <EXTERNAL_API_KEY>` atau `Authorization: Bearer <EXTERNAL_API_KEY>`
- **Query Parameters (opsional):**
  - `paketId`: filter berdasarkan ID paket pelatihan
  - `paketPelatihanProgramId`: filter berdasarkan `programs[i].id`
  - `nik`: filter berdasarkan NIK persis
  - `q`: pencarian berdasarkan nama, NIK, atau email
  - `page` (default `1`), `limit` (default `50`, maks. `200`)
- **Format Tanggal pada Response:** `DD/MM/YYYY` untuk `tanggalLahir`, `DD/MM/YYYY HH:mm:ss WIB` untuk `createdAt` dan `waktuPersetujuan`.

### 2. Unduh / Pratinjau Berkas Peserta

```http
GET /api/public/peserta/files/{fileId}
```

- **Header (wajib jika `EXTERNAL_API_KEY` diisi):** `x-api-key: <EXTERNAL_API_KEY>` atau `Authorization: Bearer <EXTERNAL_API_KEY>`

---

## Usulan Kontrak API `POST` di SIMPEL-BPVP (untuk `SUBMISSION_TARGET="simpel"`)

Saat penyimpanan dipindahkan ke SIMPEL-BPVP, disarankan menambahkan endpoint berikut di SIMPEL-BPVP:

```http
POST /api/public/pendaftaran-ulang
```

- **Header:**
  - `x-api-key: <EXTERNAL_API_KEY>` (atau `Authorization: Bearer <EXTERNAL_API_KEY>`)
  - `Idempotency-Key: <uuid>` (wajib didukung oleh SIMPEL agar pengiriman ulang tidak membuat duplikat)
- **Content-Type:** `multipart/form-data`
  - `payload` (JSON string):
    - `paketId`, `paketPelatihanProgramId`, `waktuPersetujuan` (ISO-8601)
    - `dataDiri`: `nik` (16 digit string), `nama` (UPPERCASE), `tempatLahir` (UPPERCASE), `tanggalLahir` (`YYYY-MM-DD`), `jenisKelamin` (`LAKI-LAKI` | `PEREMPUAN`), `alamatKtp`, `pendidikanTerakhir`, `provinsiKode`, `provinsiNama`, `kabupatenKode`, `kabupatenNama`, `kecamatanKode`, `kecamatanNama`, `kelurahanKode`, `kelurahanNama`, `noWhatsapp` (`628...`), `noDarurat` (`628...`), `email` (lowercase)
  - **File (masing-masing PDF maks. 1 MB):**
    - `ijazah` (wajib)
    - `assesmen` (wajib jika `assesmentWajib === true`, opsional jika `membutuhkanAssesment === true && !assesmentWajib`)
    - `formulirPendaftaran` (wajib)
    - `screenshotInstagram` (wajib)
- **Respons Sukses (`201 Created` / `200 OK` untuk idempotent replay):**
  ```json
  {
    "success": true,
    "data": {
      "nomorBukti": "DU-20261204-A1B2C3",
      "nama": "BUDI SANTOSO",
      "namaPaket": "PBK - Batch I (2026)",
      "namaProgramLengkap": "Pembuatan Roti dan Kue I",
      "namaLokasi": "BPVP Banda Aceh",
      "createdAtWib": "04 Desember 2026, 11:45:00 WIB"
    }
  }
  ```
- **Respons Error:** `400` (validasi), `401` (API key tidak valid), `409` (duplikat `NIK + paketId`), `429` (rate limit + header `Retry-After`).
