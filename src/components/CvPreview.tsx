// Preview CV = PDF yang sama dengan hasil unduhan (dibuat server, digambar pdf.js ke canvas).
// Dengan begitu tampilan, pemisahan halaman A4, dan watermark selalu identik dengan dokumen akhir.
'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { CvData, TemplateId } from '@/lib/tipe';
import { ambilPdf, muatPdfJs } from '@/lib/pdfKlien';

interface Props {
  cv?: CvData;
  // Token hak akses (opsional). Tanpa token, server memberi watermark.
  token?: string | null;
  // Mode contoh untuk landing page (data preset milik server).
  sampel?: { id: string; template: TemplateId };
  // Preview katalog: data contoh lengkap dari server untuk template ini (bukan data pengguna).
  katalog?: TemplateId;
  // Profil profesi pengguna untuk preview katalog: isi contohnya mengikuti profesi ini (null = contoh bawaan template).
  profilKatalog?: string | null;
  // Tampilan kartu katalog: hanya halaman 1, tanpa kontrol, tanpa bingkai dan label halaman.
  ringkas?: boolean;
  // Untuk kartu yang sudah punya kerangka/skeleton sendiri, hindari teks "Memuat…"
  // yang dapat membuat tinggi kartu berubah saat kanvas siap.
  sembunyikanStatusMuat?: boolean;
  kontrol?: boolean;
  className?: string;
  // false = tab sedang tersembunyi: preview terakhir tetap tampil, tidak mengambil PDF baru.
  aktif?: boolean;
  // true hanya untuk preview di editor: tampilkan siluet foto contoh bila pengguna memilih "Pakai foto" tetapi belum ada fotonya.
  pratinjau?: boolean;
  onHasil?: (info: { halaman: number; watermark: boolean }) => void;
  // Bila diisi, teks di preview bisa diketuk: dipanggil dengan teks yang diketuk dan posisinya di sepanjang teks (0..1).
  onKetuk?: (teks: string, rel: number) => void;
  // Teks di preview yang masih berupa contoh (bukan isian pengguna): diberi tanda kuning agar tidak tertukar.
  contohTeks?: string[];
  // Dipanggil setiap status "sedang memperbarui" berubah (dipakai bottom sheet untuk menampilkan indikator di bilahnya).
  onMemuat?: (memuat: boolean) => void;
}

const ZOOM = [
  { label: 'Sesuaikan', nilai: 1 },
  { label: '150%', nilai: 1.5 },
  { label: '200%', nilai: 2 },
];

type PdfDoc = Awaited<ReturnType<Awaited<ReturnType<typeof muatPdfJs>>['getDocument']>['promise']>;

export default function CvPreview({ cv, token, sampel, katalog, profilKatalog, ringkas = false, sembunyikanStatusMuat = false, kontrol = true, className = '', aktif = true, pratinjau = false, onHasil, onKetuk, contohTeks, onMemuat }: Props) {
  const pembungkus = useRef<HTMLDivElement>(null);
  const wadah = useRef<HTMLDivElement>(null);
  const pdfRef = useRef<PdfDoc | null>(null);
  const tokenGambar = useRef(0);
  const kunciTerakhir = useRef('');
  const sebelumAktif = useRef(aktif);
  const contohRef = useRef<string[] | undefined>(contohTeks);
  contohRef.current = contohTeks;
  const [zoom, setZoom] = useState(1);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [jumlahHalaman, setJumlahHalaman] = useState(0);
  const [fotoGagal, setFotoGagal] = useState(false);
  // Sorotan singkat di teks yang baru diketuk (koordinat di dalam wadah preview).
  const [sorot, setSorot] = useState<{ l: number; t: number; w: number; h: number } | null>(null);

  useEffect(() => {
    onMemuat?.(memuat);
  }, [memuat, onMemuat]);

  const gambar = useCallback(async () => {
    const pdf = pdfRef.current;
    const host = wadah.current;
    const bungkus = pembungkus.current;
    if (!pdf || !host || !bungkus) return;
    // clientWidth sudah termasuk padding p-2 (8px kiri + 8px kanan). Tanpa dikurangi, kanvas selalu
    // lebih lebar dari ruang yang ada dan wadah ikut melebar tanpa henti.
    const lebar = bungkus.clientWidth - (ringkas ? 0 : 16);
    if (lebar < 60) return; // belum terlihat (mis. tab tersembunyi); ResizeObserver akan memanggil lagi
    const giliran = ++tokenGambar.current;
    const lebarCss = Math.floor((ringkas ? lebar : lebar - 2) * zoom);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const kanvasBaru: HTMLElement[] = [];
    const jumlah = ringkas ? Math.min(1, pdf.numPages) : pdf.numPages;
    for (let i = 1; i <= jumlah; i++) {
      const halaman = await pdf.getPage(i);
      if (giliran !== tokenGambar.current) return;
      const v1 = halaman.getViewport({ scale: 1 });
      const viewport = halaman.getViewport({ scale: (lebarCss * dpr) / v1.width });
      const kanvas = document.createElement('canvas');
      kanvas.width = Math.floor(viewport.width);
      kanvas.height = Math.floor(viewport.height);
      kanvas.style.width = `${lebarCss}px`;
      kanvas.style.height = `${Math.floor((lebarCss * v1.height) / v1.width)}px`;
      // Preview murni untuk dilihat: kanvas tidak menerima klik/tekan lama, jadi "Simpan gambar sebagai" dan "Salin gambar" tidak muncul.
      kanvas.className = ringkas ? 'pointer-events-none block select-none bg-white' : 'pointer-events-none block select-none bg-white shadow border border-slate-300';
      kanvas.draggable = false;
      kanvas.setAttribute('role', 'img');
      kanvas.setAttribute('aria-label', `Halaman ${i} dari ${pdf.numPages} pratinjau CV`);
      const ctx = kanvas.getContext('2d');
      if (!ctx) continue;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, kanvas.width, kanvas.height);
      await halaman.render({ canvasContext: ctx, viewport }).promise;
      if (giliran !== tokenGambar.current) return;
      const blok = document.createElement('div');
      blok.className = ringkas ? '' : 'mb-3';
      if (!ringkas) {
        const label = document.createElement('p');
        label.className = 'mb-1 text-[11px] text-slate-600';
        label.textContent = `Halaman ${i} dari ${pdf.numPages}`;
        blok.appendChild(label);
      }
      // Kanvas dibungkus lapisan relatif agar penanda kuning bisa diletakkan tepat di atas teks contoh.
      const lapis = document.createElement('div');
      lapis.style.position = 'relative';
      lapis.appendChild(kanvas);
      const contoh = contohRef.current;
      if (contoh && contoh.length > 0) {
        const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
        const kumpulan = contoh.map(norm).filter((x) => x.length >= 2);
        const isiTeks = await halaman.getTextContent();
        if (giliran !== tokenGambar.current) return;
        const skalaCss = lebarCss / v1.width;
        for (const it of isiTeks.items as unknown as { str?: string; transform: number[]; width: number; height: number }[]) {
          const t = norm(it.str ?? '');
          if (t.length < 2) continue;
          // Cocok bila sama persis, atau (untuk teks cukup panjang) salah satunya memuat yang lain, mis. baris lanjutan paragraf.
          const cocok = kumpulan.some((c) => c === t || (t.length >= 6 && c.length >= 4 && (c.includes(t) || t.includes(c))));
          if (!cocok) continue;
          const tinggi = it.height || Math.abs(it.transform[3]) || 10;
          const tanda = document.createElement('div');
          tanda.style.cssText =
            'position:absolute;pointer-events:none;border-radius:2px;background:rgba(250,204,21,0.32);' +
            `left:${it.transform[4] * skalaCss - 1}px;top:${(v1.height - it.transform[5] - tinggi * 0.95) * skalaCss - 1}px;` +
            `width:${it.width * skalaCss + 2}px;height:${tinggi * 1.25 * skalaCss + 2}px;`;
          lapis.appendChild(tanda);
        }
      }
      blok.appendChild(lapis);
      kanvasBaru.push(blok);
    }
    if (giliran === tokenGambar.current) host.replaceChildren(...kanvasBaru);
  }, [zoom, ringkas]);

  const gambarRef = useRef(gambar);
  gambarRef.current = gambar;

  // Ketuk teks di preview: posisi teks dibaca dari PDF (bukan dari gambar), lalu editor diberi tahu teks apa yang diketuk.
  const ketuk = async (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!onKetuk || ringkas) return;
    const pdf = pdfRef.current;
    const host = wadah.current;
    const bungkus = pembungkus.current;
    if (!pdf || !host || !bungkus) return;
    const daftar = Array.from(host.querySelectorAll('canvas'));
    const idx = daftar.findIndex((c) => {
      const r = c.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (idx < 0) return;
    const r = daftar[idx].getBoundingClientRect();
    const halaman = await pdf.getPage(idx + 1);
    const v = halaman.getViewport({ scale: 1 });
    const skala = r.width / v.width;
    const px = (e.clientX - r.left) / skala;
    const py = (e.clientY - r.top) / skala;
    const isi = await halaman.getTextContent();
    let terbaik: { str: string; jarak: number; kiri: number; atas: number; lebar: number; tinggi: number } | null = null;
    for (const it of isi.items as unknown as { str?: string; transform: number[]; width: number; height: number }[]) {
      const str = it.str ?? '';
      if (!str.trim()) continue;
      const tinggi = it.height || Math.abs(it.transform[3]) || 10;
      const kiri = it.transform[4];
      const atas = v.height - it.transform[5] - tinggi * 0.95;
      const bawah = v.height - it.transform[5] + tinggi * 0.3;
      const dx = px < kiri ? kiri - px : px > kiri + it.width ? px - (kiri + it.width) : 0;
      const dy = py < atas ? atas - py : py > bawah ? py - bawah : 0;
      const jarak = Math.hypot(dx, dy);
      // Toleransi 14 poin supaya ketukan jari yang kurang presis tetap kena teks terdekat.
      if (jarak <= 14 && (!terbaik || jarak < terbaik.jarak)) terbaik = { str, jarak, kiri, atas, lebar: it.width, tinggi: bawah - atas };
    }
    if (!terbaik) return;
    const rel = Math.min(1, Math.max(0, (px - terbaik.kiri) / Math.max(1, terbaik.lebar)));
    const pr = bungkus.getBoundingClientRect();
    setSorot({
      l: r.left - pr.left + bungkus.scrollLeft + terbaik.kiri * skala - 3,
      t: r.top - pr.top + bungkus.scrollTop + terbaik.atas * skala - 3,
      w: terbaik.lebar * skala + 6,
      h: terbaik.tinggi * skala + 6,
    });
    setTimeout(() => setSorot(null), 900);
    onKetuk(terbaik.str, rel);
  };

  // Ambil PDF baru setiap data berubah (ditunda sebentar agar tidak membebani server saat mengetik).
  useEffect(() => {
    // Baru saja dibuka dari tab tersembunyi: ambil langsung tanpa jeda agar terasa instan.
    const barusajaAktif = aktif && !sebelumAktif.current;
    sebelumAktif.current = aktif;
    if (!aktif) return; // tersembunyi: biarkan preview terakhir tetap tampil dan jangan bebani server
    const kunci = JSON.stringify(katalog ? { katalog, profilKatalog } : sampel ? { sampel } : { cv, token });
    if (kunci === kunciTerakhir.current && pdfRef.current) {
      // Tidak ada perubahan sejak render terakhir. Pastikan tulisan "Memperbarui…" tidak menggantung
      // bila permintaan sebelumnya sempat dibatalkan.
      setMemuat(false);
      return;
    }
    const kendali = new AbortController();
    const penunda = setTimeout(
      async () => {
        setMemuat(true);
        try {
          const body = katalog ? { katalog, profil: profilKatalog || undefined } : sampel ? { sampel } : { cv, jenis: 'cv', token: token || undefined, pratinjau: pratinjau || undefined };
          const hasil = await ambilPdf(body, kendali.signal);
          const pdfjs = await muatPdfJs();
          const dok = await pdfjs.getDocument({ data: new Uint8Array(hasil.data) }).promise;
          if (kendali.signal.aborted) return;
          pdfRef.current = dok;
          kunciTerakhir.current = kunci;
          setJumlahHalaman(dok.numPages);
          setGalat('');
          setFotoGagal(hasil.fotoDilewati);
          await gambarRef.current();
          onHasil?.({ halaman: dok.numPages, watermark: hasil.watermark });
        } catch (e) {
          if ((e as { name?: string })?.name === 'AbortError') return;
          setGalat(e instanceof Error ? e.message : 'Preview gagal dimuat.');
        } finally {
          if (!kendali.signal.aborted) setMemuat(false);
        }
      },
      sampel || katalog || barusajaAktif || !pdfRef.current ? 0 : 450
    );
    return () => {
      clearTimeout(penunda);
      kendali.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cv, token, sampel?.id, sampel?.template, katalog, profilKatalog, aktif]);

  // Gambar ulang saat zoom atau lebar wadah berubah (tanpa mengambil PDF lagi).
  useEffect(() => {
    void gambar();
  }, [gambar]);

  useEffect(() => {
    const el = pembungkus.current;
    if (!el) return;
    let penunda: ReturnType<typeof setTimeout>;
    const pengamat = new ResizeObserver(() => {
      clearTimeout(penunda);
      penunda = setTimeout(() => void gambarRef.current(), 150);
    });
    pengamat.observe(el);
    return () => {
      clearTimeout(penunda);
      pengamat.disconnect();
    };
  }, []);

  return (
    <div className={className}>
      {kontrol && (
        <div className="mb-2 flex items-center gap-1.5" role="group" aria-label="Perbesar preview">
          {ZOOM.map((z) => (
            <button
              key={z.label}
              onClick={() => setZoom(z.nilai)}
              aria-pressed={zoom === z.nilai}
              className={
                zoom === z.nilai
                  ? 'min-h-[40px] rounded-full bg-navy-900 px-3 text-xs font-semibold text-white'
                  : 'min-h-[40px] rounded-full border border-slate-300 bg-white px-3 text-xs text-slate-700 hover:border-navy-900'
              }
            >
              {z.label}
            </button>
          ))}
          {memuat && <span className="ml-2 text-xs text-slate-500">Memperbarui…</span>}
          {!memuat && jumlahHalaman > 0 && <span className="ml-2 text-xs text-slate-500">{jumlahHalaman} halaman A4</span>}
        </div>
      )}
      {galat && (
        <p role="alert" className="mb-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {galat}
        </p>
      )}
      {fotoGagal && (
        <p role="alert" className="mb-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Fotomu tidak bisa dipakai di PDF, jadi CV ditampilkan tanpa foto. Coba foto lain (JPG atau PNG).
        </p>
      )}
      <div
        ref={pembungkus}
        className={
          ringkas
            ? `h-full select-none overflow-hidden ${sembunyikanStatusMuat && jumlahHalaman === 0 ? 'bg-transparent' : 'bg-white'}`
            : `relative select-none overflow-x-auto rounded-lg bg-slate-200 p-2 print:hidden lg:max-h-[calc(100vh-9rem)] lg:overflow-auto ${onKetuk ? 'cursor-pointer' : ''}`
        }
        onClick={ketuk}
        style={{ WebkitTouchCallout: 'none' }}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      >
        <div ref={wadah} className={memuat && jumlahHalaman > 0 ? 'opacity-60 transition-opacity duration-200' : 'transition-opacity duration-200'} />
        {jumlahHalaman === 0 && !galat && !sembunyikanStatusMuat && <p className="py-16 text-center text-sm text-slate-500">{ringkas ? 'Memuat…' : 'Menyiapkan preview…'}</p>}
        {sorot && <div className="pointer-events-none absolute rounded bg-brand/20 ring-2 ring-brand" style={{ left: sorot.l, top: sorot.t, width: sorot.w, height: sorot.h }} />}
      </div>
    </div>
  );
}
