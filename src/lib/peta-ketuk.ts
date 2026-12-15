// Memetakan teks yang diketuk di preview PDF ke isian yang sesuai di formulir.
// Preview adalah PDF yang digambar ke canvas, jadi yang diketahui hanya potongan teks di posisi ketukan.
// Teks itu dicocokkan dengan isi preview (data pengguna + contoh); template tidak perlu diubah atau menandai apa pun.
// Item yang berasal dari contoh tetap diberi field berid contoh; editor yang memutuskan apakah isian kosong perlu dibuat
// (lihat adaItem / tambahItemKosong di gabung-contoh.ts).
import type { CvData } from './tipe';

export interface TargetKetuk {
  /** Kunci untuk buka() di editor: judul langkah atau id bagian (mis. "bagian-pengalaman"). */
  langkah: string;
  /** Nilai atribut data-field pada isian yang harus difokuskan: "nama", atau "bagian:idItem:kolom" untuk daftar. */
  field?: string;
}

// Huruf kecil, hanya huruf dan angka: cocok walau template mengubah huruf besar, tanda baca, atau spasi.
const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

interface Kandidat {
  nilai: string;
  target: TargetKetuk;
}

function kumpulkanKandidat(cv: CvData): Kandidat[] {
  const k: Kandidat[] = [];
  const tambah = (nilai: string | undefined, target: TargetKetuk) => {
    const v = n(nilai ?? '');
    if (v.length >= 2) k.push({ nilai: v, target });
  };
  const id = cv.identitas;
  tambah(id.nama, { langkah: 'Identitas & kontak', field: 'nama' });
  tambah(id.posisi, { langkah: 'Identitas & kontak', field: 'posisi' });
  tambah(id.telepon, { langkah: 'Identitas & kontak', field: 'telepon' });
  tambah(id.email, { langkah: 'Identitas & kontak', field: 'email' });
  tambah(id.kota, { langkah: 'Identitas & kontak', field: 'kota' });
  tambah(cv.ringkasan, { langkah: 'Ringkasan profil', field: 'ringkasan' });

  for (const bagian of ['pengalaman', 'magang', 'organisasi', 'proyek'] as const) {
    for (const it of cv[bagian]) {
      const langkah = `bagian-${bagian}`;
      tambah(it.posisi, { langkah, field: `${bagian}:${it.id}:posisi` });
      tambah(it.tempat, { langkah, field: `${bagian}:${it.id}:tempat` });
      tambah(it.periode, { langkah, field: `${bagian}:${it.id}:periode` });
      for (const b of it.butir) tambah(b, { langkah, field: `${bagian}:${it.id}:butir` });
    }
  }
  for (const p of cv.pendidikan) {
    const langkah = 'bagian-pendidikan';
    tambah(p.jenjang, { langkah, field: `pendidikan:${p.id}:jenjang` });
    tambah(p.institusi, { langkah, field: `pendidikan:${p.id}:institusi` });
    tambah(p.tahun, { langkah, field: `pendidikan:${p.id}:tahun` });
    tambah(p.detail, { langkah, field: `pendidikan:${p.id}:detail` });
  }
  for (const s of cv.keterampilan) tambah(s, { langkah: 'bagian-keterampilan' });
  for (const c of cv.sertifikasi) {
    const langkah = 'bagian-sertifikasi';
    tambah(c.nama, { langkah, field: `sertifikasi:${c.id}:nama` });
    tambah(c.penerbit, { langkah, field: `sertifikasi:${c.id}:penerbit` });
    tambah(c.tahun, { langkah, field: `sertifikasi:${c.id}:tahun` });
  }
  for (const b of cv.bahasa) {
    const langkah = 'bagian-bahasa';
    tambah(b.nama, { langkah, field: `bahasa:${b.id}:nama` });
    tambah(b.level, { langkah, field: `bahasa:${b.id}:level` });
  }
  return k;
}

// Judul bagian di CV (mis. "PENGALAMAN KERJA") tidak ada di data pengguna, jadi dikenali dari katanya.
const JUDUL: [RegExp, string][] = [
  [/pengalaman/, 'bagian-pengalaman'],
  [/magang|praktik/, 'bagian-magang'],
  [/organisasi|kepanitiaan/, 'bagian-organisasi'],
  [/proyek|portofolio/, 'bagian-proyek'],
  [/pendidikan|riwayatpendidikan/, 'bagian-pendidikan'],
  [/keterampilan|keahlian|kompetensi|kemampuan/, 'bagian-keterampilan'],
  [/sertifikasi|pelatihan|lisensi/, 'bagian-sertifikasi'],
  [/bahasa/, 'bagian-bahasa'],
  [/ringkasan|profil|tentang/, 'Ringkasan profil'],
  [/datapribadi|kontak/, 'Identitas & kontak'],
];

/**
 * Cari isian untuk teks yang diketuk. `cv` = data yang tampil di preview (boleh berisi contoh). `rel` (0..1) = posisi
 * ketukan di sepanjang teks itu; dipakai bila satu baris memuat beberapa isian sekaligus (mis. telepon | email | kota).
 * Mengembalikan null bila tidak ada yang cocok.
 */
export function cariTarget(cv: CvData, teks: string, rel = 0.5): TargetKetuk | null {
  const t = n(teks);
  if (t.length < 2) return null;
  const kandidat = kumpulkanKandidat(cv);

  // 1) Teks yang diketuk memuat satu atau beberapa isian utuh (nama, jabatan, telepon, baris kontak gabungan).
  const termuat = kandidat
    .filter((c) => c.nilai.length >= 3 && t.includes(c.nilai))
    .map((c) => ({ c, mulai: t.indexOf(c.nilai) }));
  if (termuat.length > 0) {
    const terpanjang = termuat.reduce((a, b) => (b.c.nilai.length > a.c.nilai.length ? b : a));
    // Satu isian menutupi sebagian besar teks: itu isiannya.
    if (terpanjang.c.nilai.length / t.length >= 0.6) return terpanjang.c.target;
    // Baris gabungan: pilih isian yang berada paling dekat dengan posisi ketukan.
    const idx = rel * t.length;
    const jarak = (x: { c: Kandidat; mulai: number }) => {
      const akhir = x.mulai + x.c.nilai.length;
      return idx < x.mulai ? x.mulai - idx : idx > akhir ? idx - akhir : 0;
    };
    return termuat.reduce((a, b) => (jarak(b) < jarak(a) ? b : a)).c.target;
  }

  // 2) Teks yang diketuk hanya potongan dari isian yang lebih panjang (baris lanjutan ringkasan atau poin).
  if (t.length >= 5) {
    const induk = kandidat.filter((c) => c.nilai.includes(t));
    if (induk.length > 0) return induk.reduce((a, b) => (b.nilai.length < a.nilai.length ? b : a)).target;
  }

  // 3) Judul bagian.
  if (t.length <= 30) {
    for (const [pola, langkah] of JUDUL) if (pola.test(t)) return { langkah };
  }
  return null;
}
