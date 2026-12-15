// Buat pesanan baru (POST) dan cek status pesanan (GET).
// Nominal SELALU ditentukan server dari paket; nilai dari browser tidak dipercaya.
import { NextRequest, NextResponse } from 'next/server';
import { PAKET, PaketId } from '@/lib/tipe';
import { GalatToko, ambilPesanan, buatPesanan, penyediaAktif } from '@/lib/toko';
import { batasi, ipKlien, tolakLaju } from '@/lib/batasLaju';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function tanggapiGalat(e: unknown) {
  if (e instanceof GalatToko) {
    return NextResponse.json({ error: 'Sistem pesanan sedang bermasalah. Coba lagi sebentar lagi.', kode: 'penyimpanan' }, { status: 503 });
  }
  console.error('[pembayaran] galat tak terduga:', e);
  return NextResponse.json({ error: 'Terjadi kesalahan di server.' }, { status: 500 });
}

export async function POST(req: NextRequest) {
  // Membuat pesanan menulis ke database: batasi per IP (15 pesanan per 10 menit sudah sangat longgar untuk pembeli sungguhan).
  const laju = await batasi(`pesanan-baru:${ipKlien(req)}`, 15, 600);
  if (!laju.ok) return tolakLaju(laju.ulangiDetik, 'Terlalu banyak pesanan dalam waktu singkat. Coba lagi beberapa menit lagi.');

  let body: { paket?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  const paket = PAKET[body.paket as PaketId];
  if (!paket || !paket.aktif) {
    return NextResponse.json({ error: 'Paket tidak tersedia.' }, { status: 400 });
  }

  const penyedia = penyediaAktif();
  if (penyedia === 'tidak_dikonfigurasi') {
    return NextResponse.json(
      { error: 'Pembayaran belum dikonfigurasi. Silakan hubungi pemilik situs.', kode: 'belum_dikonfigurasi' },
      { status: 503 }
    );
  }

  try {
    const pesanan = await buatPesanan(paket.id, paket.harga, penyedia);
    return NextResponse.json({
      id: pesanan.id,
      paket: pesanan.paket,
      jumlah: pesanan.jumlah,
      status: pesanan.status,
      penyedia,
      kedaluwarsa: pesanan.kedaluwarsa,
    });
  } catch (e) {
    return tanggapiGalat(e);
  }
}

export async function GET(req: NextRequest) {
  // Halaman bayar mengecek status berkala; 120 per menit per IP cukup untuk beberapa tab sekaligus.
  const laju = await batasi(`pesanan-status:${ipKlien(req)}`, 120, 60);
  if (!laju.ok) return tolakLaju(laju.ulangiDetik);

  const id = req.nextUrl.searchParams.get('id') || '';
  try {
    const pesanan = await ambilPesanan(id);
    if (!pesanan) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({
      id: pesanan.id,
      paket: pesanan.paket,
      jumlah: pesanan.jumlah,
      status: pesanan.status,
      penyedia: pesanan.penyedia,
      kedaluwarsa: pesanan.kedaluwarsa,
      catatan: pesanan.catatan ?? '',
    });
  } catch (e) {
    return tanggapiGalat(e);
  }
}
