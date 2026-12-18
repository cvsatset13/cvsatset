# Panduan Uji Produksi — CVSatSet

Dokumen ini adalah checklist langkah demi langkah untuk memastikan CVSatSet siap
dileuncurkan ke produksi dengan pembayaran manual QRIS.

Penting: lakukan uji ini di environment produksi (atau staging yang mirror produksi)
SEBELUM trafik nyala.

---

## Fase 1: Konfigurasi Variabel Lingkungan

Isi semua variabel berikut di dashboard hosting (Vercel → Project Settings → Environment Variables):

| Variabel | Nilai Contoh | Keterangan |
|----------|--------------|------------|
| `NEXT_PUBLIC_SITE_URL` | `https://cvsatset.com` | Tanpa garis miring di akhir |
| `PAYMENT_PROVIDER` | `manual` | Wajib di produksi |
| `QRIS_MANUAL_AKTIF` | `true` | Hanya nyalakan setelah QRIS asli terpasang |
| `NEXT_PUBLIC_WA_ADMIN` | `6281234567890` | Opsional |
| `ADMIN_PASSWORD` | `SandiPanjangUnik123` | Minimal 8 karakter |
| `ENTITLEMENT_SECRET` | `a1b2c3...` (64 hex) | Hasil `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `SUPABASE_URL` | `https://ref.supabase.co` | Wajib di produksi |
| `SUPABASE_SERVICE_ROLE_KEY` | `sua-kunci-service-role` | Tidak dikirim ke browser |
| `CSP_ENFORCE` | `false` (awal), lalu `true` | Mulai report-only, ubah ke true setelah uji bersih |

Simpan file `.env.production.example` sebagai referensi, tapi **jangan commit** ke Git.


---

## Fase 2: Supabase

1. Buka project Supabase di dashboard.
2. Buka **SQL Editor → New query**.
3. Tempel isi file `supabase/skema.sql` lalu klik **Run**.
4. Verifikasi tabel `pesanan` dan `event` sudah dibuat.
5. Pastikan `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` terisi di hosting.

---

## Fase 3: QRIS Merchant


---

## Fase 4: Uji End-to-End Pembayaran Manual

### 4.1. Buat pesanan sebagai pembeli

1. Buka halaman utama situs produksi.
2. Klik **"Lihat harga & beli"** atau buka `/paket`.
3. Pilih paket (mis. **CV Express Rp5.000** atau **Siap Melamar Rp9.900**).
4. Klik **"Buat pesanan & tampilkan QRIS"**.
5. Periksa:
   - Nominal total sesuai harga paket (+ kode unik 1–99 rupiah untuk manual).
   - Kartu QRIS ditampilkan dengan nomor referensi (format `CVS-XXXXX-XXXXX-XXXXX-XXXXX`).
   - Simpan nomor referensi ini.

### 4.2. Simulasi pembayaran pembeli

1. Transfer nominal total ke QRIS merchant yang ditampilkan.
2. Di halaman pembayaran, isi **catatan** (mis. nama pengirim) dan kirim konfirmasi.
3. Periksa status berubah menunggu → konfirmasi terkirim.

### 4.3. Admin menyetujui pembayaran

1. Buka `/admin` di situs produksi.
2. Masuk dengan `ADMIN_PASSWORD`.
3. Verifikasi:
   - Penyedia pembayaran aktif: `manual`.
   - Konfigurasi: semua centang hijau (`siapTerimaBayar = true`).
   - Ada pesanan dengan status **Menunggu** dan catatan pembeli.
4. Klik **Setujui (terima pembayaran)** pada pesanan tersebut.
5. Periksa status berubah menjadi **Berhasil**.

### 4.4. Pembeli mengaktifkan akses & mengunduh

1. Kembali ke halaman pembayaran atau buka `/unduh`.
2. Masukkan nomor referensi pesanan untuk **Pulihkan akses**.
3. Periksa:
   - Token hak akses dibuat dan disimpan di browser.
   - Masa berlaku 7 hari sejak persetujuan.
4. Buat atau muat CV di editor (`/buat`).
5. Buka `/unduh`, klik **Unduh PDF CV**.
6. Periksa PDF hasil unduhan:
   - **Tidak ada watermark** "PREVIEW - BELUM LUNAS".
   - Teks dapat diseleksi.
   - Nama berkas mengikuti identitas CV.

### 4.5. Uji batas waktu akses (7 hari)

1. Setelah admin setujui, catat waktu persetujuan.
2. Akses berakhir tepat 7 hari kemudian.
3. Setelah berakhir, coba unduh lagi → harus mendapatkan pesan masa akses habis dan opsi buat pesanan baru.

1. Siapkan file `public/qris-statis.png` yang berisi QRIS merchant **ASLI** milik Anda.
2. Buka aplikasi bank atau e-wallet (GoPay, OVO, Dana, ShopeePay, dll.).
3. Scan QRIS tersebut dan verifikasi nominal bisa dikirim ke merchant Anda.

---

## Fase 5: Uji Keamanan & Header

1. Buka browser DevTools → Console.
2. Buka semua halaman publik (`/`, `/buat`, `/paket`, `/unduh`, `/admin`).
3. Pastikan **tidak ada pelanggaran CSP** (Content Security Policy) di console.
4. Buka tab Network pada salah satu respons, periksa header:
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: SAMEORIGIN`
   - `Strict-Transport-Security` (hanya via HTTPS)
   - `Content-Security-Policy` atau `Content-Security-Policy-Report-Only`
5. Jika console bersih, ubah `CSP_ENFORCE=true` dan build ulang.

---

## Fase 6: SEO & Sitemap

1. Pastikan `NEXT_PUBLIC_SITE_URL` diisi di produksi.
2. Buka `https://domain-produksi-anda.com/robots.txt` — harus menampilkan aturan dan sitemap.
3. Buka `https://domain-produksi-anda.com/sitemap.xml` — harus mencantumkan URL publik (`/`, `/buat`, `/paket`) dengan domain yang benar.
4. Halaman `/admin`, `/bayar`, `/unduh` harus **tidak terindeks** (meta noindex).

---

## Fase 7: Go Live

Jika semua uji di atas lolos:

1. [ ] `CSP_ENFORCE` diubah ke `true`.
2. [ ] Build ulang dan deploy ke produksi.
3. [ ] Matikan mode simulasi jika masih aktif (`PAYMENT_PROVIDER=manual`, `QRIS_MANUAL_AKTIF=true`).
4. [ ] Pantau log admin dan pesanan selama 24 jam pertama.
5. [ ] Simpan cadangan `.env` dan `ENTITLEMENT_SECRET` di tempat aman.

---

## Troubleshooting Cepat

| Gejala | Penyebab Kemungkinan | Solusi |
|--------|----------------------|--------|
| Pembayaran dinonaktifkan di production | `PAYMENT_PROVIDER` belum `manual` atau `QRIS_MANUAL_AKTIF` belum `true` | Isi keduanya dengan benar dan redeploy |
| Token akses tidak dibuat / undugh gagal | `ENTITLEMENT_SECRET` kosong atau < 16 karakter | Isi dengan string acak ≥ 16 karakter |
| Pesanan hilang setelah refresh/server restart | Supabase belum dikonfigurasi | Isi `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, jalankan `supabase/skema.sql` |
| Tidak bisa masuk /admin | `ADMIN_PASSWORD` kosong atau < 8 karakter | Isi dengan sandi panjang unik |
| CSP pelanggaran di console | `CSP_ENFORCE=true` terlalu awal | Kembalikan ke `false`, perbaiki pelanggaran, lalu nyalakan lagi |
| Rate limit terlalu cepat (Vercel multi-instance) | Rate limiter in-memory per-instance | Aktifkan `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` |

4. Jika scan berhasil, set `QRIS_MANUAL_AKTIF=true` di environment produksi.
5. Build ulang aplikasi (`next build`) dan deploy.
