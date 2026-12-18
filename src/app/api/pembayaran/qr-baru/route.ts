// Minta QR dinamis baru untuk pesanan iPaymu yang QR-nya sudah habis masa berlakunya (5 menit).
// Pesanan sendiri berlaku 1 jam. Nominal tetap dari server (pesanan.jumlah); browser hanya mengirim ID pesanan.
import { NextRequest, NextResponse } from 'next/server';
import { GalatToko, ambilPesanan } from '@/lib/toko';
import { infoBayarPublik, siapkanQr, tanggapiGalatQr } from '@/lib/qrisPesanan';
import { batasi, ipKlien, tolakLaju } from '@/lib/batasLaju';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  // Tiap QR baru = satu transaksi di iPaymu: batasi per IP (selain batas per pesanan di siapkanQr).
  const laju = await batasi(`qr-baru:${ipKlien(req)}`, 20, 600);
  if (!laju.ok) return tolakLaju(laju.ulangiDetik);

  let body: { id?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }

  try {
    const pesanan = await ambilPesanan(typeof body.id === 'string' ? body.id : '');
    if (!pesanan) return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    if (pesanan.penyedia !== 'ipaymu') {
      return NextResponse.json({ error: 'Pesanan ini tidak memakai QR dinamis.' }, { status: 400 });
    }

    // Pesanan sudah berhasil/kedaluwarsa/dibatalkan: tidak ada QR baru, cukup kembalikan keadaan terkini.
    if (pesanan.status !== 'menunggu') {
      return NextResponse.json({ id: pesanan.id, status: pesanan.status, kedaluwarsa: pesanan.kedaluwarsa });
    }

    // QR sekarang masih hidup: jangan buat transaksi baru (mencegah klik ganda). Kembalikan QR yang ada.
    const habis = pesanan.info_bayar?.kedaluwarsa ? new Date(pesanan.info_bayar.kedaluwarsa).getTime() : 0;
    if (pesanan.info_bayar && habis > Date.now()) {
      return NextResponse.json({
        id: pesanan.id,
        status: pesanan.status,
        kedaluwarsa: pesanan.kedaluwarsa,
        bayar: infoBayarPublik(pesanan),
      });
    }

    const baru = await siapkanQr(pesanan, req.nextUrl.origin);
    return NextResponse.json({
      id: baru.id,
      status: baru.status,
      kedaluwarsa: baru.kedaluwarsa,
      ...(baru.status === 'menunggu' ? { bayar: infoBayarPublik(baru) } : {}),
    });
  } catch (e) {
    const galatQr = tanggapiGalatQr(e);
    if (galatQr) return galatQr;
    if (e instanceof GalatToko) {
      return NextResponse.json({ error: 'Sistem pesanan sedang bermasalah. Coba lagi sebentar lagi.', kode: 'penyimpanan' }, { status: 503 });
    }
    console.error('[qr-baru] galat tak terduga:', e);
    return NextResponse.json({ error: 'Terjadi kesalahan di server.' }, { status: 500 });
  }
}
