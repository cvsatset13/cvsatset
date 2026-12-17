// Aktivasi hak akses: hanya mengeluarkan token bila pesanan BERHASIL (terverifikasi di server).
// Idempoten — memanggil berulang untuk pesanan yang sama tidak menimbulkan efek samping.
// Juga dipakai untuk memulihkan akses di perangkat lain memakai nomor referensi pesanan.
import { NextRequest, NextResponse } from 'next/server';
import { GalatToko, ambilPesanan } from '@/lib/toko';
import { batasAkses, buatToken } from '@/lib/hakAkses';
import { batasi, ipKlien, tolakLaju } from '@/lib/batasLaju';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  // Nomor referensi 80-bit tidak bisa ditebak, tetapi tiap panggilan membaca database: batasi per IP.
  const laju = await batasi(`aktivasi:${ipKlien(req)}`, 30, 600);
  if (!laju.ok) return tolakLaju(laju.ulangiDetik);

  let body: { id?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  try {
    const pesanan = await ambilPesanan(body.id || '');
    if (!pesanan) {
      return NextResponse.json({ error: 'Nomor referensi tidak ditemukan.' }, { status: 404 });
    }
    if (pesanan.status !== 'berhasil') {
      // Status masih menunggu/gagal/kedaluwarsa: hak ekspor TIDAK dibuka.
      return NextResponse.json({ error: 'Pembayaran belum terverifikasi.', status: pesanan.status }, { status: 402 });
    }
    // Masa akses dihitung dari waktu pesanan disetujui (`diperbarui` tidak berubah lagi sesudah status berhasil),
    // jadi memanggil ulang atau memulihkan di perangkat lain tidak memperpanjangnya.
    const batas = batasAkses(pesanan.diperbarui);
    if (!Number.isFinite(batas)) {
      console.error('[aktivasi] waktu persetujuan pesanan tidak terbaca:', pesanan.id);
      return NextResponse.json({ error: 'Terjadi kesalahan di server.' }, { status: 500 });
    }
    if (batas <= Date.now()) {
      return NextResponse.json(
        { error: 'Masa akses pesanan ini sudah berakhir. Buat pesanan baru jika masih perlu mengunduh.', status: 'akses_berakhir', berakhirPada: new Date(batas).toISOString() },
        { status: 410 }
      );
    }
    const token = buatToken(pesanan.id, pesanan.paket, batas);
    return NextResponse.json({ token, paket: pesanan.paket, id: pesanan.id, berlakuSampai: new Date(batas).toISOString() });
  } catch (e) {
    if (e instanceof GalatToko) {
      return NextResponse.json({ error: 'Sistem pesanan sedang bermasalah. Coba lagi sebentar lagi.' }, { status: 503 });
    }
    console.error('[aktivasi] galat:', e);
    return NextResponse.json({ error: 'Terjadi kesalahan di server.' }, { status: 500 });
  }
}
