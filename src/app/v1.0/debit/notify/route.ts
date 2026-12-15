// Penampung SEMENTARA untuk Finish Notify DANA (path wajib standar SNAP: /v1.0/debit/notify).
// Tujuannya hanya agar alamat ini hidup dan menjawab 200 saat didaftarkan/diuji di Merchant Portal.
// BELUM memverifikasi tanda tangan (X-SIGNATURE) dan TIDAK mengubah status pesanan apa pun, jadi
// pemberitahuan palsu pun tidak berdampak apa-apa. Verifikasi dan pemrosesan ditambahkan pada tahap adaptor DANA.
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ ok: true, layanan: 'DANA Finish Notify (sementara, belum memproses apa pun)' });
}

export async function POST(req: Request) {
  // Isi permintaan sengaja tidak dicatat (bisa memuat data pembayaran); hanya ukurannya.
  const isi = await req.text().catch(() => '');
  console.log(`[dana-notify] diterima (belum diverifikasi, diabaikan). ukuran tubuh: ${isi.length} byte`);
  return NextResponse.json({ responseCode: '2005600', responseMessage: 'Successful' });
}
