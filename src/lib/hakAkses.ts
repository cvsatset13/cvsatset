// Token hak akses (entitlement) berbasis HMAC — tidak dapat dipalsukan dari browser.
// Verifikasi selalu dilakukan di server sebelum ekspor dibuka.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { PaketId } from './tipe';

function rahasia(): string {
  const s = process.env.ENTITLEMENT_SECRET;
  if (s && s.length >= 16) return s;
  // Di produksi rahasia khusus WAJIB. Tanpa itu, token tidak dibuat dan tidak diterima (gagal aman),
  // sehingga tidak ada rahasia bawaan di kode yang bisa dipakai untuk memalsukan hak akses.
  if (process.env.NODE_ENV === 'production') {
    throw new Error('ENTITLEMENT_SECRET (minimal 16 karakter) belum diatur.');
  }
  return (process.env.ADMIN_PASSWORD ? 'ent:' + process.env.ADMIN_PASSWORD : '') || 'dev-rahasia-cvsatset-jangan-dipakai-produksi';
}

function b64url(s: string): string {
  return Buffer.from(s, 'utf8').toString('base64url');
}

function tanda(payload: string): string {
  return createHmac('sha256', rahasia()).update(payload).digest('base64url');
}

export interface IsiToken {
  o: string; // orderId
  p: PaketId;
  iat: number;
}

export function buatToken(orderId: string, paket: PaketId): string {
  const isi: IsiToken = { o: orderId, p: paket, iat: Date.now() };
  const payload = b64url(JSON.stringify(isi));
  return `${payload}.${tanda(payload)}`;
}

export function verifikasiToken(token: string | undefined | null): IsiToken | null {
  if (!token || typeof token !== 'string') return null;
  const titik = token.lastIndexOf('.');
  if (titik <= 0) return null;
  const payload = token.slice(0, titik);
  const sig = token.slice(titik + 1);
  try {
    const harapan = tanda(payload);
    const a = Buffer.from(sig);
    const b = Buffer.from(harapan);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const isi = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as IsiToken;
    if (!isi.o || !isi.p) return null;
    return isi;
  } catch {
    return null;
  }
}
