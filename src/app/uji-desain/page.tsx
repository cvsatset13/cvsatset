// Halaman uji template (HANYA development). Menampilkan satu dokumen uji dan menjalankan seluruh matriks
// template x kondisi data lewat /api/uji-template?laporan=1. Semua data fiktif.
'use client';

import { useState } from 'react';
import { TEMPLATE_AKTIF } from '@/lib/templates';
import { DESKRIPSI_KONDISI, KONDISI, LABEL_KONDISI, type Kondisi } from '@/lib/uji-kondisi';

type Status = 'lulus' | 'perhatian' | 'gagal';

interface Baris {
  template: string;
  kondisi: Kondisi;
  foto: boolean;
  status: Status;
  /** PASS bila jumlah halaman sesuai standar dan tidak ada teks bertumpuk (dihitung oleh route). */
  pass: boolean;
  ms: number;
  halaman: number;
  /** Persen tinggi halaman pertama yang terisi teks isi; null bila pengukuran gagal. */
  rasioPertama?: number | null;
  catatan: string[];
  galat?: string;
}

const WARNA: Record<Status, string> = {
  lulus: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  perhatian: 'bg-amber-50 text-amber-900 border-amber-300',
  gagal: 'bg-red-50 text-red-700 border-red-300',
};
const IKON: Record<Status, string> = { lulus: '✓', perhatian: '!', gagal: '✕' };
// Tiap kondisi diuji tanpa dan dengan foto.
const KOLOM = KONDISI.flatMap((k) => [false, true].map((foto) => ({ k, foto })));
const namaKolom = (k: Kondisi, foto: boolean) => `${LABEL_KONDISI[k]}${foto ? ' + foto' : ''}`;

export default function UjiDesain() {
  const [template, setTemplate] = useState<string>(TEMPLATE_AKTIF[0]?.id ?? 'ats');
  const [kondisi, setKondisi] = useState<Kondisi>('lengkap');
  const [bersih, setBersih] = useState(true);
  const [foto, setFoto] = useState(false);
  const [hasil, setHasil] = useState<Record<string, Baris[]>>({});
  const [berjalan, setBerjalan] = useState(false);
  const [sedangUji, setSedangUji] = useState('');

  if (process.env.NODE_ENV === 'production') return <p className="p-6">Halaman tidak tersedia.</p>;

  async function jalankan() {
    setBerjalan(true);
    setHasil({});
    for (const t of TEMPLATE_AKTIF) {
      setSedangUji(t.nama);
      try {
        const res = await fetch(`/api/uji-template?laporan=1&template=${encodeURIComponent(t.id)}`);
        const j = (await res.json()) as { hasil?: Baris[] };
        setHasil((h) => ({ ...h, [t.id]: j.hasil ?? [] }));
      } catch {
        setHasil((h) => ({ ...h, [t.id]: [] }));
      }
    }
    setSedangUji('');
    setBerjalan(false);
  }

  const semua = Object.values(hasil).flat();
  const hitung = (s: Status) => semua.filter((b) => b.status === s).length;
  // Bila pengukur isi halaman gagal, kolom persen kosong dan pemeriksaan teks bertumpuk belum terbukti; tampilkan pesannya.
  const pesanUkur = semua.flatMap((b) => b.catatan).find((c) => c.startsWith('Pengukuran posisi teks gagal'));
  const pesanTumpang = semua.flatMap((b) => b.catatan).find((c) => c.startsWith('Pemeriksaan tumpang tindih gagal'));
  const urlPdf = `/api/uji-template?template=${encodeURIComponent(template)}&kondisi=${kondisi}${foto ? '&foto=1' : ''}${bersih ? '&bersih=1' : ''}`;

  return (
    <main className="mx-auto max-w-7xl p-3 sm:p-4">
      <h1 className="text-lg font-bold text-navy-900">Uji template (khusus development)</h1>
      <p className="mt-1 text-xs text-slate-500">
        Data fiktif. Tiga skenario: CV Minimal dan CV Lengkap harus muat 1 halaman, CV Panjang maksimal 2; lebih dari itu dianggap gagal. Uji otomatis hanya pemeriksaan kasar (jumlah halaman, teks dapat diseleksi, halaman nyaris kosong, dan persen tinggi halaman pertama yang terisi teks). Tanda ! berarti perlu dilihat langsung,
        bukan pasti salah. Kualitas visual tetap harus dinilai dengan mata.
      </p>

      <ul className="mt-2 space-y-0.5 text-xs text-slate-600">
        {KONDISI.map((k) => (
          <li key={k}>
            <strong>{LABEL_KONDISI[k]}:</strong> {DESKRIPSI_KONDISI[k]}
          </li>
        ))}
      </ul>

      <section className="mt-4 rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs font-medium text-slate-600">
            Template
            <select value={template} onChange={(e) => setTemplate(e.target.value)} className="mt-1 block min-h-[44px] rounded-lg border border-slate-300 px-2 text-sm">
              {TEMPLATE_AKTIF.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nama}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">
            Kondisi data
            <select value={kondisi} onChange={(e) => setKondisi(e.target.value as Kondisi)} className="mt-1 block min-h-[44px] rounded-lg border border-slate-300 px-2 text-sm">
              {KONDISI.map((k) => (
                <option key={k} value={k}>
                  {LABEL_KONDISI[k]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-h-[44px] items-center gap-2 text-sm">
            <input type="checkbox" className="h-5 w-5" checked={foto} onChange={(e) => setFoto(e.target.checked)} />
            Dengan foto
          </label>
          <label className="flex min-h-[44px] items-center gap-2 text-sm">
            <input type="checkbox" className="h-5 w-5" checked={bersih} onChange={(e) => setBersih(e.target.checked)} />
            Tanpa watermark
          </label>
          <a href={urlPdf} target="_blank" rel="noreferrer" className="min-h-[44px] rounded-lg border border-slate-300 px-4 py-3 text-sm hover:bg-slate-100">
            Buka PDF di tab baru
          </a>
        </div>
        <iframe key={urlPdf} src={urlPdf} title="Dokumen uji" className="mt-3 h-[75vh] w-full rounded-lg border border-slate-200" />
      </section>

      <section className="mt-4 rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={jalankan} disabled={berjalan} className="min-h-[44px] rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-50">
            {berjalan ? `Menguji ${sedangUji}…` : `Jalankan semua uji (${TEMPLATE_AKTIF.length} template × ${KONDISI.length} skenario × tanpa/dengan foto)`}
          </button>
          {semua.length > 0 && (
            <p className="text-sm text-slate-700">
              {semua.length} uji: <strong className="text-emerald-700">{semua.filter((b) => b.pass).length} PASS</strong>,{' '}
              <strong className="text-red-700">{semua.filter((b) => !b.pass).length} FAIL</strong>
              {hitung('perhatian') > 0 && <> ({hitung('perhatian')} perlu dilihat langsung)</>}
            </p>
          )}
        </div>

        {(pesanUkur || pesanTumpang) && (
          <p role="alert" className="mt-2 rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
            Pemeriksa otomatis tidak berjalan, jadi PASS belum membuktikan tidak ada teks bertumpuk dan kolom persen kosong (?%).
            {pesanUkur ? ` ${pesanUkur}` : ''}
            {pesanTumpang ? ` ${pesanTumpang}` : ''}
          </p>
        )}

        {Object.keys(hasil).length > 0 && (
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-white p-1.5 text-left">Template</th>
                  {KOLOM.map(({ k, foto: f }) => (
                    <th key={`${k}-${f}`} className="p-1.5 text-left font-medium text-slate-600">
                      {namaKolom(k, f)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TEMPLATE_AKTIF.filter((t) => hasil[t.id]).map((t) => (
                  <tr key={t.id} className="border-t border-slate-100">
                    <td className="sticky left-0 whitespace-nowrap bg-white p-1.5 font-medium text-navy-900">{t.nama}</td>
                    {KOLOM.map(({ k, foto: f }) => {
                      const b = hasil[t.id]?.find((x) => x.kondisi === k && x.foto === f);
                      if (!b) return <td key={`${k}-${f}`} className="p-1.5 text-slate-500">—</td>;
                      const info = b.galat ?? b.catatan.join(' ');
                      return (
                        <td key={`${k}-${f}`} className="p-1">
                          <button
                            type="button"
                            title={info || 'Lulus pemeriksaan kasar'}
                            onClick={() => {
                              setTemplate(t.id);
                              setKondisi(k);
                              setFoto(f);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full min-w-[64px] rounded border px-1.5 py-1 text-left ${WARNA[!b.pass ? 'gagal' : b.status === 'lulus' ? 'lulus' : 'perhatian']}`}
                          >
                            {IKON[b.status]} {b.pass ? 'PASS' : 'FAIL'} · {b.galat ? 'error' : `${b.halaman} hal${b.rasioPertama != null ? ` · ${b.rasioPertama}%` : ' · ?%'}`}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-slate-500">
              Tiap sel: PASS/FAIL, jumlah halaman aktual, dan persen tinggi halaman pertama yang terisi. PASS = jumlah halaman sesuai standar (Minimal dan Lengkap tepat 1, Panjang 1–2), halaman lanjutan tidak nyaris kosong, dan tidak ada teks bertumpuk. Warna kuning = PASS tetapi ada catatan yang perlu dilihat. Ketuk sel untuk membuka dokumennya di atas.
            </p>
          </div>
        )}

        {semua.some((b) => b.status !== 'lulus' || !b.pass) && (
          <ul className="mt-3 space-y-1 text-xs text-slate-700">
            {semua
              .filter((b) => b.status !== 'lulus' || !b.pass)
              .map((b) => (
                <li key={`${b.template}-${b.kondisi}-${b.foto}`}>
                  <strong>{TEMPLATE_AKTIF.find((t) => t.id === b.template)?.nama ?? b.template}</strong> — {namaKolom(b.kondisi, b.foto)}: {b.pass ? 'PASS' : 'FAIL'}, {b.halaman} hal. {b.galat ?? b.catatan.join(' ')}
                </li>
              ))}
          </ul>
        )}
      </section>
    </main>
  );
}
