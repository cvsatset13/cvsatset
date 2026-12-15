// Konfirmasi pembeli ("Saya sudah bayar") pada mode pembayaran MANUAL.
// Ini HANYA menyimpan catatan (mis. nama pengirim) agar admin mudah mencocokkan mutasi.
// Status pesanan TIDAK berubah dan hak akses TIDAK dibuka — hanya persetujuan admin yang melakukannya.
import { NextRequest, NextResponse } from 'next/server';
import { GalatToko, simpanCatatan } from '@/lib/toko';
import { batasi, ipKlien, tolakLaju } from '@/lib/batasLaju';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const laju = await batasi(`konfirmasi:${ipKlien(req)}`, 20, 600);
  if (!laju.ok) return tolakLaju(laju.ulangiDetik);

  let body: { id?: string; catatan?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  try {
    const p = await simpanCatatan(body.id || '', typeof body.catatan === 'string' ? body.catatan : '');
    if (!p) return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    return NextResponse.json({ id: p.id, status: p.status, catatan: p.catatan ?? '' });
  } catch (e) {
    if (e instanceof GalatToko) {
      return NextResponse.json(
        { error: 'Catatan belum bisa disimpan. Pembayaran Anda tetap diproses — admin akan mencocokkan dari nominal dan waktu.' },
        { status: 503 }
      );
    }
    console.error('[konfirmasi] galat:', e);
    return NextResponse.json({ error: 'Terjadi kesalahan di server.' }, { status: 500 });
  }
}
