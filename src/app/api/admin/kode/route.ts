// Panel admin: lihat pesanan (GET) dan setujui/tolak pembayaran manual (POST).
// Autentikasi memakai kata sandi dari environment (header x-admin-password).
import { NextRequest, NextResponse } from 'next/server';
import { createHash, timingSafeEqual } from 'node:crypto';
import { GalatToko, daftarPesanan, penyediaAktif, ubahStatus, StatusPesanan } from '@/lib/toko';
import { periksaKonfigurasi } from '@/lib/konfigurasiBayar';
import { batasi, ipKlien, sisaBlokir, tolakLaju } from '@/lib/batasLaju';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function sandiBenar(masukan: string | null): boolean {
  const benar = process.env.ADMIN_PASSWORD || '';
  if (benar.length < 8 || !masukan) return false;
  // Bandingkan hash agar panjang selalu sama dan waktu perbandingan konstan.
  const a = createHash('sha256').update(masukan).digest();
  const b = createHash('sha256').update(benar).digest();
  return timingSafeEqual(a, b);
}

async function tolakAkses() {
  // Perlambat tebakan sandi berulang.
  await new Promise((r) => setTimeout(r, 700));
  return NextResponse.json({ error: 'Kata sandi salah atau panel belum dikonfigurasi (ADMIN_PASSWORD minimal 8 karakter).' }, { status: 401 });
}

// Batas percobaan: 8 sandi salah per 15 menit per IP, lalu diblokir sementara (sandi benar pun ditolak selama blokir).
const MAKS_GAGAL = 8;
const JENDELA_GAGAL = 900;

async function periksaAdmin(req: NextRequest): Promise<NextResponse | null> {
  const ip = ipKlien(req);
  const sisa = await sisaBlokir(`admin-gagal:${ip}`, MAKS_GAGAL);
  if (sisa > 0) return tolakLaju(sisa, 'Terlalu banyak percobaan sandi. Coba lagi beberapa menit lagi.');
  if (sandiBenar(req.headers.get('x-admin-password'))) return null;
  await batasi(`admin-gagal:${ip}`, MAKS_GAGAL, JENDELA_GAGAL);
  return tolakAkses();
}

export async function GET(req: NextRequest) {
  const ditolak = await periksaAdmin(req);
  if (ditolak) return ditolak;
  // Laporan kesiapan dihitung lebih dulu agar tetap tampil walau penyimpanan transaksi bermasalah.
  const konfigurasi = await periksaKonfigurasi(req.nextUrl.origin);
  try {
    const daftar = await daftarPesanan();
    return NextResponse.json({ penyedia: penyediaAktif(), konfigurasi, pesanan: daftar });
  } catch (e) {
    if (e instanceof GalatToko) {
      return NextResponse.json({
        penyedia: penyediaAktif(),
        konfigurasi,
        pesanan: [],
        peringatan: 'Daftar pesanan tidak bisa dimuat karena penyimpanan transaksi bermasalah. Periksa SUPABASE_URL, kunci service role, dan apakah supabase/skema.sql sudah dijalankan.',
      });
    }
    throw e;
  }
}

export async function POST(req: NextRequest) {
  const ditolak = await periksaAdmin(req);
  if (ditolak) return ditolak;
  let body: { id?: string; aksi?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  const aksi = body.aksi;
  if (aksi !== 'setujui' && aksi !== 'tolak') {
    return NextResponse.json({ error: 'Aksi tidak dikenal.' }, { status: 400 });
  }
  try {
    // Persetujuan idempoten: pesanan yang sudah berhasil tidak berubah lagi, dan pesanan berhasil tidak bisa ditolak.
    const p =
      aksi === 'setujui'
        ? await ubahStatus(body.id || '', 'berhasil' as StatusPesanan, ['menunggu', 'kedaluwarsa'])
        : await ubahStatus(body.id || '', 'gagal' as StatusPesanan, ['menunggu']);
    if (!p) return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    return NextResponse.json({ id: p.id, status: p.status });
  } catch (e) {
    if (e instanceof GalatToko) return NextResponse.json({ error: 'Penyimpanan transaksi bermasalah.' }, { status: 503 });
    throw e;
  }
}
