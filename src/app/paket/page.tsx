import Link from 'next/link';
import Logo from '@/components/Logo';
import { LacakPaket } from '@/components/LacakLanding';
import { KATEGORI_HARGA_TEMPLATE, TEMPLATE_UTAMA, type KategoriHargaTemplate } from '@/lib/templates';
import { PAKET, formatRupiah } from '@/lib/tipe';

// Tingkat tanpa template tidak ditampilkan.
const URUTAN_KATEGORI = (['free', 'standard', 'premium', 'studio'] as KategoriHargaTemplate[]).filter((id) =>
  TEMPLATE_UTAMA.some((t) => t.kategoriHarga === id)
);

const KELAS_KATEGORI: Record<KategoriHargaTemplate, string> = {
  free: 'border-emerald-300 bg-emerald-50',
  standard: 'border-sky-200 bg-white',
  premium: 'border-violet-200 bg-white',
  studio: 'border-amber-200 bg-white',
};

export default function PaketPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <LacakPaket />
      <Link href="/" className="mb-4 block w-fit">
        <Logo />
      </Link>
      <Link href="/" className="inline-flex min-h-[44px] items-center text-sm text-brand hover:underline">
        ← Kembali ke beranda
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-navy-900">Daftar harga template</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Pilih desain dan lihat previewnya di editor. ATS Minimal dapat dipakai dan diunduh gratis tanpa watermark. Template Standard dapat dipreview gratis (dengan watermark) dan dibuka dengan sekali bayar.
      </p>
      <p className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-900">
        Paket berbayar berlaku 7 hari sejak pembayaran terverifikasi: revisi dan unduh ulang tanpa biaya tambahan selama masa itu.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {URUTAN_KATEGORI.map((kategoriHarga) => {
          const kategori = KATEGORI_HARGA_TEMPLATE[kategoriHarga];
          const templates = TEMPLATE_UTAMA.filter((t) => t.kategoriHarga === kategoriHarga);
          return (
            <article key={kategoriHarga} className={`flex flex-col rounded-2xl border p-5 ${KELAS_KATEGORI[kategoriHarga]}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-navy-900 px-2.5 py-1 text-xs font-bold tracking-wide text-white">{kategori.label}</span>
                  <h2 className="mt-3 text-lg font-semibold text-navy-900">{kategori.nama}</h2>
                </div>
                <p className="text-2xl font-extrabold text-navy-900">{formatRupiah(kategori.harga)}</p>
              </div>
              <p className="mt-2 text-sm text-slate-600">{kategori.keterangan}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`Desain dalam kategori ${kategori.label}`}>
                {templates.map((template) => (
                  <li key={template.id}>
                    <Link href={`/buat?template=${template.id}`} className="inline-flex min-h-[44px] items-center rounded-full border border-slate-300 bg-white px-3 text-xs font-medium text-navy-900 underline underline-offset-2 hover:border-brand">
                      {template.nama}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-5">
                {kategoriHarga === 'free' && (
                  <Link href="/buat?template=ats" className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-emerald-400 bg-white px-5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100">
                    Pakai gratis
                  </Link>
                )}
                {kategoriHarga === 'standard' && (
                  <>
                    <Link href="/buat" className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark">
                      Buat CV dulu (gratis)
                    </Link>
                    <Link href="/bayar?paket=express" className="mt-1 flex min-h-[44px] w-full items-center justify-center text-sm font-semibold text-brand-dark underline">
                      Sudah punya CV di sini? Bayar {formatRupiah(kategori.harga)}
                    </Link>
                    <p className="mt-1 text-center text-xs text-slate-500">Bayar lewat QRIS. Aktif otomatis begitu pembayaran terkonfirmasi.</p>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {PAKET.siap_melamar.aktif && (
        <article className="mt-4 rounded-2xl border border-brand-200 bg-brand-soft p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-bold tracking-wide text-white">PAKET LENGKAP</span>
              <h2 className="mt-3 text-lg font-semibold text-navy-900">{PAKET.siap_melamar.nama}</h2>
            </div>
            <p className="text-2xl font-extrabold text-navy-900">{formatRupiah(PAKET.siap_melamar.harga)}</p>
          </div>
          <ul className="mt-3 space-y-1 text-sm text-slate-700">
            {PAKET.siap_melamar.fitur.map((f) => (
              <li key={f}>✓ {f}</li>
            ))}
          </ul>
          <Link
            href="/bayar?paket=siap_melamar"
            className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-xl border-2 border-brand bg-white px-5 text-sm font-semibold text-brand-dark hover:bg-brand-soft sm:w-auto"
          >
            Sudah punya CV di sini? Bayar {formatRupiah(PAKET.siap_melamar.harga)}
          </Link>
        </article>
      )}

      <Link href="/buat" className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark">
        Buat CV gratis
      </Link>
    </main>
  );
}
