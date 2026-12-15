'use client';

// Galeri template di beranda: satu desain utama di tengah, dengan beberapa pilihan lain
// tetap terlihat di sisinya. Susunan ini memberi konteks visual tanpa membuat pengguna
// harus membuka daftar panjang terlebih dahulu.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { KATEGORI_HARGA_TEMPLATE, TEMPLATE_AKTIF, type InfoTemplate } from '@/lib/templates';
import { formatRupiah } from '@/lib/tipe';

// pdf.js hanya dibutuhkan setelah galeri mendekati layar. Menunda modul preview
// menjaga JavaScript awal beranda tetap kecil, terutama di jaringan seluler.
const CvPreview = dynamic(() => import('./CvPreview'), { ssr: false });

type IdTemplate = InfoTemplate['id'];
const CONTOH = { id: 'fresh_graduate' };

function Panah({ arah }: { arah: 'kiri' | 'kanan' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={`h-5 w-5 ${arah === 'kanan' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m12.5 4-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function KerangkaPreview() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="absolute inset-x-[12%] top-[10%] h-2 rounded-full bg-slate-200" />
      <div className="absolute inset-x-[12%] top-[16%] h-1.5 rounded-full bg-slate-200/80" />
      <div className="absolute inset-x-[12%] top-[27%] h-px bg-slate-200" />
      <div className="absolute inset-x-[12%] top-[34%] h-1.5 rounded-full bg-slate-200/80" />
      <div className="absolute inset-x-[12%] top-[40%] h-1.5 w-[62%] rounded-full bg-slate-200/80" />
      <div className="absolute inset-x-[12%] top-[53%] h-px bg-slate-200" />
      <div className="absolute inset-x-[12%] top-[60%] h-1.5 rounded-full bg-slate-200/80" />
      <div className="absolute inset-x-[12%] top-[66%] h-1.5 w-[70%] rounded-full bg-slate-200/80" />
    </div>
  );
}

export default function ContohHasil() {
  const [terlihat, setTerlihat] = useState(false);
  const [aktifId, setAktifId] = useState<IdTemplate>(TEMPLATE_AKTIF[0].id);
  const [berpindah, setBerpindah] = useState(false);
  const [siap, setSiap] = useState<Set<IdTemplate>>(() => new Set());
  const [menungguId, setMenungguId] = useState<IdTemplate | null>(null);
  const wadah = useRef<HTMLDivElement>(null);
  const timerTransisi = useRef<ReturnType<typeof setTimeout>>();
  const kartu = useRef(new Map<IdTemplate, HTMLElement>());
  const posisiSebelum = useRef(new Map<IdTemplate, DOMRect>());
  const animasiKartu = useRef<Animation[]>([]);

  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') return void setTerlihat(true);
    const pengamat = new IntersectionObserver((entri) => {
      if (entri.some((e) => e.isIntersecting)) {
        setTerlihat(true);
        pengamat.disconnect();
      }
    }, { rootMargin: '240px' });
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, []);

  const aktifIndex = Math.max(0, TEMPLATE_AKTIF.findIndex((t) => t.id === aktifId));
  const sekitar = useMemo(() => {
    // Lima kartu di desktop, tiga di ponsel (dua kartu terluar disembunyikan oleh CSS).
    return [-2, -1, 0, 1, 2].map((jarak) => TEMPLATE_AKTIF[(aktifIndex + jarak + TEMPLATE_AKTIF.length) % TEMPLATE_AKTIF.length]);
  }, [aktifIndex]);
  const aktif = TEMPLATE_AKTIF[aktifIndex];
  const hargaAktif = KATEGORI_HARGA_TEMPLATE[aktif.kategoriHarga];

  const simpanKartu = (id: IdTemplate) => (elemen: HTMLElement | null) => {
    if (elemen) kartu.current.set(id, elemen);
    else kartu.current.delete(id);
  };

  const catatPosisi = () => {
    const hasil = new Map<IdTemplate, DOMRect>();
    kartu.current.forEach((elemen, id) => {
      const posisi = elemen.getBoundingClientRect();
      if (posisi.width > 0 && posisi.height > 0) hasil.set(id, posisi);
    });
    return hasil;
  };

  const mulaiPindah = (id: IdTemplate) => {
    // FLIP: simpan posisi visual saat ini. Setelah susunan baru dirender,
    // kartu yang sama dianimasikan ke tempat barunya, bukan "teleport".
    animasiKartu.current.forEach((animasi) => animasi.cancel());
    posisiSebelum.current = catatPosisi();
    setBerpindah(true);
    setAktifId(id);
    setMenungguId(null);
    window.clearTimeout(timerTransisi.current);
    timerTransisi.current = setTimeout(() => setBerpindah(false), 420);
  };

  const pilih = (id: IdTemplate) => {
    if (id === aktifId || berpindah || menungguId) return;
    // Jangan biarkan kartu kosong masuk ke tengah. Jika belum siap, kartu itu
    // diselesaikan dahulu di posisinya sekarang, lalu perpindahan dimulai sekali.
    if (!siap.has(id)) {
      setMenungguId(id);
      return;
    }
    mulaiPindah(id);
  };

  const tandaiSiap = (id: IdTemplate) => {
    setSiap((sebelumnya) => {
      if (sebelumnya.has(id)) return sebelumnya;
      const berikutnya = new Set(sebelumnya);
      berikutnya.add(id);
      return berikutnya;
    });
  };

  useEffect(() => {
    if (menungguId && siap.has(menungguId) && !berpindah) mulaiPindah(menungguId);
    // mulaiPindah sengaja tidak dimasukkan agar efek hanya bereaksi atas status siap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menungguId, siap, berpindah]);

  const geser = (arah: -1 | 1) => {
    if (berpindah || menungguId) return;
    const berikut = (aktifIndex + arah + TEMPLATE_AKTIF.length) % TEMPLATE_AKTIF.length;
    pilih(TEMPLATE_AKTIF[berikut].id);
  };

  useEffect(() => () => window.clearTimeout(timerTransisi.current), []);

  useLayoutEffect(() => {
    const sebelumnya = posisiSebelum.current;
    if (sebelumnya.size === 0) return;
    posisiSebelum.current = new Map();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const baru: Animation[] = [];
    kartu.current.forEach((elemen, id) => {
      const awal = sebelumnya.get(id);
      if (!awal) return;
      const akhir = elemen.getBoundingClientRect();
      if (akhir.width === 0 || akhir.height === 0) return;
      const x = awal.left - akhir.left;
      const y = awal.top - akhir.top;
      if (Math.abs(x) < 1 && Math.abs(y) < 1) return;
      const animasi = elemen.animate(
        [
          { transform: `translate3d(${x}px, ${y}px, 0)` },
          { transform: 'translate3d(0, 0, 0)' },
        ],
        { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
      baru.push(animasi);
    });
    animasiKartu.current = baru;
  }, [aktifId]);

  return (
    <div ref={wadah} className="relative" role="region" aria-label="Galeri contoh template CV" aria-busy={Boolean(menungguId)}>
      <div className="mb-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-sm text-slate-600">
        <span className="font-semibold text-navy-900">{aktif.nama}</span>
        <span aria-hidden="true" className="text-slate-300">•</span>
        <span className="font-semibold text-brand-dark">{hargaAktif.label} · {formatRupiah(aktif.harga)}</span>
        <span aria-hidden="true" className="text-slate-300">•</span>
        <span>{aktif.cocokUntuk}</span>
      </div>

      <div className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden pb-4 pt-1">
        <div className="ml-[calc(50vw-250px)] flex items-center gap-2.5 pb-3 pt-2 lg:ml-0 lg:justify-center lg:gap-4">
          {sekitar.map((template, i) => {
            const dipilih = i === 2;
            // Mulai dari satu preview pusat saja. Kartu lain tetap memiliki kerangka
            // ringan dan baru membuat PDF saat dipilih, sehingga galeri tidak mengirim
            // beberapa pekerjaan render berat sekaligus ketika pengguna baru menggulir.
            const perluPreview = terlihat && (dipilih || siap.has(template.id) || template.id === menungguId);
            return (
              <article
                key={template.id}
                ref={simpanKartu(template.id)}
                aria-label={`${template.nama}${dipilih ? ', sedang dipilih' : ''}`}
                className={`relative w-[160px] shrink-0 will-change-transform ${i === 0 || i === 4 ? 'hidden lg:block' : ''} ${dipilih ? 'z-10' : 'opacity-75 saturate-[0.82] hover:opacity-100 hover:saturate-100'} lg:w-[212px]`}
              >
                <div className={`relative transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${dipilih ? 'scale-[1.08]' : 'scale-100'}`}>
                  <button
                    type="button"
                    onClick={() => pilih(template.id)}
                    aria-pressed={dipilih}
                    className={`group block w-full text-left focus-visible:outline-none ${dipilih ? '' : 'cursor-pointer'}`}
                  >
                    <p className={`mb-1.5 text-center leading-tight transition-colors duration-300 ${dipilih ? 'text-[15px] font-semibold text-navy-900 lg:text-base' : 'text-xs font-medium text-slate-600'}`}>{template.nama}</p>
                    {dipilih && <p className="mb-2 text-center text-[11px] text-slate-500">{aktifIndex + 1} dari {TEMPLATE_AKTIF.length} desain</p>}
                    <div className={`overflow-hidden rounded-[3px] border bg-white shadow-[0_8px_22px_rgba(15,23,42,0.10)] transition-[border-color,box-shadow] duration-300 ${dipilih ? 'border-brand-300 shadow-[0_14px_30px_rgba(10,102,245,0.17)]' : 'border-slate-200 group-hover:border-brand-300'}`}>
                      <div className="relative" style={{ aspectRatio: '210 / 297' }}>
                        <KerangkaPreview />
                        {perluPreview && <CvPreview className="relative z-10 h-full w-full" sampel={{ ...CONTOH, template: template.id }} ringkas sembunyikanStatusMuat kontrol={false} aktif={perluPreview} onHasil={() => tandaiSiap(template.id)} />}
                      </div>
                    </div>
                  </button>
                  {dipilih && (
                    <Link
                      href={`/buat?template=${template.id}`}
                      className="absolute left-1/2 top-[54%] z-10 flex min-h-[44px] -translate-x-1/2 items-center justify-center whitespace-nowrap rounded-full bg-brand px-4 text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(10,102,245,0.32)] transition duration-200 hover:-translate-y-0.5 hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                      Gunakan template ini
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <button type="button" onClick={() => geser(-1)} disabled={berpindah || Boolean(menungguId)} aria-label="Template sebelumnya" className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white shadow-lg transition hover:bg-brand-dark disabled:cursor-wait disabled:opacity-70 lg:flex">
          <Panah arah="kiri" />
        </button>
        <button type="button" onClick={() => geser(1)} disabled={berpindah || Boolean(menungguId)} aria-label="Template berikutnya" className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white shadow-lg transition hover:bg-brand-dark disabled:cursor-wait disabled:opacity-70 lg:flex">
          <Panah arah="kanan" />
        </button>
      </div>

      <div className="mx-auto mt-2 flex max-w-sm items-center justify-center gap-3 lg:hidden">
        <button type="button" onClick={() => geser(-1)} disabled={berpindah || Boolean(menungguId)} className="flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-navy-900 disabled:cursor-wait disabled:opacity-60"><Panah arah="kiri" /> Sebelumnya</button>
        <button type="button" onClick={() => geser(1)} disabled={berpindah || Boolean(menungguId)} className="flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-navy-900 disabled:cursor-wait disabled:opacity-60">Berikutnya <Panah arah="kanan" /></button>
      </div>
      <p className="mt-4 text-center text-xs text-slate-500">Preview memakai data contoh. Kamu dapat mengganti desain kapan saja saat mengisi CV.</p>
    </div>
  );
}
