// Laporan kesiapan mode pembayaran untuk panel admin. HANYA berisi status ya/tidak dan petunjuk;
// tidak pernah mengembalikan nilai rahasia (kata sandi, kunci, token).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pakaiSupabase, penyediaAktif } from './toko';

export interface CekKonfigurasi {
  kunci: string;
  label: string;
  siap: boolean;
  /** Wajib untuk mode saat ini (produksi atau mode manual). Bila tidak wajib dan belum siap, tampil netral. */
  perlu: boolean;
  petunjuk: string;
}

export interface LaporanKonfigurasi {
  penyedia: ReturnType<typeof penyediaAktif>;
  produksi: boolean;
  siapTerimaBayar: boolean;
  cek: CekKonfigurasi[];
}

// Berkas QRIS dicek lewat permintaan HEAD ke situs sendiri (akurat juga di hosting serverless tempat folder public
// tidak ada di sistem berkas fungsi); bila gagal, jatuh ke pemeriksaan berkas lokal.
async function qrisTersedia(origin: string): Promise<boolean> {
  try {
    const res = await fetch(`${origin}/qris-statis.png`, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(3000) });
    if (res.ok) return true;
  } catch {
    // diabaikan: coba pemeriksaan berkas lokal
  }
  return existsSync(join(process.cwd(), 'public', 'qris-statis.png'));
}

export async function periksaKonfigurasi(origin: string): Promise<LaporanKonfigurasi> {
  const produksi = process.env.NODE_ENV === 'production';
  const manual = (process.env.PAYMENT_PROVIDER || '').trim() === 'manual';
  const adaQris = manual ? await qrisTersedia(origin) : false;
  const adaSupabase = pakaiSupabase();
  const adaRahasia = (process.env.ENTITLEMENT_SECRET || '').length >= 16;
  const penyedia = penyediaAktif();
  const wajibManual = produksi || manual;

  const cek: CekKonfigurasi[] = [
    {
      kunci: 'provider',
      label: 'PAYMENT_PROVIDER = manual',
      siap: manual,
      perlu: produksi,
      petunjuk: 'Isi PAYMENT_PROVIDER=manual di .env.local (atau variabel lingkungan hosting), lalu mulai ulang server.',
    },
    {
      kunci: 'qrisAktif',
      label: 'QRIS_MANUAL_AKTIF = true',
      siap: process.env.QRIS_MANUAL_AKTIF === 'true',
      perlu: wajibManual,
      petunjuk: 'Isi QRIS_MANUAL_AKTIF=true HANYA setelah QRIS merchant asli terpasang dan sudah dites scan dengan aplikasi bank atau e-wallet.',
    },
    {
      kunci: 'qrisFile',
      label: 'Berkas public/qris-statis.png',
      siap: adaQris,
      perlu: manual,
      petunjuk: 'Taruh gambar QRIS merchant ASLI milikmu di folder public dengan nama qris-statis.png. Berkas ini tidak diperiksa isinya, jadi pastikan sendiri dengan scan.',
    },
    {
      kunci: 'supabase',
      label: 'SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY',
      siap: adaSupabase,
      perlu: produksi,
      petunjuk: 'Isi keduanya dan jalankan supabase/skema.sql di SQL Editor. Di produksi, pesanan wajib disimpan di Supabase agar tidak hilang saat server restart.',
    },
    {
      kunci: 'rahasia',
      label: 'ENTITLEMENT_SECRET (minimal 16 karakter)',
      siap: adaRahasia,
      perlu: produksi,
      petunjuk: 'Tanpa ini token hak akses tidak bisa dibuat di produksi, sehingga pembeli tidak bisa mengunduh walau sudah dibayar.',
    },
  ];

  const siapTerimaBayar = penyedia === 'manual' && adaQris && (!produksi || (adaSupabase && adaRahasia));
  return { penyedia, produksi, siapTerimaBayar, cek };
}
