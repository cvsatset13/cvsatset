// Penyimpanan pesanan (transaksi) di server. Isi CV TIDAK pernah disimpan di sini.
// - Supabase dikonfigurasi: dipakai sebagai penyimpanan utama (wajib di produksi).
// - Tidak dikonfigurasi: memori proses, HANYA untuk pengembangan lokal.
// Kegagalan Supabase tidak pernah diam-diam dialihkan ke memori (akan membuat pesanan "hilang").
import { randomBytes, randomInt } from 'node:crypto';
import { PaketId } from './tipe';

export type StatusPesanan = 'menunggu' | 'berhasil' | 'gagal' | 'kedaluwarsa' | 'dibatalkan';
export type Penyedia = 'simulasi' | 'manual' | 'ipaymu';

// Data yang ditampilkan ke pembeli untuk pembayaran lewat gateway (QRIS dinamis).
// Bentuk final disesuaikan dengan respons sandbox iPaymu saat tahap pembuatan transaksi.
export interface InfoBayar {
  qr?: string; // isi QR (digambar di browser)
  url?: string; // tautan halaman bayar atau gambar QR dari gateway
  kedaluwarsa?: string; // ISO; QRIS dinamis hanya hidup beberapa menit
  riwayat?: string[]; // TransactionId percobaan QR sebelumnya (hanya server/admin; tidak dikirim ke pembeli)
}

export interface Pesanan {
  id: string;
  paket: PaketId;
  jumlah: number;
  status: StatusPesanan;
  penyedia: Penyedia;
  dibuat: string;
  kedaluwarsa: string;
  diperbarui: string;
  catatan?: string; // mis. nama pengirim pembayaran (diisi pembeli, untuk memudahkan admin mencocokkan)
  // Khusus penyedia gateway (kolom di supabase/skema.sql). Pesanan manual/simulasi tidak mengisinya.
  metode?: string; // mis. 'qris'
  ref_gateway?: string | null; // TransactionId gateway untuk percobaan QR terbaru
  info_bayar?: InfoBayar | null;
  percobaan?: number; // berapa kali QR dibuat; membuat referenceId ke gateway unik per percobaan
}

export class GalatToko extends Error {}

// Disimpan di globalThis agar tidak hilang saat hot-reload pengembangan.
const globalMem = globalThis as unknown as { __cvsatsetPesanan?: Map<string, Pesanan> };
const memori: Map<string, Pesanan> = (globalMem.__cvsatsetPesanan ??= new Map<string, Pesanan>());

export function pakaiSupabase(): boolean {
  return !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

// Lingkungan iPaymu harus diisi eksplisit. Sengaja tidak ada nilai bawaan: lupa mengisi di produksi tidak boleh
// diam-diam memakai sandbox (transaksi sandbox tidak memindahkan uang nyata).
export function lingkunganIpaymu(): 'sandbox' | 'production' | null {
  const e = (process.env.IPAYMU_ENV || '').trim();
  return e === 'sandbox' || e === 'production' ? e : null;
}

// Penyedia pembayaran aktif. Tidak pernah berpura-pura pembayaran nyata bila belum dikonfigurasi.
export function penyediaAktif(): Penyedia | 'tidak_dikonfigurasi' {
  const p = (process.env.PAYMENT_PROVIDER || '').trim();
  const produksi = process.env.NODE_ENV === 'production';
  if (p === 'manual') {
    // Di produksi, status pesanan harus tahan restart/serverless: wajib Supabase.
    if (process.env.QRIS_MANUAL_AKTIF !== 'true') return 'tidak_dikonfigurasi';
    if (produksi && !pakaiSupabase()) return 'tidak_dikonfigurasi';
    return 'manual';
  }
  if (p === 'ipaymu') {
    // Gagal aman: tanpa VA, API key, atau lingkungan yang jelas, pembayaran dinonaktifkan.
    const adaKunci = !!((process.env.IPAYMU_VA || '').trim() && (process.env.IPAYMU_API_KEY || '').trim());
    if (!adaKunci || !lingkunganIpaymu()) return 'tidak_dikonfigurasi';
    if (produksi && !pakaiSupabase()) return 'tidak_dikonfigurasi';
    return 'ipaymu';
  }
  if (produksi) return 'tidak_dikonfigurasi';
  return 'simulasi'; // pengembangan: "simulasi" atau kosong
}

const POLA_ID = /^CVS-[0-9A-F]{5}(-[0-9A-F]{5}){3}$/;

export function normalisasiId(id: unknown): string {
  return typeof id === 'string' ? id.trim().toUpperCase() : '';
}

export function idValid(id: string): boolean {
  return POLA_ID.test(id);
}

// ID acak kriptografis (80 bit) — tidak dapat ditebak/di-enumerasi karena ID juga berfungsi sebagai bukti pembelian.
export function idPesananBaru(): string {
  const hex = randomBytes(10).toString('hex').toUpperCase();
  return `CVS-${hex.slice(0, 5)}-${hex.slice(5, 10)}-${hex.slice(10, 15)}-${hex.slice(15, 20)}`;
}

async function sb(path: string, init: RequestInit & { method: string }): Promise<Response> {
  const base = process.env.SUPABASE_URL!.replace(/\/$/, '');
  let res: Response;
  try {
    res = await fetch(`${base}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
        // Kunci lama (service_role) berbentuk JWT dan boleh dikirim sebagai Bearer. Kunci baru (sb_secret_...) bukan JWT: cukup header apikey.
        ...(process.env.SUPABASE_SERVICE_ROLE_KEY!.startsWith('eyJ') ? { authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}` } : {}),
        'content-type': 'application/json',
        prefer: 'return=representation',
        ...(init.headers || {}),
      },
      cache: 'no-store',
    });
  } catch (e) {
    console.error('[toko] Supabase tidak terjangkau:', e);
    throw new GalatToko('Penyimpanan transaksi tidak terjangkau.');
  }
  if (!res.ok) {
    console.error('[toko] Supabase menolak permintaan:', res.status, await res.text());
    throw new GalatToko('Penyimpanan transaksi bermasalah.');
  }
  return res;
}

function pastikanPenyimpananSiap() {
  if (!pakaiSupabase() && process.env.NODE_ENV === 'production') {
    throw new GalatToko('Penyimpanan transaksi belum dikonfigurasi.');
  }
}

function jamKedaluwarsa(penyedia: Penyedia): number {
  // ipaymu: pesanan berlaku 1 jam; QR dinamis sendiri hanya hidup beberapa menit dan dibuat ulang di dalam jendela ini.
  return penyedia === 'manual' ? 24 : 1;
}

function periksaKedaluwarsa(p: Pesanan): Pesanan {
  if (p.status === 'menunggu' && new Date(p.kedaluwarsa).getTime() < Date.now()) {
    return { ...p, status: 'kedaluwarsa' };
  }
  return p;
}

// Kode unik 1-99 rupiah ditambahkan ke nominal pesanan MANUAL agar admin bisa mencocokkan mutasi QRIS statis
// ke satu pesanan (nominal paket sama persis untuk semua pembeli). Dipilih acak dari kode yang belum dipakai
// pesanan lain yang masih menunggu pada nominal dasar yang sama. Kolom `jumlah` menyimpan TOTAL (harga + kode);
// kode unik = jumlah - PAKET[paket].harga.
const KODE_UNIK_MAKS = 99;
// Pesanan yang baru kedaluwarsa masih bisa disetujui admin (pembeli bayar mepet batas waktu), jadi kodenya
// tetap dianggap terpakai selama jendela ini agar tidak bentrok dengan pesanan baru.
const JENDELA_KODE_KEDALUWARSA_MS = 3 * 24 * 3600_000;

async function jumlahDenganKodeUnik(harga: number): Promise<number> {
  const terpakai = new Set<number>();
  const batas = Date.now() - JENDELA_KODE_KEDALUWARSA_MS;
  for (const p of await daftarPesanan()) {
    if (p.penyedia !== 'manual') continue;
    const masihBerlaku = p.status === 'menunggu' || (p.status === 'kedaluwarsa' && new Date(p.dibuat).getTime() > batas);
    if (masihBerlaku) terpakai.add(p.jumlah);
  }
  const bebas: number[] = [];
  for (let k = 1; k <= KODE_UNIK_MAKS; k++) {
    if (!terpakai.has(harga + k)) bebas.push(k);
  }
  // Semua kode terpakai (sangat jarang): tetap beri kode acak daripada menolak pembeli.
  const pilihan = bebas.length > 0 ? bebas : Array.from({ length: KODE_UNIK_MAKS }, (_, i) => i + 1);
  return harga + pilihan[randomInt(pilihan.length)];
}

export async function buatPesanan(paket: PaketId, jumlah: number, penyedia: Penyedia): Promise<Pesanan> {
  pastikanPenyimpananSiap();
  const total = penyedia === 'manual' ? await jumlahDenganKodeUnik(jumlah) : jumlah;
  const kini = new Date();
  const p: Pesanan = {
    id: idPesananBaru(),
    paket,
    jumlah: total,
    status: 'menunggu',
    penyedia,
    dibuat: kini.toISOString(),
    kedaluwarsa: new Date(kini.getTime() + jamKedaluwarsa(penyedia) * 3600_000).toISOString(),
    diperbarui: kini.toISOString(),
  };
  if (pakaiSupabase()) {
    await sb('pesanan', { method: 'POST', body: JSON.stringify([p]) });
  } else {
    memori.set(p.id, p);
  }
  return p;
}

export async function ambilPesanan(idMentah: string): Promise<Pesanan | null> {
  const id = normalisasiId(idMentah);
  if (!idValid(id)) return null;
  pastikanPenyimpananSiap();
  if (pakaiSupabase()) {
    const res = await sb(`pesanan?id=eq.${encodeURIComponent(id)}&limit=1`, { method: 'GET' });
    const arr = (await res.json()) as Pesanan[];
    return arr.length > 0 ? periksaKedaluwarsa(arr[0]) : null;
  }
  const p = memori.get(id);
  return p ? periksaKedaluwarsa(p) : null;
}

// Ubah status HANYA bila status sekarang termasuk `dari` (bila diberikan). Mengembalikan keadaan terkini
// (berubah atau tidak) agar pemanggilan berulang bersifat idempoten; null bila pesanan tidak ada.
export async function ubahStatus(idMentah: string, status: StatusPesanan, dari?: StatusPesanan[]): Promise<Pesanan | null> {
  const id = normalisasiId(idMentah);
  const sekarang = await ambilPesanan(id);
  if (!sekarang) return null;
  if (sekarang.status === status) return sekarang;
  if (dari && !dari.includes(sekarang.status)) return sekarang;

  const kini = new Date().toISOString();
  const baru: Pesanan = { ...sekarang, status, diperbarui: kini };
  if (pakaiSupabase()) {
    // "kedaluwarsa" bersifat turunan (tidak disimpan); di database statusnya masih "menunggu".
    const sumber = new Set<string>((dari ?? ['menunggu', 'kedaluwarsa']).map((s) => (s === 'kedaluwarsa' ? 'menunggu' : s)));
    const res = await sb(`pesanan?id=eq.${encodeURIComponent(id)}&status=in.(${[...sumber].join(',')})`, {
      method: 'PATCH',
      body: JSON.stringify({ status, diperbarui: kini }),
    });
    const baris = (await res.json()) as Pesanan[];
    if (baris.length === 0) return (await ambilPesanan(id)) ?? sekarang; // keduluan proses lain
    return baru;
  }
  memori.set(id, baru);
  return baru;
}

// Catatan pembeli (mis. nama pengirim). Hanya untuk pesanan yang masih menunggu.
export async function simpanCatatan(idMentah: string, catatan: string): Promise<Pesanan | null> {
  const id = normalisasiId(idMentah);
  const sekarang = await ambilPesanan(id);
  if (!sekarang) return null;
  if (sekarang.status !== 'menunggu') return sekarang;
  const bersih = catatan.replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, 120);
  const kini = new Date().toISOString();
  if (pakaiSupabase()) {
    await sb(`pesanan?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ catatan: bersih, diperbarui: kini }),
    });
  } else {
    memori.set(id, { ...sekarang, catatan: bersih, diperbarui: kini });
  }
  return { ...sekarang, catatan: bersih, diperbarui: kini };
}

// Simpan data transaksi gateway untuk percobaan QR terbaru. Hanya untuk pesanan yang masih menunggu.
// Filter status di PATCH membuatnya aman terhadap webhook yang menyetujui pesanan di saat yang sama.
// Sengaja tidak menyentuh `diperbarui` (setelah berhasil, kolom itu menjadi awal masa akses).
export async function catatTransaksiGateway(
  idMentah: string,
  data: { metode: string; ref_gateway: string; info_bayar: InfoBayar; percobaan: number }
): Promise<Pesanan | null> {
  const id = normalisasiId(idMentah);
  const sekarang = await ambilPesanan(id);
  if (!sekarang) return null;
  if (sekarang.status !== 'menunggu') return sekarang;
  if (pakaiSupabase()) {
    const res = await sb(`pesanan?id=eq.${encodeURIComponent(id)}&status=eq.menunggu`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    const baris = (await res.json()) as Pesanan[];
    if (baris.length === 0) return (await ambilPesanan(id)) ?? sekarang; // keduluan proses lain (mis. webhook)
    return periksaKedaluwarsa(baris[0]);
  }
  const baru: Pesanan = { ...sekarang, ...data };
  memori.set(id, baru);
  return baru;
}

export async function daftarPesanan(): Promise<Pesanan[]> {
  pastikanPenyimpananSiap();
  if (pakaiSupabase()) {
    const res = await sb('pesanan?order=dibuat.desc&limit=200', { method: 'GET' });
    return ((await res.json()) as Pesanan[]).map(periksaKedaluwarsa);
  }
  return [...memori.values()].map(periksaKedaluwarsa).sort((a, b) => b.dibuat.localeCompare(a.dibuat));
}
