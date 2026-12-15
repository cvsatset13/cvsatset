import { SEMUA_TEMPLATE } from '@/lib/cv-utils';
import { renderCvPdf } from '@/lib/pdf/renderCv';
import { BATAS_HALAMAN, KONDISI, LABEL_KONDISI, cvUji, kondisiSah, type Kondisi } from '@/lib/uji-kondisi';
import { analisisPdf, periksaAts, periksaTumpang, ukurIsi, type HasilAnalisis, type UkuranIsi } from '@/lib/uji-pdf';
import { infoTemplate } from '@/lib/templates';
import { fotoUjiDataUrl } from '@/lib/uji-foto';
import type { TemplateId } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * HANYA untuk uji template saat pengembangan (404 di produksi). Semua data fiktif.
 *
 * Satu dokumen (PDF):
 *   /api/uji-template?template=healthcare-professional&kondisi=panjang
 *   tambahkan &foto=1 untuk memakai foto, &bersih=1 untuk melihat tanpa watermark
 *   kondisi: minimal | lengkap | panjang
 *   (parameter lama tetap jalan: panjang=1 = panjang, kosong=1 = minimal)
 *
 * Laporan JSON (render semua kondisi, periksa jumlah halaman dan teks yang dapat diseleksi):
 *   /api/uji-template?laporan=1                     semua template
 *   /api/uji-template?laporan=1&template=ats        satu template
 *
 * Halaman antarmuka: /uji-desain
 */

type Status = 'lulus' | 'perhatian' | 'gagal';

interface Baris {
  template: string;
  kondisi: Kondisi;
  foto: boolean;
  status: Status;
  /** PASS bila jumlah halaman sesuai standar (Minimal/Lengkap tepat 1, Panjang 1-2), halaman lanjutan tidak nyaris kosong, dan tidak ada teks bertumpuk. */
  pass: boolean;
  ms: number;
  halaman: number;
  teksPerHalaman: number[] | null;
  /** Persen tinggi halaman yang terisi (posisi teks isi terendah), per halaman. Null bila pengukuran gagal. */
  rasio: number[] | null;
  rasioPertama: number | null;
  catatan: string[];
  galat?: string;
}

// Memakai mesin yang sama dengan preview dan unduhan pengguna, termasuk perapatan agar muat satu halaman.
async function buatPdf(template: TemplateId, kondisi: Kondisi, foto: boolean, watermark: boolean): Promise<Buffer> {
  return renderCvPdf(cvUji(template, kondisi, foto ? fotoUjiDataUrl() : undefined), watermark);
}

// Pemeriksaan kasar; hasil "perhatian" berarti perlu dilihat langsung, bukan otomatis salah.
function catatanUji(kondisi: Kondisi, foto: boolean, a: HasilAnalisis, u: UkuranIsi | { galat: string }): string[] {
  const c: string[] = [];
  if ('galat' in u) {
    c.push(`Pengukuran posisi teks gagal (${u.galat}); kepenuhan halaman belum terukur.`);
  } else {
    const p = u.persen;
    // Kondisi yang harus tampak penuh (target >= 80% tinggi halaman pertama bila hanya satu halaman).
    const harusPenuh = kondisi === 'minimal' || (kondisi === 'lengkap' && !foto);
    if (harusPenuh && p.length === 1 && p[0] < 80) c.push(`Isi hanya sekitar ${p[0]}% tinggi halaman (target 80% atau lebih).`);
    if (p.length > 1 && p[p.length - 1] < 25) c.push(`Halaman terakhir hanya terisi sekitar ${p[p.length - 1]}% (nyaris kosong).`);
  }
  if (a.halaman === 0) c.push('Jumlah halaman tidak terbaca.');
  if (a.halaman > BATAS_HALAMAN[kondisi]) c.push(`Jadi ${a.halaman} halaman (batas ${BATAS_HALAMAN[kondisi]}).`);
  if (a.teksPerHalaman) {
    const total = a.teksPerHalaman.reduce((x, y) => x + y, 0);
    if (total === 0) c.push('Tidak ada teks yang dapat diseleksi.');
    a.teksPerHalaman.forEach((n, i) => {
      // Halaman lanjutan selalu punya nama dan nomor halaman (sekitar 2 operasi teks); lebih sedikit dari 5 = nyaris kosong.
      if (i > 0 && n <= 4) c.push(`Halaman ${i + 1} nyaris kosong (${n} operasi teks).`);
    });
  } else {
    c.push('Isi halaman tidak bisa dianalisis oleh pemeriksa sederhana; lihat PDF langsung.');
  }
  return c;
}

// Standar halaman: Minimal dan Lengkap tepat 1 halaman, Panjang 1-2 halaman; halaman lanjutan tidak boleh nyaris kosong.
function halamanSesuai(kondisi: Kondisi, a: HasilAnalisis, u: UkuranIsi | { galat: string }): boolean {
  if (a.halaman < 1 || a.halaman > BATAS_HALAMAN[kondisi]) return false;
  if (a.halaman > 1) {
    if (!('galat' in u) && u.persen.length > 1 && u.persen[u.persen.length - 1] < 25) return false;
    if (a.teksPerHalaman && a.teksPerHalaman.some((n, i) => i > 0 && n <= 4)) return false;
  }
  return true;
}

export async function GET(req: Request): Promise<Response> {
  if (process.env.NODE_ENV === 'production') return new Response('Tidak tersedia.', { status: 404 });

  const q = new URL(req.url).searchParams;

  // Laporan: semua kondisi untuk satu atau semua template.
  if (q.get('laporan') === '1') {
    const diminta = q.get('template');
    const sasaran: TemplateId[] = diminta ? SEMUA_TEMPLATE.filter((t) => t === diminta) : SEMUA_TEMPLATE;
    if (sasaran.length === 0) return Response.json({ galat: 'Template tidak dikenal.', tersedia: SEMUA_TEMPLATE }, { status: 400 });

    const hasil: Baris[] = [];
    for (const template of sasaran) {
      for (const { kondisi, foto } of KONDISI.flatMap((k) => [false, true].map((f) => ({ kondisi: k, foto: f })))) {
        const mulai = Date.now();
        try {
          // Tanpa watermark supaya hitungan teks tidak tercampur watermark.
          const pdf = await buatPdf(template, kondisi, foto, false);
          const a = analisisPdf(pdf);
          const u = await ukurIsi(pdf);
          const catatan = catatanUji(kondisi, foto, a, u);
          // Teks bertumpuk atau menyentuh tepi halaman = cacat tata letak (bukan sekadar catatan).
          const tumpang = await periksaTumpang(pdf);
          const adaTumpang = Array.isArray(tumpang) && tumpang.length > 0;
          if (Array.isArray(tumpang)) catatan.push(...tumpang);
          else catatan.push(`Pemeriksaan tumpang tindih gagal (${tumpang.galat}); bagian ini belum terukur.`);
          // Template yang mengaku ramah ATS juga diperiksa urutan bacanya (nama, lalu kontak, lalu judul bagian).
          if (infoTemplate(template).ramahAts) catatan.push(...periksaAts(pdf, cvUji(template, kondisi, foto ? fotoUjiDataUrl() : undefined)));
          const rasio = 'galat' in u ? null : u.persen;
          const status: Status = a.halaman > BATAS_HALAMAN[kondisi] || adaTumpang ? 'gagal' : catatan.length ? 'perhatian' : 'lulus';
          hasil.push({ template, kondisi, foto, status, pass: halamanSesuai(kondisi, a, u) && !adaTumpang, ms: Date.now() - mulai, halaman: a.halaman, teksPerHalaman: a.teksPerHalaman, rasio, rasioPertama: rasio ? rasio[0] : null, catatan });
        } catch (err) {
          hasil.push({
            template,
            kondisi,
            foto,
            status: 'gagal',
            pass: false,
            ms: Date.now() - mulai,
            halaman: 0,
            teksPerHalaman: null,
            rasio: null,
            rasioPertama: null,
            catatan: [],
            galat: err instanceof Error ? `${err.name}: ${err.message}`.slice(0, 300) : String(err).slice(0, 300),
          });
        }
      }
    }
    const hitung = (s: Status) => hasil.filter((h) => h.status === s).length;
    return Response.json({ ringkas: { total: hasil.length, lulus: hitung('lulus'), perhatian: hitung('perhatian'), gagal: hitung('gagal') }, hasil });
  }

  // Satu dokumen PDF.
  const template = (q.get('template') ?? 'ats') as TemplateId;
  if (!SEMUA_TEMPLATE.includes(template)) {
    return Response.json({ galat: 'Template tidak dikenal.', tersedia: SEMUA_TEMPLATE }, { status: 400 });
  }
  const kondisiParam = q.get('kondisi');
  const kondisi: Kondisi = kondisiSah(kondisiParam) ? kondisiParam : q.get('panjang') === '1' ? 'panjang' : q.get('kosong') === '1' ? 'minimal' : 'lengkap';
  const foto = q.get('foto') === '1';

  try {
    const pdf = await buatPdf(template, kondisi, foto, q.get('bersih') !== '1');
    return new Response(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="uji-${template}-${kondisi}${foto ? '-foto' : ''}.pdf"`,
        'Cache-Control': 'no-store',
        'X-Kondisi': LABEL_KONDISI[kondisi],
      },
    });
  } catch (err) {
    return Response.json({ galat: 'Gagal membuat PDF.', rincian: String(err) }, { status: 500 });
  }
}
