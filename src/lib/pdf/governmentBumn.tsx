import React from 'react';
import { Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, inisial, jr, kontakBaris, punyaFoto, ringkasanTeks, susunBagian, uk, ukuranMuat, type Entri } from '../cv-utils';
import { Renggang, komposisi } from './adaptif';
import { DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';

/**
 * Government & BUMN (id: government-bumn): bergaya DAFTAR RIWAYAT HIDUP resmi, rapi dan berformat formulir.
 *
 * Ciri khas: judul dokumen di tengah dengan pita merah di tepi atas, kepala dengan pas foto 3x4 (bingkai dengan
 * inisial bila foto belum dipilih), bagian bernomor Romawi dalam bar slate, DATA PRIBADI sebagai tabel berlabel, dan
 * riwayat (pendidikan, pengalaman, sertifikasi) sebagai tabel bergaris berkolom Tahun / Jabatan dan Instansi / Uraian.
 *
 * Susunan berubah mengikuti isi (lihat adaptif.tsx): bagian kosong hilang dan penomoran Romawi menyesuaikan jumlah
 * bagian yang tampil, tabel tanpa uraian menjadi dua kolom, tanpa foto kepala memakai seluruh lebar, isi sedikit
 * membuat huruf dan jarak sel lebih lapang, dan isi banyak mengalir ke halaman lanjutan dengan nama dan nomor halaman.
 * Tidak ada pernyataan atau data yang ditambahkan atas nama pengguna.
 */

const NAVY = '#1e293b';
const MERAH = '#b91c1c';
const GARIS = '#94a3b8';
const HEAD_BG = '#e2e8f0';
const M = 40;
const W_WAKTU = 86;
const W_JUDUL = 158;
const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

const s0 = StyleSheet.create({
  halaman: { paddingTop: 44, paddingBottom: 46, paddingHorizontal: M, fontFamily: 'Helvetica', fontSize: 9.5, lineHeight: 1.4, color: '#1f2937' },
  pita: { position: 'absolute', top: 0, left: 0, right: 0, height: 7, backgroundColor: MERAH },
  judulDok: { fontFamily: 'Helvetica-Bold', fontSize: 9.6, letterSpacing: 3, color: NAVY, textAlign: 'center' },
  nama: { fontFamily: 'Helvetica-Bold', color: NAVY, lineHeight: 1.1 },
  posisi: { marginTop: 4, fontSize: 10.5, color: '#475569' },
  garis: { marginTop: 10, borderBottomWidth: 1.4, borderBottomColor: NAVY },
  judul: { marginTop: 13, paddingVertical: 3.5, paddingHorizontal: 8, backgroundColor: NAVY },
  judulTeks: { fontFamily: 'Helvetica-Bold', fontSize: 9, letterSpacing: 0.9, color: '#ffffff' },
  tabel: { marginTop: 6, borderTopWidth: 0.7, borderLeftWidth: 0.7, borderColor: GARIS },
  baris: { flexDirection: 'row', borderBottomWidth: 0.7, borderColor: GARIS },
  sel: { paddingVertical: 4.5, paddingHorizontal: 6, borderRightWidth: 0.7, borderColor: GARIS },
  selHead: { backgroundColor: HEAD_BG },
  headTeks: { fontFamily: 'Helvetica-Bold', fontSize: 8.4, letterSpacing: 0.4, color: NAVY },
  label: { fontFamily: 'Helvetica-Bold', fontSize: 9, color: NAVY },
  teks: { lineHeight: 1.5, color: '#334155' },
  entriJudul: { fontFamily: 'Helvetica-Bold', fontSize: 9.6, color: '#0f172a' },
  sub: { fontSize: 9.5, color: '#475569', marginTop: 1 },
  waktu: { fontSize: 8.8, color: '#334155' },
  catatan: { fontSize: 9.5, color: '#64748b', marginTop: 2 },
});

const KOLOM_DEFAULT: Record<string, [string, string, string]> = {
  pendidikan: ['Tahun', 'Jenjang dan Institusi', 'Keterangan'],
  sertifikasi: ['Tahun', 'Nama dan Penyelenggara', 'Keterangan'],
  proyek: ['Periode', 'Proyek dan Pihak Terkait', 'Uraian'],
  organisasi: ['Periode', 'Jabatan dan Organisasi', 'Uraian Tugas'],
};

export function HalamanGovernmentBumn({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const k = komposisi(cv);
  const sk = k.sk;
  const s = terapkanSkala(s0, sk, ['halaman', 'pita', 'garis']);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const ringkasan = ringkasanTeks(cv);
  const bagian = susunBagian(cv);
  const foto = cv.identitas.tampilFoto !== false;
  const celah = k.celah();
  // Mode hemat tempat (isi sedang dimampatkan agar masuk target halaman): uraian riwayat memakai seluruh lebar tabel, dan
  // nama/posisi tidak diulang di tabel Data Pribadi karena sudah tampil di kepala.
  const rapat = k.rapat;
  const lebarNama = 515 - (foto ? 78 : 0);

  // Penomoran Romawi mengikuti urutan bagian yang benar-benar tampil.
  let no = 0;
  const judul = (teks: string) => {
    no += 1;
    return (
      <View minPresenceAhead={60} style={s.judul}>
        <Text style={s.judulTeks}>{`${ROMAWI[no - 1] ?? String(no)}.  ${besarkan(teks)}`}</Text>
      </View>
    );
  };

  const bingkaiFoto = () => (
    <View style={{ width: 62, height: 83, borderWidth: 0.8, borderColor: GARIS, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' }}>
      {punyaFoto(cv) ? (
        <Image src={cv.identitas.foto} style={{ width: 62, height: 83, objectFit: 'cover' }} />
      ) : (
        <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 16, color: '#64748b' }}>{inisial(nama)}</Text>
      )}
    </View>
  );

  const tabelRiwayat = (kunci: string, entri: Entri[]) => {
    const uraian = entri.some((e) => e.butir.length > 0 || e.catatan);
    // Susunan hemat tempat: uraian di baris sendiri selebar tabel (bukan kolom sempit di kanan), jadi poin panjang tidak menjulur.
    const uraianBawah = rapat && uraian;
    const tigaKolom = uraian && !uraianBawah;
    const kol = KOLOM_DEFAULT[kunci] ?? ['Periode', 'Jabatan dan Instansi', 'Uraian Tugas'];
    return (
      <View style={s.tabel}>
        <View wrap={false} style={s.baris}>
          <View style={[s.sel, s.selHead, { width: W_WAKTU }]}>
            <Text style={s.headTeks}>{kol[0]}</Text>
          </View>
          <View style={[s.sel, s.selHead, tigaKolom ? { width: W_JUDUL } : { flex: 1 }]}>
            <Text style={s.headTeks}>{kol[1]}</Text>
          </View>
          {tigaKolom ? (
            <View style={[s.sel, s.selHead, { flex: 1 }]}>
              <Text style={s.headTeks}>{kol[2]}</Text>
            </View>
          ) : null}
        </View>
        {entri.map((e, i) => (
          <View key={i} wrap={false}>
            <View style={s.baris}>
              <View style={[s.sel, { width: W_WAKTU }]}>
                <Text style={s.waktu}>{e.waktu || '-'}</Text>
              </View>
              <View style={[s.sel, tigaKolom ? { width: W_JUDUL } : { flex: 1 }]}>
                <Text style={s.entriJudul}>{e.judul}</Text>
                {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
              </View>
              {tigaKolom ? (
                <View style={[s.sel, { flex: 1 }]}>
                  {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#334155" /> : null}
                  {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
                </View>
              ) : null}
            </View>
            {uraianBawah && (e.butir.length > 0 || e.catatan) ? (
              <View style={s.baris}>
                <View style={[s.sel, { flex: 1 }]}>
                  {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#334155" /> : null}
                  {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
                </View>
              </View>
            ) : null}
          </View>
        ))}
      </View>
    );
  };

  // Data pribadi: hanya baris yang terisi.
  const dataPribadi: { label: string; isi: string }[] = rapat ? [] : [{ label: 'Nama Lengkap', isi: cv.identitas.nama.trim() || 'Nama Anda' }];
  if (posisi && !rapat) dataPribadi.push({ label: 'Posisi yang Dilamar', isi: posisi });
  for (const x of kontak) dataPribadi.push({ label: x.jenis === 'tel' ? 'Nomor Telepon' : x.jenis === 'email' ? 'Email' : 'Domisili', isi: x.teks });

  const blok: { kunci: string; node: React.ReactNode }[] = [];
  if (dataPribadi.length > (rapat ? 0 : 1)) {
    blok.push({
      kunci: 'data-pribadi',
      node: (
        <View wrap={false}>
          {judul('Data Pribadi')}
          <View style={s.tabel}>
            {dataPribadi.map((d, i) => (
              <View key={i} style={s.baris}>
                <View style={[s.sel, s.selHead, { width: 128 }]}>
                  <Text style={s.label}>{d.label}</Text>
                </View>
                <View style={[s.sel, { flex: 1 }]}>
                  <Text style={{ fontSize: uk(9.5, sk), color: '#0f172a' }}>{d.isi}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ),
    });
  }
  if (ringkasan) {
    blok.push({
      kunci: 'ringkasan',
      node: (
        <View wrap={false}>
          {judul('Profil Singkat')}
          <Text style={[s.teks, { marginTop: 6 }]}>{ringkasan}</Text>
        </View>
      ),
    });
  }
  for (const b of bagian) {
    blok.push({
      kunci: b.kunci,
      node: (
        <View>
          {judul(b.judul)}
          {tabelRiwayat(b.kunci, b.entri)}
        </View>
      ),
    });
  }
  if (skill.length) {
    blok.push({
      kunci: 'keterampilan',
      node: (
        <View>
          {judul('Keahlian')}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
            {skill.map((x, i) => (
              <Text key={i} style={{ width: '48.5%', marginRight: i % 2 === 0 ? '3%' : 0, marginBottom: jr(3, sk), fontSize: uk(9.5, sk), color: '#334155' }}>
                {`${i + 1}.  ${x}`}
              </Text>
            ))}
          </View>
        </View>
      ),
    });
  }
  if (bahasa.length) {
    blok.push({
      kunci: 'bahasa',
      node: (
        <View wrap={false}>
          {judul('Kemampuan Bahasa')}
          <Text style={[s.teks, { marginTop: 6 }]}>{bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join('   |   ')}</Text>
        </View>
      ),
    });
  }

  return (
    <Page size="A4" style={rapat ? [s.halaman, { paddingTop: 36, paddingBottom: 40 }] : s.halaman}>
      <View fixed style={s.pita} />

      <View>
        <Text style={s.judulDok}>DAFTAR RIWAYAT HIDUP</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: jr(14, sk) }}>
          <View style={{ flex: 1, paddingRight: foto ? 14 : 0 }}>
            <Text style={[s.nama, { fontSize: ukuranMuat(nama, lebarNama, 21 * (1 + 0.12 * k.longgar)) }]}>{besarkan(nama)}</Text>
            {posisi ? <Text style={s.posisi}>{posisi}</Text> : null}
          </View>
          {foto ? bingkaiFoto() : null}
        </View>
        <View style={s.garis} />
      </View>

      <View style={{ flexGrow: 1 }}>
        {blok.map((x) => (
          <React.Fragment key={x.kunci}>
            <Renggang maks={celah} />
            {x.node}
          </React.Fragment>
        ))}
      </View>

      <PenutupHalaman cv={cv} kiri={M} kanan={M} atas={16} bawah={16} warna="#64748b" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
