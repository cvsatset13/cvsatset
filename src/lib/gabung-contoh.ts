// Menggabungkan data pengguna dengan data contoh HANYA untuk preview di editor, supaya preview selalu penuh dan
// tetap sinkron dengan apa yang diketik pengguna:
// - isian yang sudah diisi pengguna dipakai apa adanya;
// - isian atau bagian yang masih kosong dipinjami contoh (sesuai profesi dan desain yang dipilih);
// - begitu pengguna mengisi satu bagian, contoh di bagian itu hilang seluruhnya diganti isi pengguna.
// Hasil gabungan TIDAK PERNAH dipakai untuk unduhan atau disimpan; unduhan selalu memakai data pengguna saja.
import { contohKatalog } from './katalog-contoh';
import type { CvData, RiwayatItem } from './tipe';

/** Satu bagian yang masih berupa contoh: label untuk tombol, langkah untuk buka() di editor. */
export interface BagianContoh {
  label: string;
  langkah: string;
}

export interface Gabungan {
  /** Data untuk preview: isian pengguna + contoh di tempat yang kosong. */
  cv: CvData;
  /** Bagian yang masih contoh (kosong = semuanya sudah isian pengguna). */
  contoh: BagianContoh[];
  /** Semua teks yang berasal dari contoh; dipakai preview untuk memberi tanda kuning. */
  teksContoh: string[];
}

const ada = (s: string | undefined): boolean => !!s && s.trim() !== '';
const riwayatTerisi = (r: RiwayatItem[]) => r.some((x) => ada(x.posisi) || ada(x.tempat) || x.butir.some(ada));

const LABEL_RIWAYAT = {
  pengalaman: 'Pengalaman kerja',
  magang: 'Magang',
  organisasi: 'Organisasi',
  proyek: 'Proyek',
} as const;

export function gabungContoh(cv: CvData): Gabungan {
  const dasar = contohKatalog(cv.template, cv.profesiId);
  const hasil: CvData = { ...cv, identitas: { ...cv.identitas } };
  const contoh: BagianContoh[] = [];
  const teks: string[] = [];
  const disembunyikan = (k: string) => (cv.sembunyikan as string[]).includes(k);

  let identitasPinjam = false;
  for (const f of ['nama', 'posisi', 'telepon', 'email', 'kota'] as const) {
    if (!ada(cv.identitas[f])) {
      hasil.identitas[f] = dasar.identitas[f];
      identitasPinjam = true;
      teks.push(dasar.identitas[f]);
    }
  }
  if (identitasPinjam) contoh.push({ label: 'Identitas', langkah: 'Identitas & kontak' });

  if (!ada(cv.ringkasan) && !disembunyikan('ringkasan')) {
    hasil.ringkasan = dasar.ringkasan;
    teks.push(dasar.ringkasan);
    contoh.push({ label: 'Ringkasan', langkah: 'Ringkasan profil' });
  }

  for (const b of ['pengalaman', 'magang', 'organisasi', 'proyek'] as const) {
    if (riwayatTerisi(cv[b]) || disembunyikan(b) || dasar[b].length === 0) continue;
    // Pengguna yang menyatakan belum punya pengalaman kerja tidak diberi contoh pengalaman kerja.
    if (b === 'pengalaman' && cv.tanpaPengalaman) continue;
    hasil[b] = dasar[b];
    contoh.push({ label: LABEL_RIWAYAT[b], langkah: `bagian-${b}` });
    for (const it of dasar[b]) teks.push(it.posisi, it.tempat, it.periode, ...it.butir);
  }

  if (!cv.pendidikan.some((p) => ada(p.jenjang) || ada(p.institusi)) && !disembunyikan('pendidikan') && dasar.pendidikan.length > 0) {
    hasil.pendidikan = dasar.pendidikan;
    contoh.push({ label: 'Pendidikan', langkah: 'bagian-pendidikan' });
    for (const p of dasar.pendidikan) teks.push(p.jenjang, p.institusi, p.tahun, p.detail ?? '');
  }

  if (!cv.keterampilan.some(ada) && !disembunyikan('keterampilan') && dasar.keterampilan.length > 0) {
    hasil.keterampilan = dasar.keterampilan;
    contoh.push({ label: 'Keterampilan', langkah: 'bagian-keterampilan' });
    teks.push(...dasar.keterampilan);
  }

  if (!cv.sertifikasi.some((c) => ada(c.nama) || ada(c.penerbit)) && !disembunyikan('sertifikasi') && dasar.sertifikasi.length > 0) {
    hasil.sertifikasi = dasar.sertifikasi;
    contoh.push({ label: 'Sertifikasi', langkah: 'bagian-sertifikasi' });
    for (const c of dasar.sertifikasi) teks.push(c.nama, c.penerbit, c.tahun);
  }

  if (!cv.bahasa.some((b) => ada(b.nama)) && !disembunyikan('bahasa') && dasar.bahasa.length > 0) {
    hasil.bahasa = dasar.bahasa;
    contoh.push({ label: 'Bahasa', langkah: 'bagian-bahasa' });
    for (const b of dasar.bahasa) teks.push(b.nama, b.level);
  }

  return { cv: hasil, contoh, teksContoh: teks.filter(ada) };
}

// ---- Pembantu untuk editor: mengubah ketukan di teks contoh menjadi isian kosong yang siap diketik ----

type DaftarBerId = { id: string }[];
const daftarDi = (cv: CvData, bagian: string): DaftarBerId | undefined => {
  const d = (cv as unknown as Record<string, unknown>)[bagian];
  return Array.isArray(d) ? (d as DaftarBerId) : undefined;
};

/** Apakah CV pengguna punya item dengan id ini di bagian tersebut (false = item itu hanya contoh di preview). */
export function adaItem(cv: CvData, bagian: string, itemId: string): boolean {
  return !!daftarDi(cv, bagian)?.some((x) => x.id === itemId);
}

/** Id item pertama milik pengguna di bagian ini (mis. isian kosong yang sudah dibuat), atau undefined. */
export function idItemPertama(cv: CvData, bagian: string): string | undefined {
  return daftarDi(cv, bagian)?.[0]?.id;
}

/** Tambahkan satu item kosong (dengan id yang ditentukan) di bagian ini. Bagian yang tidak berdaftar dibiarkan. */
export function tambahItemKosong(c: CvData, bagian: string, id: string): CvData {
  switch (bagian) {
    case 'pengalaman':
    case 'magang':
    case 'organisasi':
    case 'proyek': {
      const item: RiwayatItem = { id, posisi: '', tempat: '', periode: '', butir: [] };
      return { ...c, [bagian]: [...c[bagian], item] };
    }
    case 'pendidikan':
      return { ...c, pendidikan: [...c.pendidikan, { id, jenjang: '', institusi: '', tahun: '', detail: '' }] };
    case 'sertifikasi':
      return { ...c, sertifikasi: [...c.sertifikasi, { id, nama: '', penerbit: '', tahun: '' }] };
    case 'bahasa':
      return { ...c, bahasa: [...c.bahasa, { id, nama: '', level: '' }] };
    default:
      return c;
  }
}
