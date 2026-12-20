# Panduan Uji Produksi — CVSatSet

Dokumen ini adalah checklist langkah demi langkah untuk memastikan CVSatSet siap
dileuncurkan ke produksi dengan pembayaran QRIS (manual, atau QRIS dinamis lewat iPaymu; uji iPaymu ada di Fase 4B).

Penting: lakukan uji ini di environment produksi (atau staging yang mirror produksi)
SEBELUM trafik nyala.

---

## Fase 1: Konfigurasi Variabel Lingkungan

Isi semua variabel berikut di dashboard hosting (Vercel → Project Settings → Environment Variables):

| Variabel | Nilai Contoh | Keterangan |
|----------|--------------|------------|
| `NEXT_PUBLIC_SITE_URL` | `https://cvsatset.com` | Tanpa garis miring di akhir |
| `PAYMENT_PROVIDER` | `manual` atau `ipaymu` | Wajib di produksi. Biarkan `manual` sampai uji iPaymu (Fase 4B) lulus |
| `IPAYMU_ENV` | `sandbox` atau `production` | Hanya untuk `ipaymu`. Sengaja tanpa nilai bawaan |
| `IPAYMU_VA` | `0000001234567890` | Nomor VA merchant (kunci verifikasi webhook). Beda untuk sandbox dan production |
| `IPAYMU_API_KEY` | `SANDBOX-...` | Rahasia server; jangan pakai awalan `NEXT_PUBLIC_` dan jangan ditempel ke chat |
| `IPAYMU_BASE_URL` | `https://relay.contoh.com/api/v2` | Opsional: relay ber-IP tetap untuk production |
| `QRIS_MANUAL_AKTIF` | `true` | Hanya nyalakan setelah QRIS asli terpasang |
| `NEXT_PUBLIC_KONTAK_EMAIL` | `fazafastudio@gmail.com` | Email kontak publik (Kontak, Refund, Syarat, Privasi, FAQ). Bila kosong, pakai bawaan di `src/lib/kontak.ts` |
| `NEXT_PUBLIC_WA_ADMIN` | `6285966189998` | Opsional; nomor WhatsApp admin untuk kontak dan konfirmasi bayar |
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
6. File `supabase/skema.sql` sekarang sudah mencakup grant izin untuk `service_role` (tabel `pesanan`, `event`, dan sequence) supaya server bisa menulis data pesanan tanpa galat 42501.

---

## Fase 3: QRIS Merchant (jalur manual)

1. Siapkan file `public/qris-statis.png` yang berisi QRIS merchant **ASLI** milik Anda.
2. Buka aplikasi bank atau e-wallet (GoPay, OVO, Dana, ShopeePay, dll.).
3. Scan QRIS tersebut dan verifikasi nominal bisa dikirim ke merchant Anda.
4. Jika scan berhasil, set `QRIS_MANUAL_AKTIF=true` di environment produksi.
5. Build ulang aplikasi (`next build`) dan deploy.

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

---

## Fase 4B: Uji iPaymu (QRIS dinamis)

QRIS dinamis membuat QR baru per pesanan dengan nominal terkunci. Pembayaran dikonfirmasi otomatis lewat webhook
(`/api/pembayaran/ipaymu/notify`), tanpa persetujuan admin. Jalur manual tetap ada sebagai cadangan.

### 4B.1. Siapkan akun iPaymu

1. Kredensial **sandbox** (VA dan API key) dari `sandbox.ipaymu.com/integration`. Kredensial production berbeda.
2. Production: cek status verifikasi akun, daftarkan domain situs di `my.ipaymu.com/domain` (review sampai 2 hari kerja).
3. Production: iPaymu menolak IP server yang belum terdaftar (`Invalid IP`). Vercel memakai IP keluar yang berubah-ubah,
   jadi daftarkan IP tetap relay di `my.ipaymu.com/ip` dan isi `IPAYMU_BASE_URL`. Webhook masuk tidak kena aturan ini.
4. Siapkan rekening untuk menarik saldo (tarik berkala, bukan per transaksi).

### 4B.2. Uji sandbox di Preview Deployment

1. Env Preview: `PAYMENT_PROVIDER=ipaymu`, `IPAYMU_ENV=sandbox`, `IPAYMU_VA`, `IPAYMU_API_KEY`, Supabase, `ADMIN_PASSWORD`, `ENTITLEMENT_SECRET`.
   Production tetap `manual`.
2. Matikan Deployment Protection untuk path webhook (atau pakai domain publik); kalau tidak, callback iPaymu ditolak 401 oleh Vercel.
3. Daftarkan `https://<url-preview>/api/pembayaran/ipaymu/notify` di `sandbox.ipaymu.com/integration/setting`, content type **JSON**.
4. Buka `/admin`: kartu kesiapan harus menampilkan **iPAYMU SANDBOX** dan semua pemeriksaan wajib hijau.
5. Buka `/bayar`, buat pesanan, bayar QR lewat simulasi sandbox iPaymu.
6. Periksa:
   - QR tampil dengan nominal sesuai harga paket (tanpa kode unik), hitung mundur 5 menit berjalan.
   - Halaman lanjut sendiri ke "Pembayaran berhasil" tanpa menekan apa pun.
   - Log Vercel memuat `[ipaymu-notify] tanda tangan sah; varian: ...` dan `[ipaymu-notify] pesanan berhasil ... fee ... paid_off ...`.
   - Admin menampilkan pesanan berstatus Berhasil dengan transaksi iPaymu.

Hal yang baru bisa dipastikan di sandbox (catat hasilnya):

- [ ] iPaymu menerima nama, telepon, dan email pembeli generik (`PEMBELI_UMUM` di `src/lib/ipaymu.ts`).
- [ ] Field QR di respons terbaca (log `[ipaymu] respons sandbox`); kalau yang ada hanya `Url`, tombol "Buka halaman pembayaran" yang tampil.
- [ ] Format timestamp WIB di request diterima.
- [ ] Varian tanda tangan callback yang cocok (lalu pangkas varian lain di `src/lib/ipaymuCallback.ts`).
- [ ] Callback sandbox membawa `amount` yang sama dengan harga paket.

### 4B.3. Uji ketahanan

1. **QR kedaluwarsa**: tunggu 5 menit tanpa membayar, tombol **Buat QR baru** muncul, lalu bayar QR baru dan pastikan berhasil.
2. **Webhook terlewat**: nonaktifkan callback di sandbox (atau salah ketik URL), bayar, lalu di `/admin` klik **Cek ulang ke iPaymu**.
   Pesanan harus disetujui.
3. **Muat ulang halaman** saat menunggu: QR yang sama tampil lagi.
4. **Idempoten**: kirim ulang callback yang sama; status tetap Berhasil dan tidak ada galat.
5. **Nominal/tanda tangan salah** (mis. lewat curl): webhook membalas 400 dan pesanan tidak berubah.

### 4B.4. Production

1. Ganti env production: `PAYMENT_PROVIDER=ipaymu`, `IPAYMU_ENV=production`, kredensial production, `NEXT_PUBLIC_SITE_URL` (https), `IPAYMU_BASE_URL` bila memakai relay.
2. Daftarkan URL webhook production di `my.ipaymu.com/integration/setting`, content type JSON.
3. `/admin` harus menampilkan **iPAYMU PRODUCTION, siap menerima pembayaran**.
4. Lakukan **satu transaksi nyata Rp5.000**. Periksa di log: `fee` dan `paid_off` (angka pasti yang kamu terima), serta waktu settlement di dashboard.
5. Tarik dana sekali untuk memastikan alurnya, lalu tarik berkala.
6. Rollback cepat: set `PAYMENT_PROVIDER=manual` dan deploy ulang. Biarkan `IPAYMU_*` tetap terisi supaya callback terlambat dari transaksi yang sudah berjalan tetap diproses.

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
| Pembeli melihat "Pembayaran sedang bermasalah" (iPaymu) | iPaymu menolak request (kredensial, IP, domain, atau data pembeli generik) | Lihat log `[ipaymu] ditolak:` untuk pesan iPaymu |
| `Invalid IP` / `Invalid Domain` di log | IP server atau domain belum terdaftar di iPaymu (production) | Daftarkan di `my.ipaymu.com/ip` dan `/domain`, atau pakai relay ber-IP tetap lewat `IPAYMU_BASE_URL` |
| `[ipaymu-notify] tanda tangan tidak sah` | `IPAYMU_VA` salah (sandbox vs production) atau format tanda tangan beda | Periksa VA dan `IPAYMU_ENV`; di sandbox log mencetak badan mentah untuk dibandingkan |
| Pembeli sudah bayar tapi belum aktif (iPaymu) | Webhook tidak sampai | Di `/admin` klik **Cek ulang ke iPaymu** pada pesanan itu |
