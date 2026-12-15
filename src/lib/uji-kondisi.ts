// Skenario data uji: tiga kondisi isi CV (masing-masing diuji tanpa dan dengan foto) yang harus tampil rapi di setiap template.
// Semua data FIKTIF dan hanya dipakai untuk uji (tidak pernah masuk ke CV pengguna).
import { CvData, RiwayatItem, TemplateId, UID } from './tipe';
import { contohKatalog } from './katalog-contoh';

// Tiga skenario saja. Variasi lain dilipat ke dalam data uji: CV Minimal sekaligus menguji kasus tanpa pengalaman kerja dan tanpa
// organisasi/sertifikasi; CV Panjang sekaligus menguji nama, jabatan, dan perusahaan yang panjang.
export const KONDISI = ['minimal', 'lengkap', 'panjang'] as const;

export type Kondisi = (typeof KONDISI)[number];

export const LABEL_KONDISI: Record<Kondisi, string> = {
  minimal: 'CV Minimal',
  lengkap: 'CV Lengkap',
  panjang: 'CV Panjang',
};

export const DESKRIPSI_KONDISI: Record<Kondisi, string> = {
  minimal: 'Satu halaman. Data dasar dan informasi terbatas (tanpa pengalaman kerja, organisasi, dan sertifikasi).',
  lengkap: 'Satu halaman. Data lengkap dengan tiga pengalaman; komposisi harus tampak optimal.',
  panjang: 'Maksimal dua halaman. Lima pengalaman dengan poin panjang, serta nama, jabatan, dan perusahaan yang panjang.',
};

/** Jumlah halaman terbanyak yang masih dianggap lulus. */
export const BATAS_HALAMAN: Record<Kondisi, number> = { minimal: 1, lengkap: 1, panjang: 2 };

export function kondisiSah(v: unknown): v is Kondisi {
  return typeof v === 'string' && (KONDISI as readonly string[]).includes(v);
}

function salin<T>(x: T): T {
  return JSON.parse(JSON.stringify(x)) as T;
}

const BUTIR_PANJANG = [
  'Mengkoordinasikan pekerjaan harian bersama beberapa bagian, memastikan setiap tugas selesai sesuai jadwal, dan melaporkan kendala kepada atasan secara tertulis agar dapat segera ditindaklanjuti.',
  'Menyusun catatan kerja yang rapi untuk setiap kegiatan sehingga rekan lain dapat melanjutkan pekerjaan tanpa harus bertanya ulang tentang langkah yang sudah dilakukan.',
  'Berkomunikasi dengan pelanggan, pemasok, dan rekan kerja menggunakan bahasa yang sopan dan jelas, termasuk menjelaskan prosedur yang berlaku ketika terjadi perubahan jadwal.',
  'Memeriksa kembali hasil pekerjaan sebelum diserahkan untuk mengurangi kesalahan, lalu memperbaiki temuan yang ada dalam waktu yang disepakati bersama atasan.',
  'Membantu melatih rekan kerja baru mengenai alur pekerjaan, penggunaan peralatan, dan aturan keselamatan di tempat kerja selama masa percobaan mereka.',
  'Mengelola persediaan dan peralatan yang menjadi tanggung jawab bagian, mencatat pemakaian, dan mengajukan permintaan tambahan sebelum persediaan habis.',
];

function riwayatDasar(k: CvData): RiwayatItem {
  const ada = k.pengalaman[0];
  if (ada) return salin(ada);
  return { id: UID(), posisi: 'Staf Operasional', tempat: 'PT Contoh Sejahtera', periode: '2021 - 2023', butir: ['Mengerjakan tugas harian sesuai arahan atasan.'] };
}

function gandakan(r: RiwayatItem, i: number, butir?: string[]): RiwayatItem {
  return { ...salin(r), id: UID(), tempat: `${r.tempat} ${i + 1}`, periode: `${2012 + i} - ${2013 + i}`, butir: butir ?? r.butir };
}

/** Dasar uji: data contoh lengkap milik template ini, dibersihkan dari penyembunyian bagian. */
function dasar(template: TemplateId): CvData {
  const k = salin(contohKatalog(template));
  k.template = template;
  k.sembunyikan = [];
  k.tanpaPengalaman = false;
  return k;
}

/** CV uji untuk satu template dan satu kondisi. `foto` = data URL PNG fiktif; kosongkan untuk CV tanpa foto. */
export function cvUji(template: TemplateId, kondisi: Kondisi, foto?: string): CvData {
  const k = isiUji(template, kondisi);
  k.identitas = { ...k.identitas, foto, tampilFoto: !!foto };
  return k;
}

function isiUji(template: TemplateId, kondisi: Kondisi): CvData {
  switch (kondisi) {
    case 'lengkap': {
      const k = dasar(template);
      k.pengalaman = k.pengalaman.slice(0, 3);
      return k;
    }

    case 'minimal': {
      // Isi paling sedikit, sekaligus kasus tanpa pengalaman kerja.
      const k = dasar(template);
      k.identitas = { nama: k.identitas.nama, posisi: k.identitas.posisi, telepon: k.identitas.telepon, email: k.identitas.email, kota: '', tampilFoto: false };
      k.ringkasan = 'Lulusan baru yang rajin dan siap belajar.';
      k.pengalaman = [];
      k.tanpaPengalaman = true;
      k.sembunyikan = ['pengalaman'];
      k.magang = [];
      k.organisasi = [];
      k.proyek = [];
      k.sertifikasi = [];
      k.bahasa = [];
      k.pendidikan = k.pendidikan.slice(0, 1);
      k.keterampilan = k.keterampilan.slice(0, 3);
      return k;
    }

    case 'panjang': {
      // Batas atas yang masih wajar untuk pelamar: lima pekerjaan, empat poin panjang per pekerjaan. Sekaligus menguji teks
      // terpanjang yang masih wajar di kepala dan baris entri (nama, jabatan, perusahaan, dan periode panjang): pembungkusan
      // baris dan perpindahan tanggal.
      const k = dasar(template);
      k.identitas = {
        ...k.identitas,
        nama: 'Muhammad Rizky Ramadhan Putra Wijayakusuma',
        posisi: 'Koordinator Administrasi dan Pengelolaan Dokumen Operasional Cabang',
      };
      const dasarRiwayat = riwayatDasar(k);
      k.pengalaman = Array.from({ length: 5 }, (_, i) => gandakan(dasarRiwayat, i, BUTIR_PANJANG.slice(0, 4)));
      k.pengalaman[0] = {
        ...k.pengalaman[0],
        posisi: 'Asisten Koordinator Administrasi dan Pelayanan Pelanggan Wilayah Timur',
        tempat: 'PT Contoh Sejahtera Abadi Nusantara Internasional (Cabang Surabaya)',
        periode: 'Januari 2021 - Desember 2023',
      };
      k.pengalaman[1] = {
        ...k.pengalaman[1],
        posisi: 'Staf Pendukung Operasional Harian',
        tempat: 'PT Contoh Sejahtera Abadi Nusantara Internasional (Cabang Surabaya)',
        periode: 'Maret 2019 - Desember 2020',
      };
      return k;
    }
  }
}
