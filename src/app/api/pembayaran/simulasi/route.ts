// Simulasi pembayaran — HANYA untuk lingkungan pengembangan/pengujian.
// Tidak pernah aktif di produksi dan tidak dianggap sebagai bukti integrasi gateway nyata.
import { NextRequest, NextResponse } from 'next/server';
import { GalatToko, penyediaAktif, ubahStatus, StatusPesanan } from '@/lib/toko';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production' || penyediaAktif() !== 'simulasi') {
    return NextResponse.json({ error: 'Simulasi tidak tersedia.' }, { status: 403 });
  }
  let body: { id?: string; hasil?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  const hasil = body.hasil as StatusPesanan;
  if (!['berhasil', 'gagal', 'kedaluwarsa'].includes(hasil)) {
    return NextResponse.json({ error: 'Hasil simulasi tidak dikenal.' }, { status: 400 });
  }
  try {
    // Hanya pesanan yang masih menunggu yang dapat disimulasikan.
    const p = await ubahStatus(body.id || '', hasil, ['menunggu']);
    if (!p) return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    return NextResponse.json({ id: p.id, status: p.status });
  } catch (e) {
    if (e instanceof GalatToko) return NextResponse.json({ error: 'Penyimpanan bermasalah.' }, { status: 503 });
    throw e;
  }
}
