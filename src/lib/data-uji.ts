import type { CvData, TemplateId } from './types';
import { cvKosong } from './cv-utils';

/**
 * Data uji FIKTIF (nama, kontak, dan institusi tidak nyata).
 * Diambil dari data contoh template Elegan Profesional. Hanya dipakai untuk uji template.
 */
export function dataUji(template: TemplateId, opsi: { panjang?: boolean; kosong?: boolean } = {}): CvData {
  if (opsi.kosong) {
    const k = cvKosong(template);
    k.identitas.nama = 'Contoh Kosong';
    return k;
  }

  const cv = cvKosong(template);
  cv.id = 'ujitemplate01';
  cv.identitas = {
    nama: 'Dimas Arya Pratama',
    posisi: 'Desainer Grafis & Web',
    telepon: '0812-3456-7890',
    email: 'dimas.pratama@contoh.email',
    kota: 'Bandung, Jawa Barat',
    foto: '',
    tampilFoto: true,
  };
  cv.ringkasan =
    'Desainer grafis dan web dengan pengalaman membuat materi promosi, tampilan situs, dan konten media sosial untuk usaha kecil. Terbiasa bekerja sesuai tenggat dan berkomunikasi langsung dengan klien. Terbuka untuk belajar alat dan gaya desain baru.';
  cv.pengalaman = [
    {
      id: 'p1',
      posisi: 'Desainer Web',
      tempat: 'Studio Kreasi Nusantara',
      periode: 'Mar 2022 - Sekarang',
      butir: [
        'Merancang tampilan situs dan halaman promosi untuk klien UMKM.',
        'Menyiapkan aset desain yang siap dipakai tim pengembang.',
      ],
    },
    {
      id: 'p2',
      posisi: 'Desainer Grafis',
      tempat: 'CV Warna Kota',
      periode: 'Jan 2020 - Feb 2022',
      butir: [
        'Membuat spanduk, brosur, dan kemasan produk sesuai arahan klien.',
        'Menyelesaikan revisi desain dalam waktu yang disepakati.',
      ],
    },
  ];
  cv.magang = [
    {
      id: 'm1',
      posisi: 'Magang Desain',
      tempat: 'Percetakan Cahaya',
      periode: 'Jul 2019 - Des 2019',
      butir: ['Membantu menyiapkan file cetak dan memeriksa kesesuaian warna.'],
    },
  ];
  cv.organisasi = [
    {
      id: 'o1',
      posisi: 'Ketua Divisi Publikasi',
      tempat: 'Himpunan Mahasiswa DKV',
      periode: '2020 - 2021',
      butir: ['Mengkoordinasikan poster dan konten media sosial untuk seluruh kegiatan himpunan.'],
    },
  ];
  cv.pendidikan = [
    {
      id: 'e1',
      jenjang: 'S1 Desain Komunikasi Visual',
      institusi: 'Universitas Contoh Nusantara',
      tahun: '2016 - 2020',
      detail: 'IPK 3,62 dari 4,00',
    },
    { id: 'e2', jenjang: 'SMK Multimedia', institusi: 'SMK Negeri 2 Contoh', tahun: '2013 - 2016', detail: '' },
  ];
  cv.keterampilan = ['Adobe Photoshop', 'Adobe Illustrator', 'Figma', 'HTML & CSS dasar', 'Microsoft PowerPoint'].map(
    (nama, i) => ({ id: 'k' + i, nama }),
  );
  cv.bahasa = [
    { id: 'b1', nama: 'Bahasa Indonesia', level: 'Aktif' },
    { id: 'b2', nama: 'Bahasa Inggris', level: 'Menengah' },
  ];
  cv.sertifikasi = [{ id: 's1', nama: 'Dasar UI/UX Design', penerbit: 'Pelatihan Contoh', tahun: '2023' }];

  if (opsi.panjang) {
    // Uji multi-halaman: banyak pengalaman, butir, dan keterampilan.
    const butir = [
      'Menyusun materi visual untuk kampanye musiman dan memastikan konsistensi warna serta tipografi.',
      'Berkoordinasi dengan tim penulis dan pemasaran untuk menyelesaikan materi sebelum tenggat.',
      'Mengarsipkan berkas desain sumber dengan penamaan yang rapi agar mudah dicari kembali.',
      'Menyiapkan versi cetak dan versi digital dari setiap desain.',
    ];
    cv.pengalaman = Array.from({ length: 6 }, (_, i) => ({
      id: 'px' + i,
      posisi: `Desainer Proyek ${i + 1}`,
      tempat: `Studio Contoh ${i + 1}`,
      periode: `${2014 + i} - ${2015 + i}`,
      butir,
    }));
    cv.keterampilan = Array.from({ length: 16 }, (_, i) => ({ id: 'kx' + i, nama: `Keterampilan Contoh ${i + 1}` }));
  }

  return cv;
}
