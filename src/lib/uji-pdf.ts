// Penganalisis PDF sederhana untuk uji template (hanya di server, hanya development).
// Membaca struktur PDF hasil react-pdf: jumlah halaman, jumlah operasi teks (Tj/TJ) tiap halaman, dan urutan teks
// sebagaimana tertulis di dalam PDF (urutan yang juga dibaca sistem ATS). Pemeriksaan ini kasar dan BUKAN pengganti
// melihat hasilnya dengan mata atau mencobanya di sistem ATS sungguhan.
import { inflateSync } from 'zlib';
import { createRequire } from 'module';
import * as path from 'path';
import type { CvData } from './tipe';

export interface HasilAnalisis {
  halaman: number;
  /** Operasi teks per halaman; null bila isi halaman tidak bisa dibaca parser sederhana ini. */
  teksPerHalaman: number[] | null;
}

interface IsiPdf {
  halaman: number;
  /** Isi (terurai) aliran konten tiap halaman; null bila ada halaman yang tidak terbaca. */
  konten: string[] | null;
}

function bacaPdf(buf: Buffer): IsiPdf {
  const s = buf.toString('latin1'); // latin1 = 1 karakter per byte, jadi indeks teks sama dengan indeks byte
  const objek = new Map<number, { awal: number; akhir: number }>();
  const re = /(\d+) 0 obj/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s)) !== null) {
    const akhir = s.indexOf('endobj', m.index);
    if (akhir < 0) break;
    objek.set(Number(m[1]), { awal: m.index + m[0].length, akhir });
    re.lastIndex = akhir;
  }

  const kontenHalaman: number[] = [];
  objek.forEach(({ awal, akhir }) => {
    const tubuh = s.slice(awal, akhir);
    if (/\/Type\s*\/Page(?![A-Za-z])/.test(tubuh)) {
      const c = /\/Contents\s+(\d+)\s+0\s+R/.exec(tubuh);
      kontenHalaman.push(c ? Number(c[1]) : -1);
    }
  });

  const isi = kontenHalaman.map((id) => {
    const o = objek.get(id);
    if (!o) return null;
    const tubuh = s.slice(o.awal, o.akhir);
    const i = tubuh.indexOf('stream');
    const j = tubuh.lastIndexOf('endstream');
    if (i < 0 || j < 0) return null;
    let mulai = o.awal + i + 'stream'.length;
    if (buf[mulai] === 0x0d) mulai++;
    if (buf[mulai] === 0x0a) mulai++;
    let selesai = o.awal + j;
    if (buf[selesai - 1] === 0x0a) selesai--;
    if (buf[selesai - 1] === 0x0d) selesai--;
    let data: Buffer = buf.subarray(mulai, selesai);
    try {
      if (/FlateDecode/.test(tubuh.slice(0, i))) data = inflateSync(data);
    } catch {
      return null;
    }
    return data.toString('latin1');
  });

  return { halaman: kontenHalaman.length, konten: isi.some((x) => x === null) ? null : (isi as string[]) };
}

export function analisisPdf(buf: Buffer): HasilAnalisis {
  const { halaman, konten } = bacaPdf(buf);
  return { halaman, teksPerHalaman: konten ? konten.map((k) => (k.match(/\bT[jJ]\b/g) ?? []).length) : null };
}

function dariHeks(h: string): string {
  let t = '';
  for (let i = 0; i + 1 < h.length; i += 2) t += String.fromCharCode(parseInt(h.slice(i, i + 2), 16));
  return t;
}

function dariLiteral(l: string): string {
  return l
    .replace(/\\([0-7]{1,3})/g, (_, o: string) => String.fromCharCode(parseInt(o, 8)))
    .replace(/\\([()\\])/g, '$1');
}

/**
 * Teks per halaman dalam urutan penulisan di PDF. Untuk font standar (Helvetica, Times, Courier) kode karakter
 * tertulis apa adanya sehingga bisa dibaca kembali. Font yang tersemat (glyph id) tidak bisa dibaca: hasilnya null.
 */
export function teksUrutan(buf: Buffer): string[] | null {
  const { konten } = bacaPdf(buf);
  if (!konten) return null;
  const pola = /\[([^\]]*)\]\s*TJ|<([0-9a-fA-F]+)>\s*Tj|\(((?:\\.|[^\\)])*)\)\s*Tj/g;
  return konten.map((k) => {
    const potong: string[] = [];
    let m: RegExpExecArray | null;
    while ((m = pola.exec(k)) !== null) {
      if (m[1] !== undefined) {
        let t = '';
        const bagian = /<([0-9a-fA-F]*)>|\(((?:\\.|[^\\)])*)\)/g;
        let b: RegExpExecArray | null;
        while ((b = bagian.exec(m[1])) !== null) t += b[1] !== undefined ? dariHeks(b[1]) : dariLiteral(b[2]);
        potong.push(t);
      } else if (m[2] !== undefined) potong.push(dariHeks(m[2]));
      else if (m[3] !== undefined) potong.push(dariLiteral(m[3]));
    }
    return potong.join('\n');
  });
}

/**
 * Pemeriksaan bacaan ATS untuk template yang mengaku ramah ATS: teks harus bisa dibaca mesin, nama dan kontak
 * ada, serta urutannya masuk akal (nama, lalu kontak, lalu judul bagian). Mengembalikan daftar catatan; kosong = lulus.
 */
export function periksaAts(buf: Buffer, cv: CvData): string[] {
  const halaman = teksUrutan(buf);
  if (!halaman) return ['ATS: isi PDF tidak bisa dibaca pemeriksa; salin teks dari PDF secara manual untuk memastikan.'];
  const semua = halaman.join('\n').toLowerCase();
  if (semua.replace(/\s/g, '').length < 20) {
    return ['ATS: tidak ada teks yang terbaca dari PDF (mungkin font tersemat atau format berbeda dari dugaan pemeriksa).'];
  }
  const catatan: string[] = [];
  const pertama = halaman[0].toLowerCase();
  const nama = cv.identitas.nama.trim().toLowerCase();
  const email = cv.identitas.email.trim().toLowerCase();
  const telepon = cv.identitas.telepon.trim();

  const iNama = nama ? pertama.indexOf(nama) : -1;
  if (nama && iNama < 0) catatan.push('ATS: nama lengkap tidak ditemukan utuh di halaman pertama.');
  const iEmail = email ? pertama.indexOf(email) : -1;
  if (email && iEmail < 0) catatan.push('ATS: email tidak ditemukan utuh di halaman pertama.');
  if (telepon && !pertama.includes(telepon.toLowerCase())) catatan.push('ATS: nomor telepon tidak ditemukan utuh di halaman pertama.');

  // Judul bagian yang lazim dicari sistem ATS. Cukup salah satunya ada.
  const judul = ['pengalaman', 'pendidikan', 'keterampilan', 'keahlian'];
  const posisiJudul = judul.map((j) => pertama.indexOf(j)).filter((i) => i >= 0);
  if (posisiJudul.length === 0) {
    catatan.push('ATS: judul bagian lazim (pengalaman, pendidikan, keterampilan) tidak ditemukan di halaman pertama.');
  } else {
    const awalJudul = Math.min(...posisiJudul);
    if (iNama >= 0 && iEmail >= 0 && iEmail < iNama) catatan.push('ATS: urutan baca janggal, email muncul sebelum nama.');
    if (iEmail >= 0 && iEmail > awalJudul) catatan.push('ATS: urutan baca janggal, kontak muncul setelah judul bagian pertama.');
  }
  return catatan;
}

/**
 * Memuat pdfjs-dist (build legacy untuk Node) lewat require biasa agar tidak ikut dibundel webpack. Di Node, alamat worker
 * diberikan eksplisit supaya "fake worker" pdf.js pasti ditemukan.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function muatPdfjs(): any {
  const muat = createRequire(path.join(process.cwd(), 'package.json'));
  const pdfjs = muat('pdfjs-dist/legacy/build/pdf.js');
  try {
    if (pdfjs.GlobalWorkerOptions && !pdfjs.GlobalWorkerOptions.workerSrc) {
      pdfjs.GlobalWorkerOptions.workerSrc = muat.resolve('pdfjs-dist/legacy/build/pdf.worker.js');
    }
  } catch {
    // Abaikan: bila alamat worker tidak bisa diberikan, pdf.js memakai bawaannya.
  }
  return pdfjs;
}

export interface UkuranIsi {
  /** Persen tinggi halaman yang terisi (posisi garis dasar teks isi terendah dari tepi atas), per halaman. */
  persen: number[];
  tinggiHalaman: number;
}

/**
 * Mengukur seberapa penuh tiap halaman: posisi teks isi paling bawah dibanding tinggi halaman. Nomor halaman
 * ("Halaman x dari y") tidak dihitung karena selalu menempel di tepi bawah. Memakai pdfjs-dist (sudah terpasang untuk
 * preview) lewat require biasa agar tidak ikut dibundel webpack. Ukuran ini kasar: memakai garis dasar teks, bukan
 * tepi bawah kotak atau dekorasi.
 */
export async function ukurIsi(buf: Buffer): Promise<UkuranIsi | { galat: string }> {
  try {
    const pdfjs = muatPdfjs();
    const dok = await pdfjs.getDocument({
      data: new Uint8Array(buf),
      useWorkerFetch: false,
      isEvalSupported: false,
      disableFontFace: true,
      useSystemFonts: false,
      verbosity: 0,
    }).promise;
    const persen: number[] = [];
    let tinggiHalaman = 0;
    for (let i = 1; i <= dok.numPages; i++) {
      const hal = await dok.getPage(i);
      const vp = hal.getViewport({ scale: 1 });
      tinggiHalaman = vp.height;
      const isi = await hal.getTextContent();
      let terendah = 0;
      for (const it of isi.items as { str?: string; transform?: number[] }[]) {
        const teks = (it.str ?? '').trim();
        if (!teks || !it.transform || /^Halaman \d+ dari \d+$/.test(teks)) continue;
        // transform[5] = garis dasar diukur dari tepi bawah; ubah menjadi jarak dari tepi atas.
        const dariAtas = vp.height - it.transform[5];
        if (dariAtas > terendah) terendah = dariAtas;
      }
      persen.push(Math.min(100, Math.round((terendah / vp.height) * 100)));
    }
    await dok.destroy();
    return { persen, tinggiHalaman };
  } catch (err) {
    return { galat: err instanceof Error ? err.message.slice(0, 160) : String(err).slice(0, 160) };
  }
}

interface ItemTeksPdf {
  str?: string;
  transform?: number[];
  width?: number;
  height?: number;
}
interface HalamanPdfjs {
  getViewport(o: { scale: number }): { width: number; height: number };
  getTextContent(): Promise<{ items: ItemTeksPdf[] }>;
}
interface DokPdfjs {
  numPages: number;
  getPage(n: number): Promise<HalamanPdfjs>;
  destroy(): Promise<void>;
}

/**
 * Pemeriksaan OBJEKTIF teks bertumpuk dan konten terpotong, tanpa melihat gambar. Membaca posisi dan lebar tiap potong
 * teks di PDF hasil render (pdfjs), lalu melaporkan (a) dua potong teks yang kotaknya saling menimpa dan (b) teks yang
 * menyentuh tepi halaman (kemungkinan terpotong). Kotak huruf dibuat dari 0,2 em di bawah garis dasar sampai 0,75 em di
 * atasnya, sehingga dua baris berjarak normal (garis dasar berjarak lebih dari 0,95 em) tidak dilaporkan.
 *
 * Batas: ini hanya memeriksa TEKS. Elemen non-teks (bentuk, foto, ornamen) yang menutupi teks tidak terdeteksi, dan
 * rapi atau tidaknya tampilan tetap harus dinilai dengan mata. Hasil kosong = tidak ada tumpang tindih teks yang terdeteksi.
 * Jalankan pada PDF tanpa watermark (watermark memang menimpa teks).
 */
export async function periksaTumpang(buf: Buffer): Promise<string[] | { galat: string }> {
  try {
    const pdfjs = muatPdfjs() as { getDocument: (o: unknown) => { promise: Promise<DokPdfjs> } };
    const dok = await pdfjs.getDocument({
      data: new Uint8Array(buf),
      useWorkerFetch: false,
      isEvalSupported: false,
      disableFontFace: true,
      useSystemFonts: false,
      verbosity: 0,
    }).promise;
    const hasil: string[] = [];
    for (let i = 1; i <= dok.numPages; i++) {
      const hal = await dok.getPage(i);
      const vp = hal.getViewport({ scale: 1 });
      const isi = await hal.getTextContent();
      const kotak: { t: string; x1: number; x2: number; y1: number; y2: number }[] = [];
      for (const it of isi.items) {
        const teks = (it.str ?? '').trim();
        if (!teks || !it.transform) continue;
        const ukuran = Math.abs(it.height || it.transform[3] || 0);
        const lebar = Math.abs(it.width || 0);
        if (ukuran <= 0 || lebar <= 0) continue;
        const x = it.transform[4];
        const y = it.transform[5];
        kotak.push({ t: teks, x1: x, x2: x + lebar, y1: y - 0.2 * ukuran, y2: y + 0.75 * ukuran });
      }
      for (const b of kotak) {
        if (b.x1 < 10 || b.x2 > vp.width - 10) hasil.push(`Hal ${i}: "${b.t.slice(0, 30)}" menyentuh tepi halaman (x ${Math.round(b.x1)} sampai ${Math.round(b.x2)}); mungkin terpotong.`);
      }
      for (let a = 0; a < kotak.length; a++) {
        for (let c = a + 1; c < kotak.length; c++) {
          const p = kotak[a];
          const q = kotak[c];
          const ix = Math.min(p.x2, q.x2) - Math.max(p.x1, q.x1);
          const iy = Math.min(p.y2, q.y2) - Math.max(p.y1, q.y1);
          if (ix > 1.5 && iy > 0.3 * Math.min(p.y2 - p.y1, q.y2 - q.y1)) {
            hasil.push(`Hal ${i}: "${p.t.slice(0, 30)}" menimpa "${q.t.slice(0, 30)}" (sekitar x ${Math.round(Math.max(p.x1, q.x1))}, y ${Math.round(vp.height - Math.max(p.y1, q.y1))} dari atas).`);
          }
        }
      }
    }
    await dok.destroy();
    return hasil.slice(0, 8).map((x) => `TUMPANG: ${x}`);
  } catch (err) {
    return { galat: err instanceof Error ? err.message.slice(0, 160) : String(err).slice(0, 160) };
  }
}
