import React from 'react';
import { Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, inisial, kontakBaris, punyaFoto, ringkasanTeks, susunBagian, uk, type Entri, type Skala } from '../cv-utils';
import { DaftarButir, Watermark, terapkanSkala } from './umum';
import { Renggang, komposisi, tinggiEntri, tinggiParagraf } from './adaptif';

/**
 * Service Studio: header terakota, dua kolom hangat untuk kasir, barista, retail, dan hospitality.
 *
 * Perbedaan yang disengaja dari desain agen:
 * - Slogan Inggris permanen ("People · Service · Craft", kutipan "Good service is remembered") dihapus.
 * - Judul bagian berbahasa Indonesia seluruhnya.
 * - Footer memuat nama dan nomor halaman, bukan nama CVSatset.
 *
 * Susunan berubah mengikuti isi (lihat adaptif.tsx):
 * - Kolom kanan hanya dipakai bila isi diperkirakan muat satu halaman DAN kolom utama cukup berisi dibanding kolom
 *   kanan. Selain itu semua bagian dipindah ke kolom utama selebar halaman (satu kolom), sehingga halaman lanjutan
 *   tidak menyisakan lubang kosong di sisi kanan.
 * - Tanpa foto: bentuk "kotak" pendamping foto disembunyikan (tidak ada bingkai kosong) dan nama diberi ruang lebih lebar.
 * - Isi sedikit: kepala sedikit lebih tinggi, huruf dan jarak lebih lapang, sisa tinggi dibagi rata antar bagian
 *   (kolom utama dan kanan) dengan batas maksimum.
 */

const C = {
  kertas: '#F7F0E7',
  tinta: '#352A25',
  redup: '#67544A',
  terakota: '#A94F35',
  aksen: '#B65A3E',
  garis: '#D9B9A5',
  garisSamping: '#E1CFC1',
  pita: '#EAD8C8',
  pitaTeks: '#94634E',
  kartu: '#F3E4D9',
  kartuGaris: '#D8B7A2',
};

const MARGIN = 44;
const KEPALA_DASAR = 220;
const LEBAR_SAMPING = 180;
const JARAK = 27;
const TINGGI_HALAMAN = 842;

const s0 = StyleSheet.create({
  halaman: {
    paddingTop: 36,
    paddingBottom: 50,
    paddingHorizontal: MARGIN,
    backgroundColor: C.kertas,
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    lineHeight: 1.45,
    color: C.tinta,
  },

  /* Kepala (halaman pertama). Tinggi diatur dari komposisi. */
  kepala: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: C.terakota, overflow: 'hidden' },
  cincin: { position: 'absolute', top: -72, right: -48, width: 278, height: 278, borderRadius: 139, borderWidth: 32, borderColor: '#C97654', opacity: 0.7 },
  kotak: { position: 'absolute', top: 48, right: -2, width: 135, height: 135, borderRadius: 33, backgroundColor: '#D99A70', opacity: 0.8, transform: 'rotate(12deg)' },
  bulat: { position: 'absolute', bottom: -68, right: 128, width: 158, height: 158, borderRadius: 79, backgroundColor: '#7E3C2B', opacity: 0.5 },
  blokNama: { position: 'absolute', top: 44, left: MARGIN },
  nama: { fontFamily: 'Times-Bold', lineHeight: 1.0, color: '#FFF8EF' },
  peran: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 0.8,
    borderColor: '#D99A80',
    backgroundColor: '#B96449',
    fontFamily: 'Helvetica-Bold',
    fontSize: 7.4,
    letterSpacing: 1.2,
    color: '#FFF8EF',
  },
  bingkaiFoto: { position: 'absolute', top: 44, right: MARGIN, width: 108, height: 108, borderRadius: 20, backgroundColor: '#F6D8C5', padding: 4 },
  foto: { width: 100, height: 100, borderRadius: 16, objectFit: 'cover' },
  inisialWadah: { width: 100, height: 100, borderRadius: 16, backgroundColor: '#F0CDB8', alignItems: 'center', justifyContent: 'center' },
  inisial: { fontFamily: 'Times-Bold', fontSize: 30, color: C.terakota },
  kontak: { position: 'absolute', left: MARGIN, right: MARGIN, bottom: 22, flexDirection: 'row', flexWrap: 'wrap' },
  kontakItem: { flexDirection: 'row', alignItems: 'center', marginRight: 18 },
  kontakTitik: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#F2BE9D', marginRight: 6 },
  kontakTeks: { fontFamily: 'Helvetica-Bold', fontSize: 8.2, color: '#F7E3D6' },

  /* Kolom utama */
  judul: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  nomor: { width: 30, fontFamily: 'Times-Italic', fontSize: 22, lineHeight: 1, color: C.aksen },
  judulTeks: { fontFamily: 'Times-Bold', fontSize: 15 },
  bagian: { marginBottom: 16 },
  ringkasan: { fontSize: 9.5, lineHeight: 1.75, color: C.redup },

  entriGaris: { paddingLeft: 14, paddingBottom: 9, borderLeftWidth: 0.7, borderLeftColor: C.garis },
  baris: { flexDirection: 'row', justifyContent: 'space-between' },
  entriJudul: { flex: 1, fontFamily: 'Helvetica-Bold', fontSize: 9.8, lineHeight: 1.3 },
  entriSub: { fontSize: 9.5, color: C.redup },
  waktu: { marginLeft: 8, fontFamily: 'Helvetica-Bold', fontSize: 7, letterSpacing: 0.3, color: '#8A6A5A', paddingTop: 1.5 },
  catatan: { marginTop: 2, fontSize: 9.5, color: C.redup },

  kartuProyek: { backgroundColor: C.kartu, borderWidth: 0.7, borderColor: C.kartuGaris, padding: 8, marginBottom: 7 },
  proyekNo: { fontFamily: 'Times-Roman', fontSize: 13, color: '#C9A793' },
  peranProyek: { marginTop: 1, fontSize: 7, letterSpacing: 0.8, color: '#8A6A5A' },

  /* Kolom kanan */
  garisSamping: { position: 'absolute', bottom: 40, width: 0.7, backgroundColor: C.garisSamping },
  blokSamping: { marginBottom: 18 },
  pitaKecil: { width: 30, height: 3, backgroundColor: C.aksen, marginBottom: 8 },
  judulSamping: { marginBottom: 8, fontFamily: 'Times-Bold', fontSize: 13 },
  chip: {
    marginRight: 4,
    marginBottom: 4,
    paddingVertical: 2.5,
    paddingHorizontal: 7,
    borderRadius: 10,
    borderWidth: 0.7,
    borderColor: '#E2C9B8',
    backgroundColor: '#FFF8EF',
    fontFamily: 'Helvetica-Bold',
    fontSize: 7.8,
    color: '#5B4438',
  },
  daftarTeks: { fontSize: 9.5, lineHeight: 1.5, color: '#4F3F36' },

  kaki: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 26,
    paddingHorizontal: MARGIN,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: C.pita,
    fontFamily: 'Helvetica-Bold',
    fontSize: 6.6,
    letterSpacing: 1.3,
    color: C.pitaTeks,
  },
});

type Gaya = typeof s0;

/** Gaya yang tidak boleh ikut diskalakan (dekorasi kepala, bingkai, kaki, garis, dan tata letak absolut). */
const TANPA_SKALA = [
  'halaman',
  'kepala',
  'cincin',
  'kotak',
  'bulat',
  'blokNama',
  'nama',
  'peran',
  'bingkaiFoto',
  'foto',
  'inisialWadah',
  'inisial',
  'kontak',
  'kontakItem',
  'kontakTitik',
  'kontakTeks',
  'garisSamping',
  'kaki',
];

const baris = (teks: string, lebarKarakter: number) => Math.max(1, Math.ceil(teks.length / lebarKarakter));

function ukuranNama(nama: string): number {
  const n = nama.length;
  if (n <= 14) return 42;
  if (n <= 22) return 36;
  if (n <= 32) return 30;
  return 25;
}

/** Perkiraan jumlah baris chip dalam lebar tertentu. */
function barisChip(daftar: string[], lebar: number): number {
  let jumlah = 1;
  let x = 0;
  for (const k of daftar) {
    const w = k.length * 4.8 + 18;
    if (x > 0 && x + w > lebar) {
      jumlah++;
      x = 0;
    }
    x += w;
  }
  return jumlah;
}

function Judul({ g, nomor, teks }: { g: Gaya; nomor: string; teks: string }) {
  return (
    <View minPresenceAhead={60} style={g.judul}>
      <Text style={g.nomor}>{nomor}</Text>
      <Text style={g.judulTeks}>{teks}</Text>
    </View>
  );
}

function EntriGaris({ g, sk, e }: { g: Gaya; sk: Skala; e: Entri }) {
  return (
    <View wrap={false} style={g.entriGaris}>
      <View style={g.baris}>
        <View style={{ flex: 1 }}>
          {e.judul ? <Text style={[g.entriJudul, { flex: 0 }]}>{e.judul}</Text> : null}
          {e.sub ? <Text style={g.entriSub}>{e.sub}</Text> : null}
        </View>
        {e.waktu ? <Text style={g.waktu}>{e.waktu}</Text> : null}
      </View>
      {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#5A4A41" /> : null}
      {e.catatan ? <Text style={g.catatan}>{e.catatan}</Text> : null}
    </View>
  );
}

function KartuProyek({ g, sk, e, urut }: { g: Gaya; sk: Skala; e: Entri; urut: number }) {
  const nama = e.sub || e.judul;
  const peran = e.sub ? e.judul : '';
  return (
    <View wrap={false} style={g.kartuProyek}>
      <View style={g.baris}>
        <Text style={g.proyekNo}>{String(urut).padStart(2, '0')}</Text>
        {e.waktu ? <Text style={g.waktu}>{e.waktu}</Text> : null}
      </View>
      {nama ? <Text style={[g.entriJudul, { flex: 0, fontSize: uk(9.6, sk) }]}>{nama}</Text> : null}
      {peran ? <Text style={g.peranProyek}>{besarkan(peran)}</Text> : null}
      {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#5A4A41" /> : null}
      {e.catatan ? <Text style={g.catatan}>{e.catatan}</Text> : null}
    </View>
  );
}

function EntriPendidikan({ g, sk, e }: { g: Gaya; sk: Skala; e: Entri }) {
  return (
    <View wrap={false} style={{ marginBottom: 8 }}>
      <View style={g.baris}>
        <Text style={[g.entriJudul, { fontSize: uk(9.5, sk) }]}>{e.sub || e.judul}</Text>
        {e.waktu ? <Text style={g.waktu}>{e.waktu}</Text> : null}
      </View>
      {e.sub && e.judul ? <Text style={g.entriSub}>{e.judul}</Text> : null}
      {e.catatan ? <Text style={g.catatan}>{e.catatan}</Text> : null}
    </View>
  );
}

function EntriSertifikat({ g, sk, e }: { g: Gaya; sk: Skala; e: Entri }) {
  return (
    <View wrap={false} style={{ marginBottom: 6 }}>
      <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: uk(9.5, sk) }}>{e.judul}</Text>
      {e.sub || e.waktu ? <Text style={g.entriSub}>{[e.sub, e.waktu].filter(Boolean).join(', ')}</Text> : null}
    </View>
  );
}

interface Blok {
  kunci: string;
  judul: string;
  /** Perkiraan tinggi (pt) bila ditaruh di kolom kanan. */
  tinggi: number;
  isi: React.ReactNode;
}

export function HalamanServiceStudio({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const k = komposisi(cv);
  const sk = k.sk;
  const g = terapkanSkala(s0, sk, TANPA_SKALA);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const ringkasan = ringkasanTeks(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const bagian = susunBagian(cv);
  const ambil = (kunci: string) => bagian.find((b) => b.kunci === kunci);
  const tampilFoto = cv.identitas.tampilFoto !== false;
  const lebarChip = LEBAR_SAMPING - 16;

  const tinggiKepala = Math.round(KEPALA_DASAR * (1 + 0.14 * k.longgar));
  const atasSamping = tinggiKepala + 26;
  /** Tinggi (pt) yang boleh dipakai kolom kanan di halaman pertama. */
  const batasSamping = Math.min(500, TINGGI_HALAMAN - atasSamping - 56);

  /* Blok kandidat kolom kanan, urut prioritas. */
  const kandidat: Blok[] = [];
  if (skill.length) {
    kandidat.push({
      kunci: 'keterampilan',
      judul: 'Keahlian',
      tinggi: 36 + barisChip(skill, lebarChip) * 18,
      isi: (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {skill.map((x, i) => (
            <Text key={i} style={g.chip}>
              {x}
            </Text>
          ))}
        </View>
      ),
    });
  }
  const pendidikan = ambil('pendidikan');
  if (pendidikan) {
    kandidat.push({
      kunci: 'pendidikan',
      judul: 'Pendidikan',
      tinggi:
        36 +
        pendidikan.entri.reduce(
          (t, e) => t + baris(e.sub || e.judul, 26) * 12 + (e.sub && e.judul ? baris(e.judul, 36) * 11 : 0) + (e.catatan ? baris(e.catatan, 36) * 11 : 0) + 8,
          0,
        ),
      isi: pendidikan.entri.map((e, i) => <EntriPendidikan key={i} g={g} sk={sk} e={e} />),
    });
  }
  if (bahasa.length) {
    kandidat.push({
      kunci: 'bahasa',
      judul: 'Bahasa',
      tinggi: 36 + bahasa.length * 14,
      isi: bahasa.map((b, i) => (
        <Text key={i} style={g.daftarTeks}>
          {b.level ? `${b.nama} (${b.level})` : b.nama}
        </Text>
      )),
    });
  }
  const sertifikasi = ambil('sertifikasi');
  if (sertifikasi) {
    kandidat.push({
      kunci: 'sertifikasi',
      judul: 'Sertifikasi & Pelatihan',
      tinggi: 36 + sertifikasi.entri.reduce((t, e) => t + baris(e.judul, 36) * 11 + (e.sub || e.waktu ? 11 : 0) + 6, 0),
      isi: sertifikasi.entri.map((e, i) => <EntriSertifikat key={i} g={g} sk={sk} e={e} />),
    });
  }

  /* Pilih susunan. Dua kolom hanya bila isi muat satu halaman dan kolom utama sepadan dengan kolom kanan. */
  const lebarUtama2 = 595 - MARGIN * 2 - LEBAR_SAMPING - JARAK;
  const opsi = { lebar: lebarUtama2 - 14, ukJudul: 9.8, ukSub: 9.5, ukButir: 9.5, jarak: 9 };
  const tUtama2 =
    (ringkasan ? 40 + tinggiParagraf(ringkasan, 9.5, lebarUtama2, 1.75) : 0) +
    ['pengalaman', 'magang', 'proyek', 'organisasi'].reduce((t, kk) => {
      const b = ambil(kk);
      return b ? t + 40 + b.entri.reduce((x, e) => x + tinggiEntri(e, opsi), 0) : t;
    }, 0);
  const tKandidat = kandidat.reduce((t, b) => t + b.tinggi + 18, 0);
  const duaKolom = !k.panjang && kandidat.length > 0 && tUtama2 >= 0.85 * Math.min(tKandidat, batasSamping);

  const disamping: Blok[] = [];
  const dipindah: Blok[] = [];
  if (duaKolom) {
    let terpakai = 0;
    for (const b of kandidat) {
      if (terpakai + b.tinggi + 18 <= batasSamping) {
        disamping.push(b);
        terpakai += b.tinggi + 18;
      } else {
        dipindah.push(b);
      }
    }
  } else {
    dipindah.push(...kandidat);
  }
  const adaSamping = disamping.length > 0;

  /* Kolom utama. Nomor dihitung berurutan walau ada bagian yang kosong atau disembunyikan. */
  let urutan = 0;
  const nomor = () => String(++urutan).padStart(2, '0');
  const utama: { kunci: string; node: React.ReactNode }[] = [];

  if (ringkasan) {
    utama.push({
      kunci: 'ringkasan',
      node: (
        <View style={g.bagian}>
          <Judul g={g} nomor={nomor()} teks="Ringkasan Profil" />
          <Text style={g.ringkasan}>{ringkasan}</Text>
        </View>
      ),
    });
  }
  for (const kunci of ['pengalaman', 'magang']) {
    const b = ambil(kunci);
    if (!b) continue;
    utama.push({
      kunci,
      node: (
        <View style={g.bagian}>
          <Judul g={g} nomor={nomor()} teks={b.judul} />
          {b.entri.map((e, i) => (
            <EntriGaris key={i} g={g} sk={sk} e={e} />
          ))}
        </View>
      ),
    });
  }
  const proyek = ambil('proyek');
  if (proyek) {
    utama.push({
      kunci: 'proyek',
      node: (
        <View style={g.bagian}>
          <Judul g={g} nomor={nomor()} teks={proyek.judul} />
          {proyek.entri.map((e, i) => (
            <KartuProyek key={i} g={g} sk={sk} e={e} urut={i + 1} />
          ))}
        </View>
      ),
    });
  }
  const organisasi = ambil('organisasi');
  if (organisasi) {
    utama.push({
      kunci: 'organisasi',
      node: (
        <View style={g.bagian}>
          <Judul g={g} nomor={nomor()} teks={organisasi.judul} />
          {organisasi.entri.map((e, i) => (
            <EntriGaris key={i} g={g} sk={sk} e={e} />
          ))}
        </View>
      ),
    });
  }
  for (const b of dipindah) {
    utama.push({
      kunci: b.kunci,
      node: (
        <View style={g.bagian}>
          <Judul g={g} nomor={nomor()} teks={b.judul} />
          {b.kunci === 'keterampilan' ? <Text style={g.daftarTeks}>{skill.join('  \u00b7  ')}</Text> : b.isi}
        </View>
      ),
    });
  }

  const celahUtama = k.celah();
  const celahSamping = k.celah(1.2);
  const ukNama = Math.round(ukuranNama(nama) * (tampilFoto ? 1 : 1.06) * (1 + 0.1 * k.longgar));

  return (
    <Page size="A4" style={g.halaman}>
      {/* Kepala: halaman pertama saja */}
      <View style={[g.kepala, { height: tinggiKepala }]}>
        <View style={g.cincin} />
        {tampilFoto ? <View style={g.kotak} /> : null}
        <View style={g.bulat} />

        <View style={[g.blokNama, { width: tampilFoto ? 340 : 430 }]}>
          <Text style={[g.nama, { fontSize: ukNama }]}>{nama}</Text>
          {posisi ? <Text style={g.peran}>{besarkan(posisi)}</Text> : null}
        </View>

        {tampilFoto ? (
          <View style={g.bingkaiFoto}>
            {punyaFoto(cv) ? (
              <Image src={cv.identitas.foto} style={g.foto} />
            ) : (
              <View style={g.inisialWadah}>
                <Text style={g.inisial}>{inisial(nama)}</Text>
              </View>
            )}
          </View>
        ) : null}

        {kontak.length > 0 ? (
          <View style={g.kontak}>
            {kontak.map((x, i) => (
              <View key={i} style={g.kontakItem}>
                <View style={g.kontakTitik} />
                <Text style={g.kontakTeks}>{x.teks}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      {/* Kolom kanan: halaman pertama saja */}
      {adaSamping ? (
        <>
          <View style={[g.garisSamping, { top: atasSamping - 8, left: 595 - MARGIN - LEBAR_SAMPING - 14 }]} />
          <View style={{ position: 'absolute', top: atasSamping, bottom: 50, right: MARGIN, width: LEBAR_SAMPING }}>
            {disamping.map((b, i) => (
              <React.Fragment key={b.kunci}>
                {i > 0 ? <Renggang maks={celahSamping} /> : null}
                <View style={g.blokSamping}>
                  <View style={g.pitaKecil} />
                  <Text style={g.judulSamping}>{b.judul}</Text>
                  {b.isi}
                </View>
              </React.Fragment>
            ))}
          </View>
        </>
      ) : null}

      {/* Kolom utama: mengalir ke halaman berikutnya. Selebar halaman bila tidak ada kolom kanan. */}
      <View style={{ marginRight: adaSamping ? LEBAR_SAMPING + JARAK : 0, flexGrow: 1 }}>
        <View style={{ height: tinggiKepala - 36 + 26 }} />
        {utama.map((x) => (
          <React.Fragment key={x.kunci}>
            <Renggang maks={celahUtama} />
            {x.node}
          </React.Fragment>
        ))}
      </View>

      <View fixed style={g.kaki}>
        <Text>{besarkan(nama)}</Text>
        <Text render={({ pageNumber, totalPages }) => `HALAMAN ${pageNumber} / ${totalPages}`} />
      </View>

      {watermark ? <Watermark /> : null}
    </Page>
  );
}
