// Laporan kesiapan mode pembayaran untuk panel admin. HANYA berisi status ya/tidak dan petunjuk;
// tidak pernah mengembalikan nilai rahasia (kata sandi, kunci, token).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { lingkunganIpaymu, pakaiSupabase, penyediaAktif } from './toko';

export interface CekKonfigurasi {
  kunci: string;
  label: string;
  siap: boolean;
  /** Wajib untuk mode saat ini (produksi, mode manual, atau mode iPaymu). Bila tidak wajib dan belum siap, tampil netral. */
  perlu: boolean;
  petunjuk: string;
}

export interface LaporanKonfigurasi {
  penyedia: ReturnType<typeof penyediaAktif>;
  produksi: boolean;
  /** Lingkungan iPaymu yang aktif (null bila IPAYMU_ENV kosong atau tidak valid). */
  lingkungan: 'sandbox' | 'production' | null;
  /** iPaymu sandbox tidak memindahkan uang nyata, jadi tidak pernah dihitung "siap terima bayar". */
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
  const nilaiProvider = (process.env.PAYMENT_PROVIDER || '').trim();
  const manual = nilaiProvider === 'manual';
  const gateway = nilaiProvider === 'ipaymu';
  const lingkungan = lingkunganIpaymu();
  const adaQris = manual ? await qrisTersedia(origin) : false;
  const adaSupabase = pakaiSupabase();
  const adaRahasia = (process.env.ENTITLEMENT_SECRET || '').length >= 16;
  const penyedia = penyediaAktif();
  const wajibManual = !gateway && (produksi || manual);
  const gatewayProduksi = gateway && lingkungan === 'production';
  const adaKunciIpaymu = !!((process.env.IPAYMU_VA || '').trim() && (process.env.IPAYMU_API_KEY || '').trim());
  const alamatSitus = (process.env.NEXT_PUBLIC_SITE_URL || '').trim();

  const cek: CekKonfigurasi[] = [
    {
      kunci: 'provider',
      label: 'PAYMENT_PROVIDER = manual atau ipaymu',
      siap: manual || gateway,
      perlu: produksi,
      petunjuk: 'Isi PAYMENT_PROVIDER=manual (QRIS statis) atau ipaymu (QRIS dinamis) di .env.local atau variabel lingkungan hosting, lalu mulai ulang server.',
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
      kunci: 'ipaymuKunci',
      label: 'IPAYMU_VA dan IPAYMU_API_KEY',
      siap: adaKunciIpaymu,
      perlu: gateway,
      petunjuk: 'Isi dari my.ipaymu.com/integration (production) atau sandbox.ipaymu.com/integration (sandbox). Kredensial keduanya berbeda. Jangan pakai awalan NEXT_PUBLIC_.',
    },
    {
      kunci: 'ipaymuEnv',
      label: lingkungan ? `IPAYMU_ENV = ${lingkungan}` : 'IPAYMU_ENV = sandbox atau production',
      siap: lingkungan !== null,
      perlu: gateway,
      petunjuk: 'Isi IPAYMU_ENV=sandbox untuk uji, atau production untuk uang nyata. Sengaja tanpa nilai bawaan agar lupa mengisi tidak diam-diam memakai sandbox.',
    },
    {
      kunci: 'ipaymuSitus',
      label: 'NEXT_PUBLIC_SITE_URL (alamat webhook production, https)',
      siap: /^https:\/\//i.test(alamatSitus),
      perlu: gatewayProduksi,
      petunjuk: 'Isi alamat situs dengan https (mis. https://cvsatset.com). Domain ini harus sama dengan yang didaftarkan di my.ipaymu.com/domain.',
    },
    {
      kunci: 'ipaymuRelay',
      label: 'IPAYMU_BASE_URL (relay ber-IP tetap; perlu bila IP server belum terdaftar di iPaymu)',
      siap: !!(process.env.IPAYMU_BASE_URL || '').trim(),
      perlu: false,
      petunjuk: 'Production iPaymu menolak IP yang belum terdaftar (Invalid IP). Vercel memakai IP keluar yang berubah-ubah, jadi biasanya perlu relay ber-IP tetap.',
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

  const siapManual = penyedia === 'manual' && adaQris && (!produksi || (adaSupabase && adaRahasia));
  const siapGateway = penyedia === 'ipaymu' && lingkungan === 'production' && (!produksi || adaRahasia);
  // Tampilkan hanya pemeriksaan yang relevan untuk mode yang dipilih (manual tidak perlu kunci iPaymu, dan sebaliknya).
  const tampil = cek.filter((c) => (gateway ? !c.kunci.startsWith('qris') : !c.kunci.startsWith('ipaymu')));
  return { penyedia, produksi, lingkungan, siapTerimaBayar: siapManual || siapGateway, cek: tampil };
}
