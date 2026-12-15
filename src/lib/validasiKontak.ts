// Validasi ringan untuk kontak di CV. Semua fungsi mengembalikan pesan galat (string) atau '' bila isian kosong/benar.
// Sengaja berupa PERINGATAN, bukan penghalang: pengguna tetap boleh melanjutkan (mis. nomor luar negeri).
// Aman dipakai di server maupun di browser (tanpa dependensi).

import { urai } from './periode';

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Salah ketik domain yang paling sering terjadi -> domain yang kemungkinan dimaksud.
const SALAH_KETIK_DOMAIN: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'yahooo.com': 'yahoo.com',
  'yaho.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'hotmial.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outlook.con': 'outlook.com',
};

export function galatEmail(email: string): string {
  const e = email.trim();
  if (!e) return '';
  if (/\s/.test(e)) return 'Email tidak boleh mengandung spasi.';
  if (!POLA_EMAIL.test(e)) return 'Format email belum benar. Contoh: nama@gmail.com';
  const [nama, domain] = e.split('@');
  const betul = SALAH_KETIK_DOMAIN[domain.toLowerCase()];
  if (betul) return `Mungkin maksudmu ${nama}@${betul}?`;
  return '';
}

/**
 * Nomor telepon Indonesia: HP diawali 08 (10 sampai 13 angka) atau +62; telepon rumah/kantor diawali 0 + kode area.
 * Spasi, tanda hubung, titik, dan kurung diabaikan.
 */
export function galatTelepon(no: string): string {
  const t = no.trim();
  if (!t) return '';
  if (/[A-Za-z]/.test(t)) return 'Nomor telepon hanya boleh berisi angka.';
  const d = t.replace(/\D/g, '');
  if (d.length === 0) return 'Nomor telepon hanya boleh berisi angka.';
  if (d.startsWith('620')) return 'Setelah +62, jangan tulis angka 0 lagi. Contoh: +62 812 3456 7890.';

  let lokal = d;
  if (d.startsWith('62')) lokal = '0' + d.slice(2);
  else if (!d.startsWith('0')) return 'Nomor biasanya diawali 08 atau +62. Contoh: 0812-3456-7890.';

  if (lokal.startsWith('08')) {
    if (lokal.length < 10 || lokal.length > 13) return `Nomor HP biasanya 10 sampai 13 angka, sedangkan yang kamu tulis ${lokal.length} angka.`;
    return '';
  }
  if (lokal.length < 9 || lokal.length > 12) return `Nomor telepon biasanya 9 sampai 12 angka, sedangkan yang kamu tulis ${lokal.length} angka.`;
  return '';
}

/**
 * Periode kerja/magang/organisasi: hanya memeriksa urutan bulan. Bila mulai dan selesai sama-sama terbaca dan
 * selesai lebih awal dari mulai, kembalikan pesan. Teks yang tidak dikenali dibiarkan (tanpa pesan).
 */
export function galatPeriode(teks: string): string {
  const u = urai(teks);
  if (u && !u.berlangsung && u.selesai && u.selesai < u.mulai) return 'Bulan selesai lebih awal dari bulan mulai. Periksa lagi urutannya.';
  return '';
}
