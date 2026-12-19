// Klien iPaymu API v2 (KHUSUS SERVER: memakai API key; jangan diimpor dari komponen klien).
// Dipakai untuk: membuat transaksi QRIS dinamis dan mengecek status transaksi.
// Kunci dan tanda tangan tidak pernah dicatat di log. Pesan galat iPaymu tidak boleh diteruskan mentah ke pembeli:
// pemanggil yang menyusun pesan ramah berdasarkan `kode`.
import { createHash, createHmac } from 'node:crypto';
import { InfoBayar, lingkunganIpaymu } from './toko';

export type KodeGalatIpaymu = 'konfigurasi' | 'jaringan' | 'respons' | 'ip_domain' | 'tanda_tangan' | 'ditolak';

export class GalatIpaymu extends Error {
  readonly kode: KodeGalatIpaymu;
  readonly httpStatus?: number;
  constructor(pesan: string, kode: KodeGalatIpaymu, httpStatus?: number) {
    super(pesan);
    this.kode = kode;
    this.httpStatus = httpStatus;
  }
}

// Alamat dasar sudah mencakup /api/v2. IPAYMU_BASE_URL (opsional) menggantikannya, mis. alamat relay ber-IP tetap
// dengan bentuk yang sama: https://relay.contoh.com/api/v2
const ALAMAT_RESMI: Record<'sandbox' | 'production', string> = {
  sandbox: 'https://sandbox.ipaymu.com/api/v2',
  production: 'https://my.ipaymu.com/api/v2',
};

const WAKTU_HABIS_MS = 8000;

// QRIS dinamis iPaymu hidup 5 menit dan tidak bisa diatur. Hitung mundur di UI memakai waktu kita sendiri
// (dikurangi sedikit margin agar pembeli tidak memindai QR yang hampir habis).
export const QR_HIDUP_MS = 5 * 60_000;
const MARGIN_MS = 15_000;

// Kode status transaksi iPaymu (respons cek transaksi dan field status_code di callback).
export const STATUS_IPAYMU = {
  menunggu: 0,
  berhasil: 1,
  dibatalkan: 2,
  refund: 3,
  galat: 4,
  gagal: 5,
  berhasilBelumSettle: 6, // dana diterima, settlement diproses terpisah: tetap berarti sudah dibayar
  escrow: 7,
  kedaluwarsa: -2,
} as const;

export function statusSukses(kode: number): boolean {
  return kode === STATUS_IPAYMU.berhasil || kode === STATUS_IPAYMU.berhasilBelumSettle;
}

export interface PembeliGateway {
  nama: string;
  telepon: string;
  email: string;
}

// iPaymu mewajibkan nama, telepon, dan email, sedangkan CVSatSet sengaja anonim. Nilai generik ini BELUM terbukti
// diterima: uji di sandbox. Perhatikan bahwa iPaymu bisa mengirim notifikasi ke alamat ini; example.com aman (tidak ada kotak surat).
export const PEMBELI_UMUM: PembeliGateway = {
  nama: 'Pembeli CVSatSet',
  telepon: '081234567890',
  email: 'pembeli@example.com',
};

interface Konfigurasi {
  va: string;
  apiKey: string;
  lingkungan: 'sandbox' | 'production';
  base: string;
}

function konfigurasi(): Konfigurasi {
  const va = (process.env.IPAYMU_VA || '').trim();
  const apiKey = (process.env.IPAYMU_API_KEY || '').trim();
  const lingkungan = lingkunganIpaymu();
  if (!va || !apiKey || !lingkungan) throw new GalatIpaymu('iPaymu belum dikonfigurasi.', 'konfigurasi');
  const khusus = (process.env.IPAYMU_BASE_URL || '').trim().replace(/\/+$/, '');
  if (khusus && !/^https:\/\//i.test(khusus)) throw new GalatIpaymu('IPAYMU_BASE_URL harus diawali https://', 'konfigurasi');
  return { va, apiKey, lingkungan, base: khusus || ALAMAT_RESMI[lingkungan] };
}

/**
 * Tanda tangan permintaan: HMAC-SHA256(apiKey) atas "METODE:VA:sha256(badan):apiKey".
 * `badan` HARUS string JSON yang persis sama dengan yang dikirim.
 */
export function buatTandaTangan(metode: 'GET' | 'POST', va: string, apiKey: string, badan: string): string {
  const hashBadan = createHash('sha256').update(badan).digest('hex');
  return createHmac('sha256', apiKey).update(`${metode}:${va}:${hashBadan}:${apiKey}`).digest('hex');
}

// Format YYYYMMDDHHmmss. Memakai WIB karena server iPaymu berada di Indonesia (server kita di Vercel berjam UTC).
function stempelWaktu(): string {
  const wib = new Date(Date.now() + 7 * 3600_000);
  return wib.toISOString().slice(0, 19).replace(/[-:T]/g, '');
}

function teks(v: unknown): string {
  if (typeof v === 'string') return v;
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  return '';
}

// Bentuk respons tanpa nilai (hanya nama field, tipe, dan panjang teks) supaya aman dicatat di production.
function bentukData(d: Record<string, unknown>): string {
  return Object.entries(d)
    .map(([k, v]) => `${k}:${typeof v}${typeof v === 'string' ? `(${v.length})` : ''}`)
    .join(', ');
}

function klasifikasi(pesan: string): KodeGalatIpaymu {
  if (/invalid\s*(ip|domain)/i.test(pesan)) return 'ip_domain';
  if (/signature/i.test(pesan)) return 'tanda_tangan';
  return 'ditolak';
}

// Satu panggilan POST bertanda tangan. Mengembalikan isi `Data` bila iPaymu menjawab sukses.
async function panggil(jalur: string, badan: Record<string, unknown>): Promise<Record<string, unknown>> {
  const { va, apiKey, lingkungan, base } = konfigurasi();
  const json = JSON.stringify(badan);
  let res: Response;
  try {
    res = await fetch(`${base}${jalur}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        va,
        signature: buatTandaTangan('POST', va, apiKey, json),
        timestamp: stempelWaktu(),
      },
      body: json,
      cache: 'no-store',
      signal: AbortSignal.timeout(WAKTU_HABIS_MS),
    });
  } catch (e) {
    console.error('[ipaymu] tidak terjangkau:', jalur, e instanceof Error ? e.name : 'galat');
    throw new GalatIpaymu('iPaymu tidak terjangkau.', 'jaringan');
  }

  const mentah = await res.text();
  let isi: Record<string, unknown> | null = null;
  try {
    const j: unknown = JSON.parse(mentah);
    if (j && typeof j === 'object') isi = j as Record<string, unknown>;
  } catch {
    // bukan JSON: ditangani di bawah
  }
  if (!isi) {
    console.error('[ipaymu] respons bukan JSON:', jalur, 'http', res.status);
    throw new GalatIpaymu('Respons iPaymu tidak terbaca.', 'respons', res.status);
  }

  const pesan = typeof isi.Message === 'string' ? isi.Message : '';
  if (!res.ok || isi.Success !== true) {
    console.error('[ipaymu] ditolak:', jalur, 'http', res.status, 'status', teks(isi.Status), 'pesan:', pesan.slice(0, 200));
    throw new GalatIpaymu(pesan || 'iPaymu menolak permintaan.', klasifikasi(pesan), res.status);
  }
  const data = isi.Data;
  if (!data || typeof data !== 'object') {
    console.error('[ipaymu] respons sukses tanpa Data:', jalur);
    throw new GalatIpaymu('Respons iPaymu tanpa Data.', 'respons', res.status);
  }
  // Di sandbox, catat bentuk respons apa adanya (tanpa kunci) supaya field QR dan format lain bisa dipastikan.
  if (lingkungan === 'sandbox') console.log('[ipaymu] respons sandbox', jalur, JSON.stringify(data));
  else console.log('[ipaymu] bentuk respons production', jalur, bentukData(data as Record<string, unknown>), 'TransactionId:', teks((data as Record<string, unknown>).TransactionId));
  return data as Record<string, unknown>;
}

// referenceId ke iPaymu dibuat unik per percobaan QR (QR hanya hidup 5 menit, jadi satu pesanan bisa punya beberapa
// transaksi). Webhook memetakan balik ke pesanan lewat idPesananDariReferensi().
export function referensiTransaksi(idPesanan: string, percobaan: number): string {
  return `${idPesanan}-R${percobaan}`;
}

export function idPesananDariReferensi(referensi: string): { idPesanan: string; percobaan: number } | null {
  const m = /^(CVS-[0-9A-F]{5}(?:-[0-9A-F]{5}){3})-R(\d{1,3})$/.exec((referensi || '').trim().toUpperCase());
  return m ? { idPesanan: m[1], percobaan: Number(m[2]) } : null;
}

// Isi QR QRIS (standar EMVCo) selalu diawali "000201". Dicari di semua field supaya tidak bergantung pada nama field.
function cariIsiQr(data: Record<string, unknown>): string {
  for (const v of Object.values(data)) {
    if (typeof v === 'string' && v.length >= 50 && v.startsWith('000201')) return v;
  }
  return '';
}

export interface PermintaanQris {
  idPesanan: string;
  /** Percobaan ke-berapa (mulai 1). Menentukan referenceId. */
  percobaan: number;
  /** Nominal bulat rupiah, dari harga paket di server. */
  jumlah: number;
  namaProduk: string;
  /** Alamat webhook publik (https). */
  notifyUrl: string;
  pembeli?: PembeliGateway;
}

export interface HasilQris {
  transaksiId: string;
  referensi: string;
  jumlah: number;
  biaya: number;
  info: InfoBayar;
}

export async function buatTransaksiQris(p: PermintaanQris): Promise<HasilQris> {
  if (!Number.isInteger(p.jumlah) || p.jumlah <= 0) throw new GalatIpaymu('Nominal tidak valid.', 'ditolak');
  if (!Number.isInteger(p.percobaan) || p.percobaan < 1) throw new GalatIpaymu('Percobaan tidak valid.', 'ditolak');
  if (!/^https:\/\//i.test(p.notifyUrl)) throw new GalatIpaymu('notifyUrl harus https.', 'konfigurasi');

  const referensi = referensiTransaksi(p.idPesanan, p.percobaan);
  const pembeli = p.pembeli ?? PEMBELI_UMUM;
  // `expired` sengaja tidak dikirim: QRIS tidak bisa diatur (bawaan 5 menit).
  const data = await panggil('/payment/direct', {
    name: pembeli.nama,
    phone: pembeli.telepon,
    email: pembeli.email,
    amount: p.jumlah,
    notifyUrl: p.notifyUrl,
    referenceId: referensi,
    paymentMethod: 'qris',
    paymentChannel: 'mpm',
    comments: `Pesanan ${p.idPesanan}`,
    product: [p.namaProduk],
    qty: [1],
    price: [p.jumlah],
  });

  const transaksiId = teks(data.TransactionId);
  if (!transaksiId) {
    console.error('[ipaymu] respons QRIS tanpa TransactionId; field:', Object.keys(data).join(','));
    throw new GalatIpaymu('Respons iPaymu tanpa TransactionId.', 'respons');
  }
  const qr = cariIsiQr(data);
  const url = teks(data.Url);
  if (!qr && !url) {
    console.error('[ipaymu] respons QRIS tanpa QR maupun Url; field:', Object.keys(data).join(','));
    throw new GalatIpaymu('Respons iPaymu tanpa data QR.', 'respons');
  }

  return {
    transaksiId,
    referensi,
    jumlah: Number(data.Total) || p.jumlah,
    biaya: Number(data.Fee) || 0,
    info: {
      ...(qr ? { qr } : {}),
      ...(url ? { url } : {}),
      kedaluwarsa: new Date(Date.now() + QR_HIDUP_MS - MARGIN_MS).toISOString(),
    },
  };
}

export interface StatusTransaksi {
  transaksiId: string;
  referensi: string | null;
  /** Kode status iPaymu mentah (lihat STATUS_IPAYMU). */
  status: number;
  sukses: boolean;
  kedaluwarsa: boolean;
  jumlah: number;
  biaya: number;
}

// Tanya status transaksi langsung ke iPaymu. Dipakai sebagai jaring pengaman bila webhook tidak sampai,
// dan untuk memastikan ulang sebelum menyetujui pesanan.
export async function cekTransaksi(transaksiId: string): Promise<StatusTransaksi> {
  const id = (transaksiId || '').trim();
  if (!/^\d{1,20}$/.test(id)) throw new GalatIpaymu('ID transaksi tidak valid.', 'ditolak');
  const d = await panggil('/transaction', { transactionId: id });
  const status = Number(d.Status);
  if (!Number.isFinite(status)) {
    console.error('[ipaymu] cek transaksi tanpa Status; field:', Object.keys(d).join(','));
    throw new GalatIpaymu('Respons iPaymu tanpa Status.', 'respons');
  }
  return {
    transaksiId: teks(d.TransactionId) || id,
    referensi: teks(d.ReferenceId) || null,
    status,
    sukses: statusSukses(status),
    kedaluwarsa: status === STATUS_IPAYMU.kedaluwarsa,
    jumlah: Number(d.Amount) || 0,
    biaya: Number(d.Fee) || 0,
  };
}
