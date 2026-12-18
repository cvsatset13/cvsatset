// Halaman admin: persetujuan pembayaran manual (QRIS merchant).
'use client';

import { useCallback, useState } from 'react';
import { formatRupiah } from '@/lib/tipe';
import Logo from '@/components/Logo';

interface Pesanan {
  id: string;
  paket: string;
  jumlah: number;
  status: string;
  penyedia: string;
  dibuat: string;
  kedaluwarsa: string;
  catatan?: string;
  // Khusus jalur gateway (iPaymu).
  metode?: string;
  ref_gateway?: string | null;
  percobaan?: number;
}

interface Konfigurasi {
  penyedia: string;
  lingkungan?: 'sandbox' | 'production' | null;
  siapTerimaBayar: boolean;
  cek: { kunci: string; label: string; siap: boolean; perlu: boolean; petunjuk: string }[];
}

const LABEL_STATUS: Record<string, string> = {
  menunggu: 'Menunggu',
  berhasil: 'Berhasil',
  gagal: 'Gagal',
  kedaluwarsa: 'Kedaluwarsa',
  dibatalkan: 'Dibatalkan',
};

// Judul dan warna kartu kesiapan sesuai mode pembayaran aktif.
function ringkasKonfigurasi(k: Konfigurasi): { judul: string; gaya: string } {
  const hijau = 'border-brand bg-brand-soft';
  const kuning = 'border-amber-300 bg-amber-50';
  const merah = 'border-red-300 bg-red-50';
  if (k.penyedia === 'ipaymu') {
    if (k.siapTerimaBayar) return { judul: 'Mode pembayaran: iPAYMU PRODUCTION (QRIS dinamis), siap menerima pembayaran', gaya: hijau };
    if (k.lingkungan === 'sandbox') return { judul: 'Mode pembayaran: iPAYMU SANDBOX (bukan uang nyata)', gaya: kuning };
    return { judul: 'iPaymu PRODUCTION belum siap: lengkapi pemeriksaan di bawah', gaya: merah };
  }
  if (k.siapTerimaBayar) return { judul: 'Mode pembayaran: MANUAL, siap menerima pembayaran', gaya: hijau };
  if (k.penyedia === 'simulasi') return { judul: 'Mode pembayaran: SIMULASI (bukan uang nyata)', gaya: kuning };
  return { judul: 'Pembayaran NONAKTIF: pengunjung belum bisa membayar', gaya: merah };
}

export default function AdminPage() {
  const [sandi, setSandi] = useState('');
  const [masuk, setMasuk] = useState(false);
  const [pesan, setPesan] = useState('');
  const [daftar, setDaftar] = useState<Pesanan[]>([]);
  const [penyedia, setPenyedia] = useState('');
  const [konfigurasi, setKonfigurasi] = useState<Konfigurasi | null>(null);
  const [peringatan, setPeringatan] = useState('');
  // ID pesanan yang sedang dicek ulang ke iPaymu (satu per satu).
  const [sibuk, setSibuk] = useState('');

  const muat = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/kode', { headers: { 'x-admin-password': sandi } });
      const data = await res.json();
      if (!res.ok) {
        setPesan(data.error || 'Gagal memuat.');
        setMasuk(false);
        return;
      }
      setDaftar(data.pesanan || []);
      setPenyedia(data.penyedia || '');
      setKonfigurasi(data.konfigurasi || null);
      setPeringatan(data.peringatan || '');
      setMasuk(true);
      setPesan('');
    } catch {
      setPesan('Server tidak terjangkau.');
    }
  }, [sandi]);

  async function aksi(id: string, aksiBaru: 'setujui' | 'tolak') {
    // Pesanan gateway disetujui otomatis oleh webhook; persetujuan manual hanya bila pembayarannya sudah terlihat di iPaymu.
    const target = daftar.find((x) => x.id === id);
    if (aksiBaru === 'setujui' && target?.penyedia === 'ipaymu') {
      const lanjut = window.confirm(
        'Pesanan ini lewat iPaymu (otomatis). Setujui manual HANYA bila kamu sudah melihat pembayarannya di dashboard iPaymu. Lanjutkan?'
      );
      if (!lanjut) return;
    }
    const res = await fetch('/api/admin/kode', {
      method: 'POST',
      headers: { 'x-admin-password': sandi, 'content-type': 'application/json' },
      body: JSON.stringify({ id, aksi: aksiBaru }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPesan(data.error || 'Gagal memproses.');
      return;
    }
    setPesan(`Pesanan ${id} sekarang berstatus: ${LABEL_STATUS[data.status] || data.status}`);
    muat();
  }

  // Jaring pengaman bila webhook terlewat: tanya status transaksi langsung ke iPaymu.
  async function cekUlang(id: string) {
    if (sibuk) return;
    setSibuk(id);
    try {
      const res = await fetch('/api/admin/kode', {
        method: 'POST',
        headers: { 'x-admin-password': sandi, 'content-type': 'application/json' },
        body: JSON.stringify({ id, aksi: 'cek-ulang' }),
      });
      const data = await res.json();
      setPesan(res.ok ? data.ringkasan || `Status pesanan: ${data.status}` : data.error || 'Gagal mengecek ke iPaymu.');
      if (res.ok) muat();
    } catch {
      setPesan('Server tidak terjangkau.');
    } finally {
      setSibuk('');
    }
  }

  if (!masuk) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <Logo className="mb-6 h-9" />
        <h1 className="text-2xl font-bold text-navy-900">Panel Admin</h1>
        <p className="mt-2 text-sm text-slate-600">Masukkan kata sandi admin untuk melihat dan menyetujui pembayaran.</p>
        <input
          type="password"
          value={sandi}
          onChange={(e) => setSandi(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && muat()}
          placeholder="Kata sandi admin"
          className="mt-4 w-full rounded-lg border border-slate-300 px-4 py-2.5"
        />
        <button onClick={muat} className="mt-3 w-full rounded-lg bg-navy-900 px-4 py-2.5 font-semibold text-white hover:bg-navy-800">
          Masuk
        </button>
        {pesan && <p className="mt-3 text-sm text-red-600">{pesan}</p>}
      </main>
    );
  }

  const menunggu = daftar.filter((p) => p.status === 'menunggu');
  const lainnya = daftar.filter((p) => p.status !== 'menunggu');

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy-900">Pesanan</h1>
        <button onClick={muat} className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100">
          Muat ulang
        </button>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Penyedia pembayaran aktif: <span className="font-semibold">{penyedia || '-'}</span>
        {penyedia === 'simulasi' && ' (mode simulasi pengembangan — bukan pembayaran nyata)'}
      </p>
      {peringatan && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {peringatan}
        </p>
      )}
      {konfigurasi && (
        <section className={`mt-4 rounded-xl border p-4 ${ringkasKonfigurasi(konfigurasi).gaya}`}>
          <h2 className="font-semibold text-navy-900">{ringkasKonfigurasi(konfigurasi).judul}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {konfigurasi.cek.map((c) => (
              <li key={c.kunci}>
                <span aria-hidden="true">{c.siap ? '✅' : c.perlu ? '❌' : '➖'}</span> <span className="font-medium">{c.label}</span>
                {!c.siap && c.perlu && <span className="text-slate-600"> — {c.petunjuk}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {pesan && <p className="mt-2 text-sm text-brand-dark">{pesan}</p>}

      <h2 className="mt-6 font-semibold text-navy-900">Menunggu persetujuan ({menunggu.length})</h2>
      {menunggu.length === 0 && <p className="mt-2 text-sm text-slate-500">Tidak ada pesanan menunggu.</p>}
      <div className="mt-3 space-y-3">
        {menunggu.map((p) => (
          <div key={p.id} className="rounded-xl border border-amber-300 bg-amber-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold">{p.id}</p>
                <p className="text-sm text-slate-600">
                  {p.paket} — {formatRupiah(p.jumlah)} · dibuat {new Date(p.dibuat).toLocaleString('id-ID')}
                </p>
                {p.penyedia === 'ipaymu' ? (
                  <p className="mt-1 text-xs text-slate-500">
                    QRIS dinamis iPaymu · QR ke-{p.percobaan ?? 0} · transaksi {p.ref_gateway || '-'}
                  </p>
                ) : (
                  <p className="mt-1 text-sm">
                    <span className="text-slate-500">Catatan pembeli (nama pengirim): </span>
                    {p.catatan ? <span className="font-semibold text-navy-900">{p.catatan}</span> : <span className="text-slate-400">belum diisi</span>}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {p.penyedia === 'ipaymu' && (
                  <button
                    onClick={() => cekUlang(p.id)}
                    disabled={sibuk === p.id}
                    className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
                  >
                    {sibuk === p.id ? 'Mengecek…' : 'Cek ulang ke iPaymu'}
                  </button>
                )}
                <button
                  onClick={() => aksi(p.id, 'setujui')}
                  className={
                    p.penyedia === 'ipaymu'
                      ? 'rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100'
                      : 'rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark'
                  }
                >
                  {p.penyedia === 'ipaymu' ? 'Setujui manual' : 'Setujui (terima pembayaran)'}
                </button>
                <button onClick={() => aksi(p.id, 'tolak')} className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
                  Tolak
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-8 font-semibold text-navy-900">Riwayat</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500">
              <th className="py-2">ID</th>
              <th>Paket</th>
              <th>Jumlah</th>
              <th>Status</th>
              <th>Catatan</th>
              <th>Dibuat</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lainnya.map((p) => (
              <tr key={p.id} className="border-t border-slate-200">
                <td className="py-2 font-mono text-xs">
                  {p.id}
                  {p.penyedia === 'ipaymu' && <span className="block text-[11px] text-slate-500">iPaymu · QR ke-{p.percobaan ?? 0} · trx {p.ref_gateway || '-'}</span>}
                </td>
                <td>{p.paket}</td>
                <td>{formatRupiah(p.jumlah)}</td>
                <td>{LABEL_STATUS[p.status] || p.status}</td>
                <td className="max-w-[12rem] truncate">{p.catatan || '-'}</td>
                <td>{new Date(p.dibuat).toLocaleString('id-ID')}</td>
                <td>
                  {p.penyedia === 'ipaymu' && p.status === 'kedaluwarsa' && (
                    <button
                      onClick={() => cekUlang(p.id)}
                      disabled={sibuk === p.id}
                      className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                    >
                      {sibuk === p.id ? 'Mengecek…' : 'Cek ulang ke iPaymu'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
