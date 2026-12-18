// Verifikasi callback (webhook) iPaymu (KHUSUS SERVER). Fungsi murni: tidak membaca env dan tidak menyentuh database.
//
// Aturan dari dokumen iPaymu (docs.ipaymu.com/en/docs/callback):
// - Kunci HMAC-SHA256 = nomor VA merchant; tanda tangan ada di header X-Signature (hex).
// - Yang di-hash: JSON dari seluruh isi callback (tanpa field `signature`), kuncinya diurutkan A-Z,
//   dengan tipe data dinormalkan (trx_id, status_code, transaction_status_code, paid_off = integer; is_escrow = boolean;
//   additional_info = array, ditambahkan [] bila tidak ada).
// - Server iPaymu memakai gaya json_encode PHP: garis miring di-escape (\/) dan karakter non-ASCII menjadi \uXXXX.
//
// Dua hal di dokumen masih ambigu: pengurutan kunci (contoh JS memakai localeCompare, PHP memakai ksort/byte) dan perlakuan
// nilai selain field bertipe khusus (dijadikan string atau dibiarkan apa adanya). Karena tanda tangan tetap butuh rahasia
// (VA), mencoba beberapa kanonisasi yang deterministik tidak melemahkan keamanan. Varian yang cocok dikembalikan agar
// bisa dicatat di log dan, setelah uji sandbox, daftar ini dipangkas menjadi satu.
import { createHmac, timingSafeEqual } from 'node:crypto';

export type DataCallback = Record<string, unknown>;

export interface UraianCallback {
  data: DataCallback;
  format: 'json' | 'form';
}

const KUNCI_INTEGER = new Set(['trx_id', 'status_code', 'transaction_status_code', 'paid_off']);

// Ubah badan mentah menjadi objek. Mengembalikan null bila bukan JSON-objek atau form yang terbaca.
export function uraiCallback(mentah: string, contentType: string): UraianCallback | null {
  const teks = (mentah || '').trim();
  if (!teks) return null;
  const jenis = (contentType || '').toLowerCase();
  if (jenis.includes('application/json') || teks.startsWith('{')) {
    try {
      const j: unknown = JSON.parse(teks);
      if (j && typeof j === 'object' && !Array.isArray(j)) return { data: j as DataCallback, format: 'json' };
    } catch {
      // bukan JSON: jatuh ke null di bawah bila Content-Type memang JSON
    }
    if (jenis.includes('application/json')) return null;
  }
  const data: DataCallback = Object.create(null);
  let ada = false;
  for (const [k, v] of new URLSearchParams(teks)) {
    data[k] = v;
    ada = true;
  }
  return ada ? { data, format: 'form' } : null;
}

type ModeNilai = 'dokumen' | 'apa-adanya';
type CaraUrut = 'byte' | 'locale';

function normalkan(data: DataCallback, mode: ModeNilai): Record<string, unknown> {
  const hasil: Record<string, unknown> = Object.create(null);
  for (const [k, v] of Object.entries(data)) {
    if (k === 'signature') continue;
    if (k === 'is_escrow') hasil[k] = v === true || v === 'true' || v === '1' || v === 1;
    else if (KUNCI_INTEGER.has(k)) hasil[k] = parseInt(String(v), 10);
    else if (k === 'additional_info') hasil[k] = v === '[]' ? [] : v;
    else hasil[k] = mode === 'dokumen' ? String(v) : v;
  }
  if (!('additional_info' in hasil)) hasil.additional_info = [];
  return hasil;
}

function urutkan(obj: Record<string, unknown>, cara: CaraUrut): Record<string, unknown> {
  const banding =
    cara === 'byte' ? (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0) : (a: string, b: string) => a.localeCompare(b);
  const hasil: Record<string, unknown> = Object.create(null);
  for (const k of Object.keys(obj).sort(banding)) hasil[k] = obj[k];
  return hasil;
}

function serialkan(obj: Record<string, unknown>, garisMiring: boolean, unicode: boolean): string {
  let j = JSON.stringify(obj);
  if (unicode) j = j.replace(/[\u0080-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  if (garisMiring) j = j.replace(/\//g, '\\/');
  return j;
}

function samaPersis(heksA: string, heksB: string): boolean {
  if (heksA.length !== heksB.length || !/^[0-9a-f]+$/.test(heksB)) return false;
  return timingSafeEqual(Buffer.from(heksA, 'hex'), Buffer.from(heksB, 'hex'));
}

export interface HasilVerifikasi {
  sah: boolean;
  /** Nama varian kanonisasi yang cocok (untuk log); undefined bila tidak sah. */
  varian?: string;
}

/**
 * Periksa tanda tangan callback. `va` adalah nomor VA merchant (kunci HMAC); `tandaTangan` isi header X-Signature.
 * Urutan varian: yang paling mungkin (gaya PHP: urut byte, nilai apa adanya, garis miring di-escape) lebih dulu.
 */
export function verifikasiTandaTangan(data: DataCallback, tandaTangan: string, va: string): HasilVerifikasi {
  const diterima = (tandaTangan || '').trim().toLowerCase();
  if (!va || !/^[0-9a-f]{64}$/.test(diterima)) return { sah: false };

  const modes: ModeNilai[] = ['apa-adanya', 'dokumen'];
  const carasUrut: CaraUrut[] = ['byte', 'locale'];
  for (const mode of modes) {
    const norm = normalkan(data, mode);
    for (const urut of carasUrut) {
      const terurut = urutkan(norm, urut);
      for (const miring of [true, false]) {
        for (const uni of [true, false]) {
          const hitung = createHmac('sha256', va).update(serialkan(terurut, miring, uni)).digest('hex');
          if (samaPersis(hitung, diterima)) {
            return { sah: true, varian: `${mode}/${urut}/${miring ? 'miring' : 'polos'}/${uni ? 'unicode' : 'utf8'}` };
          }
        }
      }
    }
  }
  return { sah: false };
}
