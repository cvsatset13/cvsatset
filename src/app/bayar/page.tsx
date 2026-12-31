// Halaman pembayaran: buat pesanan, tampilkan QRIS / simulasi, pantau status, aktivasi hak akses.
'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import { useRouter, useSearchParams } from 'next/navigation';
import { PAKET, PaketId, formatRupiah } from '@/lib/tipe';
import { hapusPesanan, muatHak, muatPesanan, simpanPesanan, sisaHariAkses } from '@/lib/penyimpanan';
import { URUTAN_PAKET, aktifkanPesanan } from '@/lib/aktivasiKlien';
import LangkahBayar from '@/components/bayar/LangkahBayar';
import KartuQris from '@/components/bayar/KartuQris';
import KartuQrisDinamis, { BayarDinamis } from '@/components/bayar/KartuQrisDinamis';
import KonfirmasiBayar from '@/components/bayar/KonfirmasiBayar';
import TombolSalin from '@/components/bayar/TombolSalin';
import { catatEvent } from '@/lib/analitik';

type StatusHal = 'memuat' | 'awal' | 'membuat' | 'menunggu' | 'berhasil' | 'gagal' | 'kedaluwarsa' | 'salah';

function TampilanBayar() {
  const params = useSearchParams();
  const router = useRouter();
  const paketId = (params.get('paket') || 'express') as PaketId;
  const paket = PAKET[paketId];

  const [status, setStatus] = useState<StatusHal>('memuat');
  const [pesan, setPesan] = useState('');
  const [orderId, setOrderId] = useState('');
  // Nominal total dari server (pesanan manual = harga paket + kode unik 1-99 rupiah).
  const [jumlah, setJumlah] = useState<number | null>(null);
  const [penyedia, setPenyedia] = useState('');
  const [kedaluwarsa, setKedaluwarsa] = useState('');
  const [sudahPunya, setSudahPunya] = useState(false);
  const [jedaSimulasi, setJedaSimulasi] = useState(false);
  const [catatan, setCatatan] = useState('');
  const [catatanTerkirim, setCatatanTerkirim] = useState(false);
  const [sisaMenit, setSisaMenit] = useState<number | null>(null);
  // Khusus QRIS dinamis (iPaymu): data QR yang sedang berlaku, status pembuatan QR baru, dan galatnya.
  const [bayar, setBayar] = useState<BayarDinamis | null>(null);
  const [membuatQr, setMembuatQr] = useState(false);
  const [galatQr, setGalatQr] = useState('');
  const sudahInit = useRef(false);

  const tanganiBerhasil = useCallback(
    async (id: string) => {
      const hasil = await aktifkanPesanan(id);
      if (hasil === 'ok') {
        catatEvent('pembayaran_berhasil');
        setStatus('berhasil');
      } else if (hasil === 'berakhir') {
        // Pesanan lama yang masa aksesnya habis: lupakan supaya pembeli bisa memesan lagi.
        hapusPesanan();
        setOrderId('');
        setStatus('awal');
        setPesan('Masa akses pesanan sebelumnya sudah berakhir. Buat pesanan baru jika masih perlu mengunduh.');
      } else {
        setStatus('salah');
        setPesan('Pembayaran terverifikasi tetapi aktivasi gagal. Buka halaman Unduh dan masukkan nomor referensimu untuk memulihkan akses.');
      }
    },
    []
  );

  // Saat halaman dibuka: cek apakah sudah punya paket yang sama/lebih tinggi, atau ada pesanan menunggu yang bisa dilanjutkan.
  useEffect(() => {
    if (sudahInit.current) return;
    sudahInit.current = true;
    if (!paket || !paket.aktif) {
      setStatus('awal');
      return;
    }
    const hak = muatHak();
    if (hak && sisaHariAkses(hak) !== 0 && URUTAN_PAKET[hak.paket as PaketId] >= URUTAN_PAKET[paketId]) {
      setSudahPunya(true);
    }
    const tersimpan = muatPesanan();
    if (!tersimpan || tersimpan.paket !== paketId) {
      setStatus('awal');
      return;
    }
    (async () => {
      try {
        const res = await fetch(`/api/pembayaran?id=${encodeURIComponent(tersimpan.id)}`, { cache: 'no-store' });
        if (!res.ok) {
          hapusPesanan();
          setStatus('awal');
          return;
        }
        const d = await res.json();
        if (d.status === 'menunggu') {
          setOrderId(d.id);
          setPenyedia(d.penyedia);
          setJumlah(typeof d.jumlah === 'number' ? d.jumlah : null);
          setKedaluwarsa(d.kedaluwarsa);
          setCatatan(d.catatan || '');
          setCatatanTerkirim(!!d.catatan);
          setBayar(d.bayar ?? null);
          setStatus('menunggu');
        } else if (d.status === 'berhasil') {
          setOrderId(d.id);
          await tanganiBerhasil(d.id);
        } else {
          setStatus('awal');
        }
      } catch {
        setStatus('awal');
      }
    })();
  }, [paket, paketId, tanganiBerhasil]);

  const buatPesanan = useCallback(async () => {
    if (!paket || !paket.aktif) {
      setStatus('salah');
      setPesan('Paket tidak tersedia.');
      return;
    }
    setStatus('membuat');
    setPesan('');
    try {
      const res = await fetch('/api/pembayaran', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ paket: paket.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('salah');
        setPesan(data.error || 'Gagal membuat pesanan.');
        return;
      }
      setOrderId(data.id);
      setPenyedia(data.penyedia);
      setJumlah(typeof data.jumlah === 'number' ? data.jumlah : null);
      setKedaluwarsa(data.kedaluwarsa);
      setCatatan('');
      setCatatanTerkirim(false);
      setBayar(data.bayar ?? null);
      setGalatQr('');
      simpanPesanan({ id: data.id, paket: data.paket });
      setStatus('menunggu');
      catatEvent('transaksi_dibuat');
    } catch {
      setStatus('salah');
      setPesan('Server tidak terjangkau. Periksa koneksi lalu coba lagi.');
    }
  }, [paket]);

  // QR dinamis hanya hidup 5 menit: minta QR baru (transaksi iPaymu baru) untuk pesanan yang sama.
  const buatQrBaru = useCallback(async () => {
    if (!orderId || membuatQr) return;
    setMembuatQr(true);
    setGalatQr('');
    try {
      const res = await fetch('/api/pembayaran/qr-baru', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: orderId }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGalatQr(d.error || 'Gagal membuat QR baru. Coba lagi.');
        return;
      }
      if (d.status === 'berhasil') await tanganiBerhasil(orderId);
      else if (d.status === 'kedaluwarsa') setStatus('kedaluwarsa');
      else if (d.status && d.status !== 'menunggu') setStatus('gagal');
      else if (d.bayar) setBayar(d.bayar);
    } catch {
      setGalatQr('Server tidak terjangkau. Periksa koneksi lalu coba lagi.');
    } finally {
      setMembuatQr(false);
    }
  }, [orderId, membuatQr, tanganiBerhasil]);

  // Polling status berkala (hentikan saat tab tidak terlihat agar hemat baterai/data).
  useEffect(() => {
    if (status !== 'menunggu' || !orderId) return;
    const periksa = async () => {
      if (document.visibilityState === 'hidden') return;
      try {
        const res = await fetch(`/api/pembayaran?id=${encodeURIComponent(orderId)}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (data.status === 'berhasil') await tanganiBerhasil(orderId);
        else if (data.status === 'gagal') {
          catatEvent('pembayaran_gagal');
          setStatus('gagal');
        } else if (data.status === 'kedaluwarsa') {
          catatEvent('pembayaran_kedaluwarsa');
          setStatus('kedaluwarsa');
        } else if (data.status === 'dibatalkan') {
          setStatus('gagal');
        } else if (data.bayar) {
          // Mis. QR baru dibuat dari tab lain: ikuti QR terbaru.
          setBayar((s) => (!s || s.percobaan !== data.bayar.percobaan ? data.bayar : s));
        }
      } catch {
        // Jaringan buruk: coba lagi di tick berikutnya.
      }
    };
    const t = setInterval(periksa, 4000);
    return () => clearInterval(t);
  }, [status, orderId, tanganiBerhasil]);

  // Hitung mundur batas waktu pembayaran.
  useEffect(() => {
    if (status !== 'menunggu' || !kedaluwarsa) return;
    const hitung = () => setSisaMenit(Math.max(0, Math.ceil((new Date(kedaluwarsa).getTime() - Date.now()) / 60000)));
    hitung();
    const t = setInterval(hitung, 30000);
    return () => clearInterval(t);
  }, [status, kedaluwarsa]);

  async function simulasi(hasil: 'berhasil' | 'gagal' | 'kedaluwarsa') {
    if (jedaSimulasi) return;
    setJedaSimulasi(true);
    // Hanya tersedia pada mode simulasi; server menolak bila tidak diizinkan.
    await fetch('/api/pembayaran/simulasi', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: orderId, hasil }),
    }).catch(() => {});
    setTimeout(() => setJedaSimulasi(false), 1500);
  }

  async function kirimKonfirmasi() {
    setPesan('');
    try {
      const res = await fetch('/api/pembayaran/konfirmasi', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: orderId, catatan }),
      });
      const d = await res.json();
      if (!res.ok) {
        setPesan(d.error || 'Catatan belum tersimpan.');
        return;
      }
      setCatatanTerkirim(true);
    } catch {
      setPesan('Server tidak terjangkau.');
    }
  }

  if (!paket || !paket.aktif) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-xl font-bold">Paket tidak tersedia</h1>
        <Link href="/paket" className="mt-4 inline-block text-brand hover:underline">
          Lihat paket yang tersedia
        </Link>
      </main>
    );
  }

  // Selama menunggu, tampilkan nominal persis dari server (termasuk kode unik); selain itu harga paket.
  const totalTampil = status === 'menunggu' && jumlah !== null ? jumlah : paket.harga;
  const kodeUnik = totalTampil - paket.harga;
  const tahap = status === 'berhasil' ? 3 : status === 'menunggu' ? 2 : 1;

  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <Link href="/" className="mb-4 block w-fit">
        <Logo />
      </Link>
      <Link href="/buat" className="text-sm text-brand hover:underline">
        ← Kembali ke CV
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-navy-900">Pembayaran — {paket.nama}</h1>
      <LangkahBayar tahap={tahap} />

      {(status === 'awal' || status === 'salah') && Object.values(PAKET).filter((p) => p.aktif).length > 1 && (
        <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="Pilih paket">
          {Object.values(PAKET)
            .filter((p) => p.aktif)
            .map((p) => (
              <Link
                key={p.id}
                href={`/bayar?paket=${p.id}`}
                replace
                aria-current={p.id === paket.id ? 'true' : undefined}
                className={
                  p.id === paket.id
                    ? 'rounded-xl border-2 border-brand bg-brand-soft p-3 text-center'
                    : 'rounded-xl border border-slate-200 bg-white p-3 text-center hover:border-brand'
                }
              >
                <span className="block text-sm font-semibold text-navy-900">{p.nama}</span>
                <span className="block text-sm text-slate-600">{formatRupiah(p.harga)}</span>
              </Link>
            ))}
        </div>
      )}

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">Paket</span>
          <span className="font-semibold">{paket.nama}</span>
        </div>
        {kodeUnik > 0 && (
          <>
            <div className="mt-1 flex justify-between text-sm">
              <span className="text-slate-600">Harga paket</span>
              <span>{formatRupiah(paket.harga)}</span>
            </div>
            <div className="mt-1 flex justify-between text-sm">
              <span className="text-slate-600">Kode unik (agar pembayaranmu mudah dicocokkan)</span>
              <span>{formatRupiah(kodeUnik)}</span>
            </div>
          </>
        )}
        <div className="mt-1 flex justify-between text-sm">
          <span className="text-slate-600">{kodeUnik > 0 ? 'Total transfer' : 'Harga (sekali bayar, tanpa langganan)'}</span>
          <span className="text-xl font-bold text-navy-900">{formatRupiah(totalTampil)}</span>
        </div>
        <ul className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
          {paket.fitur.map((f) => (
            <li key={f}>• {f}</li>
          ))}
        </ul>
      </div>

      {sudahPunya && (status === 'awal' || status === 'salah') && (
        <div className="mt-4 rounded-xl border border-brand bg-brand-soft p-4 text-sm text-slate-700">
          Di perangkat ini kamu sudah punya paket yang sama atau lebih tinggi.{' '}
          <Link href="/unduh" className="font-semibold text-brand-dark underline">
            Buka halaman unduh
          </Link>{' '}
          — tidak perlu membayar lagi.
        </div>
      )}

      {status === 'memuat' && <p className="mt-6 text-center text-slate-500">Memuat…</p>}

      {(status === 'awal' || status === 'salah') && (
        <div className="mt-6">
          {pesan && (
            <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {pesan}
            </p>
          )}
          <button onClick={buatPesanan} className="min-h-[48px] w-full rounded-xl bg-brand px-6 py-3.5 font-semibold text-white hover:bg-brand-dark">
            Buat pesanan &amp; tampilkan QRIS
          </button>
        </div>
      )}

      {status === 'membuat' && <p className="mt-6 text-center text-slate-500">Membuat pesanan…</p>}

      {status === 'menunggu' && (
        <div className="mt-6 space-y-4">
          {penyedia === 'manual' && (
            <>
              <KartuQris orderId={orderId} total={totalTampil} kodeUnik={kodeUnik} sisaMenit={sisaMenit} />
              <KonfirmasiBayar
                orderId={orderId}
                total={totalTampil}
                catatan={catatan}
                terkirim={catatanTerkirim}
                onUbah={(v) => {
                  setCatatan(v);
                  setCatatanTerkirim(false);
                }}
                onKirim={kirimKonfirmasi}
              />
            </>
          )}

          {penyedia === 'ipaymu' && (
            <KartuQrisDinamis
              orderId={orderId}
              total={totalTampil}
              bayar={bayar}
              sisaMenit={sisaMenit}
              membuatQr={membuatQr}
              galat={galatQr}
              onQrBaru={buatQrBaru}
            />
          )}

          {penyedia === 'simulasi' && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-center">
              <p className="text-xs text-slate-500">Nomor referensi, simpan nomor ini</p>
              <p className="mt-1 break-all font-mono text-lg font-semibold">{orderId}</p>
              <TombolSalin teks={orderId} label="nomor referensi" className="mt-2" />
              <div className="mt-4 rounded-lg bg-amber-50 p-3 text-left text-sm">
                <p className="font-semibold text-amber-800">Mode simulasi (khusus pengembangan)</p>
                <p className="mt-1 text-amber-700">Tidak ada pembayaran nyata. Gunakan tombol di bawah untuk mensimulasikan hasil pembayaran.</p>
              </div>
            </div>
          )}

          <p className="animate-pulse text-center text-sm text-slate-500">Memeriksa status pembayaran…</p>
          {pesan && (
            <p role="alert" className="text-center text-sm text-red-600">
              {pesan}
            </p>
          )}

          {penyedia === 'simulasi' && (
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => simulasi('berhasil')} className="min-h-[44px] rounded-lg bg-brand px-3 text-sm font-semibold text-white hover:bg-brand-dark">
                Berhasil
              </button>
              <button onClick={() => simulasi('gagal')} className="min-h-[44px] rounded-lg border border-red-300 px-3 text-sm font-semibold text-red-600 hover:bg-red-50">
                Gagal
              </button>
              <button onClick={() => simulasi('kedaluwarsa')} className="min-h-[44px] rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100">
                Kedaluwarsa
              </button>
            </div>
          )}
        </div>
      )}

      {status === 'berhasil' && (
        <div className="mt-6 rounded-xl border border-brand bg-brand-soft p-6 text-center" role="status">
          <p className="text-3xl">✅</p>
          <h2 className="mt-2 text-lg font-bold text-brand-dark">Pembayaran berhasil!</h2>
          <p className="mt-1 text-sm text-slate-700">Fasilitas {paket.nama} sudah aktif. Watermark hilang dan dokumen siap diunduh. Akses berlaku 7 hari sejak pembayaran disetujui.</p>
          <p className="mt-2 text-xs text-slate-600">
            Simpan nomor referensi <span className="font-mono">{orderId}</span> untuk memulihkan akses di perangkat lain.
          </p>
          <button onClick={() => router.push('/unduh')} className="mt-4 min-h-[48px] w-full rounded-xl bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">
            Lanjut ke unduhan
          </button>
        </div>
      )}

      {status === 'gagal' && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-center" role="alert">
          <p className="font-semibold text-red-700">Pembayaran gagal atau ditolak.</p>
          <p className="mt-1 text-xs text-red-600">Jika kamu sudah terlanjur membayar, simpan bukti bayar dan hubungi pemilik situs dengan nomor referensi {orderId}.</p>
          <Link href="/kontak" className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-red-700 underline">
            Hubungi kami
          </Link>
          <br />
          <button onClick={buatPesanan} className="mt-3 min-h-[44px] rounded-lg bg-navy-900 px-6 font-semibold text-white">
            Buat pesanan baru
          </button>
        </div>
      )}

      {status === 'kedaluwarsa' && (
        <div className="mt-6 rounded-xl border border-slate-300 bg-slate-100 p-5 text-center" role="alert">
          <p className="font-semibold text-slate-700">Pesanan kedaluwarsa.</p>
          <p className="mt-1 text-xs text-slate-500">Jika kamu sudah membayar sebelum batas waktu, hubungi pemilik situs dengan nomor referensi {orderId}.</p>
          <Link href="/kontak" className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-slate-700 underline">
            Hubungi kami
          </Link>
          <br />
          <button onClick={buatPesanan} className="mt-3 min-h-[44px] rounded-lg bg-navy-900 px-6 font-semibold text-white">
            Buat pesanan baru
          </button>
        </div>
      )}
    </main>
  );
}

// Remount saat paket berganti agar status halaman (pesanan tersimpan, hak lama) dihitung ulang untuk paket baru.
function IsiBayar() {
  const params = useSearchParams();
  return <TampilanBayar key={params.get('paket') || 'express'} />;
}

export default function BayarPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-lg px-4 py-16 text-center text-slate-500">Memuat…</main>}>
      <IsiBayar />
    </Suspense>
  );
}
