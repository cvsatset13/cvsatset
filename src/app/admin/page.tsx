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
}

interface Konfigurasi {
  penyedia: string;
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

export default function AdminPage() {
  const [sandi, setSandi] = useState('');
  const [masuk, setMasuk] = useState(false);
  const [pesan, setPesan] = useState('');
  const [daftar, setDaftar] = useState<Pesanan[]>([]);
  const [penyedia, setPenyedia] = useState('');
  const [konfigurasi, setKonfigurasi] = useState<Konfigurasi | null>(null);
  const [peringatan, setPeringatan] = useState('');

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
        <section
          className={`mt-4 rounded-xl border p-4 ${
            konfigurasi.siapTerimaBayar ? 'border-brand bg-brand-soft' : konfigurasi.penyedia === 'simulasi' ? 'border-amber-300 bg-amber-50' : 'border-red-300 bg-red-50'
          }`}
        >
          <h2 className="font-semibold text-navy-900">
            {konfigurasi.siapTerimaBayar
              ? 'Mode pembayaran: MANUAL, siap menerima pembayaran'
              : konfigurasi.penyedia === 'simulasi'
                ? 'Mode pembayaran: SIMULASI (bukan uang nyata)'
                : 'Pembayaran NONAKTIF: pengunjung belum bisa membayar'}
          </h2>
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
                <p className="mt-1 text-sm">
                  <span className="text-slate-500">Catatan pembeli (nama pengirim): </span>
                  {p.catatan ? <span className="font-semibold text-navy-900">{p.catatan}</span> : <span className="text-slate-400">belum diisi</span>}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => aksi(p.id, 'setujui')} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
                  Setujui (terima pembayaran)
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
            </tr>
          </thead>
          <tbody>
            {lainnya.map((p) => (
              <tr key={p.id} className="border-t border-slate-200">
                <td className="py-2 font-mono text-xs">{p.id}</td>
                <td>{p.paket}</td>
                <td>{formatRupiah(p.jumlah)}</td>
                <td>{LABEL_STATUS[p.status] || p.status}</td>
                <td className="max-w-[12rem] truncate">{p.catatan || '-'}</td>
                <td>{new Date(p.dibuat).toLocaleString('id-ID')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
