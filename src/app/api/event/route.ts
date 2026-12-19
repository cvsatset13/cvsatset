// Analitik anonim: hanya nama peristiwa. Tidak menerima/menyimpan isi CV atau data pribadi.
import { NextRequest, NextResponse } from 'next/server';
import { pakaiSupabase } from '@/lib/toko';
import { batasi, ipKlien } from '@/lib/batasLaju';

export const runtime = 'nodejs';

const DIIZINKANKAN = new Set([
  'kunjungan_landing',
  'klik_mulai_buat',
  'pilih_preset',
  'cv_mulai_diisi',
  'lihat_preview',
  'lihat_paket',
  'transaksi_dibuat',
  'pembayaran_berhasil',
  'pembayaran_gagal',
  'pembayaran_kedaluwarsa',
  'unduh_berhasil',
  'kembali_akses_cv',
]);

export async function POST(req: NextRequest) {
  // Tiap peristiwa menulis satu baris ke database: batasi agar tabel event tidak bisa dibanjiri.
  // Analitik bersifat best-effort, jadi yang melewati batas cukup diabaikan (tetap 200) tanpa mengganggu pengguna.
  const laju = await batasi(`event:${ipKlien(req)}`, 60, 60);
  if (!laju.ok) return NextResponse.json({ ok: true, dilewati: true });

  let body: { nama?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const nama = body.nama || '';
  if (!DIIZINKANKAN.has(nama)) return NextResponse.json({ ok: false }, { status: 400 });

  if (pakaiSupabase()) {
    try {
      const base = process.env.SUPABASE_URL!.replace(/\/$/, '');
      await fetch(`${base}/rest/v1/event`, {
        method: 'POST',
        headers: {
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
          ...(process.env.SUPABASE_SERVICE_ROLE_KEY!.startsWith('eyJ') ? { authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}` } : {}),
          'content-type': 'application/json',
        },
        body: JSON.stringify({ nama }),
      });
    } catch (e) {
      console.error('[event] gagal menyimpan:', e);
    }
  }
  return NextResponse.json({ ok: true });
}
