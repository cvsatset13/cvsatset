// Pembantu input periode (mis. "Jan 2023 - Sekarang"). Fungsi murni, aman dipakai di server maupun browser.
//
// Penyimpanan di CV TETAP berupa teks bebas. Fungsi di sini hanya membantu menyusun teks itu dari pemilih bulan
// bawaan HP (<input type="month">, nilainya "YYYY-MM") dan membacanya kembali bila formatnya dikenali.
// Teks diubah menjadi tanda pisah en dash saat dirender oleh rapikanPeriode (cv-utils.ts), jadi di sini cukup tanda "-".

export const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'] as const;

// Nama bulan yang dikenali saat membaca teks (Indonesia dan Inggris, singkat dan lengkap).
const ALIAS_BULAN = new Map<string, number>(
  Object.entries({
    jan: 1, januari: 1, january: 1,
    feb: 2, februari: 2, february: 2,
    mar: 3, maret: 3, march: 3,
    apr: 4, april: 4,
    mei: 5, may: 5,
    jun: 6, juni: 6, june: 6,
    jul: 7, juli: 7, july: 7,
    agu: 8, ags: 8, agt: 8, agustus: 8, aug: 8, august: 8,
    sep: 9, sept: 9, september: 9,
    okt: 10, oktober: 10, oct: 10, october: 10,
    nov: 11, nop: 11, november: 11, nopember: 11,
    des: 12, desember: 12, dec: 12, december: 12,
  })
);

// Penanda "masih berlangsung" di sisi kanan.
const BERLANGSUNG = /^(sekarang|saat ini|sekarang ini|sampai sekarang|hingga sekarang|present|current|now|to present|ongoing)$/;

export interface PeriodeUrai {
  /** Bulan mulai, format 'YYYY-MM'. */
  mulai: string;
  /** Bulan selesai 'YYYY-MM'. null bila masih berlangsung atau bila hanya satu bulan yang ditulis. */
  selesai: string | null;
  /** true bila sisi kanan berisi "Sekarang" (atau padanannya). */
  berlangsung: boolean;
}

const duaDigit = (n: number): string => String(n).padStart(2, '0');

function uraiBulan(s: string): string | null {
  const t = s.trim();
  let m = /^([a-z]+)\.?\s+(\d{4})$/.exec(t);
  if (m) {
    const b = ALIAS_BULAN.get(m[1]);
    return b ? `${m[2]}-${duaDigit(b)}` : null;
  }
  m = /^(\d{1,2})\/(\d{4})$/.exec(t);
  if (m) {
    const b = Number(m[1]);
    return b >= 1 && b <= 12 ? `${m[2]}-${duaDigit(b)}` : null;
  }
  return null;
}

/** 'YYYY-MM' -> "Jan 2023". Mengembalikan '' bila bukan format yang benar. */
export function formatBulan(ym: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(ym);
  if (!m) return '';
  const i = Number(m[2]);
  if (i < 1 || i > 12) return '';
  return `${BULAN[i - 1]} ${m[1]}`;
}

/**
 * Menyusun teks periode. selesai = null berarti masih berlangsung ("Jan 2023 - Sekarang").
 * selesai kosong ('') berarti bulan selesai belum dipilih, hasilnya hanya bulan mulai ("Jan 2023").
 * Mengembalikan '' bila bulan mulai tidak valid.
 */
export function formatPeriode(mulai: string, selesai: string | null): string {
  const awal = formatBulan(mulai);
  if (!awal) return '';
  if (selesai === null) return `${awal} - Sekarang`;
  const akhir = formatBulan(selesai);
  return akhir ? `${awal} - ${akhir}` : awal;
}

/**
 * Membaca teks periode bila formatnya dikenali: "Jan 2023 - Des 2024", "Jan 2023 - Sekarang", "Januari 2023", "01/2023 - 12/2024".
 * Mengembalikan null bila tidak dikenali (mis. hanya tahun, "2018 - 2021"); pengguna tetap bebas mengetik manual.
 */
export function urai(teks: string): PeriodeUrai | null {
  const t = teks.trim().toLowerCase().replace(/[\u2013\u2014]/g, '-');
  if (!t) return null;
  const bagian = t.split(/\s*-\s*/);
  if (bagian.length > 2) return null;
  const mulai = uraiBulan(bagian[0]);
  if (!mulai) return null;
  if (bagian.length === 1) return { mulai, selesai: null, berlangsung: false };
  if (BERLANGSUNG.test(bagian[1])) return { mulai, selesai: null, berlangsung: true };
  const selesai = uraiBulan(bagian[1]);
  if (!selesai) return null;
  return { mulai, selesai, berlangsung: false };
}
