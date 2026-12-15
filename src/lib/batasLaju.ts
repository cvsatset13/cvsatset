// Pembatas laju (rate limit) untuk route API publik.
// - Bawaan: penghitung di memori proses (tanpa dependensi). Di serverless (Vercel) tiap instans punya memori sendiri,
//   jadi ini hanya "penjaga kasar" yang menahan spam dari satu sumber.
// - Opsional, lebih kuat: isi UPSTASH_REDIS_REST_URL dan UPSTASH_REDIS_REST_TOKEN agar hitungan dibagi antar-instans.
//   Bila Upstash tidak terjangkau, otomatis jatuh ke memori (tidak pernah memblokir pengguna sungguhan karena galat).
// Jendela tetap (fixed window): hitungan per kunci direset setelah `detik`.
import { NextResponse } from 'next/server';

interface Jendela {
  jumlah: number;
  habis: number; // epoch ms
}

const g = globalThis as unknown as { __cvsatsetLaju?: Map<string, Jendela> };
const memori: Map<string, Jendela> = (g.__cvsatsetLaju ??= new Map<string, Jendela>());
const MAKS_ENTRI = 20_000;
let sapuTerakhir = 0;

function sapu(kini: number) {
  if (kini - sapuTerakhir < 60_000 && memori.size < MAKS_ENTRI) return;
  sapuTerakhir = kini;
  memori.forEach((v, k) => {
    if (v.habis <= kini) memori.delete(k);
  });
  // Pertahanan terakhir bila banyak sumber berbeda membanjiri: kosongkan agar memori tidak membengkak.
  if (memori.size >= MAKS_ENTRI) memori.clear();
}

const URL_REDIS = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, '');
const TOKEN_REDIS = process.env.UPSTASH_REDIS_REST_TOKEN;
const PAKAI_REDIS = !!(URL_REDIS && TOKEN_REDIS);
const AWALAN = 'cvs:laju:';

type PerintahRedis = (string | number)[];

async function jalankanRedis(perintah: PerintahRedis[]): Promise<unknown[] | null> {
  if (!PAKAI_REDIS) return null;
  try {
    const res = await fetch(`${URL_REDIS}/pipeline`, {
      method: 'POST',
      headers: { authorization: `Bearer ${TOKEN_REDIS}`, 'content-type': 'application/json' },
      body: JSON.stringify(perintah.map((p) => p.map(String))),
      cache: 'no-store',
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { result?: unknown }[];
    if (!Array.isArray(j)) return null;
    return j.map((x) => x?.result);
  } catch {
    return null;
  }
}

/** Alamat IP pemanggil. Di Vercel, header ini diisi platform dan tidak bisa dipalsukan oleh pengunjung. */
export function ipKlien(req: Request): string {
  const h = req.headers;
  const dariVercel = h.get('x-vercel-forwarded-for');
  if (dariVercel) return dariVercel.split(',')[0].trim();
  const real = h.get('x-real-ip');
  if (real) return real.trim();
  const xff = h.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return 'lokal';
}

export interface HasilBatas {
  ok: boolean;
  /** Detik sampai jendela direset (untuk header Retry-After). */
  ulangiDetik: number;
}

/** Hitung satu permintaan untuk `kunci`. ok=false bila sudah melewati `maks` dalam `detik` terakhir. */
export async function batasi(kunci: string, maks: number, detik: number): Promise<HasilBatas> {
  const kunciRedis = AWALAN + kunci;
  const r = await jalankanRedis([['INCR', kunciRedis], ['EXPIRE', kunciRedis, detik, 'NX'], ['TTL', kunciRedis]]);
  if (r) {
    const n = Number(r[0]);
    const ttl = Number(r[2]);
    if (Number.isFinite(n)) return { ok: n <= maks, ulangiDetik: Number.isFinite(ttl) && ttl > 0 ? ttl : detik };
  }

  const kini = Date.now();
  sapu(kini);
  let w = memori.get(kunci);
  if (!w || w.habis <= kini) {
    w = { jumlah: 0, habis: kini + detik * 1000 };
    memori.set(kunci, w);
  }
  w.jumlah += 1;
  return { ok: w.jumlah <= maks, ulangiDetik: Math.max(1, Math.ceil((w.habis - kini) / 1000)) };
}

/**
 * Tanpa menambah hitungan: bila `kunci` sudah mencapai `maks`, kembalikan sisa detik blokir (>0); selain itu 0.
 * Dipakai untuk pembatasan percobaan gagal (mis. sandi admin): hanya kegagalan yang dihitung lewat `batasi`.
 */
export async function sisaBlokir(kunci: string, maks: number): Promise<number> {
  const kunciRedis = AWALAN + kunci;
  const r = await jalankanRedis([['GET', kunciRedis], ['TTL', kunciRedis]]);
  if (r) {
    const n = Number(r[0] ?? 0);
    const ttl = Number(r[1]);
    if (Number.isFinite(n)) return n >= maks ? (Number.isFinite(ttl) && ttl > 0 ? ttl : 60) : 0;
  }
  const kini = Date.now();
  const w = memori.get(kunci);
  if (!w || w.habis <= kini) return 0;
  return w.jumlah >= maks ? Math.max(1, Math.ceil((w.habis - kini) / 1000)) : 0;
}

/** Jawaban 429 standar (JSON berbahasa Indonesia, dengan header Retry-After). */
export function tolakLaju(ulangiDetik: number, pesan = 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.'): NextResponse {
  return NextResponse.json(
    { error: pesan, kode: 'terlalu_sering' },
    { status: 429, headers: { 'retry-after': String(Math.max(1, Math.ceil(ulangiDetik))), 'cache-control': 'no-store' } }
  );
}
