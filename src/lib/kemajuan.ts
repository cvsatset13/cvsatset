// Status dan kemajuan pengisian per bagian editor. Fungsi murni: hasilnya hanya bergantung pada CV dan hasil periksaCv,
// jadi lencana di header akordeon selalu sejalan dengan kartu "Cek kelengkapan" (tidak ada aturan kelengkapan kedua).
import type { HasilPeriksa } from './bantuanKonten';
import { ambilProfil } from './profesi';
import { pendidikanContoh, riwayatContoh, sertifikasiContoh } from './sisaContoh';
import { infoTemplate } from './templates';
import type { CvData, RiwayatItem } from './tipe';

export type StatusBagian = 'kosong' | 'sebagian' | 'lengkap' | 'lewat';

export interface InfoBagian {
  status: StatusBagian;
  /** Teks pada lencana di header kartu. */
  label: string;
  /** Satu baris ringkasan isi, tampil di bawah judul saat kartu tertutup. */
  ringkas: string;
}

export interface Kemajuan {
  /** Kuncinya sama dengan judul kartu di editor. */
  bagian: Record<string, InfoBagian>;
  persen: number;
  selesai: number;
  total: number;
  teks: string;
}

const PROFESI = 'Profesi & desain';
const IDENTITAS = 'Identitas & kontak';
const PENGALAMAN = 'Pengalaman';
const PENDIDIKAN = 'Pendidikan & keterampilan';
const RINGKASAN = 'Ringkasan profil';
const TAMBAHAN = 'Tambahan (opsional)';

// Bagian utama yang dihitung dalam bar kemajuan. Profesi & desain adalah pengaturan, Tambahan opsional, jadi keduanya tidak ikut.
const UTAMA = [IDENTITAS, PENGALAMAN, PENDIDIKAN, RINGKASAN];

// Kartu tempat sebuah tujuan perbaikan (`langkah` dari periksaCv) berada.
const PETA_LANGKAH: Record<string, string> = {
  [IDENTITAS]: IDENTITAS,
  [RINGKASAN]: RINGKASAN,
  [PENGALAMAN]: PENGALAMAN,
  'bagian-pengalaman': PENGALAMAN,
  'bagian-magang': PENGALAMAN,
  'bagian-pendidikan': PENDIDIKAN,
  'bagian-keterampilan': PENDIDIKAN,
  'bagian-organisasi': TAMBAHAN,
  'bagian-proyek': TAMBAHAN,
  'bagian-sertifikasi': TAMBAHAN,
  'bagian-bahasa': TAMBAHAN,
};

const ada = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';
const potong = (s: string, maks: number) => (s.length > maks ? `${s.slice(0, maks - 1).trimEnd()}…` : s);

// Entri riwayat yang benar-benar diisi pengguna (bukan kosong, bukan sisa contoh).
const riwayatIsi = (daftar: RiwayatItem[]) => daftar.filter((it) => (ada(it.posisi) || ada(it.tempat)) && !riwayatContoh(it));

export function hitungKemajuan(cv: CvData, periksa: HasilPeriksa): Kemajuan {
  // Jumlah masalah dari periksaCv per kartu.
  const masalah: Record<string, number> = {};
  for (const r of periksa.rinci) {
    const kartu = r.langkah ? PETA_LANGKAH[r.langkah] : undefined;
    if (kartu) masalah[kartu] = (masalah[kartu] ?? 0) + 1;
  }
  const bagian: Record<string, InfoBagian> = {};

  // Profesi & desain
  const profil = ambilProfil(cv.profesiId);
  const desain = infoTemplate(cv.template).nama;
  bagian[PROFESI] = profil
    ? { status: 'lengkap', label: 'Dipilih', ringkas: `${profil.label} · ${desain}` }
    : { status: 'kosong', label: 'Belum dipilih', ringkas: `Desain: ${desain}` };

  // Identitas & kontak
  const id = cv.identitas;
  const terisi = [id.nama, id.posisi, id.telepon, id.email, id.kota].filter(ada).length;
  if (terisi === 0) {
    bagian[IDENTITAS] = { status: 'kosong', label: 'Belum diisi', ringkas: '' };
  } else if (terisi === 5 && !masalah[IDENTITAS]) {
    bagian[IDENTITAS] = { status: 'lengkap', label: 'Lengkap', ringkas: [id.nama, id.posisi].filter(ada).join(' · ') };
  } else {
    bagian[IDENTITAS] = {
      status: 'sebagian',
      label: 'Sebagian',
      ringkas: terisi < 5 ? `${terisi} dari 5 kolom terisi` : [id.nama, id.posisi].filter(ada).join(' · '),
    };
  }

  // Pengalaman (pengalaman kerja + magang)
  const kerja = riwayatIsi(cv.pengalaman);
  const magang = riwayatIsi(cv.magang);
  const jumlahKerja = kerja.length + magang.length;
  if (jumlahKerja > 0) {
    const pertama = kerja[0] ?? magang[0];
    const nama = [pertama.posisi, pertama.tempat].filter(ada).join(' · ');
    bagian[PENGALAMAN] = {
      status: masalah[PENGALAMAN] ? 'sebagian' : 'lengkap',
      label: masalah[PENGALAMAN] ? 'Sebagian' : 'Lengkap',
      ringkas: jumlahKerja > 1 ? `${nama} (+${jumlahKerja - 1} lagi)` : nama,
    };
  } else if (cv.tanpaPengalaman) {
    bagian[PENGALAMAN] = masalah[PENGALAMAN]
      ? { status: 'sebagian', label: 'Perlu dilengkapi', ringkas: 'Belum punya pengalaman kerja' }
      : { status: 'lewat', label: 'Dilewati', ringkas: 'Belum punya pengalaman kerja' };
  } else {
    bagian[PENGALAMAN] = { status: 'kosong', label: 'Belum diisi', ringkas: '' };
  }

  // Pendidikan & keterampilan
  const pendidikan = cv.pendidikan.filter((p) => (ada(p.jenjang) || ada(p.institusi)) && !pendidikanContoh(p));
  const keterampilan = cv.keterampilan.filter(ada);
  if (pendidikan.length === 0 && keterampilan.length === 0) {
    bagian[PENDIDIKAN] = { status: 'kosong', label: 'Belum diisi', ringkas: '' };
  } else {
    const kurang = masalah[PENDIDIKAN] || pendidikan.length === 0 || keterampilan.length === 0;
    bagian[PENDIDIKAN] = {
      status: kurang ? 'sebagian' : 'lengkap',
      label: kurang ? 'Sebagian' : 'Lengkap',
      ringkas: `${pendidikan.length} pendidikan · ${keterampilan.length} keterampilan`,
    };
  }

  // Ringkasan profil
  const ringkasan = cv.ringkasan.trim();
  if (cv.sembunyikan.includes('ringkasan')) {
    bagian[RINGKASAN] = { status: 'lewat', label: 'Disembunyikan', ringkas: 'Tidak tampil di CV' };
  } else if (!ringkasan) {
    bagian[RINGKASAN] = { status: 'kosong', label: 'Belum diisi', ringkas: '' };
  } else {
    bagian[RINGKASAN] = {
      status: masalah[RINGKASAN] ? 'sebagian' : 'lengkap',
      label: masalah[RINGKASAN] ? 'Perlu dicek' : 'Lengkap',
      ringkas: potong(ringkasan, 60),
    };
  }

  // Tambahan (opsional)
  const org = riwayatIsi(cv.organisasi).length;
  const proyek = riwayatIsi(cv.proyek).length;
  const sertifikasi = cv.sertifikasi.filter((c) => (ada(c.nama) || ada(c.penerbit)) && !sertifikasiContoh(c)).length;
  const bahasa = cv.bahasa.filter((b) => ada(b.nama)).length;
  if (org + proyek + sertifikasi + bahasa === 0) {
    bagian[TAMBAHAN] = { status: 'kosong', label: 'Opsional', ringkas: 'Isi hanya bila relevan' };
  } else {
    bagian[TAMBAHAN] = {
      status: masalah[TAMBAHAN] ? 'sebagian' : 'lengkap',
      label: masalah[TAMBAHAN] ? 'Perlu dicek' : 'Terisi',
      ringkas: [org ? `${org} organisasi` : '', proyek ? `${proyek} proyek` : '', sertifikasi ? `${sertifikasi} sertifikasi` : '', bahasa ? `${bahasa} bahasa` : '']
        .filter(ada)
        .join(' · '),
    };
  }

  // Bar kemajuan: bagian utama yang lengkap (atau sengaja dilewati) bernilai 1, yang sebagian 0,5.
  let skor = 0;
  let selesai = 0;
  for (const k of UTAMA) {
    const s = bagian[k].status;
    if (s === 'lengkap' || s === 'lewat') {
      skor += 1;
      selesai += 1;
    } else if (s === 'sebagian') {
      skor += 0.5;
    }
  }
  const total = UTAMA.length;
  return {
    bagian,
    persen: Math.round((skor / total) * 100),
    selesai,
    total,
    teks: selesai === total ? 'Semua bagian utama lengkap.' : `${selesai} dari ${total} bagian utama lengkap`,
  };
}
