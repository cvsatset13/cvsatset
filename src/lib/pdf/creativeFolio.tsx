import React from 'react';
import { Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, inisial, jr, kontakBaris, punyaFoto, ringkasanTeks, susunBagian, uk } from '../cv-utils';
import type { Entri, Skala } from '../cv-utils';
import { DaftarButir, Watermark, terapkanSkala } from './umum';
import { komposisi } from './adaptif';

/**
 * Creative Folio: header gelap ringkas dengan satu garis aksen oranye, untuk desainer, content creator, dan marketing.
 *
 * Perbedaan yang disengaja dari desain agen:
 * - Slogan Inggris permanen ("Ideas · Execution · Impact", "Make good work impossible to ignore")
 *   dan label "Creative professional / Selected profile" dihapus.
 * - Nama CVSatset tidak dicantumkan di footer; footer memuat nama dan nomor halaman.
 * - Kolom kanan hanya di halaman pertama. Bagian yang tidak muat dipindah ke bawah kolom utama.
 * - Tautan portofolio belum ada di data CVSatset, jadi tidak ditampilkan.
 */

const C = {
  kertas: '#F3EFE6',
  gelap: '#232522',
  tinta: '#201F1B',
  redup: '#55534C',
  oranye: '#D36B3F',
  oranyeMuda: '#E29A67',
  krem: '#F2D1A6',
  garis: '#D8D1C5',
  kartu: '#F8F6F0',
  kartuGaris: '#DAD3C6',
};

const MARGIN = 44;
const TINGGI_KEPALA = 156;
const LEBAR_SAMPING = 184;
const JARAK = 27;
const ATAS_SAMPING = TINGGI_KEPALA + 26;
/** Tinggi (pt) yang boleh dipakai kolom kanan di halaman pertama. */
const BATAS_SAMPING = 560;

const s0 = StyleSheet.create({
  halaman: {
    paddingTop: 36,
    paddingBottom: 34,
    paddingHorizontal: MARGIN,
    backgroundColor: C.kertas,
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    lineHeight: 1.45,
    color: C.tinta,
  },

  /* Kepala (halaman pertama) */
  kepala: { position: 'absolute', top: 0, left: 0, right: 0, height: TINGGI_KEPALA, backgroundColor: C.gelap, overflow: 'hidden' },
  aksenKepala: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 5, backgroundColor: C.oranye },
  blokNama: { position: 'absolute', top: 28, left: MARGIN, width: 380 },
  peran: { marginBottom: 8, fontFamily: 'Helvetica-Bold', fontSize: 8.5, letterSpacing: 1.4, color: C.oranye },
  nama: { fontFamily: 'Helvetica-Bold', lineHeight: 1.1, letterSpacing: -0.5, color: '#F6F0E6' },
  bingkaiFoto: {
    position: 'absolute',
    top: 24,
    right: MARGIN,
    width: 76,
    height: 92,
    borderWidth: 3,
    borderColor: C.kertas,
    backgroundColor: C.oranye,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  foto: { width: 70, height: 86, objectFit: 'cover' },
  inisial: { fontFamily: 'Helvetica-Bold', fontSize: 28, color: C.gelap },
  kontak: { position: 'absolute', left: MARGIN, right: MARGIN, bottom: 18, flexDirection: 'row', flexWrap: 'wrap' },
  kontakTeks: { marginRight: 14, fontSize: 8.5, color: '#E4E1D9' },

  /* Kolom utama */
  judul: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 10, paddingBottom: 4, borderBottomWidth: 0.8, borderBottomColor: C.garis },
  judulTeks: { fontFamily: 'Helvetica-Bold', fontSize: 9, letterSpacing: 1.6 },
  nomor: { fontFamily: 'Times-Roman', fontSize: 20, lineHeight: 1, color: '#B4B0A6' },
  bagian: { marginBottom: 11 },
  ringkasan: { fontSize: 9.5, lineHeight: 1.7, color: C.redup },

  baris: { flexDirection: 'row', justifyContent: 'space-between' },
  // React-PDF membaca angka lineHeight sebagai point, bukan pengali font. Gunakan nilai eksplisit agar judul,
  // instansi, dan peran tidak bertumpuk pada entri pengalaman maupun proyek.
  entriJudul: { flex: 1, fontFamily: 'Helvetica-Bold', fontSize: 9.8, lineHeight: 12.8 },
  entriSub: { fontSize: 9.5, lineHeight: 12.4, color: C.redup },
  waktu: { marginLeft: 8, flexShrink: 0, fontFamily: 'Helvetica-Bold', fontSize: 8, letterSpacing: 0.3, color: '#66635A', paddingTop: 1.5 },
  catatan: { marginTop: 2, fontSize: 9.5, color: C.redup },
  urutEntri: { width: 20, fontFamily: 'Times-Roman', fontSize: 11, color: '#A8A59B' },

  kartuProyek: { backgroundColor: C.kartu, borderWidth: 0.7, borderColor: C.kartuGaris, padding: 7, marginBottom: 5 },
  proyekNo: { fontFamily: 'Times-Roman', fontSize: 13, color: '#C4C0B5' },
  peranProyek: { marginTop: 2, fontSize: 8, lineHeight: 10.4, letterSpacing: 0.5, color: '#66635A' },

  /* Kolom kanan */
  garisSamping: { position: 'absolute', top: ATAS_SAMPING - 8, bottom: 40, width: 2.2, backgroundColor: C.oranye },
  samping: { position: 'absolute', top: ATAS_SAMPING, right: MARGIN, width: LEBAR_SAMPING - 14 },
  blokSamping: { marginBottom: 18 },
  labelOranye: {
    alignSelf: 'flex-start',
    marginBottom: 9,
    paddingVertical: 5,
    paddingHorizontal: 9,
    backgroundColor: C.oranye,
    fontFamily: 'Helvetica-Bold',
    fontSize: 8.5,
    letterSpacing: 1.3,
    color: '#ffffff',
  },
  labelBiasa: { marginBottom: 8, fontFamily: 'Helvetica-Bold', fontSize: 8.4, letterSpacing: 1.3 },
  skillCell: { width: '100%', flexDirection: 'row', alignItems: 'flex-start', marginBottom: 5 },
  titik: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.oranye, marginTop: 4, marginRight: 6 },
  daftarTeks: { flex: 1, fontSize: 9.5, lineHeight: 1.4 },
  kotakKecil: { width: 4, height: 4, backgroundColor: C.oranye, marginTop: 4, marginRight: 6 },
  sertifikatBaris: { paddingBottom: 6, marginBottom: 6, borderBottomWidth: 0.7, borderBottomColor: C.garis },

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
    backgroundColor: C.gelap,
    fontFamily: 'Helvetica-Bold',
    fontSize: 8,
    letterSpacing: 1,
    color: '#B8B6AF',
  },
});

const baris = (teks: string, lebarKarakter: number) => Math.max(1, Math.ceil(teks.length / lebarKarakter));

/** Nama huruf besar tebal itu lebar, jadi ukuran turun lebih cepat. */
function ukuranNama(nama: string): number {
  const n = nama.length;
  if (n <= 12) return 32;
  if (n <= 18) return 28;
  if (n <= 26) return 22;
  return 20;
}

function Judul({ s, nomor, teks }: { s: typeof s0; nomor: string; teks: string }) {
  return (
    <View minPresenceAhead={60} style={s.judul}>
      <Text style={s.judulTeks}>{besarkan(teks)}</Text>
      <Text style={s.nomor}>{nomor}</Text>
    </View>
  );
}

function EntriBiasa({ s, sk, e, urut }: { s: typeof s0; sk: Skala; e: Entri; urut?: number }) {
  // Satu node Text sengaja dipakai untuk judul dan instansi. Pada react-pdf, Text bersarang dapat keluar dari
  // baris induknya saat dokumen dipadatkan dan berakhir menimpa entri berikutnya.
  const kepala = e.judul;
  const pelengkap = [e.sub, e.catatan].filter(Boolean).join(' · ');
  return (
    <View wrap={false} style={{ marginBottom: jr(9, sk), flexDirection: 'row' }}>
      {urut ? <Text style={s.urutEntri}>{String(urut).padStart(2, '0')}</Text> : null}
      <View style={{ flex: 1 }}>
        <View style={s.baris}>
          <View style={{ flex: 1 }}>
            {kepala ? (
              <View>
                <Text style={[s.entriJudul, { lineHeight: uk(12.8, sk) }]}>{kepala}</Text>
              </View>
            ) : null}
          </View>
          {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
        </View>
        {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#4A4842" /> : null}
        {pelengkap ? <Text style={s.catatan}>{pelengkap}</Text> : null}
      </View>
    </View>
  );
}

function KartuProyek({ s, sk, e, urut }: { s: typeof s0; sk: Skala; e: Entri; urut: number }) {
  // Judul proyek dipilih dari nama proyek, bukan label umum seperti "Proyek Klien". Tingginya mengikuti isi agar
  // nama kampanye yang panjang tidak terpotong.
  const kepala = e.judul;
  return (
    <View wrap={false} style={s.kartuProyek}>
      <View style={s.baris}>
        <Text style={s.proyekNo}>{String(urut).padStart(2, '0')}</Text>
        {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
      </View>
      {kepala ? (
        <View style={{ marginBottom: jr(3, sk) }}>
          <Text style={[s.entriJudul, { flex: 0, fontSize: uk(9.6, sk), lineHeight: uk(12.6, sk) }]}>{kepala}</Text>
        </View>
      ) : null}
      {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#4A4842" /> : null}
      {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
    </View>
  );
}

function EntriPendidikan({ s, sk, e }: { s: typeof s0; sk: Skala; e: Entri }) {
  const kepala = [e.sub || e.judul, e.sub && e.judul ? e.judul : ''].filter(Boolean).join(' — ');
  return (
    <View wrap={false} style={{ marginBottom: jr(8, sk) }}>
      <View style={s.baris}>
        <Text style={[s.entriJudul, { fontSize: uk(9.5, sk), lineHeight: uk(12.4, sk) }]}>{kepala}</Text>
        {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
      </View>
      {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
    </View>
  );
}

interface Blok {
  kunci: string;
  judul: string;
  /** Perkiraan tinggi (pt) bila ditaruh di kolom kanan. */
  tinggi: number;
  isi: React.ReactNode;
  /** Label oranye solid (khusus keahlian), selain itu label teks biasa. */
  label?: boolean;
}

export function HalamanCreativeFolio({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  // Adaptif: hanya KOLOM UTAMA yang diskalakan. Kepala, kolom kanan (tinggi diperkirakan lewat BATAS_SAMPING), dan
  // kaki tetap, supaya pembagian blok ke kolom kanan tidak meleset.
  const sk = komposisi(cv).sk;
  const s = terapkanSkala(s0, sk, [
    'halaman', 'kepala', 'aksenKepala', 'blokNama', 'peran', 'nama', 'bingkaiFoto', 'foto', 'inisial',
    'kontak', 'kontakTeks', 'garisSamping', 'samping', 'blokSamping', 'labelOranye', 'labelBiasa', 'skillCell', 'titik', 'daftarTeks',
    'kotakKecil', 'sertifikatBaris', 'kaki',
  ]);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const ringkasan = ringkasanTeks(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const bagian = susunBagian(cv);
  const ambil = (kunci: string) => bagian.find((b) => b.kunci === kunci);
  const tampilFoto = cv.identitas.tampilFoto !== false;

  /* Blok kandidat kolom kanan, urut prioritas. */
  const kandidat: Blok[] = [];
  if (skill.length) {
    kandidat.push({
      kunci: 'keterampilan',
      judul: 'Keahlian',
      label: true,
      tinggi: 34 + skill.reduce((t, k) => t + baris(k, 30) * 13 + 5, 0),
      isi: (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {skill.map((k, i) => (
            <View key={i} wrap={false} style={s.skillCell}>
              <View style={s.titik} />
              <Text style={s.daftarTeks}>{k}</Text>
            </View>
          ))}
        </View>
      ),
    });
  }
  if (bahasa.length) {
    kandidat.push({
      kunci: 'bahasa',
      judul: 'Bahasa',
      tinggi: 28 + bahasa.length * 15,
      isi: bahasa.map((b, i) => (
        <View key={i} wrap={false} style={{ flexDirection: 'row', marginBottom: 4 }}>
          <View style={s.kotakKecil} />
          <Text style={s.daftarTeks}>{b.level ? `${b.nama} (${b.level})` : b.nama}</Text>
        </View>
      )),
    });
  }
  const sertifikasi = ambil('sertifikasi');
  if (sertifikasi) {
    kandidat.push({
      kunci: 'sertifikasi',
      judul: 'Sertifikasi',
      tinggi: 28 + sertifikasi.entri.reduce((t, e) => t + baris([e.judul, e.sub, e.waktu].filter(Boolean).join(', '), 30) * 13 + 13, 0),
      isi: sertifikasi.entri.map((e, i) => (
        <View key={i} wrap={false} style={s.sertifikatBaris}>
          <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 9.5 }}>{e.judul}</Text>
          {e.sub || e.waktu ? <Text style={s0.entriSub}>{[e.sub, e.waktu].filter(Boolean).join(', ')}</Text> : null}
        </View>
      )),
    });
  }

  /* Taruh di kolom kanan selama muat; sisanya pindah ke bawah kolom utama. */
  const disamping: Blok[] = [];
  const dipindah: Blok[] = [];
  let terpakai = 0;
  for (const b of kandidat) {
    if (terpakai + b.tinggi + 18 <= BATAS_SAMPING) {
      disamping.push(b);
      terpakai += b.tinggi + 18;
    } else {
      dipindah.push(b);
    }
  }
  /* Pendidikan ikut ke kolom kanan bila muat dan kolom utama tetap punya isi, supaya tidak tumpah ke halaman 2. */
  const didik = ambil('pendidikan');
  let pendidikanDiSamping = false;
  if (didik && ['pengalaman', 'magang', 'proyek', 'organisasi'].some((k) => ambil(k))) {
    const tinggi = 28 + didik.entri.reduce((t, e) => t + (baris([e.sub, e.judul].filter(Boolean).join(' — '), 28) + baris([e.waktu, e.catatan].filter(Boolean).join(' · '), 30)) * 13 + 8, 0);
    if (terpakai + tinggi + 18 <= BATAS_SAMPING) {
      pendidikanDiSamping = true;
      disamping.push({
        kunci: 'pendidikan',
        judul: didik.judul,
        tinggi,
        isi: didik.entri.map((e, i) => (
          <View key={i} wrap={false} style={s.sertifikatBaris}>
            <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 9.5 }}>{[e.sub, e.judul].filter(Boolean).join(' — ')}</Text>
            {e.waktu || e.catatan ? <Text style={s0.entriSub}>{[e.waktu, e.catatan].filter(Boolean).join(' · ')}</Text> : null}
          </View>
        )),
      });
    }
  }
  const adaSamping = disamping.length > 0;

  /* Kolom utama. Nomor dihitung berurutan walau ada bagian yang kosong atau disembunyikan. */
  let urutan = 0;
  const nomor = () => String(++urutan).padStart(2, '0');
  const utama: React.ReactNode[] = [];

  if (ringkasan) {
    utama.push(
      <View key="ringkasan" style={s.bagian}>
        <Judul s={s} nomor={nomor()} teks="Ringkasan Profil" />
        <Text style={s.ringkasan}>{ringkasan}</Text>
      </View>
    );
  }
  for (const kunci of ['pengalaman', 'magang']) {
    const b = ambil(kunci);
    if (!b) continue;
    utama.push(
      <View key={kunci} style={s.bagian}>
        <Judul s={s} nomor={nomor()} teks={b.judul} />
        {b.entri.map((e, i) => (
          <EntriBiasa key={i} s={s} sk={sk} e={e} urut={i + 1} />
        ))}
      </View>
    );
  }
  const proyek = ambil('proyek');
  if (proyek) {
    utama.push(
      <View key="proyek" style={s.bagian}>
        <Judul s={s} nomor={nomor()} teks={proyek.judul} />
        {proyek.entri.map((e, i) => (
          <KartuProyek key={i} s={s} sk={sk} e={e} urut={i + 1} />
        ))}
      </View>
    );
  }
  const organisasi = ambil('organisasi');
  if (organisasi) {
    utama.push(
      <View key="organisasi" style={s.bagian}>
        <Judul s={s} nomor={nomor()} teks={organisasi.judul} />
        {organisasi.entri.map((e, i) => (
          <EntriBiasa key={i} s={s} sk={sk} e={e} />
        ))}
      </View>
    );
  }
  const pendidikan = ambil('pendidikan');
  if (pendidikan && !pendidikanDiSamping) {
    utama.push(
      <View key="pendidikan" style={s.bagian}>
        <Judul s={s} nomor={nomor()} teks={pendidikan.judul} />
        {pendidikan.entri.map((e, i) => (
          <EntriPendidikan key={i} s={s} sk={sk} e={e} />
        ))}
      </View>
    );
  }
  for (const b of dipindah) {
    utama.push(
      <View key={b.kunci} style={s.bagian}>
        <Judul s={s} nomor={nomor()} teks={b.judul} />
        {b.kunci === 'keterampilan' ? <Text style={s.daftarTeks}>{skill.join('  ·  ')}</Text> : b.isi}
      </View>
    );
  }

  return (
    <Page size="A4" style={s.halaman}>
      {/* Kepala: halaman pertama saja */}
      <View style={s.kepala}>
        <View style={s.aksenKepala} />

        <View style={s.blokNama}>
          {posisi ? <Text style={s.peran}>{besarkan(posisi)}</Text> : null}
          <Text style={[s.nama, { fontSize: ukuranNama(nama) }]}>{besarkan(nama)}</Text>
        </View>

        {tampilFoto ? (
          <View style={s.bingkaiFoto}>
            {punyaFoto(cv) ? <Image src={cv.identitas.foto} style={s.foto} /> : <Text style={s.inisial}>{inisial(nama)}</Text>}
          </View>
        ) : null}

        {kontak.length > 0 ? (
          <View style={[s.kontak, tampilFoto ? { right: MARGIN + 92 } : {}]}>
            {kontak.map((k, i) => (
              <Text key={i} style={s.kontakTeks}>
                {k.teks}
              </Text>
            ))}
          </View>
        ) : null}
      </View>

      {/* Kolom kanan: halaman pertama saja */}
      {adaSamping ? (
        <>
          <View style={[s.garisSamping, { left: 595 - MARGIN - LEBAR_SAMPING }]} />
          <View style={s.samping}>
            {disamping.map((b) => (
              <View key={b.kunci} style={s.blokSamping}>
                {b.label ? <Text style={s.labelOranye}>{besarkan(b.judul)}</Text> : <Text style={s.labelBiasa}>{besarkan(b.judul)}</Text>}
                {b.isi}
              </View>
            ))}
          </View>
        </>
      ) : null}

      {/* Kolom utama: mengalir ke halaman berikutnya */}
      <View style={{ marginRight: adaSamping ? LEBAR_SAMPING + JARAK : 0 }}>
        <View style={{ height: TINGGI_KEPALA - 36 + 18 }} />
        {utama}
      </View>

      <View fixed style={s.kaki}>
        <Text>{besarkan(nama)}</Text>
        <Text render={({ pageNumber, totalPages }) => `HALAMAN ${pageNumber} / ${totalPages}`} />
      </View>

      {watermark ? <Watermark /> : null}
    </Page>
  );
}
