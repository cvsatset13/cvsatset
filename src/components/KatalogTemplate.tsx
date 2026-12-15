// Katalog template untuk ponsel: kategori, label karakteristik, rekomendasi per profesi, dan preview penuh.
// Setiap kartu memakai komponen template asli (PDF dari server dengan data contoh lengkap), bukan gambar ilustrasi.
'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { KATEGORI, KATEGORI_HARGA_TEMPLATE, TEMPLATE_AKTIF, TEMPLATE_LAMA, TEMPLATE_UTAMA, labelTemplate, rekomendasiTemplate, type InfoTemplate, type KategoriTemplate } from '@/lib/templates';
import { ambilProfil } from '@/lib/profesi';
import { formatRupiah, type TemplateId } from '@/lib/tipe';

// Renderer PDF dimuat saat satu kartu katalog mendekati layar, bukan bersama editor.
const CvPreview = dynamic(() => import('./CvPreview'), { ssr: false });

interface Props {
  terpilih: TemplateId;
  onPilih: (id: TemplateId) => void;
  profilId?: string | null;
  tampilkanKategori?: boolean;
}

// Pengungkapan bertahap supaya halaman tidak panjang: ponsel 4 kartu (2 baris x 2 kolom), layar yang lebih lebar 6 kartu
// (3 baris x 2 kolom atau 2 baris x 3 kolom). Sisanya lewat tombol "Lihat semua desain". Angka 6 habis dibagi 2 dan 3,
// jadi baris terakhir tidak pernah timpang di ukuran layar mana pun.
const BATAS_PONSEL = 4;
const BATAS_LEBAR = 6;

const KELAS_HARGA = {
  free: 'bg-emerald-100 text-emerald-800',
  standard: 'bg-sky-100 text-sky-800',
  premium: 'bg-violet-100 text-violet-800',
  studio: 'bg-amber-100 text-amber-900',
} as const;

function KartuTemplate({
  t,
  aktif,
  disarankan,
  onPilih,
  kelasTampil,
  profilId,
}: {
  t: InfoTemplate;
  aktif: boolean;
  disarankan: boolean;
  onPilih: () => void;
  kelasTampil: string;
  profilId?: string | null;
}) {
  const [terlihat, setTerlihat] = useState(false);
  const el = useRef<HTMLDivElement>(null);
  const infoHarga = KATEGORI_HARGA_TEMPLATE[t.kategoriHarga];

  // Preview hanya diambil saat kartu mendekati layar agar katalog ringan di ponsel.
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setTerlihat(true);
      return;
    }
    const pengamat = new IntersectionObserver(
      (entri) => {
        if (entri.some((e) => e.isIntersecting)) {
          setTerlihat(true);
          pengamat.disconnect();
        }
      },
      { rootMargin: '300px' }
    );
    pengamat.observe(node);
    return () => pengamat.disconnect();
  }, []);

  return (
    <button
      type="button"
      onClick={onPilih}
      aria-pressed={aktif}
      className={`${kelasTampil} ${
        aktif
          ? 'flex-col overflow-hidden rounded-xl border-2 border-brand bg-brand-soft text-left shadow-sm'
          : 'flex-col overflow-hidden rounded-xl border border-slate-300 bg-white text-left hover:border-brand'
      }`}
    >
      <div ref={el} className="relative w-full overflow-hidden border-b border-slate-200 bg-slate-100" style={{ aspectRatio: '210 / 297' }}>
        {terlihat ? <CvPreview katalog={t.id} profilKatalog={profilId} ringkas kontrol={false} /> : <p className="py-16 text-center text-xs text-slate-600">Memuat…</p>}
        {disarankan && <span className="absolute left-1.5 top-1.5 rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">Disarankan</span>}
        {aktif && <span className="absolute right-1.5 top-1.5 rounded-full bg-navy-900 px-2 py-0.5 text-[10px] font-semibold text-white">Dipakai</span>}
      </div>
      <div className="p-2.5">
        <div className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: t.warna }} />
          <span className="text-sm font-semibold leading-tight text-navy-900">{t.nama}</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1">
          <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${KELAS_HARGA[t.kategoriHarga]}`}>{infoHarga.label}</span>
          <span className="text-xs font-bold text-navy-900">{formatRupiah(t.harga)}</span>
        </div>
        <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-600">{t.cocokUntuk}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {labelTemplate(t).map((l) => (
            <span key={l} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
              {l}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}

export default function KatalogTemplate({ terpilih, onPilih, profilId, tampilkanKategori = true }: Props) {
  const [kategori, setKategori] = useState<'semua' | KategoriTemplate>('semua');
  const [diperluas, setDiperluas] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  const rekom = rekomendasiTemplate(profilId);
  const profil = ambilProfil(profilId);
  const cocok = (t: InfoTemplate) => kategori === 'semua' || t.kelompok.includes(kategori);
  // Semua desain aktif tampil dalam satu daftar; tidak ada desain lama yang menyaru sebagai pilihan bidang lain.
  const semua = [...TEMPLATE_UTAMA, ...TEMPLATE_LAMA].filter(cocok);
  // Template yang disarankan untuk profesi tampil paling depan, urutan lainnya tetap.
  const urut = [...semua].sort((a, b) => {
    const ia = rekom.indexOf(a.id);
    const ib = rekom.indexOf(b.id);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  // Urutan prioritas tampil di layar kecil. Desain yang sedang dipakai selalu ikut terlihat (dipindah ke kartu ke-4 bila di luar batas).
  const prioritas = urut.map((t) => t.id);
  const posisiTerpilih = prioritas.indexOf(terpilih);
  if (posisiTerpilih >= BATAS_PONSEL) {
    prioritas.splice(posisiTerpilih, 1);
    prioritas.splice(BATAS_PONSEL - 1, 0, terpilih);
  }
  const kelasKartu = (id: TemplateId): string => {
    const i = prioritas.indexOf(id);
    if (diperluas || i < BATAS_PONSEL) return 'flex';
    return i < BATAS_LEBAR ? 'hidden md:flex' : 'hidden';
  };

  return (
    <div ref={wadah} className="mt-2 scroll-mt-24">
      {profil && rekom.length > 0 && (
        <p className="rounded-lg bg-brand-soft p-2.5 text-xs text-brand-dark">
          Disarankan untuk <strong>{profil.label}</strong>: {rekom.slice(0, 3).map((id) => TEMPLATE_AKTIF.find((t) => t.id === id)?.nama).filter(Boolean).join(', ')}. Kamu tetap bebas memilih desain lain.
        </p>
      )}
      <p className="mt-3 rounded-lg border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-600">
        Semua template dapat dipreview penuh sebelum dipilih. <strong className="text-emerald-800">FREE — ATS Minimal (Rp0)</strong> dapat digunakan dan diunduh tanpa watermark.
      </p>
      {tampilkanKategori && (
        <div className="-mx-1 mt-2 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Kategori desain">
          {KATEGORI.map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => setKategori(k.id)}
              aria-pressed={kategori === k.id}
              className={
                kategori === k.id
                  ? 'min-h-[40px] shrink-0 rounded-full bg-navy-900 px-4 text-xs font-semibold text-white'
                  : 'min-h-[40px] shrink-0 rounded-full border border-slate-300 bg-white px-4 text-xs text-slate-700 hover:border-navy-900'
              }
            >
              {k.label}
            </button>
          ))}
        </div>
      )}

      {urut.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Belum ada desain pada kategori ini.</p>
      ) : (
        <div className={`${tampilkanKategori ? 'mt-3' : 'mt-4'} grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-2`}>
          {urut.map((t) => (
            <KartuTemplate key={t.id} t={t} aktif={terpilih === t.id} disarankan={rekom.slice(0, 3).includes(t.id)} onPilih={() => onPilih(t.id)} kelasTampil={kelasKartu(t.id)} profilId={profilId} />
          ))}
        </div>
      )}

      {urut.length > BATAS_PONSEL && (
        <button
          type="button"
          onClick={() => {
            // Saat dilipat kembali, kembalikan pandangan ke awal katalog supaya pengguna tidak tertinggal jauh di bawah.
            if (diperluas) {
              const kurangGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              wadah.current?.scrollIntoView({ behavior: kurangGerak ? 'auto' : 'smooth', block: 'start' });
            }
            setDiperluas((v) => !v);
          }}
          aria-expanded={diperluas}
          className={`${urut.length > BATAS_LEBAR ? '' : 'md:hidden'} mt-3 min-h-[48px] w-full rounded-lg border border-slate-300 bg-white text-sm font-semibold text-navy-900 hover:border-brand`}
        >
          {diperluas ? 'Tampilkan lebih sedikit' : `Lihat semua desain (${urut.length})`}
        </button>
      )}

      <p className="mt-3 text-xs text-slate-500">
        {profil
          ? `Preview memakai contoh untuk profil ${profil.label} (data fiktif). `
          : 'Preview memakai contoh bawaan tiap desain. Pilih profil profesi di langkah sebelumnya agar contohnya sesuai bidangmu. '}
        CV milikmu hanya berisi data yang kamu isi sendiri; bagian yang kosong otomatis hilang dan tata letak menyesuaikan.
      </p>
    </div>
  );
}
