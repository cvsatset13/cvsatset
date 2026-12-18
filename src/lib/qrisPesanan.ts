// Penghubung pesanan <-> QRIS dinamis iPaymu (KHUSUS SERVER).
// Dipakai oleh POST /api/pembayaran (QR pertama) dan POST /api/pembayaran/qr-baru (QR berikutnya).
// QR dinamis iPaymu hanya hidup 5 menit, sedangkan pesanan berlaku 1 jam: satu pesanan bisa punya beberapa
// transaksi iPaymu (percobaan ke-1, ke-2, dst.). Nominal selalu dari server (pesanan.jumlah), bukan dari browser.
import { NextResponse } from 'next/server';
import { PAKET } from './tipe';
import { GalatIpaymu, buatTransaksiQris } from './ipaymu';
import { Pesanan, catatTransaksiGateway, lingkunganIpaymu } from './toko';

// Alamat webhook yang didaftarkan ke iPaymu pada tiap transaksi (route-nya dibuat di tahap webhook).
export const JALUR_WEBHOOK_IPAYMU = '/api/pembayaran/ipaymu/notify';

// Batas pembuatan QR per pesanan: 8 x 5 menit sudah melewati masa berlaku pesanan (1 jam), dan membatasi
// banyaknya transaksi iPaymu yang bisa dibuat dari satu pesanan.
export const MAKS_PERCOBAAN_QR = 8;

export class GalatBatasQr extends Error {}

// Production: pakai alamat situs yang ditetapkan (tepercaya, dan domainnya yang didaftarkan di iPaymu).
// Sandbox: pakai alamat permintaan, supaya uji di URL Vercel mana pun (preview atau production) memanggil balik ke URL itu.
function alamatDasarWebhook(origin: string): string {
  const tetap = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  if (lingkunganIpaymu() === 'production' && tetap) return tetap;
  return origin.replace(/\/+$/, '');
}

/**
 * Minta QR baru ke iPaymu untuk pesanan ini dan simpan datanya. Mengembalikan keadaan pesanan terkini.
 * Bila pesanan keburu berubah status (mis. webhook menyetujuinya), yang dikembalikan adalah keadaan terkini itu.
 */
export async function siapkanQr(pesanan: Pesanan, origin: string): Promise<Pesanan> {
  const percobaan = (pesanan.percobaan ?? 0) + 1;
  if (percobaan > MAKS_PERCOBAAN_QR) throw new GalatBatasQr('Batas pembuatan QR tercapai.');

  const hasil = await buatTransaksiQris({
    idPesanan: pesanan.id,
    percobaan,
    jumlah: pesanan.jumlah,
    namaProduk: PAKET[pesanan.paket].nama,
    notifyUrl: `${alamatDasarWebhook(origin)}${JALUR_WEBHOOK_IPAYMU}`,
  });

  // Transaksi QR sebelumnya disimpan di riwayat: pembeli bisa saja membayar QR lama (webhook terlewat) lalu meminta QR baru,
  // dan pengecekan ulang dari admin harus tetap menemukan pembayaran itu.
  const sebelumnya = [...(pesanan.info_bayar?.riwayat ?? []), ...(pesanan.ref_gateway ? [pesanan.ref_gateway] : [])];
  const riwayat = [...new Set(sebelumnya)].slice(-MAKS_PERCOBAAN_QR);

  const baru = await catatTransaksiGateway(pesanan.id, {
    metode: 'qris',
    ref_gateway: hasil.transaksiId,
    info_bayar: { ...hasil.info, ...(riwayat.length > 0 ? { riwayat } : {}) },
    percobaan,
  });
  if (!baru) throw new Error('Pesanan tidak ditemukan saat menyimpan transaksi gateway.');
  return baru;
}

// Data pembayaran yang boleh dilihat browser. Mengikuti pola lain: yang tahu nomor referensi pesanan (80-bit acak) boleh melihatnya.
export function infoBayarPublik(p: Pesanan) {
  const info = p.info_bayar ?? {};
  return {
    metode: p.metode || 'qris',
    percobaan: p.percobaan ?? 0,
    maksPercobaan: MAKS_PERCOBAAN_QR,
    qr: info.qr ?? null,
    url: info.url ?? null,
    qrKedaluwarsa: info.kedaluwarsa ?? null,
  };
}

// Jawaban untuk galat khusus QRIS dinamis; null bila galatnya bukan milik modul ini.
// Pesan mentah iPaymu tidak pernah diteruskan ke pembeli; `sebab` hanya berupa kode singkat untuk pelacakan.
export function tanggapiGalatQr(e: unknown): NextResponse | null {
  if (e instanceof GalatBatasQr) {
    return NextResponse.json(
      { error: 'Batas pembuatan QR untuk pesanan ini sudah tercapai. Buat pesanan baru.', kode: 'batas_qr' },
      { status: 429 }
    );
  }
  if (e instanceof GalatIpaymu) {
    return NextResponse.json(
      { error: 'Pembayaran sedang bermasalah. Coba lagi sebentar lagi.', kode: 'gateway', sebab: e.kode },
      { status: 503 }
    );
  }
  return null;
}
