// Penyesuai posisi foto: geser dan perbesar foto di dalam lingkaran, lalu hasilnya dipangkas jadi
// persegi 400px (JPEG) yang disimpan di CV. Foto asli (maks 1000px) disimpan terpisah di perangkat
// supaya posisinya bisa diatur ulang kapan saja tanpa menurunkan kualitas.
//
// Kontrol (dirancang untuk HP dulu):
// - Geser dengan jari/mouse, cubit dua jari untuk zoom (roda mouse di komputer).
// - Tombol panah: ketuk = geser halus (LANGKAH px), tahan = geser terus. Foto bergerak searah panah.
// - Keyboard: panah (Shift = 10x), + / - untuk zoom, 0 untuk atur ulang.
// - Zoom selalu berpusat di tengah lingkaran, jadi wajah yang sudah pas tidak "lari" saat diperbesar.
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const C = 240; // diameter lingkaran pangkas di layar (px) = sisi area yang disimpan
const LEBAR = 300; // lebar bingkai tampilan (px): lebih lebar dari lingkaran supaya sisa foto di sekitarnya tetap terlihat
const TINGGI = 320; // tinggi bingkai (px): pas untuk memperlihatkan seluruh foto potret 3:4 pada zoom awal
const KELUARAN = 400; // sisi foto hasil (px)
const LANGKAH = 2; // geseran per ketukan tombol panah (px layar)
const ZOOM_MAKS = 3;
const V_MINI = 56; // sisi pratinjau mini (px)

interface Props {
  sumber: string;
  onTerapkan: (hasil: string) => void;
  onBatal: () => void;
}

interface Transform {
  zoom: number;
  x: number;
  y: number;
}

const AWAL: Transform = { zoom: 1, x: 0, y: 0 };

// Foto selalu menutupi seluruh lingkaran (skala dasar: sisi terpendek foto = diameter lingkaran). Bagian foto di luar
// lingkaran tetap terlihat redup di dalam bingkai, jadi pengguna melihat gambaran utuh sebelum memilih bagian yang dipakai.
function ukur(img: HTMLImageElement | null, zoom: number) {
  const dasar = img ? C / Math.min(img.naturalWidth, img.naturalHeight) : 1;
  const skala = dasar * zoom;
  const lebar = img ? img.naturalWidth * skala : C;
  const tinggi = img ? img.naturalHeight * skala : C;
  return { lebar, tinggi, batasX: Math.max(0, (lebar - C) / 2), batasY: Math.max(0, (tinggi - C) / 2) };
}

const jepit = (n: number, batas: number) => Math.min(batas, Math.max(-batas, n));

// Zoom berpusat di tengah: offset ikut diskalakan supaya titik di tengah lingkaran tetap sama.
function denganZoom(img: HTMLImageElement | null, s: Transform, z: number): Transform {
  const zoom = Math.min(ZOOM_MAKS, Math.max(1, z));
  const rasio = zoom / s.zoom;
  const u = ukur(img, zoom);
  return { zoom, x: jepit(s.x * rasio, u.batasX), y: jepit(s.y * rasio, u.batasY) };
}

function denganGeser(img: HTMLImageElement | null, s: Transform, dx: number, dy: number): Transform {
  const u = ukur(img, s.zoom);
  return { ...s, x: jepit(s.x + dx, u.batasX), y: jepit(s.y + dy, u.batasY) };
}

const tombolKecil =
  'flex min-h-[44px] min-w-[44px] touch-manipulation select-none items-center justify-center rounded-lg border border-slate-300 bg-white text-base hover:bg-slate-100 active:bg-slate-200';

// Tombol panah: ketuk = satu langkah, tahan = berulang. Klik dari keyboard (detail === 0) tetap bekerja.
function TombolArah({ label, simbol, dx, dy, geser }: { label: string; simbol: string; dx: number; dy: number; geser: (dx: number, dy: number) => void }) {
  const jeda = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ulang = useRef<ReturnType<typeof setInterval> | null>(null);

  const henti = useCallback(() => {
    if (jeda.current) clearTimeout(jeda.current);
    if (ulang.current) clearInterval(ulang.current);
    jeda.current = null;
    ulang.current = null;
  }, []);
  useEffect(() => henti, [henti]);

  return (
    <button
      type="button"
      aria-label={label}
      className={tombolKecil}
      onPointerDown={() => {
        henti();
        geser(dx, dy);
        jeda.current = setTimeout(() => {
          ulang.current = setInterval(() => geser(dx, dy), 40);
        }, 350);
      }}
      onPointerUp={henti}
      onPointerLeave={henti}
      onPointerCancel={henti}
      onClick={(e) => {
        if (e.detail === 0) geser(dx, dy);
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span aria-hidden="true">{simbol}</span>
    </button>
  );
}

export default function PenyesuaiFoto({ sumber, onTerapkan, onBatal }: Props) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [t, setT] = useState<Transform>(AWAL);
  const [galat, setGalat] = useState('');
  const imgRef = useRef<HTMLImageElement | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const batalRef = useRef(onBatal);
  batalRef.current = onBatal;

  // Gestur: satu jari = geser, dua jari = cubit untuk zoom.
  const titik = useRef(new Map<number, { x: number; y: number }>());
  const awalGeser = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const awalCubit = useRef<{ jarak: number; zoom: number } | null>(null);

  const geser = useCallback((dx: number, dy: number) => setT((s) => denganGeser(imgRef.current, s, dx, dy)), []);
  const ubahZoom = useCallback((z: number) => setT((s) => denganZoom(imgRef.current, s, z)), []);
  const tambahZoom = useCallback((d: number) => setT((s) => denganZoom(imgRef.current, s, s.zoom + d)), []);

  useEffect(() => {
    setImg(null);
    imgRef.current = null;
    setT(AWAL);
    setGalat('');
    const i = new Image();
    i.onload = () => {
      imgRef.current = i;
      setImg(i);
    };
    i.onerror = () => setGalat('Foto tidak bisa dibaca. Coba foto lain (JPG atau PNG).');
    i.src = sumber;
  }, [sumber]);

  // Escape menutup, dan halaman di belakang tidak ikut tergulir selama jendela terbuka.
  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      if (e.key === 'Escape') batalRef.current();
    };
    window.addEventListener('keydown', tekan);
    const awal = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    area.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('keydown', tekan);
      document.body.style.overflow = awal;
    };
  }, []);

  // Roda mouse = zoom. Harus listener asli (non-pasif) supaya halaman tidak ikut tergulir.
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const roda = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      tambahZoom(-delta * 0.0015);
    };
    el.addEventListener('wheel', roda, { passive: false });
    return () => el.removeEventListener('wheel', roda);
  }, [tambahZoom]);

  const u = ukur(img, t.zoom);

  // Sinkronkan titik awal gestur setiap jumlah jari berubah, supaya foto tidak "melompat".
  const sinkronGestur = () => {
    const p = Array.from(titik.current.values());
    if (p.length === 1) {
      awalGeser.current = { x: p[0].x, y: p[0].y, ox: t.x, oy: t.y };
      awalCubit.current = null;
    } else if (p.length >= 2) {
      awalGeser.current = null;
      awalCubit.current = { jarak: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, zoom: t.zoom };
    } else {
      awalGeser.current = null;
      awalCubit.current = null;
    }
  };

  function terapkan() {
    if (!img) return;
    const kanvas = document.createElement('canvas');
    kanvas.width = KELUARAN;
    kanvas.height = KELUARAN;
    const ctx = kanvas.getContext('2d');
    if (!ctx) {
      setGalat('Browser ini tidak mendukung pemangkasan foto.');
      return;
    }
    const k = KELUARAN / C;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, KELUARAN, KELUARAN);
    ctx.drawImage(img, (C / 2 - u.lebar / 2 + t.x) * k, (C / 2 - u.tinggi / 2 + t.y) * k, u.lebar * k, u.tinggi * k);
    onTerapkan(kanvas.toDataURL('image/jpeg', 0.9));
  }

  const fMini = V_MINI / C;

  // Dirender di document.body (portal) supaya posisi `fixed` selalu terhadap layar, bukan terhadap kartu induk
  // yang punya transform/filter (yang membuat jendela terdorong keluar layar dan tidak bisa digulir).
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-atur-foto"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
    >
      <div className="flex max-h-[92dvh] w-full max-w-sm flex-col rounded-t-2xl bg-white sm:rounded-2xl">
        <div className="overflow-y-auto p-4 pb-2">
          <h2 id="judul-atur-foto" className="font-semibold text-navy-900">
            Atur posisi foto
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Geser foto sampai wajahmu pas di tengah lingkaran. Bentuk bingkai di CV mengikuti template (bulat atau kotak).
          </p>

          <div className="mt-3 flex justify-center">
            <div
              ref={area}
              tabIndex={0}
              role="group"
              aria-label="Area atur posisi foto. Tombol panah menggeser foto, plus dan minus mengubah ukuran, angka nol mengatur ulang."
              className="relative select-none overflow-hidden rounded-lg bg-slate-200 outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              style={{ width: LEBAR, height: TINGGI, touchAction: 'none', cursor: 'grab' }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                titik.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                sinkronGestur();
              }}
              onPointerMove={(e) => {
                if (!titik.current.has(e.pointerId)) return;
                titik.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                const p = Array.from(titik.current.values());
                if (p.length >= 2 && awalCubit.current) {
                  const a = awalCubit.current;
                  ubahZoom((a.zoom * Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)) / a.jarak);
                } else if (p.length === 1 && awalGeser.current) {
                  const d = awalGeser.current;
                  const { x, y } = p[0];
                  setT((s) => {
                    const b = ukur(imgRef.current, s.zoom);
                    return { ...s, x: jepit(d.ox + (x - d.x), b.batasX), y: jepit(d.oy + (y - d.y), b.batasY) };
                  });
                }
              }}
              onPointerUp={(e) => {
                titik.current.delete(e.pointerId);
                sinkronGestur();
              }}
              onPointerCancel={(e) => {
                titik.current.delete(e.pointerId);
                sinkronGestur();
              }}
              onKeyDown={(e) => {
                const n = e.shiftKey ? 10 : 1;
                switch (e.key) {
                  case 'ArrowLeft':
                    geser(-n, 0);
                    break;
                  case 'ArrowRight':
                    geser(n, 0);
                    break;
                  case 'ArrowUp':
                    geser(0, -n);
                    break;
                  case 'ArrowDown':
                    geser(0, n);
                    break;
                  case '+':
                  case '=':
                    tambahZoom(0.05);
                    break;
                  case '-':
                  case '_':
                    tambahZoom(-0.05);
                    break;
                  case '0':
                    setT(AWAL);
                    break;
                  default:
                    return;
                }
                e.preventDefault();
              }}
            >
              {img && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={sumber}
                  alt=""
                  draggable={false}
                  style={{
                    position: 'absolute',
                    left: LEBAR / 2 - u.lebar / 2 + t.x,
                    top: TINGGI / 2 - u.tinggi / 2 + t.y,
                    width: u.lebar,
                    height: u.tinggi,
                    maxWidth: 'none',
                    pointerEvents: 'none',
                  }}
                />
              )}
              {/* Garis bantu tengah: membantu meluruskan wajah dan menengahkan foto. */}
              <svg width={LEBAR} height={TINGGI} viewBox={`0 0 ${LEBAR} ${TINGGI}`} className="pointer-events-none absolute inset-0" aria-hidden="true">
                <defs>
                  <clipPath id="pf-lingkaran">
                    <circle cx={LEBAR / 2} cy={TINGGI / 2} r={C / 2} />
                  </clipPath>
                </defs>
                <g clipPath="url(#pf-lingkaran)" stroke="rgba(255,255,255,0.5)" strokeWidth={1} strokeDasharray="4 4">
                  <line x1={LEBAR / 2} y1={0} x2={LEBAR / 2} y2={TINGGI} />
                  <line x1={0} y1={TINGGI / 2} x2={LEBAR} y2={TINGGI / 2} />
                </g>
              </svg>
              <div
                className="pointer-events-none absolute rounded-full"
                style={{
                  left: (LEBAR - C) / 2,
                  top: (TINGGI - C) / 2,
                  width: C,
                  height: C,
                  boxShadow: '0 0 0 999px rgba(15, 23, 42, 0.55)',
                  border: '2px solid #ffffff',
                }}
              />
            </div>
          </div>

          {galat && (
            <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {galat}
            </p>
          )}

          {/* Zoom */}
          <div className="mt-4 flex items-center gap-2">
            <button type="button" className={tombolKecil} onClick={() => tambahZoom(-0.1)} aria-label="Perkecil">
              −
            </button>
            <input
              type="range"
              min={1}
              max={ZOOM_MAKS}
              step={0.01}
              value={t.zoom}
              onChange={(e) => ubahZoom(Number(e.target.value))}
              className="h-10 min-w-0 flex-1"
              aria-label="Perbesar foto"
            />
            <button type="button" className={tombolKecil} onClick={() => tambahZoom(0.1)} aria-label="Perbesar">
              +
            </button>
            <span className="w-11 text-right text-xs tabular-nums text-slate-500" aria-hidden="true">
              {Math.round(t.zoom * 100)}%
            </span>
          </div>

          {/* Geser halus (tombol arah) + pratinjau mini */}
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Geser foto dengan presisi">
              <span />
              <TombolArah label="Geser foto ke atas" simbol="↑" dx={0} dy={-LANGKAH} geser={geser} />
              <span />
              <TombolArah label="Geser foto ke kiri" simbol="←" dx={-LANGKAH} dy={0} geser={geser} />
              <TombolArah label="Geser foto ke bawah" simbol="↓" dx={0} dy={LANGKAH} geser={geser} />
              <TombolArah label="Geser foto ke kanan" simbol="→" dx={LANGKAH} dy={0} geser={geser} />
            </div>

            <div className="flex flex-col items-center gap-2">
              <div
                className="relative overflow-hidden rounded-full border border-slate-300 bg-slate-200"
                style={{ width: V_MINI, height: V_MINI }}
                role="img"
                aria-label="Pratinjau kecil seperti tampil di CV"
              >
                {img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sumber}
                    alt=""
                    draggable={false}
                    style={{
                      position: 'absolute',
                      left: (C / 2 - u.lebar / 2 + t.x) * fMini,
                      top: (C / 2 - u.tinggi / 2 + t.y) * fMini,
                      width: u.lebar * fMini,
                      height: u.tinggi * fMini,
                      maxWidth: 'none',
                    }}
                  />
                )}
              </div>
              <span className="text-[11px] text-slate-500">Tampilan di CV</span>
              <button type="button" onClick={() => setT(AWAL)} className="min-h-[40px] rounded-lg px-2 text-sm text-slate-600 underline">
                Atur ulang
              </button>
            </div>
          </div>

          <p className="mt-2 text-xs text-slate-500">
            Ketuk panah untuk geser halus, tahan untuk geser terus. Cubit dua jari untuk zoom.
            <span className="hidden sm:inline"> Di komputer: tombol panah keyboard (Shift = lebih cepat), roda mouse untuk zoom.</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-slate-100 px-4 pt-3" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
          <button type="button" onClick={onBatal} className="min-h-[48px] rounded-lg border border-slate-300 text-sm font-medium hover:bg-slate-100">
            Batal
          </button>
          <button
            type="button"
            onClick={terapkan}
            disabled={!img}
            className="min-h-[48px] rounded-lg bg-brand text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
          >
            Pakai foto ini
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
