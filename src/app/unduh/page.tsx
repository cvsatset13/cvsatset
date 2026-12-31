// Halaman unduh: PDF teks + JPEG HD (+ surat & email untuk Paket Siap Melamar).
// Template FREE dapat diekspor langsung; template berbayar tetap memakai hak akses yang sudah ada.
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import Logo from '@/components/Logo';
import BannerAkses from '@/components/BannerAkses';
import { useKonfirmasi } from '@/components/Konfirmasi';
import { CvData, PAKET, PaketId } from '@/lib/tipe';
import { HakAkses, muatCv, muatHak, simpanHak, sisaHariAkses } from '@/lib/penyimpanan';
import { bolehPakaiTemplate, infoTemplate, templateGratis } from '@/lib/templates';
import { contohKalimat, GayaSurat, susunEmail, susunSurat } from '@/lib/suratLamaran';
import { periksaCv } from '@/lib/bantuanKonten';
import { catatEvent } from '@/lib/analitik';
import { sisaContoh } from '@/lib/sisaContoh';

const tunggu = (ms: number) => new Promise((r) => setTimeout(r, ms));
const CvPreview = dynamic(() => import('@/components/CvPreview'), {
  ssr: false,
  loading: () => <div className="mt-3 min-h-[18rem] animate-pulse rounded-lg bg-slate-100" aria-label="Menyiapkan hasil akhir" />,
});

function namaBerkas(cv: CvData | null, awal: string) {
  const n = (cv?.identitas.nama || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return n ? `${awal}-${n}` : awal;
}

export default function UnduhPage() {
  const [cv, setCv] = useState<CvData | null>(null);
  const [hak, setHak] = useState<HakAkses | null>(null);
  const [siap, setSiap] = useState(false);
  const [pesan, setPesan] = useState('');
  const [galat, setGalat] = useState('');
  const [sibuk, setSibuk] = useState('');
  const [lihat, setLihat] = useState(false);

  // pemulihan akses
  const [idPulih, setIdPulih] = useState('');
  const [memulihkan, setMemulihkan] = useState(false);

  // dokumen lamaran (Paket Siap Melamar ke atas)
  const [perusahaan, setPerusahaan] = useState('');
  const [gayaSurat, setGayaSurat] = useState<GayaSurat>('formal');
  const [teksSurat, setTeksSurat] = useState('');
  const [emailSubjek, setEmailSubjek] = useState('');
  const [emailIsi, setEmailIsi] = useState('');
  const [kalimat, setKalimat] = useState<string[]>([]);
  const suratDiedit = useRef(false);
  const konfirmasi = useKonfirmasi();

  useEffect(() => {
    const data = muatCv();
    const h = muatHak();
    setCv(data);
    setHak(h);
    setSiap(true);
    if (h) catatEvent('kembali_akses_cv');
  }, []);

  const punyaSurat = hak?.paket === 'siap_melamar' || hak?.paket === 'profesional';
  const gratis = !!cv && templateGratis(infoTemplate(cv.template));
  // Sudah membayar, tetapi desain yang dipilih berada di atas paketnya (mis. Standard memilih template Premium).
  const perluUpgrade = !!cv && !!hak && !bolehPakaiTemplate(infoTemplate(cv.template), hak.paket);

  // Susun draf awal dari data CV (hanya informasi yang tersedia di CV).
  useEffect(() => {
    if (!cv || !punyaSurat) return;
    if (!suratDiedit.current) setTeksSurat(susunSurat(cv, perusahaan, gayaSurat).paragraf.join('\n\n'));
    const e = susunEmail(cv);
    setEmailSubjek((s) => s || e.subjek);
    setEmailIsi((s) => s || e.isi);
    setKalimat((k) => (k.length ? k : contohKalimat(cv)));
  }, [cv, punyaSurat, perusahaan, gayaSurat]);

  const paragrafSurat = useMemo(() => teksSurat.split(/\n{2,}/).filter((p) => p.trim()), [teksSurat]);
  // Desain tanpa dukungan foto: pilihan "pakai foto" tidak dihitung sebagai kekurangan.
  const periksa = useMemo(
    () => (cv ? periksaCv(infoTemplate(cv.template).foto === 'tidak' ? { ...cv, identitas: { ...cv.identitas, tampilFoto: false } } : cv) : null),
    [cv]
  );
  // Berdasarkan kecocokan isi dengan preset (bukan penanda yang bisa mati saat nama diganti).
  const masihContoh = !!cv && sisaContoh(cv).length > 0;
  const adaKurung = /\[[^\]]*\]/.test(`${teksSurat}\n${emailIsi}\n${cv?.ringkasan ?? ''}`);
  // Surat yang masih berisi tanda [ ] belum siap dikirim, jadi unduhan surat dikunci sampai diisi atau dihapus.
  const kurungSurat = /\[[^\]]*\]/.test(teksSurat);

  async function pulihkan(id: string) {
    setMemulihkan(true);
    setGalat('');
    try {
      const res = await fetch('/api/aktivasi', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const d = await res.json();
      if (!res.ok) {
        setGalat(
          res.status === 402
            ? 'Pembayaran untuk nomor ini belum terverifikasi. Jika sudah membayar, tunggu admin memverifikasi lalu coba lagi.'
            : res.status === 410
              ? 'Masa akses 7 hari untuk nomor referensi ini sudah berakhir. Buat pesanan baru jika masih perlu mengunduh.'
              : d.error || 'Gagal memulihkan akses.'
        );
        return;
      }
      const baru: HakAkses = {
        token: d.token,
        orderId: d.id,
        paket: d.paket,
        disimpanPada: new Date().toISOString(),
        ...(typeof d.berlakuSampai === 'string' ? { berlakuSampai: d.berlakuSampai } : {}),
      };
      simpanHak(baru);
      setHak(baru);
      setPesan('Akses berhasil dipulihkan di perangkat ini.');
      catatEvent('kembali_akses_cv');
    } catch {
      setGalat('Server tidak terjangkau. Coba lagi.');
    } finally {
      setMemulihkan(false);
    }
  }

  async function jalankan(jenis: 'pdf' | 'jpeg' | 'surat') {
    if (!cv || (!hak && !gratis)) return;
    if (jenis === 'surat' && !hak) return;
    if (jenis === 'surat' && kurungSurat) return;
    if (jenis !== 'surat' && perluUpgrade) return;
    setSibuk(jenis);
    setPesan('');
    setGalat('');
    try {
      // Parser PDF hanya dimuat saat pengguna benar-benar meminta berkas atau preview akhir.
      const { ambilPdf, pdfKeJpeg, simpanBlob } = await import('@/lib/pdfKlien');
      const body =
        jenis === 'surat'
          ? { cv, jenis: 'surat', surat: { paragraf: paragrafSurat, perusahaan }, token: hak?.token }
          : { cv, jenis: 'cv', token: hak?.token };
      const hasil = await ambilPdf(body);
      // Server memberi watermark bila token tidak sah — jangan tawarkan berkas bermarka sebagai hasil akhir.
      if (hasil.watermark) {
        setGalat(
          hasil.aksesBerakhir
            ? 'Masa akses 7 hari untuk pesanan ini sudah berakhir. Buat pesanan baru jika masih perlu mengunduh.'
            : 'Hak akses di perangkat ini tidak sah. Pulihkan akses dengan nomor referensi pesananmu di bawah.'
        );
        return;
      }
      if (jenis === 'jpeg') {
        const gambar = await pdfKeJpeg(hasil.data, 3);
        for (let i = 0; i < gambar.length; i++) {
          simpanBlob(gambar[i], gambar.length > 1 ? `${namaBerkas(cv, 'cv')}-halaman-${i + 1}.jpg` : `${namaBerkas(cv, 'cv')}.jpg`);
          if (i < gambar.length - 1) await tunggu(500);
        }
        setPesan(
          gambar.length > 1
            ? `${gambar.length} gambar (satu per halaman) diunduh. Jika hanya sebagian yang muncul, izinkan "unduhan ganda" di browser lalu coba lagi.`
            : 'JPEG diunduh.'
        );
      } else {
        simpanBlob(new Blob([hasil.data], { type: 'application/pdf' }), `${namaBerkas(cv, jenis === 'surat' ? 'surat-lamaran' : 'cv')}.pdf`);
        setPesan('PDF diunduh. Jika tidak terjadi apa-apa, izinkan unduhan di browser.');
      }
      catatEvent(jenis !== 'surat' && gratis ? 'unduh_gratis' : 'unduh_berbayar');
    } catch (e) {
      setGalat(e instanceof Error ? e.message : 'Terjadi kesalahan saat membuat dokumen.');
    } finally {
      setSibuk('');
    }
  }

  async function salin(teks: string, label: string) {
    try {
      await navigator.clipboard.writeText(teks);
      setPesan(`${label} disalin.`);
    } catch {
      setPesan('Tidak bisa menyalin otomatis. Tekan lama pada teks lalu pilih Salin.');
    }
  }

  if (!siap) {
    return <main className="mx-auto max-w-md px-4 py-16 text-center text-slate-500">Memuat…</main>;
  }

  /* ------------------------------ Belum punya akses ------------------------------ */
  if (!hak && !gratis) {
    return (
      <main className="mx-auto max-w-md px-4 py-12">
        <Link href="/" className="mb-6 block w-fit">
          <Logo />
        </Link>
        <h1 className="text-xl font-bold text-navy-900">Belum ada hak akses di perangkat ini</h1>
        <p className="mt-2 text-sm text-slate-600">
          Dokumen berbayar bisa diunduh setelah pembayaran terverifikasi. Preview dan pengisian CV tetap gratis di editor.
        </p>
        <Link href="/paket" className="mt-5 block min-h-[48px] rounded-xl bg-brand px-6 py-3 text-center font-semibold text-white hover:bg-brand-dark">
          Lihat paket
        </Link>

        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-navy-900">Sudah pernah membayar?</h2>
          <p className="mt-1 text-sm text-slate-600">Masukkan nomor referensi pesananmu untuk memulihkan akses di perangkat ini.</p>
          <input
            value={idPulih}
            onChange={(e) => setIdPulih(e.target.value)}
            placeholder="CVS-XXXXX-XXXXX-XXXXX-XXXXX"
            autoCapitalize="characters"
            className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-base sm:text-sm"
            aria-label="Nomor referensi pesanan"
          />
          <button
            onClick={() => pulihkan(idPulih)}
            disabled={memulihkan || !idPulih.trim()}
            className="mt-3 min-h-[44px] w-full rounded-lg bg-navy-900 px-4 font-semibold text-white disabled:opacity-50"
          >
            {memulihkan ? 'Memeriksa…' : 'Pulihkan akses'}
          </button>
          {galat && (
            <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {galat}
            </p>
          )}
        </section>
      </main>
    );
  }

  /* ------------------------------ Punya akses ------------------------------ */
  const infoPaket = hak ? PAKET[hak.paket as PaketId] : null;
  const aksesBerakhir = sisaHariAkses(hak) === 0;

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/" className="mb-4 block w-fit">
        <Logo />
      </Link>
      <Link href="/buat" className="inline-flex min-h-[44px] items-center text-sm text-brand hover:underline">
        ← Kembali ke editor (revisi tanpa biaya)
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-navy-900">Unduh dokumen</h1>
      {hak && <BannerAkses hak={hak} className="mt-3" />}
      {hak ? (
        <>
          <p className="mt-1 text-sm text-slate-600">
            Paket aktif: <span className="font-semibold">{infoPaket?.nama || hak.paket}</span>
          </p>
          <p className="mt-1 break-all text-xs text-slate-500">
            Nomor referensi: <span className="font-mono">{hak.orderId}</span>{' '}
            <button onClick={() => salin(hak.orderId, 'Nomor referensi')} className="font-semibold text-brand underline">
              Salin
            </button>{' '}
            — simpan untuk memulihkan akses di HP/browser lain. Revisi dan unduh ulang tidak dikenai biaya tambahan selama 7 hari sejak pembayaran disetujui.
          </p>
        </>
      ) : (
        <p className="mt-1 text-sm text-emerald-800">
          Template <span className="font-semibold">{cv ? infoTemplate(cv.template).nama : 'FREE'}</span> gratis — unduh PDF dan JPEG tanpa watermark.
        </p>
      )}

      {!cv && (
        <div role="alert" className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Data CV tidak ditemukan di browser ini. Buka{' '}
          <Link href="/buat" className="font-semibold underline">
            editor
          </Link>{' '}
          lalu muat file cadangan, atau buat CV baru. Hak aksesmu tetap aktif.
        </div>
      )}

      {cv && (masihContoh || adaKurung || (periksa && !periksa.lengkap)) && (
        <div role="alert" className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Periksa dulu sebelum mengirim lamaran:</p>
          <ul className="mt-1 space-y-1">
            {adaKurung && <li>• Masih ada tanda [ ] yang belum kamu isi (di ringkasan, surat, atau email).</li>}
            {periksa?.saran.map((s) => (
              <li key={s}>• {s}</li>
            ))}
          </ul>
          <Link href="/buat" className="mt-2 inline-block font-semibold underline">
            Perbaiki di editor
          </Link>
        </div>
      )}

      {cv && (
        <>
          {masihContoh && (
            <p role="alert" className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              Unduhan dikunci selama CV masih berisi isian contoh (data fiktif). Buka editor, tekan &quot;Hapus semua isian contoh&quot; atau ganti dengan datamu sendiri. Hak aksesmu tidak
              berkurang.
            </p>
          )}
          {perluUpgrade && (
            <div role="alert" className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              Template <strong>{infoTemplate(cv.template).nama}</strong> termasuk paket Siap Melamar.{' '}
              <Link href="/paket" className="font-semibold underline">
                Lihat paket
              </Link>{' '}
              atau{' '}
              <Link href="/buat" className="font-semibold underline">
                ganti desain
              </Link>
              .
            </div>
          )}
          <div className="mt-6 space-y-3">
            <button
              onClick={() => jalankan('pdf')}
              disabled={!!sibuk || masihContoh || perluUpgrade || (aksesBerakhir && !gratis)}
              className="min-h-[52px] w-full rounded-xl bg-brand px-6 py-3.5 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
            >
              {sibuk === 'pdf' ? 'Menyiapkan PDF…' : 'Unduh PDF CV (teks dapat diseleksi) — untuk melamar'}
            </button>
            <button
              onClick={() => jalankan('jpeg')}
              disabled={!!sibuk || masihContoh || perluUpgrade || (aksesBerakhir && !gratis)}
              className="min-h-[52px] w-full rounded-xl border-2 border-brand px-6 py-3.5 font-semibold text-brand hover:bg-brand-soft disabled:opacity-60"
            >
              {sibuk === 'jpeg' ? 'Menyiapkan JPEG…' : 'Unduh JPEG HD — untuk dibagikan (WhatsApp)'}
            </button>
            {punyaSurat && (
              <button
                onClick={() => jalankan('surat')}
                disabled={!!sibuk || masihContoh || kurungSurat || aksesBerakhir}
                className="min-h-[52px] w-full rounded-xl bg-navy-900 px-6 py-3.5 font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
              >
                {sibuk === 'surat' ? 'Menyiapkan surat…' : 'Unduh PDF Surat Lamaran'}
              </button>
            )}
          </div>
          {punyaSurat && kurungSurat && (
            <p role="alert" className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              Unduhan surat terkunci selama teks surat masih berisi tanda [ ]. Lengkapi datanya di editor, atau ubah langsung di kolom &quot;Teks surat&quot; di bawah.
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500">
            PDF adalah format utama untuk portal pekerjaan; JPEG untuk berbagi visual. CV lebih dari satu halaman menghasilkan satu JPEG per halaman.
          </p>
        </>
      )}

      <div aria-live="polite">
        {pesan && <p className="mt-3 rounded-lg bg-brand-soft p-3 text-sm text-brand-dark">{pesan}</p>}
        {galat && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {galat}
          </p>
        )}
      </div>

      {cv && (
        <section className="mt-6">
          <button onClick={() => setLihat((v) => !v)} className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm hover:bg-slate-100">
            {lihat ? 'Sembunyikan hasil akhir' : perluUpgrade ? 'Lihat preview (dengan watermark)' : 'Lihat hasil akhir (tanpa watermark)'}
          </button>
          {lihat && <CvPreview cv={cv} token={hak?.token} className="mt-3" />}
        </section>
      )}

      {punyaSurat && cv && (
        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-navy-900">Surat lamaran, email, dan contoh kalimat</h2>
          <p className="mt-1 text-xs text-slate-500">
            Draf disusun hanya dari informasi di CV-mu — tidak ada pengalaman atau kualifikasi tambahan. Periksa dan sunting sebelum dipakai.
          </p>

          <label className="mt-4 block text-sm text-slate-600">
            Nama perusahaan yang dituju (opsional)
            <input
              value={perusahaan}
              onChange={(e) => setPerusahaan(e.target.value)}
              placeholder="mis. PT Sinar Niaga"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
            />
          </label>

          <fieldset className="mt-4">
            <legend className="text-sm font-semibold text-navy-900">Gaya surat <span className="font-normal text-slate-500">(opsional)</span></legend>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">Draf formal standar sudah siap dipakai. Gaya hanya mengubah nada pembuka dan penutup—isi tetap berasal dari CV-mu.</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Pilih gaya surat">
              {(
                [
                  ['formal', 'Formal standar', 'Aman untuk hampir semua lamaran.'],
                  ['ringkas', 'Singkat & langsung', 'Untuk lamaran yang ingin padat.'],
                  ['pemula', 'Pemula / fresh graduate', 'Menonjolkan kesiapan belajar.'],
                ] as const
              ).map(([id, judul, keterangan]) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={gayaSurat === id}
                  onClick={async () => {
                    if (id === gayaSurat) return;
                    if (
                      suratDiedit.current &&
                      !(await konfirmasi({
                        judul: 'Ganti gaya surat?',
                        isi: 'Ganti gaya akan membuat draf baru dan menghapus suntingan surat yang sudah kamu buat.',
                        ya: 'Ganti gaya',
                        berbahaya: true,
                      }))
                    )
                      return;
                    suratDiedit.current = false;
                    setGayaSurat(id);
                  }}
                  className={`min-h-[76px] rounded-xl border p-3 text-left transition ${gayaSurat === id ? 'border-brand bg-brand-soft ring-1 ring-brand' : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-slate-50'}`}
                >
                  <span className="block text-sm font-semibold text-navy-900">{judul}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-600">{keterangan}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <label className="mt-4 block text-sm font-semibold text-navy-900">
            Teks surat (satu paragraf dipisah baris kosong)
            <textarea
              value={teksSurat}
              onChange={(e) => {
                suratDiedit.current = true;
                setTeksSurat(e.target.value);
              }}
              rows={12}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-normal sm:text-sm"
            />
          </label>
          <button
            onClick={() => {
              suratDiedit.current = false;
              if (cv) setTeksSurat(susunSurat(cv, perusahaan, gayaSurat).paragraf.join('\n\n'));
            }}
            className="mt-2 min-h-[40px] text-xs text-slate-500 underline"
          >
            Susun ulang dari data CV (menghapus suntingan surat)
          </button>

          <div className="mt-5">
            <p className="text-sm font-semibold text-navy-900">Isi email lamaran</p>
            <label className="mt-1 block text-xs text-slate-500">
              Subjek
              <input
                value={emailSubjek}
                onChange={(e) => setEmailSubjek(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 sm:text-sm"
              />
            </label>
            <textarea
              value={emailIsi}
              onChange={(e) => setEmailIsi(e.target.value)}
              rows={9}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
              aria-label="Isi email"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={() => salin(emailSubjek, 'Subjek email')} className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm hover:bg-slate-100">
                Salin subjek
              </button>
              <button onClick={() => salin(emailIsi, 'Isi email')} className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm hover:bg-slate-100">
                Salin isi email
              </button>
            </div>
          </div>

          <div className="mt-5">
            <p className="text-sm font-semibold text-navy-900">Contoh kalimat lamaran (bisa diedit, salin yang cocok)</p>
            <div className="mt-2 space-y-2">
              {kalimat.map((k, i) => (
                <div key={i} className="flex gap-2">
                  <textarea
                    value={k}
                    onChange={(e) => setKalimat((arr) => arr.map((x, j) => (j === i ? e.target.value : x)))}
                    rows={2}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
                    aria-label={`Contoh kalimat ${i + 1}`}
                  />
                  <button onClick={() => salin(k, 'Kalimat')} className="min-h-[44px] self-start rounded-lg border border-slate-300 px-3 text-sm hover:bg-slate-100">
                    Salin
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-navy-900">Pakai nomor referensi lain</h2>
        <div className="mt-2 flex gap-2">
          <input
            value={idPulih}
            onChange={(e) => setIdPulih(e.target.value)}
            placeholder="CVS-XXXXX-XXXXX-XXXXX-XXXXX"
            autoCapitalize="characters"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-base sm:text-sm"
            aria-label="Nomor referensi pesanan"
          />
          <button onClick={() => pulihkan(idPulih)} disabled={memulihkan || !idPulih.trim()} className="min-h-[44px] rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white disabled:opacity-50">
            Pulihkan
          </button>
        </div>
      </section>

      <p className="mt-8 text-xs text-slate-500">
        Data CV tetap tersimpan di perangkatmu dan tidak dikirim untuk disimpan di server (hanya diproses sesaat untuk membuat PDF). Untuk memindahkan CV ke
        perangkat lain, gunakan &quot;Simpan cadangan&quot; di editor.
      </p>
    </main>
  );
}
