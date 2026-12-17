// Aktivasi hak akses dari sisi browser. Dipakai halaman bayar dan banner akses agar aturannya sama.
// Verifikasi dan token selalu dari server; nilai di browser tidak dipercaya.
'use client';

import { HakAkses, muatHak, simpanHak, sisaHariAkses } from './penyimpanan';
import type { PaketId } from './tipe';

export const URUTAN_PAKET: Record<PaketId, number> = { express: 1, siap_melamar: 2, profesional: 3 };

export type HasilAktivasi = 'ok' | 'berakhir' | 'gagal';

export async function aktifkanPesanan(id: string): Promise<HasilAktivasi> {
  try {
    const res = await fetch('/api/aktivasi', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.status === 410) return 'berakhir';
    if (!res.ok) return 'gagal';
    const data = await res.json();
    // Jangan menurunkan hak yang masih berlaku. Hak yang sudah habis selalu boleh ditimpa pembelian baru.
    const lama = muatHak();
    if (lama && sisaHariAkses(lama) !== 0 && (URUTAN_PAKET[lama.paket as PaketId] ?? 0) > (URUTAN_PAKET[data.paket as PaketId] ?? 0)) return 'ok';
    const baru: HakAkses = {
      token: data.token,
      orderId: data.id,
      paket: data.paket,
      disimpanPada: new Date().toISOString(),
      ...(typeof data.berlakuSampai === 'string' ? { berlakuSampai: data.berlakuSampai } : {}),
    };
    simpanHak(baru);
    return 'ok';
  } catch {
    return 'gagal';
  }
}
