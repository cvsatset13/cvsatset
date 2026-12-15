// Surat lamaran & email lamaran yang disusun dari data CV pengguna.
// Hanya menggunakan informasi yang benar-benar tersedia; tidak mengarang pengalaman.
import { CvData } from './tipe';

export interface IsiSurat {
  perusahaan: string;
  paragraf: string[];
}

// Gaya hanya mengatur nada dan urutan penekanan; fakta yang dipakai tetap murni dari CV.
// Pengguna pemula tidak dipaksa menyebutkan bahwa mereka "belum punya pengalaman".
export type GayaSurat = 'formal' | 'ringkas' | 'pemula';

export function susunSurat(cv: CvData, perusahaan: string, gaya: GayaSurat = 'formal'): IsiSurat {
  const id = cv.identitas;
  const namaPerusahaan = perusahaan.trim() || 'Bapak/Ibu Pemberi Kerja';
  const paragraf: string[] = [];
  const posisi = id.posisi || '[posisi yang dituju]';

  if (gaya === 'ringkas') {
    paragraf.push(`Yth. ${namaPerusahaan}, saya ${id.nama || '[nama anda]'} berminat melamar posisi ${posisi}.`);
  } else if (gaya === 'pemula') {
    paragraf.push(`Dengan hormat, saya ${id.nama || '[nama anda]'} bermaksud mengajukan lamaran untuk posisi ${posisi} di ${namaPerusahaan}.`);
  } else {
    paragraf.push(`Dengan hormat, melalui surat ini saya ${id.nama || '[nama anda]'} bermaksud melamar posisi ${posisi} di ${namaPerusahaan}.`);
  }

  if (cv.ringkasan.trim()) {
    paragraf.push(cv.ringkasan.trim());
  }

  const pengalamanPertama = cv.pengalaman.find((x) => x.posisi || x.tempat || x.butir.some(Boolean));
  const organisasiPertama = cv.organisasi.find((x) => x.posisi || x.tempat || x.butir.some(Boolean));
  const magangPertama = cv.magang.find((x) => x.posisi || x.tempat || x.butir.some(Boolean));
  const proyekPertama = cv.proyek.find((x) => x.posisi || x.tempat || x.butir.some(Boolean));
  const bukti =
    gaya === 'pemula'
      ? [organisasiPertama, proyekPertama, magangPertama, pengalamanPertama]
      : [pengalamanPertama, magangPertama, organisasiPertama, proyekPertama];
  const jenisBukti = gaya === 'pemula' ? ['organisasi', 'proyek', 'magang', 'pengalaman'] : ['pengalaman', 'magang', 'organisasi', 'proyek'];
  const indeksBukti = bukti.findIndex(Boolean);
  const pengalaman = bukti[indeksBukti];
  const jenis = jenisBukti[indeksBukti];

  if (pengalaman && jenis === 'pengalaman') {
    paragraf.push(
      `Saya memiliki pengalaman sebagai ${pengalaman.posisi || '[posisi]'}${pengalaman.tempat ? ` di ${pengalaman.tempat}` : ''}${pengalaman.periode ? ` (${pengalaman.periode})` : ''}. ${
        pengalaman.butir[0] ? `Di sana saya ${pengalaman.butir[0].charAt(0).toLowerCase()}${pengalaman.butir[0].slice(1)}` : ''
      }`
    );
  } else if (pengalaman && jenis === 'magang') {
    paragraf.push(
      `Saya pernah magang sebagai ${pengalaman.posisi || '[posisi]'}${pengalaman.tempat ? ` di ${pengalaman.tempat}` : ''}${pengalaman.periode ? ` (${pengalaman.periode})` : ''} dan terbiasa mengikuti proses kerja yang terstruktur.`
    );
  } else if (pengalaman && jenis === 'organisasi') {
    paragraf.push(
      `Saya aktif sebagai ${pengalaman.posisi || '[peran]'}${pengalaman.tempat ? ` di ${pengalaman.tempat}` : ''}${pengalaman.periode ? ` (${pengalaman.periode})` : ''}, yang melatih saya bekerja dalam tim dan bertanggung jawab.`
    );
  } else if (pengalaman && jenis === 'proyek') {
    paragraf.push(
      `Saya menyelesaikan proyek ${pengalaman.posisi || '[nama proyek]'}${pengalaman.tempat ? ` bersama ${pengalaman.tempat}` : ''}, yang melatih kemampuan saya menyelesaikan tugas secara mandiri.`
    );
  }

  if (cv.pendidikan[0]) {
    const p = cv.pendidikan[0];
    // Tidak menyatakan "lulusan": pengguna bisa saja masih menempuh pendidikan, dan surat tidak boleh menambah klaim.
    const bagian = [p.jenjang, p.institusi && `di ${p.institusi}`].filter(Boolean).join(' ');
    if (bagian) paragraf.push(`Saya memiliki latar belakang pendidikan ${bagian}${p.tahun ? ` (${p.tahun})` : ''}.`);
  }

  if (gaya === 'ringkas') {
    paragraf.push(`Saya terbuka untuk mengikuti proses seleksi dan wawancara. Terima kasih atas pertimbangan ${namaPerusahaan}.`);
  } else if (gaya === 'pemula') {
    paragraf.push(`Saya siap belajar, beradaptasi, dan mengikuti proses seleksi lebih lanjut. Besar harapan saya untuk mendapat kesempatan berkontribusi di ${namaPerusahaan}.`);
    paragraf.push('Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.');
  } else {
    paragraf.push(`Saya bersedia mengikuti proses seleksi lebih lanjut, termasuk wawancara, dan berharap dapat diberikan kesempatan untuk bergabung dengan ${namaPerusahaan}.`);
    paragraf.push('Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.');
  }

  return { perusahaan: namaPerusahaan, paragraf };
}

export interface IsiEmail {
  subjek: string;
  isi: string;
}

export function susunEmail(cv: CvData): IsiEmail {
  const id = cv.identitas;
  const posisi = id.posisi || '[posisi]';
  return {
    subjek: `Lamaran ${posisi} - ${id.nama || '[nama]'}`,
    isi: [
      'Yth. Bapak/Ibu HRD,',
      '',
      `Perkenalkan, saya ${id.nama || '[nama]'} yang berminat melamar posisi ${posisi}.`,
      cv.ringkasan.trim(),
      '',
      'Berikut saya lampirkan CV dan surat lamaran untuk pertimbangan Bapak/Ibu. Saya sangat terbuka bila dihubungi untuk wawancara pada waktu yang sesuai.',
      '',
      'Terima kasih atas waktu dan perhatiannya.',
      '',
      'Hormat saya,',
      `${id.nama || '[nama]'}`,
      `${id.telepon || '[nomor telepon]'}`,
    ].join('\n'),
  };
}

// Contoh kalimat lamaran yang dapat disunting dan disalin pengguna. Hanya berisi kalimat umum dan
// informasi yang memang ada di CV (nama posisi, keterampilan). Hal yang belum diketahui diberi tanda [ ]
// supaya diisi sendiri; tidak ada pengalaman, pencapaian, atau kualifikasi yang ditambahkan.
export function contohKalimat(cv: CvData): string[] {
  const posisi = cv.identitas.posisi.trim() || '[posisi yang dituju]';
  const keterampilan = cv.keterampilan
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, 3);
  const daftarKeterampilan = keterampilan.length > 0 ? keterampilan.join(', ') : '[keterampilan yang kamu kuasai]';
  return [
    `Dengan hormat, saya tertarik melamar posisi ${posisi} di [nama perusahaan] sesuai informasi lowongan yang saya baca di [sumber lowongan].`,
    `Keterampilan yang saya miliki antara lain ${daftarKeterampilan}, dan saya ingin menerapkannya dalam pekerjaan ini.`,
    `Saya siap belajar dan menyesuaikan diri dengan sistem kerja di [nama perusahaan].`,
    `Saya bersedia mengikuti proses seleksi, termasuk wawancara, sesuai jadwal yang ditentukan.`,
    `Terima kasih atas waktu dan kesempatan yang Bapak/Ibu berikan.`,
  ];
}
