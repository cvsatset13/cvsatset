// Halaman editor CV: preset, template, formulir dengan bantuan konten, preview langsung (PDF yang sama dengan unduhan).
'use client';

import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import Logo from '@/components/Logo';
import BannerAkses from '@/components/BannerAkses';
import PreviewSheet, { type StatusSheet } from '@/components/PreviewSheet';
import { useKonfirmasi } from '@/components/Konfirmasi';
import { useToast } from '@/components/Toast';
import { hitungKemajuan, type InfoBagian } from '@/lib/kemajuan';
import { BagianKunci, CvData, RiwayatItem, TemplateId, UID, cvKosong, formatRupiah } from '@/lib/tipe';
import { BANTUAN_UMUM, PENGALAMAN_ALTERNATIF, bantuanRingkasan, kerangkaRingkasan, periksaCv, saranKeterampilan } from '@/lib/bantuanKonten';
import {
  eksporCv,
  hapusCv,
  hapusCvSebelumnya,
  hapusFotoAsli,
  imporCv,
  muatCv,
  muatCvSebelumnya,
  muatFotoAsli,
  muatHak,
  simpanCv,
  simpanCvSebelumnya,
  simpanFotoAsli,
  sisaHariAkses,
} from '@/lib/penyimpanan';
import { cvKosongIsi } from '@/lib/validasi';
import { cariTarget } from '@/lib/peta-ketuk';
import { adaItem, gabungContoh, idItemPertama, tambahItemKosong } from '@/lib/gabung-contoh';
import { catatEvent } from '@/lib/analitik';
import { bersihkanSisaContoh, pendidikanContoh, riwayatContoh, sertifikasiContoh, sisaContoh } from '@/lib/sisaContoh';
import { galatEmail, galatPeriode, galatTelepon } from '@/lib/validasiKontak';
import { formatPeriode, urai } from '@/lib/periode';
import { PROFIL, alternatifTanpaPengalaman, ambilProfil, urutanBagianUtama, type ProfilProfesi } from '@/lib/profesi';
import { KATEGORI_HARGA_TEMPLATE, TEMPLATE_AKTIF, TEMPLATE_UTAMA, bolehPakaiTemplate, infoTemplate, templateGratis } from '@/lib/templates';

const PreviewMemuat = () => <div className="min-h-[18rem] animate-pulse rounded-lg bg-slate-100" aria-label="Menyiapkan preview CV" />;
// Tiga komponen ini memakai canvas/PDF atau pengolahan gambar. Mereka baru dibutuhkan
// setelah pengguna membuka preview, katalog, atau penyesuai foto.
const CvPreview = dynamic(() => import('@/components/CvPreview'), { ssr: false, loading: PreviewMemuat });
const KatalogTemplate = dynamic(() => import('@/components/KatalogTemplate'), {
  ssr: false,
  loading: () => <p className="mt-3 rounded-lg bg-slate-100 p-3 text-xs text-slate-600">Menyiapkan pilihan desain…</p>,
});
const PenyesuaiFoto = dynamic(() => import('@/components/PenyesuaiFoto'), { ssr: false });

// Daftar desain aktif (template utama + desain lama yang tetap berfungsi), diambil dari katalog templates.ts.
const TEMPLATE: { id: TemplateId; nama: string }[] = [...TEMPLATE_UTAMA, ...TEMPLATE_AKTIF.filter((t) => t.status === 'lama')].map((t) => ({ id: t.id, nama: t.nama }));

// Warna tag harga desain yang sedang dipakai (sama dengan kartu di katalog desain).
const KELAS_TAG_HARGA = {
  free: 'bg-emerald-100 text-emerald-800',
  standard: 'bg-sky-100 text-sky-800',
  premium: 'bg-violet-100 text-violet-800',
  studio: 'bg-amber-100 text-amber-900',
} as const;

const NAMA_BAGIAN: Record<string, string> = {
  pengalaman: 'Pengalaman Kerja',
  magang: 'Magang / Praktik Kerja',
  organisasi: 'Organisasi & Kepanitiaan',
  proyek: 'Proyek',
  pendidikan: 'Pendidikan',
  sertifikasi: 'Sertifikasi & Pelatihan',
};

const inputCls = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 sm:text-sm';
const tombolKecil = 'min-h-[44px] min-w-[44px] rounded border border-slate-300 px-2 text-sm hover:bg-slate-100 disabled:opacity-40';
const tombolTambah =
  'mt-3 min-h-[44px] rounded-lg border border-dashed border-slate-400 px-4 py-2 text-sm font-medium text-slate-600 hover:border-brand hover:text-brand';

function pindah<T>(arr: T[], indeks: number, arah: -1 | 1): T[] {
  const target = indeks + arah;
  if (indeks < 0 || target < 0 || target >= arr.length) return arr;
  const baru = [...arr];
  [baru[indeks], baru[target]] = [baru[target], baru[indeks]];
  return baru;
}

// Alternatif untuk pengguna tanpa pengalaman: khusus profesi bila sudah dipilih, bila belum memakai saran umum.
function daftarAlternatif(profesiId: unknown): { bagian: string; teks: string }[] {
  return alternatifTanpaPengalaman(profesiId) ?? PENGALAMAN_ALTERNATIF.map((x) => ({ bagian: x.bagian, teks: x.label }));
}

// Urutan bagian formulir. Hanya satu bagian terbuka sekaligus supaya pengguna awam tidak kewalahan.
// Kunci = id kartu (bagian-...) atau judulnya bila kartu tidak punya id. Urutan harus sama dengan urutan di layar.
const URUTAN_BAGIAN = [
  'Profesi & desain',
  'Identitas & kontak',
  'Pengalaman',
  'Pendidikan & keterampilan',
  'Ringkasan profil',
  'Tambahan (opsional)',
];

// Bagian kecil (magang, organisasi, proyek, sertifikasi, bahasa, ...) berada di dalam sebuah langkah, bukan kartu sendiri.
// Peta ini dipakai agar tautan di dalam formulir membuka langkah yang benar.
const LANGKAH_BAGIAN: Record<string, string> = {
  'bagian-pengalaman': 'Pengalaman',
  'bagian-magang': 'Pengalaman',
  'bagian-pendidikan': 'Pendidikan & keterampilan',
  'bagian-keterampilan': 'Pendidikan & keterampilan',
  'bagian-organisasi': 'Tambahan (opsional)',
  'bagian-proyek': 'Tambahan (opsional)',
  'bagian-sertifikasi': 'Tambahan (opsional)',
  'bagian-bahasa': 'Tambahan (opsional)',
};

const AkordeonCtx = createContext<{ terbuka: string; buka: (kunci: string) => void; subBuka: string }>({ terbuka: '', buka: () => {}, subBuka: '' });

// Hapus satu entri dengan toast "Urungkan". Pengendalinya dibuat di BuatPage, dipakai editor-editor di bawahnya.
type BagianDaftar = 'pengalaman' | 'magang' | 'organisasi' | 'proyek' | 'pendidikan' | 'sertifikasi' | 'bahasa';
const HapusCtx = createContext<{ item: (bagian: BagianDaftar, id: string, label: string) => void; keterampilan: (indeks: number) => void }>({
  item: () => {},
  keterampilan: () => {},
});

// Status tiap kartu akordeon (lengkap, sebagian, kosong) beserta ringkasan isinya. Dihitung di BuatPage dari CV (lib/kemajuan.ts).
const StatusCtx = createContext<Record<string, InfoBagian>>({});
const LENCANA: Record<InfoBagian['status'], string> = {
  lengkap: 'bg-emerald-100 text-emerald-800',
  lewat: 'bg-emerald-100 text-emerald-800',
  sebagian: 'bg-amber-100 text-amber-900',
  kosong: 'bg-slate-100 text-slate-600',
};

// Petunjuk contoh: saat pengguna mengetuk teks CONTOH di preview, isian yang difokuskan memang kosong (contoh tidak ikut ke data asli).
// Teks contohnya ditampilkan sebagai placeholder abu-abu + keterangan singkat, supaya pengguna tidak mengira teksnya hilang.
const PetunjukCtx = createContext<{ aktif: { field: string; teks: string } | null; tutup: () => void }>({ aktif: null, tutup: () => {} });

function usePetunjuk(field: string | undefined, nilai: string) {
  const { aktif, tutup } = useContext(PetunjukCtx);
  const cocok = !!field && aktif?.field === field;
  // Begitu pengguna mulai mengetik, petunjuk selesai tugasnya.
  useEffect(() => {
    if (cocok && nilai !== '') tutup();
  }, [cocok, nilai, tutup]);
  return {
    teks: cocok && nilai === '' ? aktif?.teks : undefined,
    saatBlur: () => {
      if (cocok) tutup();
    },
  };
}

function CatatanContoh({ tampil }: { tampil: boolean }) {
  if (!tampil) return null;
  return (
    <span role="status" className="mt-1 block text-xs font-normal text-amber-800">
      Teks di preview tadi hanyalah contoh. Ketik isianmu sendiri di sini.
    </span>
  );
}

function KolomButir({ field, nilai, onChange }: { field: string; nilai: string; onChange: (v: string) => void }) {
  const petunjuk = usePetunjuk(field, nilai);
  return (
    <label className="mt-2 block text-xs font-medium text-slate-600">
      Poin deskripsi (satu poin per baris)
      <textarea
        data-field={field}
        value={nilai}
        onChange={(e) => onChange(e.target.value)}
        onBlur={petunjuk.saatBlur}
        rows={4}
        placeholder={petunjuk.teks ?? 'Mulai dengan kata kerja, mis. Melayani, Mengelola, Membantu…'}
        className={inputCls}
      />
      <CatatanContoh tampil={!!petunjuk.teks} />
    </label>
  );
}

export default function BuatPage() {
  const [cv, setCv] = useState<CvData>(cvKosong);
  // Salinan CV terbaru untuk pengendali yang berjalan di luar render (hapus lalu urungkan, dialog konfirmasi).
  const cvRef = useRef(cv);
  cvRef.current = cv;
  const [siap, setSiap] = useState(false);
  const [tab, setTab] = useState<'isi' | 'hasil'>('isi');
  const [desktop, setDesktop] = useState(false);
  const toast = useToast();
  const konfirmasi = useKonfirmasi();
  const [adaSebelumnya, setAdaSebelumnya] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [paketHak, setPaketHak] = useState<string | null>(null);
  const [simpanGagal, setSimpanGagal] = useState(false);
  // Awalnya tidak ada bagian yang terbuka: pengguna baru melihat kartu "Mau mulai dari mana?" dulu, bukan formulir.
  const [terbuka, setTerbuka] = useState('');
  const [lewatiMulai, setLewatiMulai] = useState(false);
  const [previewPernah, setPreviewPernah] = useState(false);
  // Bottom sheet preview di HP (hanya di tab "Isi Data"): ikut berubah saat form diisi.
  const [sheet, setSheet] = useState<StatusSheet>('tutup');
  const [sheetPernah, setSheetPernah] = useState(false);
  const [tinggiSheet, setTinggiSheet] = useState(0);
  const [sheetMemuat, setSheetMemuat] = useState(false);
  const tombolLihat = useRef<HTMLButtonElement>(null);
  const kembaliFokus = useRef(false);
  // Bagian kecil di dalam langkah yang harus ikut terbuka (mis. "Organisasi" di langkah Tambahan).
  const [subBuka, setSubBuka] = useState('');
  // Isian yang baru difokuskan dari ketukan di teks contoh pada preview (lihat PetunjukCtx).
  const [petunjuk, setPetunjuk] = useState<{ field: string; teks: string } | null>(null);
  const tutupPetunjuk = useCallback(() => setPetunjuk(null), []);
  // Buka satu langkah formulir (yang lain menutup) lalu gulir halus ke sana.
  const buka = useCallback((kunci: string) => {
    setTerbuka(LANGKAH_BAGIAN[kunci] ?? kunci);
    setSubBuka(LANGKAH_BAGIAN[kunci] ? kunci : '');
    if (!kunci) return;
    setTimeout(() => {
      const el = Array.from(document.querySelectorAll<HTMLElement>('[data-kunci]')).find((e) => e.dataset.kunci === kunci);
      const kurangGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el?.scrollIntoView({ behavior: kurangGerak ? 'auto' : 'smooth', block: 'start' });
    }, 60);
  }, []);
  const sudahInit = useRef(false);
  const sudahCatatIsi = useRef(false);
  const sudahCatatPreview = useRef(false);

  // Muat data lokal + preset dari URL. Dijaga ref agar tidak berjalan dua kali di React StrictMode (dev).
  useEffect(() => {
    if (sudahInit.current) return;
    sudahInit.current = true;

    const tersimpan = muatCv();
    // Hak yang masa aksesnya sudah habis diperlakukan seperti tidak ada hak: preview ber-watermark, tombol mengarah ke pembayaran.
    const hakTersimpan = muatHak();
    const hak = hakTersimpan && sisaHariAkses(hakTersimpan) !== 0 ? hakTersimpan : null;
    setToken(hak?.token ?? null);
    setPaketHak(hak?.paket ?? null);

    let akhir: CvData = tersimpan ?? cvKosong();
    const adaIsi = !!tersimpan && !cvKosongIsi(tersimpan);
    // Tautan dari galeri template: desain diterapkan langsung, tanpa mengubah
    // isi CV yang mungkin sudah tersimpan di perangkat pengguna.
    const templateDariUrl = new URLSearchParams(window.location.search).get('template');
    const templateDipilih = TEMPLATE_AKTIF.find((item) => item.id === templateDariUrl);
    if (templateDipilih) {
      akhir = { ...akhir, template: templateDipilih.id };
      window.history.replaceState(null, '', '/buat');
      const hargaDipilih = KATEGORI_HARGA_TEMPLATE[templateDipilih.kategoriHarga];
      toast.tampil(
        `Template ${templateDipilih.nama} sudah dipilih (${hargaDipilih.label}${templateDipilih.harga > 0 ? ` · ${formatRupiah(templateDipilih.harga)}` : ''}).`
      );
    }
    // Tautan lama /buat?preset=...: jalur "isi contoh lewat URL" dinonaktifkan. Data contoh TIDAK dimuat dan isi CV tidak disentuh.
    // Parameter dibersihkan dari URL. Bila CV masih kosong dan id-nya cocok dengan sebuah profesi, hanya pilihan profesi yang diterapkan
    // (sama seperti memilih profesi di layar awal), supaya tautan lama tetap mengarah ke langkah yang masuk akal. Selain itu diabaikan.
    const paramLama = new URLSearchParams(window.location.search).get('preset');
    if (paramLama !== null) window.history.replaceState(null, '', '/buat');
    const profilLama = paramLama === 'fresh_graduate' ? 'fresh' : paramLama;

    if (profilLama && !adaIsi && !akhir.profesiId && ambilProfil(profilLama)) {
      akhir = { ...akhir, profesiId: profilLama, urutanBagian: [] };
      setLewatiMulai(true);
      setTerbuka('Profesi & desain');
      catatEvent('pilih_preset');
    } else if (adaIsi) {
      toast.tampil('CV yang tersimpan di perangkat ini sudah dipulihkan.');
      setTerbuka('Identitas & kontak');
      sudahCatatIsi.current = true;
      catatEvent('kembali_akses_cv');
    }

    setCv(akhir);
    setAdaSebelumnya(!!muatCvSebelumnya());
    setSiap(true);
  }, [toast]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const perbarui = () => setDesktop(mq.matches);
    perbarui();
    mq.addEventListener('change', perbarui);
    return () => mq.removeEventListener('change', perbarui);
  }, []);

  // Simpan otomatis ke perangkat.
  useEffect(() => {
    if (!siap) return;
    const t = setTimeout(() => setSimpanGagal(!simpanCv(cv)), 400);
    return () => clearTimeout(t);
  }, [cv, siap]);

  useEffect(() => {
    if (siap && !sudahCatatIsi.current && !cvKosongIsi(cv)) {
      sudahCatatIsi.current = true;
      catatEvent('cv_mulai_diisi');
    }
  }, [cv, siap]);

  // Setelah pernah tampil, preview tetap terpasang (hanya disembunyikan) agar pindah tab terasa instan.
  useEffect(() => {
    if (siap && (desktop || tab === 'hasil')) setPreviewPernah(true);
  }, [siap, desktop, tab]);

  // Sheet hanya untuk HP di tab "Isi Data". Pindah ke tab hasil atau layar lebar menutupnya.
  useEffect(() => {
    if (desktop || tab === 'hasil') setSheet('tutup');
  }, [desktop, tab]);

  // Sheet ditutup lewat tombol atau seretan: kembalikan fokus ke tombol "Lihat CV".
  useEffect(() => {
    if (sheet === 'tutup' && kembaliFokus.current) {
      kembaliFokus.current = false;
      tombolLihat.current?.focus();
    }
  }, [sheet]);

  // Desain yang tidak mencetak foto: status foto yang sebenarnya dipilih pengguna dibiarkan (kembali berlaku bila desain diganti),
  // tetapi tidak dihitung sebagai kekurangan di pemeriksaan.
  const hasilPeriksa = useMemo(
    () => periksaCv(infoTemplate(cv.template).foto === 'tidak' ? { ...cv, identitas: { ...cv.identitas, tampilFoto: false } } : cv),
    [cv]
  );

  // Pindah ke desain yang tidak mendukung foto saat pengguna sedang memakai foto: beri tahu sekali, di mana pun desain diganti.
  const templateSebelum = useRef<TemplateId | null>(null);
  useEffect(() => {
    if (!siap) return;
    const sebelum = templateSebelum.current;
    templateSebelum.current = cv.template;
    if (sebelum === null || sebelum === cv.template) return;
    const info = infoTemplate(cv.template);
    const pakaiFoto = cv.identitas.tampilFoto === true || (!!cv.identitas.foto && cv.identitas.tampilFoto !== false);
    if (info.foto === 'tidak' && pakaiFoto) {
      toast.tampil(`Desain ${info.nama} tidak mendukung foto. Fotomu tetap tersimpan, tetapi tidak ikut dicetak.`);
    }
  }, [siap, cv.template, cv.identitas.tampilFoto, cv.identitas.foto, toast]);
  // Isi contoh (fiktif) yang masih tersisa di CV; dihitung dari kecocokan isi, bukan dari penanda yang bisa mati.
  const sisaCv = useMemo(() => sisaContoh(cv), [cv]);
  // Status per kartu dan persen kemajuan; memakai hasil periksaCv yang sama dengan kartu "Cek kelengkapan".
  const kemajuan = useMemo(() => hitungKemajuan(cv, hasilPeriksa), [cv, hasilPeriksa]);
  const ubah = <K extends keyof CvData>(kunci: K, nilai: CvData[K]) => setCv((c) => ({ ...c, [kunci]: nilai }));

  const hapusItem = useCallback(
    (bagian: BagianDaftar, id: string, label: string) => {
      const daftar = cvRef.current[bagian] as unknown as { id: string }[];
      const indeks = daftar.findIndex((x) => x.id === id);
      if (indeks < 0) return;
      const item = daftar[indeks];
      setCv((c) => ({ ...c, [bagian]: (c[bagian] as unknown as { id: string }[]).filter((x) => x.id !== id) }) as CvData);
      toast.tampil(`${label} dihapus`, {
        aksi: {
          label: 'Urungkan',
          // Hanya entri ini yang dikembalikan, ke posisi semula. Suntingan lain sesudahnya tidak ikut tertimpa.
          jalankan: () =>
            setCv((c) => {
              const d = [...(c[bagian] as unknown as { id: string }[])];
              if (d.some((x) => x.id === id)) return c;
              d.splice(Math.min(indeks, d.length), 0, item);
              return { ...c, [bagian]: d } as CvData;
            }),
        },
      });
    },
    [toast]
  );

  const hapusKeterampilan = useCallback(
    (indeks: number) => {
      const nama = cvRef.current.keterampilan[indeks];
      if (nama === undefined) return;
      setCv((c) => ({ ...c, keterampilan: c.keterampilan.filter((_, j) => j !== indeks) }));
      toast.tampil(`Keterampilan "${nama}" dihapus`, {
        aksi: {
          label: 'Urungkan',
          jalankan: () =>
            setCv((c) => {
              if (c.keterampilan.includes(nama)) return c;
              const k = [...c.keterampilan];
              k.splice(Math.min(indeks, k.length), 0, nama);
              return { ...c, keterampilan: k };
            }),
        },
      });
    },
    [toast]
  );

  const nilaiHapus = useMemo(() => ({ item: hapusItem, keterampilan: hapusKeterampilan }), [hapusItem, hapusKeterampilan]);

  const ubahIdentitas = (k: string, v: string) =>
    setCv((c) => ({
      ...c,
      // Begitu pengguna mengganti nama, data tidak lagi dianggap contoh murni.
      contoh: k === 'nama' ? false : c.contoh,
      identitas: { ...c.identitas, [k]: v },
    }));

  function kembalikanSebelumnya() {
    const sebelumnya = muatCvSebelumnya();
    if (!sebelumnya) return;
    setCv(sebelumnya);
    hapusCvSebelumnya();
    setAdaSebelumnya(false);
    toast.tampil('CV sebelumnya sudah dikembalikan.');
  }

  async function mulaiUlang() {
    const lanjut = await konfirmasi({
      judul: 'Buat CV dari awal?',
      isi: 'Semua isian CV di perangkat ini dikosongkan. CV yang sekarang disimpan sementara, jadi masih bisa dikembalikan.',
      ya: 'Ya, mulai dari awal',
      berbahaya: true,
    });
    if (!lanjut) return;
    const adaIsi = !cvKosongIsi(cvRef.current);
    if (adaIsi) {
      simpanCvSebelumnya(cvRef.current);
      setAdaSebelumnya(true);
    }
    hapusCv();
    hapusFotoAsli();
    setCv(cvKosong());
    toast.tampil('CV dikosongkan.', adaIsi ? { aksi: { label: 'Kembalikan', jalankan: kembalikanSebelumnya } } : undefined);
  }

  // Langkah awal (disarankan): simpan profesi lalu langsung tunjukkan desain yang cocok. Isi CV belum disentuh.
  function pilihProfilAwal(id: string) {
    setCv((c) => ({ ...c, profesiId: id, urutanBagian: [] }));
    setLewatiMulai(true);
    catatEvent('pilih_preset'); // nama peristiwa dipertahankan: kini berarti "memilih profesi awal" (preset isi contoh sudah tidak ada)
    buka('Profesi & desain');
  }

  function setTanpaPengalaman(v: boolean) {
    setCv((c) => ({
      ...c,
      tanpaPengalaman: v,
      sembunyikan: v ? Array.from(new Set<BagianKunci>([...c.sembunyikan, 'pengalaman'])) : c.sembunyikan.filter((x) => x !== 'pengalaman'),
    }));
  }

  // Hasil pangkasan dari penyesuai posisi foto (persegi 400px, tampil bulat di CV).
  function setFoto(hasil: string) {
    setCv((c) => ({ ...c, identitas: { ...c.identitas, foto: hasil, tampilFoto: true } }));
  }

  async function impor(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (
      !cvKosongIsi(cv) &&
      !(await konfirmasi({
        judul: 'Timpa CV yang sekarang?',
        isi: 'Memuat cadangan menimpa isi CV yang sekarang. CV yang sekarang disimpan sementara dan masih bisa dikembalikan.',
        ya: 'Muat cadangan',
        berbahaya: true,
      }))
    )
      return;
    try {
      const data = await imporCv(file);
      const adaIsi = !cvKosongIsi(cvRef.current);
      if (adaIsi) {
        simpanCvSebelumnya(cvRef.current);
        setAdaSebelumnya(true);
      }
      setCv(data);
      toast.tampil('Data CV berhasil dipulihkan dari cadangan.', adaIsi ? { aksi: { label: 'Kembalikan', jalankan: kembalikanSebelumnya } } : undefined);
    } catch {
      toast.tampil('File cadangan tidak valid.');
    }
  }

  // Fokuskan satu isian setelah langkahnya terbuka (di HP papan ketik langsung muncul).
  function fokusField(field: string) {
    setTimeout(() => {
      const el = Array.from(document.querySelectorAll<HTMLElement>('[data-field]')).find((x) => x.dataset.field === field);
      if (!el) return;
      const kurangGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: kurangGerak ? 'auto' : 'smooth', block: 'center' });
      el.focus({ preventScroll: true });
    }, 220);
  }

  // Teks contoh yang tampil di preview untuk satu isian, dibaca dari data gabungan. Kosong bila tidak ditemukan.
  function teksContohField(bagian: string, itemId: string | undefined, kolom: string | undefined): string {
    const g = gabung.cv as unknown as Record<string, unknown>;
    let nilai: unknown;
    if (!kolom) {
      nilai = bagian === 'ringkasan' ? g.ringkasan : (g.identitas as Record<string, unknown> | undefined)?.[bagian];
    } else {
      const daftar = Array.isArray(g[bagian]) ? (g[bagian] as Record<string, unknown>[]) : [];
      nilai = daftar.find((x) => x.id === itemId)?.[kolom];
    }
    if (Array.isArray(nilai)) return nilai.filter((x): x is string => typeof x === 'string' && x.trim() !== '').join('\n');
    return typeof nilai === 'string' ? nilai.trim() : '';
  }
  // Tandai isian yang baru difokuskan dari ketukan di teks contoh: teks contohnya tampil sebagai placeholder abu-abu.
  function tandaiContoh(field: string, teks: string) {
    if (teks) setPetunjuk({ field, teks });
  }

  // Ketuk teks di preview: lompat ke isian yang sesuai. Bila yang diketuk masih contoh (bagian belum diisi), dibuatkan
  // isian kosong di bagian itu lalu difokuskan, jadi pengguna bisa langsung mengetik.
  function ketukPreview(teks: string, rel: number) {
    const tujuan = cariTarget(gabung.cv, teks, rel);
    if (!tujuan) return;
    setPetunjuk(null);
    setTab('isi');
    buka(tujuan.langkah);
    if (!tujuan.field) {
      if (tujuan.langkah === 'bagian-keterampilan') {
        setTimeout(() => document.querySelector<HTMLElement>('input[aria-label="Keterampilan baru"]')?.focus(), 220);
      }
      return;
    }
    const [bagian, itemId, kolom] = tujuan.field.split(':');
    if (!kolom) {
      // Isian tunggal (nama, ringkasan, dst.): bila masih kosong, teks di preview itu contoh dan tampil sebagai placeholder.
      tandaiContoh(tujuan.field, teksContohField(bagian, itemId, kolom));
      fokusField(tujuan.field);
      return;
    }
    if (adaItem(cv, bagian, itemId)) {
      fokusField(tujuan.field);
      return;
    }
    // Contoh: pakai isian kosong yang sudah ada di bagian itu, bila tidak ada buat satu.
    const contoh = teksContohField(bagian, itemId, kolom);
    const ada = idItemPertama(cv, bagian);
    if (ada) {
      const f = `${bagian}:${ada}:${kolom}`;
      tandaiContoh(f, contoh);
      fokusField(f);
      return;
    }
    const baru = UID();
    setCv((c) => tambahItemKosong(c, bagian, baru));
    const fBaru = `${bagian}:${baru}:${kolom}`;
    tandaiContoh(fBaru, contoh);
    fokusField(fBaru);
  }

  function keCekKelengkapan() {
    const kurangGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('cek-kelengkapan')?.scrollIntoView({ behavior: kurangGerak ? 'auto' : 'smooth', block: 'start' });
  }

  function bukaSheet() {
    setSheetPernah(true);
    setSheet('separuh');
  }
  // Ketuk teks di preview sheet: sheet menutup supaya isian yang difokuskan tidak tertutup olehnya.
  function ketukDariSheet(teks: string, rel: number) {
    setSheet('tutup');
    ketukPreview(teks, rel);
  }
  function catatLihatPreview() {
    if (!sudahCatatPreview.current) {
      sudahCatatPreview.current = true;
      catatEvent('lihat_preview');
    }
  }

  const nilaiPetunjuk = useMemo(() => ({ aktif: petunjuk, tutup: tutupPetunjuk }), [petunjuk, tutupPetunjuk]);
  const tampilkanPreview = siap && previewPernah;
  // Preview = CV pengguna + contoh (fiktif) hanya untuk bagian yang belum diisi. Murni tampilan: unduhan memakai CV asli.
  const gabung = useMemo(() => gabungContoh(cv), [cv]);
  // Satu editor riwayat (pengalaman, magang, organisasi, proyek). `lipat` = bagian opsional yang tertutup sampai dibutuhkan.
  const riwayatEditor = (kunci: 'pengalaman' | 'magang' | 'organisasi' | 'proyek', judul: string, labelTempat: string, lipat = false) => (
    <EditorRiwayat
      key={kunci}
      kunci={kunci}
      judul={judul}
      labelTempat={labelTempat}
      lipat={lipat}
      items={cv[kunci]}
      tersembunyi={cv.sembunyikan.includes(kunci)}
      profil={ambilProfil(cv.profesiId)}
      onSembunyikan={(s) => ubah('sembunyikan', s ? [...cv.sembunyikan, kunci] : cv.sembunyikan.filter((x) => x !== kunci))}
      onChange={(items) => ubah(kunci, items)}
    />
  );
  // ATS Minimal adalah desain gratis. Jangan arahkan pengguna ke halaman harga
  // ketika ia sudah dapat langsung mengunduh hasilnya.
  const gratis = templateGratis(infoTemplate(cv.template));
  const perluPaket = !bolehPakaiTemplate(infoTemplate(cv.template), token ? paketHak : null);
  // Template berbayar langsung diarahkan ke pembayaran paket yang membukanya (bukan ke halaman daftar harga).
  const paketDibutuhkan = infoTemplate(cv.template).kategoriHarga === 'standard' ? 'express' : 'siap_melamar';
  // Tag harga di kartu "Isi data CV": mengikuti desain yang sedang dipilih, bukan teks tetap.
  const infoDesain = infoTemplate(cv.template);
  const tagHarga = `${KATEGORI_HARGA_TEMPLATE[infoDesain.kategoriHarga].label} · ${gratis ? formatRupiah(0) : perluPaket ? formatRupiah(infoDesain.harga) : 'Terbuka'}`;
  const tautanAksi = perluPaket
    ? { href: `/bayar?paket=${paketDibutuhkan}`, label: 'Bayar & unduh' }
    : { href: '/unduh', label: gratis && !token ? 'Unduh gratis' : 'Unduh dokumen' };
  // Unduh baru dibuka setelah data inti terisi. Sebelum itu, tombol unduh diganti ajakan mengisi bagian yang masih kurang,
  // supaya pengguna (terutama di HP) selalu tahu satu langkah berikutnya dan tidak masuk ke halaman unduh dengan CV kosong.
  const langkahBerikut = ((): { teks: string; langkah: string; field?: string } | null => {
    const ident = cv.identitas;
    if (!ident.nama.trim()) return { teks: 'Isi nama', langkah: 'Identitas & kontak', field: 'nama' };
    if (!ident.posisi.trim()) return { teks: 'Isi posisi', langkah: 'Identitas & kontak', field: 'posisi' };
    if (!ident.telepon.trim() && !ident.email.trim()) return { teks: 'Isi kontak', langkah: 'Identitas & kontak', field: 'telepon' };
    if (sisaCv.length > 0) return { teks: 'Ganti contoh', langkah: sisaCv[0].langkah };
    const k = kemajuan.bagian;
    if (k['Pengalaman'].status === 'kosong' && k['Pendidikan & keterampilan'].status === 'kosong' && k['Tambahan (opsional)'].status === 'kosong') {
      return { teks: 'Isi pengalaman', langkah: 'Pengalaman' };
    }
    return null;
  })();
  function keLangkahBerikut() {
    if (!langkahBerikut) return;
    setTab('isi');
    buka(langkahBerikut.langkah);
    if (langkahBerikut.field) fokusField(langkahBerikut.field);
  }

  return (
    <AkordeonCtx.Provider value={{ terbuka, buka, subBuka }}>
    <PetunjukCtx.Provider value={nilaiPetunjuk}>
    <HapusCtx.Provider value={nilaiHapus}>
    <StatusCtx.Provider value={kemajuan.bagian}>
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_#dbeafe_0,_transparent_30%),linear-gradient(180deg,_#f8fbff_0%,_#f6f9fe_42%,_#edf4ff_100%)] pb-28 lg:pb-8">
      {/* BILAH ATAS */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 px-4 py-3 shadow-[0_1px_0_rgba(15,23,42,0.03)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <Link href="/" className="flex min-h-[44px] shrink-0 items-center rounded-lg focus-visible:outline-none">
            <Logo className="h-8" />
          </Link>
          <div className="hidden flex-1 items-center justify-center lg:flex">
            <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-dark">Editor CV • tersimpan otomatis</span>
          </div>
          {langkahBerikut ? (
            <button
              type="button"
              onClick={keLangkahBerikut}
              title={`${langkahBerikut.teks} dulu, lalu unduh.`}
              className="hidden min-h-[44px] whitespace-nowrap items-center rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark sm:inline-flex"
            >
              {`Lanjut: ${langkahBerikut.teks.toLowerCase()}`}
            </button>
          ) : (
            <Link
              href={tautanAksi.href}
              onClick={() => perluPaket && catatEvent('klik_bayar')}
              className="hidden min-h-[44px] whitespace-nowrap items-center rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark hover:shadow-md sm:inline-flex"
            >
              {tautanAksi.label}
            </Link>
          )}
        </div>
        <div
          role="progressbar"
          aria-label="Kemajuan pengisian CV"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={kemajuan.persen}
          aria-valuetext={kemajuan.teks}
          className="absolute inset-x-0 bottom-0 h-1 bg-brand-100"
        >
          <div className="h-full bg-brand transition-[width] duration-300" style={{ width: `${kemajuan.persen}%` }} />
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-2 px-4 pt-4" aria-live="polite">
        <BannerAkses
          onAktif={(h) => {
            setToken(h.token);
            setPaketHak(h.paket);
          }}
        />
        {sisaCv.length > 0 && (
          <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <strong>Masih ada isian CONTOH di CV-mu.</strong> Isinya fiktif. Ganti dengan informasi milikmu atau hapus. Jangan menulis
            pengalaman atau kemampuan yang tidak kamu miliki.
            <div className="mt-2 flex flex-wrap gap-1.5">
              {sisaCv.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    setTab('isi');
                    buka(s.langkah);
                  }}
                  className="min-h-[40px] rounded-full border border-amber-400 bg-white px-3 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                >
                  Buka: {s.label}
                </button>
              ))}
            </div>
            <div className="mt-2">
              <button
                type="button"
                onClick={() => {
                  simpanCvSebelumnya(cv);
                  setAdaSebelumnya(true);
                  setCv((c) => bersihkanSisaContoh(c));
                  toast.tampil('Isian contoh sudah dihapus dari CV-mu.', { aksi: { label: 'Kembalikan', jalankan: kembalikanSebelumnya } });
                }}
                className="min-h-[44px] rounded-lg bg-amber-800 px-4 text-sm font-semibold text-white hover:bg-amber-900"
              >
                Hapus semua isian contoh
              </button>
            </div>
          </div>
        )}
        {simpanGagal && (
          <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            CV belum bisa disimpan otomatis di browser ini (penyimpanan penuh atau diblokir). Gunakan &quot;Simpan cadangan&quot; supaya datamu tidak hilang.
          </div>
        )}
      </div>

      <main className="mx-auto max-w-7xl px-4 pb-4 pt-3">
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-brand-100 bg-white/80 px-4 py-4 shadow-sm backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-5 lg:mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-dark">Ruang kerjamu</p>
            <h1 className="mt-1 text-xl font-extrabold tracking-tight text-navy-900 sm:text-2xl">Buat CV yang siap dikirim.</h1>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">Isi sedikit demi sedikit—hasilnya langsung terlihat di preview.</p>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-brand-soft px-3 py-2.5 text-sm text-brand-dark sm:shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">✓</span>
            <span><strong className="block text-navy-900">Data aman di perangkatmu</strong><span className="text-xs">Tersimpan otomatis di browser ini</span></span>
          </div>
        </div>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-6">
        {/* FORMULIR */}
        <section className={tab === 'isi' ? 'w-full min-w-0 lg:w-[47%]' : 'hidden min-w-0 lg:block lg:w-[47%]'} aria-label="Isi data CV">
          <div className="rounded-2xl border border-slate-200/90 bg-white/80 p-3 shadow-[0_8px_30px_rgba(15,23,42,0.05)] backdrop-blur-sm sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-dark">Langkah demi langkah</p>
              <h2 className="mt-0.5 font-bold text-navy-900">Isi data CV</h2>
              <p className="mt-1 text-xs text-slate-600">{kemajuan.teks}</p>
              {!hasilPeriksa.lengkap && (
                <button type="button" onClick={keCekKelengkapan} className="min-h-[40px] text-xs font-semibold text-brand-dark underline">
                  Lihat {hasilPeriksa.rinci.length} saran
                </button>
              )}
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${KELAS_TAG_HARGA[infoDesain.kategoriHarga]}`}
              title={`Desain yang dipakai: ${infoDesain.nama}`}
            >
              {tagHarga}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-500">
            Gratis diisi dan di-preview. Tanpa akun. Data tersimpan otomatis <strong>hanya di browser ini</strong>. Isi CV dikirim ke server kami sesaat untuk membuat preview dan PDF, lalu tidak disimpan.
          </p>

          {siap && !lewatiMulai && cvKosongIsi(cv) && (
            <div className="mt-4 rounded-xl border-2 border-brand bg-brand-soft p-4">
              <h2 className="font-semibold text-navy-900">Kamu melamar sebagai apa?</h2>
              <p className="mt-1 text-sm text-slate-600">
                Pilih satu. Kami siapkan saran isi dan desain yang cocok. Semuanya bisa kamu ubah.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Pilih profesi">
                {PROFIL.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => pilihProfilAwal(p.id)}
                    className="min-h-[44px] rounded-full border border-slate-300 bg-white px-3 text-sm font-medium text-navy-900 hover:border-brand"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  setLewatiMulai(true);
                  buka('Identitas & kontak');
                }}
                className="mt-3 min-h-[44px] w-full rounded-lg text-sm font-semibold text-brand-dark underline"
              >
                Lewati, isi dari kosong
              </button>
            </div>
          )}

          <KartuProfil cv={cv} setCv={setCv} />

          <BagianIdentitas
            cv={cv}
            ubahIdentitas={ubahIdentitas}
            setFoto={setFoto}
            hapusFoto={() => {
              ubahIdentitas('foto', '');
              hapusFotoAsli();
            }}
            setTampilFoto={(b) => setCv((c) => ({ ...c, identitas: { ...c.identitas, tampilFoto: b } }))}
            gantiTemplate={(t) => ubah('template', t)}
          />

          <Kartu judul="Pengalaman">
            <label className="mt-2 flex min-h-[44px] items-center gap-2 text-sm">
              <input type="checkbox" className="h-5 w-5" checked={!!cv.tanpaPengalaman} onChange={(e) => setTanpaPengalaman(e.target.checked)} />
              Saya belum punya pengalaman kerja
            </label>
            {cv.tanpaPengalaman && (
              <div className="mt-2 rounded-lg bg-brand-soft p-3 text-sm text-slate-700">
                <p className="font-semibold text-brand-dark">Tidak apa-apa. Tonjolkan hal yang tetap relevan:</p>
                <ul className="mt-1 space-y-1">
                  {daftarAlternatif(cv.profesiId).map((x) => (
                    <li key={x.bagian + x.teks}>
                      •{' '}
                      <button type="button" onClick={() => buka(`bagian-${x.bagian}`)} className="min-h-[40px] text-left text-brand-dark underline">
                        {x.teks}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-slate-600">
                  Hanya tulis yang benar-benar kamu alami. Bagian &quot;Pengalaman Kerja&quot; disembunyikan dari CV selama mode ini aktif.
                </p>
              </div>
            )}
            {riwayatEditor('pengalaman', 'Pengalaman kerja', 'Nama perusahaan')}
            {riwayatEditor('magang', 'Magang / praktik kerja', 'Nama perusahaan / instansi')}
          </Kartu>

          <Kartu judul="Pendidikan & keterampilan">
            <EditorPendidikan cv={cv} setCv={setCv} />
            <EditorKeterampilan cv={cv} setCv={setCv} />
          </Kartu>

          <BagianRingkasan cv={cv} setCv={setCv} ubah={(v) => ubah('ringkasan', v)} />

          <Kartu judul="Tambahan (opsional)">
            <p className="mt-2 text-xs text-slate-500">Isi hanya bila relevan dengan posisi yang kamu tuju. Bagian yang kosong tidak tampil di CV.</p>
            {riwayatEditor('organisasi', 'Organisasi & kepanitiaan', 'Nama organisasi', true)}
            {riwayatEditor('proyek', 'Proyek', 'Nama proyek / sekolah / kampus', true)}
            <EditorSertifikasi cv={cv} setCv={setCv} />
            <EditorBahasa cv={cv} setCv={setCv} />
          </Kartu>

          {/* PEMERIKSAAN */}
          <div id="cek-kelengkapan" className="mt-4 scroll-mt-24 rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="font-semibold text-navy-900">Cek kelengkapan</h2>
            {hasilPeriksa.lengkap ? (
              <p className="mt-2 text-sm text-brand-dark">Isi CV terlihat lengkap. Cek preview, lalu pilih paket kapan pun kamu siap.</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                {hasilPeriksa.rinci.map((r) => (
                  <li key={r.teks} className="flex flex-wrap items-baseline gap-x-2">
                    <span>• {r.teks}</span>
                    {r.langkah && (
                      <button
                        type="button"
                        onClick={() => {
                          setTab('isi');
                          buka(r.langkah as string);
                          if (r.field) fokusField(r.field);
                        }}
                        className="min-h-[40px] font-semibold text-brand-dark underline"
                      >
                        Perbaiki
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-xs text-slate-500">Pemeriksaan ini hanya saran — preview tetap gratis dan tidak terkunci.</p>
          </div>

          {/* ATUR ULANG: terlihat langsung, tanpa membuka menu */}
          <div className="mt-3 grid gap-2">
            {cv.sembunyikan.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCv((c) => ({ ...c, sembunyikan: [] }));
                  toast.tampil('Bagian yang disembunyikan sudah ditampilkan lagi.');
                }}
                className="min-h-[48px] rounded-xl border border-brand bg-white px-4 py-2 text-sm font-semibold text-brand-dark"
              >
                Tampilkan contoh lagi
                <span className="block text-xs font-normal text-slate-500">Bagian kosong diisi contoh, isianmu tetap aman</span>
              </button>
            )}
            <button type="button" onClick={mulaiUlang} className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900">
              Buat CV dari awal
              <span className="block text-xs font-normal text-slate-500">Semua isian dikosongkan</span>
            </button>
          </div>

          {/* CADANGAN */}
          <details className="mt-3 rounded-xl border border-slate-200 bg-white">
            <summary className="min-h-[48px] cursor-pointer px-4 py-3 text-sm font-medium text-slate-600">Cadangan &amp; data (opsional)</summary>
            <div className="px-4 pb-4">
            <p className="mt-1 text-xs text-slate-500">
              Data tidak otomatis pindah ke HP atau browser lain. Simpan cadangan untuk memindahkan atau memulihkan datamu sendiri.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => eksporCv(cv)} className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm hover:bg-slate-100">
                Simpan cadangan
              </button>
              <label className="flex min-h-[44px] cursor-pointer items-center rounded-lg border border-slate-300 px-4 text-sm hover:bg-slate-100">
                Muat cadangan
                <input type="file" accept="application/json,.json" onChange={impor} className="hidden" />
              </label>
              {adaSebelumnya && (
                <button onClick={kembalikanSebelumnya} className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm hover:bg-slate-100">
                  Kembalikan CV sebelumnya
                </button>
              )}
            </div>
            </div>
          </details>

          <div className="mt-4 hidden lg:block">
            {langkahBerikut ? (
              <button
                type="button"
                onClick={keLangkahBerikut}
                className="block w-full rounded-xl bg-brand px-6 py-3.5 text-center font-semibold text-white hover:bg-brand-dark"
              >
                {`Lanjut: ${langkahBerikut.teks.toLowerCase()} →`}
              </button>
            ) : (
              <Link
                href={tautanAksi.href}
                onClick={() => perluPaket && catatEvent('klik_bayar')}
                className="block rounded-xl bg-brand px-6 py-3.5 text-center font-semibold text-white hover:bg-brand-dark"
              >
                {`Lanjut — ${tautanAksi.label.toLowerCase()}`}
              </Link>
            )}
          </div>
          </div>
        </section>

        {/* PREVIEW */}
        <section className={tab === 'hasil' ? 'w-full min-w-0 lg:sticky lg:top-20 lg:self-start' : 'hidden min-w-0 flex-1 lg:sticky lg:top-20 lg:block lg:self-start'} aria-label="Preview CV">
          <div className="rounded-2xl border border-slate-200/90 bg-white/80 p-3 shadow-[0_8px_30px_rgba(15,23,42,0.05)] backdrop-blur-sm sm:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <span className="hidden sm:inline">Desain</span>
                <select
                  value={cv.template}
                  onChange={(e) => ubah('template', e.target.value as TemplateId)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-900"
                  aria-label="Ganti desain"
                >
                  {TEMPLATE.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nama}
                    </option>
                  ))}
                </select>
              </label>
              {perluPaket && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">Preview: watermark aktif</span>}
            </div>
            {gabung.contoh.length > 0 && (
              <div className="mb-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
                <p>
                  <strong>Bagian bertanda kuning di preview masih contoh (data fiktif):</strong> ketuk untuk mengisi. Contoh tidak ikut diunduh. Tidak punya bagian ini? Pilih &quot;Sembunyikan dari CV&quot;.
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {gabung.contoh.map((b) => (
                    <button
                      key={b.label}
                      type="button"
                      onClick={() => {
                        setTab('isi');
                        buka(b.langkah);
                      }}
                      className="min-h-[40px] rounded-full border border-amber-300 bg-white px-3 text-xs font-medium text-amber-900 hover:bg-amber-100"
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {tampilkanPreview && (
              <CvPreview
                cv={gabung.cv}
                contohTeks={gabung.teksContoh}
                token={token}
                onKetuk={ketukPreview}
                pratinjau
                aktif={desktop || tab === 'hasil'}
                onHasil={() => {
                  if (!sudahCatatPreview.current) {
                    sudahCatatPreview.current = true;
                    catatEvent('lihat_preview');
                  }
                }}
              />
            )}
            <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500">
              Ketuk teks di preview untuk langsung mengeditnya. Watermark hilang setelah pembayaran terverifikasi.
            </p>
          </div>
        </section>
        </div>
      </main>

      {/* PREVIEW SHEET (HP, tab "Isi Data"). Ruang kosong setinggi sheet menjaga isian terbawah tetap terjangkau. */}
      <div aria-hidden="true" className="lg:hidden" style={{ height: tab === 'isi' ? tinggiSheet : 0 }} />
      {!desktop && siap && sheetPernah && (
        <PreviewSheet
          status={sheet}
          onUbah={(s) => {
            if (s === 'tutup') kembaliFokus.current = true;
            setSheet(s);
          }}
          onTinggi={setTinggiSheet}
          memperbarui={sheetMemuat}
        >
          {perluPaket && <p className="mb-2 rounded-full bg-amber-100 px-3 py-1 text-center text-xs font-medium text-amber-800">Preview: watermark aktif</p>}
          <CvPreview
            cv={gabung.cv}
            contohTeks={gabung.teksContoh}
            token={token}
            onKetuk={ketukDariSheet}
            pratinjau
            aktif={sheet !== 'tutup'}
            onMemuat={setSheetMemuat}
            onHasil={catatLihatPreview}
          />
        </PreviewSheet>
      )}
      {!desktop && siap && tab === 'isi' && sheet === 'tutup' && (
        <button
          ref={tombolLihat}
          type="button"
          onClick={bukaSheet}
          className="fixed right-3 z-20 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(10,102,245,0.4)] lg:hidden"
          style={{ bottom: 'calc(4rem + env(safe-area-inset-bottom) + 0.75rem)' }}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          Lihat CV
        </button>
      )}

      {/* NAVIGASI BAWAH MOBILE */}
      <nav
        aria-label="Navigasi editor"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex items-stretch gap-1.5 p-2">
          <button
            onClick={() => setTab('isi')}
            aria-current={tab === 'isi'}
            className={tab === 'isi' ? 'min-h-[48px] flex-1 rounded-lg bg-brand-soft text-sm font-semibold text-brand-dark' : 'min-h-[48px] flex-1 text-sm text-slate-600'}
          >
            Isi Data
          </button>
          <button
            onClick={() => setTab('hasil')}
            aria-current={tab === 'hasil'}
            className={tab === 'hasil' ? 'min-h-[48px] flex-1 rounded-lg bg-brand-soft text-sm font-semibold text-brand-dark' : 'min-h-[48px] flex-1 text-sm text-slate-600'}
          >
            Lihat Hasil CV
          </button>
          {langkahBerikut ? (
            <button
              type="button"
              onClick={keLangkahBerikut}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-lg border-2 border-brand bg-white px-2 text-center text-sm font-semibold leading-tight text-brand-dark"
            >
              {langkahBerikut.teks} →
            </button>
          ) : (
            <Link
              href={tautanAksi.href}
              onClick={() => perluPaket && catatEvent('klik_bayar')}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-lg bg-brand px-2 text-center text-sm font-semibold text-white"
            >
              {tautanAksi.label}
            </Link>
          )}
        </div>
      </nav>
    </div>
    </StatusCtx.Provider>
    </HapusCtx.Provider>
    </PetunjukCtx.Provider>
    </AkordeonCtx.Provider>
  );
}

/* ---------- Sub-komponen ---------- */

function KartuProfil({ cv, setCv }: { cv: CvData; setCv: (c: CvData) => void }) {
  const profil = ambilProfil(cv.profesiId);
  const urutan = urutanBagianUtama(cv.profesiId, cv.urutanBagian);
  const pilih = (id: string | null) => setCv({ ...cv, profesiId: id, urutanBagian: [] });
  const geser = (i: number, arah: -1 | 1) => setCv({ ...cv, urutanBagian: pindah(urutan, i, arah) });
  return (
    <Kartu judul="Profesi & desain">
      <p className="mt-2 text-xs text-slate-500">
        Kamu melamar sebagai apa? Pilihanmu menentukan saran isi dan desain yang disarankan. Semuanya bisa kamu ubah kapan saja.
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Pilih profil profesi">
        {PROFIL.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => pilih(cv.profesiId === p.id ? null : p.id)}
            aria-pressed={cv.profesiId === p.id}
            className={
              cv.profesiId === p.id
                ? 'min-h-[40px] rounded-full bg-navy-900 px-3 text-xs font-semibold text-white'
                : 'min-h-[40px] rounded-full border border-slate-300 bg-white px-3 text-xs text-slate-700 hover:border-navy-900'
            }
          >
            {p.label}
          </button>
        ))}
      </div>
      {profil && (
        <div className="mt-3 space-y-3">
          <p className="text-xs text-slate-600">
            Contoh posisi: <strong>{profil.posisiContoh}</strong>. Saran ringkasan, keterampilan, dan poin pengalaman akan muncul di bagian terkait. Semuanya hanya kerangka; isi dengan hal yang benar-benar kamu alami.
          </p>
          <details>
            <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-medium text-brand-dark">Atur urutan bagian CV (opsional)</summary>
            <p className="text-xs font-semibold text-navy-900">Urutan bagian CV</p>
            <ol className="mt-1 space-y-1">
              {urutan.map((k, i) => (
                <li key={k} className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2 py-1 text-sm">
                  <span className="flex-1">{NAMA_BAGIAN[k] ?? k}</span>
                  <button type="button" onClick={() => geser(i, -1)} disabled={i === 0} className={tombolKecil} aria-label={`Naikkan ${NAMA_BAGIAN[k] ?? k}`}>
                    ↑
                  </button>
                  <button type="button" onClick={() => geser(i, 1)} disabled={i === urutan.length - 1} className={tombolKecil} aria-label={`Turunkan ${NAMA_BAGIAN[k] ?? k}`}>
                    ↓
                  </button>
                </li>
              ))}
            </ol>
            {cv.urutanBagian && cv.urutanBagian.length > 0 && (
              <button type="button" onClick={() => setCv({ ...cv, urutanBagian: [] })} className="mt-1 min-h-[40px] text-xs text-slate-500 underline">
                Kembali ke urutan yang disarankan
              </button>
            )}
          </details>
        </div>
      )}
      <p className="mt-4 text-sm font-semibold text-navy-900">Pilih desain</p>
      <KatalogTemplate terpilih={cv.template} onPilih={(t) => setCv({ ...cv, template: t })} profilId={cv.profesiId} />
    </Kartu>
  );
}

function Kartu({ judul, id, aksi, children }: { judul: string; id?: string; aksi?: ReactNode; children: ReactNode }) {
  const { terbuka, buka } = useContext(AkordeonCtx);
  const kunci = id ?? judul;
  const urutan = URUTAN_BAGIAN.indexOf(kunci);
  const berikut = urutan >= 0 && urutan < URUTAN_BAGIAN.length - 1 ? URUTAN_BAGIAN[urutan + 1] : null;
  const dibuka = terbuka === kunci;
  const info = useContext(StatusCtx)[kunci];
  const selesai = info?.status === 'lengkap' || info?.status === 'lewat';
  const lingkaran = selesai ? 'bg-emerald-600 text-white' : dibuka ? 'bg-brand text-white' : info?.status === 'sebagian' ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-500';
  return (
    <section id={id} data-kunci={kunci} className={`mt-3 scroll-mt-24 overflow-hidden rounded-xl border bg-white transition-shadow ${dibuka ? 'border-brand-200 shadow-[0_8px_22px_rgba(10,102,245,0.09)]' : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'}`}>
      <div className="flex items-center gap-2 pr-3">
        <button
          type="button"
          onClick={() => buka(dibuka ? '' : kunci)}
          aria-expanded={dibuka}
          className="flex min-h-[58px] flex-1 items-center gap-2 px-4 py-3 text-left"
        >
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${lingkaran}`}>
            {selesai ? '✓' : urutan >= 0 ? urutan + 1 : '•'}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-navy-900">{judul}</span>
            {info?.ringkas && !dibuka && <span className="block truncate text-xs text-slate-600">{info.ringkas}</span>}
          </span>
          {/* Di HP, saat kartu terbuka dan punya kontrol di header, lencana disembunyikan agar judul tidak terhimpit. */}
          {info && <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${LENCANA[info.status]} ${dibuka && aksi ? 'hidden sm:inline-block' : ''}`}>{info.label}</span>}
          <span aria-hidden="true" className={`text-xs text-slate-500 transition-transform ${dibuka ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>
        {dibuka ? aksi : null}
      </div>
      {dibuka && (
        <div className="border-t border-brand-100 bg-gradient-to-b from-brand-50/40 to-white px-4 pb-4">
          {urutan >= 0 && (
            <p className="mt-3 text-xs text-slate-500">
              Langkah {urutan + 1} dari {URUTAN_BAGIAN.length}
            </p>
          )}
          {children}
          {berikut && (
            <button
              type="button"
              onClick={() => buka(berikut)}
              className="mt-4 min-h-[48px] w-full rounded-lg bg-brand px-4 font-semibold text-white hover:bg-brand-dark"
            >
              Lanjut ke bagian berikutnya →
            </button>
          )}
        </div>
      )}
    </section>
  );
}

// Bagian kecil di dalam sebuah langkah. Bagian utama (lipat=false) selalu terbuka; bagian opsional (lipat) tertutup
// sampai dibutuhkan, dengan penanda jumlah isinya. Terbuka otomatis bila sudah ada isinya atau dibuka dari tautan.
function Sub({
  judul,
  id,
  aksi,
  lipat = false,
  jumlah = 0,
  children,
}: {
  judul: string;
  id: string;
  aksi?: ReactNode;
  lipat?: boolean;
  jumlah?: number;
  children: ReactNode;
}) {
  const { subBuka } = useContext(AkordeonCtx);
  const [terbukaSub, setTerbukaSub] = useState(jumlah > 0);
  useEffect(() => {
    if (subBuka === id) setTerbukaSub(true);
  }, [subBuka, id]);
  if (!lipat) {
    return (
      <div id={id} data-kunci={id} className="mt-4 scroll-mt-24 border-t border-slate-100 pt-3 first:mt-2 first:border-t-0 first:pt-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-navy-900">{judul}</h3>
          {aksi}
        </div>
        {children}
      </div>
    );
  }
  return (
    <details
      id={id}
      data-kunci={id}
      open={terbukaSub}
      onToggle={(e) => setTerbukaSub((e.currentTarget as HTMLDetailsElement).open)}
      className="mt-3 scroll-mt-24 rounded-lg border border-slate-200"
    >
      <summary className="flex min-h-[48px] cursor-pointer items-center gap-2 px-3 text-sm font-semibold text-navy-900">
        <span>{judul}</span>
        {jumlah > 0 && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-dark">{jumlah}</span>}
      </summary>
      <div className="px-3 pb-3">
        {aksi}
        {children}
      </div>
    </details>
  );
}

function KotakBantuan({ judul, tips, contoh }: { judul: string; tips: string[]; contoh?: string }) {
  return (
    <details className="mt-1 text-sm">
      <summary className="min-h-[40px] cursor-pointer py-2 text-brand">Bantuan menulis: {judul}</summary>
      <ul className="mt-1 space-y-1 text-slate-600">
        {tips.map((t, i) => (
          <li key={i}>• {t}</li>
        ))}
      </ul>
      {contoh && <p className="mt-1 italic text-slate-500">{contoh}</p>}
    </details>
  );
}

function Kolom({
  label,
  nilai,
  onChange,
  tipe = 'text',
  placeholder,
  field,
  galat,
  autoComplete,
}: {
  label: string;
  nilai: string;
  onChange: (v: string) => void;
  tipe?: string;
  placeholder?: string;
  // Penanda untuk fokus otomatis saat teks yang sesuai diketuk di preview.
  field?: string;
  // Pesan galat; baru tampil setelah pengguna selesai mengisi kolom ini (blur), bukan saat sedang mengetik.
  galat?: string;
  autoComplete?: string;
}) {
  const [disentuh, setDisentuh] = useState(false);
  const petunjuk = usePetunjuk(field, nilai);
  const tampilGalat = disentuh && galat ? galat : '';
  const idGalat = field ? `galat-${field}` : undefined;
  return (
    <label className="block text-xs font-medium text-slate-600">
      {label}
      <input
        type={tipe}
        value={nilai}
        placeholder={petunjuk.teks ?? placeholder}
        data-field={field}
        autoComplete={autoComplete}
        aria-invalid={tampilGalat ? true : undefined}
        aria-describedby={tampilGalat ? idGalat : undefined}
        onBlur={() => {
          setDisentuh(true);
          petunjuk.saatBlur();
        }}
        onChange={(e) => onChange(e.target.value)}
        className={tampilGalat ? inputCls.replace('border-slate-300', 'border-red-500') : inputCls}
      />
      <CatatanContoh tampil={!!petunjuk.teks} />
      {tampilGalat && (
        <span id={idGalat} role="alert" className="mt-1 block text-xs font-normal text-red-700">
          {tampilGalat}
        </span>
      )}
    </label>
  );
}

// Input periode ramah HP. Teks bebas TETAP menjadi sumber kebenaran (dipakai PDF dan fokus-dari-preview lewat data-field);
// pemilih bulan bawaan HP hanya membantu menyusun teksnya lewat formatPeriode. Teks yang tidak dikenali dibiarkan apa adanya.
function KolomPeriode({ field, nilai, onChange }: { field: string; nilai: string; onChange: (v: string) => void }) {
  const u = urai(nilai);
  const mulai = u?.mulai ?? '';
  const selesai = u?.selesai ?? '';
  const berlangsung = u?.berlangsung ?? false;
  const galat = galatPeriode(nilai);
  const susun = (m: string, s: string, b: boolean) => onChange(m ? formatPeriode(m, b ? null : s) : '');
  const sudahSekarang = berlangsung || /sekarang\s*$/i.test(nilai);
  const setSekarang = () => {
    if (u) {
      susun(u.mulai, '', true);
      return;
    }
    const kiri = nilai.trim().split(/\s+[-\u2013\u2014]\s+/)[0].trim();
    if (kiri) onChange(`${kiri} - Sekarang`);
  };
  const inputBulan = `${inputCls} min-h-[44px]`;
  return (
    <div>
      <Kolom field={field} label="Periode" nilai={nilai} onChange={onChange} placeholder="mis. Jan 2023 - Sekarang" galat={galat} />
      {nilai.trim() !== '' && !sudahSekarang && (
        <button type="button" onClick={setSekarang} className="mt-1 min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm font-medium text-navy-900 hover:border-brand">
          Sekarang
        </button>
      )}
      <details className="mt-2 rounded-lg border border-slate-200">
        <summary className="min-h-[44px] cursor-pointer px-3 py-3 text-sm font-medium text-brand-dark">Pilih dari kalender</summary>
        <div className="grid grid-cols-2 gap-2 px-3 pb-3">
          <label className="block text-xs font-medium text-slate-600">
            Mulai
            <input type="month" value={mulai} onChange={(e) => susun(e.target.value, selesai, berlangsung)} className={inputBulan} />
          </label>
          <label className="block text-xs font-medium text-slate-600">
            Selesai
            <input
              type="month"
              value={berlangsung ? '' : selesai}
              disabled={!mulai || berlangsung}
              onChange={(e) => susun(mulai, e.target.value, false)}
              className={`${inputBulan} disabled:bg-slate-100 disabled:text-slate-500`}
            />
          </label>
          <label className="col-span-2 flex min-h-[44px] items-center gap-2 text-sm">
            <input type="checkbox" className="h-5 w-5" checked={berlangsung} disabled={!mulai} onChange={(e) => susun(mulai, selesai, e.target.checked)} />
            Masih berlangsung
          </label>
          {!mulai && <p className="col-span-2 text-xs text-slate-500">Pilih bulan mulai dulu.</p>}
          {galat && (
            <p role="alert" className="col-span-2 text-xs text-red-700">
              {galat}
            </p>
          )}
        </div>
      </details>
    </div>
  );
}

function CekSembunyi({ cv, setCv, kunci }: { cv: CvData; setCv: (c: CvData) => void; kunci: BagianKunci }) {
  return (
    <label className="flex min-h-[40px] items-center gap-1.5 text-xs text-slate-500">
      <input
        type="checkbox"
        className="h-4 w-4"
        checked={cv.sembunyikan.includes(kunci)}
        onChange={(e) =>
          setCv({ ...cv, sembunyikan: e.target.checked ? [...cv.sembunyikan, kunci] : cv.sembunyikan.filter((x) => x !== kunci) })
        }
      />
      Sembunyikan dari CV
    </label>
  );
}

function BarisAksi({
  indeks,
  total,
  onPindah,
  onHapus,
}: {
  indeks: number;
  total: number;
  onPindah: (arah: -1 | 1) => void;
  onHapus: () => void;
}) {
  return (
    <div className="mt-2 flex items-center gap-2 text-xs">
      <button onClick={() => onPindah(-1)} disabled={indeks === 0} className={tombolKecil} aria-label="Naikkan urutan">
        ↑
      </button>
      <button onClick={() => onPindah(1)} disabled={indeks === total - 1} className={tombolKecil} aria-label="Turunkan urutan">
        ↓
      </button>
      <button onClick={onHapus} className="ml-auto min-h-[40px] rounded border border-red-200 px-3 text-red-600 hover:bg-red-50">
        Hapus
      </button>
    </div>
  );
}

function BagianIdentitas({
  cv,
  ubahIdentitas,
  setFoto,
  hapusFoto,
  setTampilFoto,
  gantiTemplate,
}: {
  cv: CvData;
  ubahIdentitas: (k: string, v: string) => void;
  setFoto: (hasil: string) => void;
  hapusFoto: () => void;
  setTampilFoto: (b: boolean) => void;
  gantiTemplate: (t: TemplateId) => void;
}) {
  // Diturunkan langsung dari data CV (aturan yang sama dengan PDF), jadi tetap cocok setelah ganti contoh atau muat cadangan.
  // Desain yang tidak mendukung foto selalu dianggap "tanpa foto"; pilihan pengguna tidak diubah dan berlaku lagi bila desain diganti.
  const tanpaDukunganFoto = infoTemplate(cv.template).foto === 'tidak';
  const modeFoto: 'tanpa' | 'pakai' =
    !tanpaDukunganFoto && (cv.identitas.tampilFoto === true || (cv.identitas.foto && cv.identitas.tampilFoto !== false)) ? 'pakai' : 'tanpa';
  // Foto yang sedang diatur posisinya (null = penyesuai tertutup).
  const [sumberAtur, setSumberAtur] = useState<string | null>(null);
  const [galatFoto, setGalatFoto] = useState('');
  const PESAN_FOTO_GAGAL = 'Foto tidak bisa dibaca. Coba foto lain (JPG atau PNG).';

  // Foto baru: diperkecil (maks 1000px) sebagai "foto asli", lalu penyesuai posisi dibuka. Pemangkasan terjadi saat "Pakai foto ini".
  function bacaFoto(file: File) {
    setGalatFoto('');
    const pembaca = new FileReader();
    pembaca.onerror = () => setGalatFoto(PESAN_FOTO_GAGAL);
    pembaca.onload = () => {
      const img = new Image();
      img.onload = () => {
        const skala = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * skala));
        const h = Math.max(1, Math.round(img.naturalHeight * skala));
        const kanvas = document.createElement('canvas');
        kanvas.width = w;
        kanvas.height = h;
        const ctx = kanvas.getContext('2d');
        if (!ctx) {
          setGalatFoto('Browser ini tidak mendukung pemrosesan foto.');
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        setSumberAtur(kanvas.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = () => setGalatFoto(PESAN_FOTO_GAGAL);
      img.src = String(pembaca.result);
    };
    pembaca.readAsDataURL(file);
  }

  // Atur ulang posisi foto yang sudah ada: pakai foto asli bila masih tersimpan, bila tidak pakai hasil pangkasan.
  function aturFotoSekarang() {
    if (!cv.identitas.foto) return;
    setGalatFoto('');
    setSumberAtur(muatFotoAsli(cv.identitas.foto) ?? cv.identitas.foto);
  }

  const dipilih = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) bacaFoto(f);
  };
  const tombolPilihan = (aktif: boolean, nonaktif = false) =>
    nonaktif
      ? 'min-h-[48px] cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3 text-sm text-slate-400'
      : aktif
        ? 'min-h-[48px] rounded-lg border-2 border-brand bg-brand-soft px-3 text-sm font-semibold text-navy-900'
        : 'min-h-[48px] rounded-lg border border-slate-300 px-3 text-sm hover:border-brand';
  return (
    <Kartu judul="Identitas & kontak">
      {sumberAtur && (
        <PenyesuaiFoto
          sumber={sumberAtur}
          onBatal={() => setSumberAtur(null)}
          onTerapkan={(hasil) => {
            setFoto(hasil);
            const tersimpan = simpanFotoAsli(sumberAtur, hasil);
            setSumberAtur(null);
            setGalatFoto(
              tersimpan ? '' : 'Foto asli tidak bisa disimpan (penyimpanan penuh), jadi posisi foto tidak bisa diatur ulang dari foto asli nanti. Hasil foto di CV tetap tersimpan.'
            );
          }}
        />
      )}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Kolom field="nama" label="Nama lengkap" nilai={cv.identitas.nama} onChange={(v) => ubahIdentitas('nama', v)} autoComplete="name" />
        <Kolom field="posisi" label="Posisi yang dituju" nilai={cv.identitas.posisi} onChange={(v) => ubahIdentitas('posisi', v)} placeholder="mis. Admin, Kasir, Barista" />
        <Kolom field="telepon" label="Nomor telepon" nilai={cv.identitas.telepon} onChange={(v) => ubahIdentitas('telepon', v)} tipe="tel" autoComplete="tel" galat={galatTelepon(cv.identitas.telepon)} />
        <Kolom field="email" label="Email" nilai={cv.identitas.email} onChange={(v) => ubahIdentitas('email', v)} tipe="email" autoComplete="email" galat={galatEmail(cv.identitas.email)} />
        <Kolom field="kota" label="Kota domisili" nilai={cv.identitas.kota} onChange={(v) => ubahIdentitas('kota', v)} autoComplete="address-level2" />
      </div>
      <div className="mt-4 rounded-lg border border-slate-200 p-3">
        <p className="text-sm font-semibold text-navy-900">Foto di CV (opsional)</p>
        <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Pakai foto atau tidak">
          <button
            type="button"
            aria-pressed={modeFoto === 'tanpa'}
            className={tombolPilihan(modeFoto === 'tanpa')}
            onClick={() => setTampilFoto(false)}
          >
            Tanpa foto
          </button>
          <button
            type="button"
            aria-pressed={modeFoto === 'pakai'}
            disabled={tanpaDukunganFoto}
            className={tombolPilihan(modeFoto === 'pakai', tanpaDukunganFoto)}
            onClick={() => setTampilFoto(true)}
          >
            Pakai foto
          </button>
        </div>
        {/* Pemberitahuan langsung di bawah pilihan: desain ini tidak mendukung foto, jadi "Pakai foto" dinonaktifkan (foto tetap tersimpan). */}
        {tanpaDukunganFoto && (
          <div role="status" className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <strong>Desain &quot;{infoTemplate(cv.template).nama}&quot; tidak mendukung foto,</strong> jadi pilihan &quot;Pakai foto&quot; dinonaktifkan.
            {cv.identitas.foto ? ' Fotomu tetap tersimpan dan akan dipakai lagi bila kamu ganti desain.' : ''} Mau CV dengan foto?
            <button type="button" onClick={() => gantiTemplate('office-admin')} className="ml-1 min-h-[40px] font-semibold underline">
              Pakai {infoTemplate('office-admin').nama}
            </button>
          </div>
        )}
        {modeFoto === 'tanpa' ? (
          tanpaDukunganFoto ? null : (
            <p className="mt-2 text-xs text-slate-500">
              Cocok untuk lamaran lewat portal rekrutmen (ATS) dan perusahaan yang tidak meminta foto.
              {cv.identitas.foto ? ' Fotomu tidak ikut dicetak, tetapi tetap tersimpan di perangkat ini.' : ''}
            </p>
          )
        ) : (
          <div className="mt-3">
            {cv.identitas.foto && (
              <div className="mb-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cv.identitas.foto} alt="Foto profil" className="h-16 w-16 rounded-full object-cover" />
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={aturFotoSekarang} className="min-h-[44px] rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:opacity-90">
                    Atur posisi
                  </button>
                  <button type="button" onClick={hapusFoto} className="min-h-[44px] px-2 text-sm text-red-600 hover:underline">
                    Hapus foto
                  </button>
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <label className="flex min-h-[44px] cursor-pointer items-center rounded-lg border border-slate-300 px-4 text-sm font-medium hover:bg-slate-100">
                Ambil foto
                <input type="file" accept="image/*" capture="user" className="hidden" onChange={dipilih} />
              </label>
              <label className="flex min-h-[44px] cursor-pointer items-center rounded-lg border border-slate-300 px-4 text-sm font-medium hover:bg-slate-100">
                {cv.identitas.foto ? 'Ganti dari galeri' : 'Pilih dari galeri'}
                <input type="file" accept="image/*" className="hidden" onChange={dipilih} />
              </label>
            </div>
            {galatFoto && (
              <p role="alert" className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {galatFoto}
              </p>
            )}
            {!cv.identitas.foto && infoTemplate(cv.template).foto !== 'tidak' && (
              <p className="mt-2 text-xs text-slate-500">
                Selama foto belum dipilih, tempat foto berisi inisial namamu, termasuk di unduhan. Pilih &quot;Tanpa foto&quot; bila tidak ingin ada bingkai.
              </p>
            )}
            <p className="mt-2 text-xs text-slate-500">
              Pakai foto formal berlatar polos dengan wajah terlihat jelas. Setelah memilih foto, atur posisinya sampai wajah pas di tengah (bentuk bingkai mengikuti template). Foto dikirim ke
              server hanya untuk membuat preview dan PDF, tidak disimpan di sana.
            </p>
          </div>
        )}
      </div>
    </Kartu>
  );
}

function BagianRingkasan({ cv, setCv, ubah }: { cv: CvData; setCv: (c: CvData) => void; ubah: (v: string) => void }) {
  const b = bantuanRingkasan(cv.identitas.posisi);
  const petunjuk = usePetunjuk('ringkasan', cv.ringkasan);
  const konfirmasi = useKonfirmasi();
  const profil = ambilProfil(cv.profesiId);
  return (
    <Kartu judul="Ringkasan profil" aksi={<CekSembunyi cv={cv} setCv={setCv} kunci="ringkasan" />}>
      <KotakBantuan judul={b.judul} tips={b.tips} contoh={b.contoh} />
      <textarea
        value={cv.ringkasan}
        onChange={(e) => ubah(e.target.value)}
        rows={5}
        placeholder={petunjuk.teks ?? 'Tulis 2-3 kalimat tentang dirimu…'}
        className={inputCls}
        data-field="ringkasan"
        aria-label="Ringkasan profil"
        onBlur={petunjuk.saatBlur}
      />
      <CatatanContoh tampil={!!petunjuk.teks} />
      <button
        onClick={async () => {
          if (
            !cv.ringkasan.trim() ||
            (await konfirmasi({
              judul: 'Ganti ringkasan?',
              isi: 'Ringkasan yang sekarang diganti dengan kerangka isian. Setelah itu isi bagian [ ] dengan datamu.',
              ya: 'Ganti ringkasan',
            }))
          ) {
            // Tanpa pengalaman: kerangka lulusan/pemula (tidak mengklaim pengalaman kerja) dengan posisi dari profesi terpilih.
            ubah(
              cv.tanpaPengalaman
                ? kerangkaRingkasan(cv.identitas.posisi || profil?.posisiContoh || '', true)
                : profil
                  ? profil.ringkasan
                  : kerangkaRingkasan(cv.identitas.posisi, false)
            );
          }
        }}
        className="mt-2 min-h-[40px] rounded-lg border border-slate-300 px-3 text-xs hover:bg-slate-100"
      >
        Pakai kerangka (isi bagian [ ] dengan datamu)
      </button>
    </Kartu>
  );
}

function EditorRiwayat({
  kunci,
  judul,
  labelTempat,
  items,
  onChange,
  tersembunyi,
  onSembunyikan,
  profil,
  lipat = false,
}: {
  kunci: 'pengalaman' | 'magang' | 'organisasi' | 'proyek';
  judul: string;
  labelTempat: string;
  items: RiwayatItem[];
  onChange: (items: RiwayatItem[]) => void;
  tersembunyi: boolean;
  onSembunyikan: (sembunyi: boolean) => void;
  profil?: ProfilProfesi;
  lipat?: boolean;
}) {
  const b = BANTUAN_UMUM[kunci];
  const hapus = useContext(HapusCtx);
  const ubahItem = (id: string, bagian: Partial<RiwayatItem>) => onChange(items.map((it) => (it.id === id ? { ...it, ...bagian } : it)));
  // Saran poin hanya untuk pengalaman dan magang. Poin ditambahkan ke entri terakhir sebagai kerangka yang harus diedit.
  const saran = profil && (kunci === 'pengalaman' || kunci === 'magang') ? [...profil.contohButir, ...profil.tanggungJawab] : [];
  const tambahSaran = (teks: string) => {
    if (items.length === 0) {
      onChange([{ id: UID(), posisi: '', tempat: '', periode: '', butir: [teks] }]);
      return;
    }
    const akhir = items[items.length - 1];
    const butir = akhir.butir.length === 1 && akhir.butir[0].trim() === '' ? [teks] : [...akhir.butir, teks];
    ubahItem(akhir.id, { butir });
  };
  return (
    <Sub
      judul={judul}
      id={`bagian-${kunci}`}
      lipat={lipat}
      jumlah={items.length}
      aksi={
        <label className="flex min-h-[40px] items-center gap-1.5 text-xs text-slate-500">
          <input type="checkbox" className="h-4 w-4" checked={tersembunyi} onChange={(e) => onSembunyikan(e.target.checked)} />
          Sembunyikan dari CV
        </label>
      }
    >
      {b && <KotakBantuan judul={b.judul} tips={b.tips} contoh={b.contoh} />}
      {saran.length > 0 && (
        <details className="mt-1 text-sm">
          <summary className="min-h-[40px] cursor-pointer py-2 text-brand">Saran poin untuk {profil?.label} (edit sesuai kenyataan)</summary>
          <p className="mt-1 text-xs text-slate-500">Ketuk untuk menambahkan ke entri terakhir. Ganti tanda [ ] dengan faktamu, atau hapus poin yang bukan pengalamanmu.</p>
          <div className="mt-1 flex flex-col gap-1">
            {saran.map((x) => (
              <button key={x} type="button" onClick={() => tambahSaran(x)} className="min-h-[40px] rounded-lg bg-slate-50 px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-brand-soft">
                + {x}
              </button>
            ))}
          </div>
        </details>
      )}
      {items.length === 0 && <p className="mt-2 text-sm text-slate-500">Belum ada isian. Bagian kosong tidak ditampilkan di CV.</p>}
      {items.map((it, indeks) => (
        <div key={it.id} className={`mt-3 rounded-lg border p-3 ${riwayatContoh(it) ? 'border-amber-400 bg-amber-50' : 'border-slate-200'}`}>
          {riwayatContoh(it) && <p className="mb-2 text-xs font-semibold text-amber-900">Ini masih CONTOH (fiktif). Ganti dengan datamu atau hapus.</p>}
          <div className="grid gap-2 sm:grid-cols-2">
            <Kolom field={`${kunci}:${it.id}:posisi`} label="Posisi / peran" nilai={it.posisi} onChange={(v) => ubahItem(it.id, { posisi: v })} />
            <Kolom field={`${kunci}:${it.id}:tempat`} label={labelTempat} nilai={it.tempat} onChange={(v) => ubahItem(it.id, { tempat: v })} />
          </div>
          <div className="mt-2">
            <KolomPeriode field={`${kunci}:${it.id}:periode`} nilai={it.periode} onChange={(v) => ubahItem(it.id, { periode: v })} />
          </div>
          <KolomButir field={`${kunci}:${it.id}:butir`} nilai={it.butir.join('\n')} onChange={(v) => ubahItem(it.id, { butir: v.split('\n') })} />
          <BarisAksi
            indeks={indeks}
            total={items.length}
            onPindah={(arah) => onChange(pindah(items, indeks, arah))}
            onHapus={() => hapus.item(kunci, it.id, judul)}
          />
        </div>
      ))}
      <button onClick={() => onChange([...items, { id: UID(), posisi: '', tempat: '', periode: '', butir: [''] }])} className={tombolTambah}>
        + Tambah {judul.toLowerCase()}
      </button>
    </Sub>
  );
}

interface PropsSederhana {
  cv: CvData;
  setCv: (c: CvData) => void;
}

function EditorPendidikan({ cv, setCv }: PropsSederhana) {
  const b = BANTUAN_UMUM.pendidikan;
  const hapus = useContext(HapusCtx);
  const ubah = (id: string, bagian: Partial<CvData['pendidikan'][number]>) =>
    setCv({ ...cv, pendidikan: cv.pendidikan.map((p) => (p.id === id ? { ...p, ...bagian } : p)) });
  return (
    <Sub judul="Pendidikan" id="bagian-pendidikan" aksi={<CekSembunyi cv={cv} setCv={setCv} kunci="pendidikan" />}>
      <KotakBantuan judul={b.judul} tips={b.tips} contoh={b.contoh} />
      {cv.pendidikan.map((p, i) => (
        <div key={p.id} className={`mt-3 rounded-lg border p-3 ${pendidikanContoh(p) ? 'border-amber-400 bg-amber-50' : 'border-slate-200'}`}>
          {pendidikanContoh(p) && <p className="mb-2 text-xs font-semibold text-amber-900">Ini masih CONTOH (fiktif). Ganti dengan datamu atau hapus.</p>}
          <div className="grid gap-2 sm:grid-cols-2">
            <Kolom field={`pendidikan:${p.id}:jenjang`} label="Jenjang / jurusan" nilai={p.jenjang} onChange={(v) => ubah(p.id, { jenjang: v })} />
            <Kolom field={`pendidikan:${p.id}:institusi`} label="Sekolah / kampus" nilai={p.institusi} onChange={(v) => ubah(p.id, { institusi: v })} />
            <Kolom field={`pendidikan:${p.id}:tahun`} label="Tahun" nilai={p.tahun} onChange={(v) => ubah(p.id, { tahun: v })} />
            <Kolom field={`pendidikan:${p.id}:detail`} label="Catatan (opsional)" nilai={p.detail} onChange={(v) => ubah(p.id, { detail: v })} />
          </div>
          <BarisAksi
            indeks={i}
            total={cv.pendidikan.length}
            onPindah={(arah) => setCv({ ...cv, pendidikan: pindah(cv.pendidikan, i, arah) })}
            onHapus={() => hapus.item('pendidikan', p.id, 'Pendidikan')}
          />
        </div>
      ))}
      <button onClick={() => setCv({ ...cv, pendidikan: [...cv.pendidikan, { id: UID(), jenjang: '', institusi: '', tahun: '', detail: '' }] })} className={tombolTambah}>
        + Tambah pendidikan
      </button>
    </Sub>
  );
}

function EditorKeterampilan({ cv, setCv }: PropsSederhana) {
  const b = BANTUAN_UMUM.keterampilan;
  const hapus = useContext(HapusCtx);
  const [baru, setBaru] = useState('');
  const profil = ambilProfil(cv.profesiId);
  const adaKurung = (t: string) => /\[[^\]]*\]/.test(t);
  // Mengembalikan true bila berhasil ditambahkan. Teks dengan tanda [ ] harus diedit dulu agar tidak masuk ke CV.
  const tambah = (teks: string): boolean => {
    const bersih = teks.trim();
    if (!bersih || cv.keterampilan.includes(bersih) || adaKurung(bersih)) return false;
    setCv({ ...cv, keterampilan: [...cv.keterampilan, bersih] });
    return true;
  };
  const daftarSaran = profil ? profil.keterampilan : saranKeterampilan(cv.identitas.posisi);
  return (
    <Sub judul="Keterampilan" id="bagian-keterampilan" aksi={<CekSembunyi cv={cv} setCv={setCv} kunci="keterampilan" />}>
      <KotakBantuan judul={b.judul} tips={b.tips} contoh={b.contoh} />
      <div className="mt-2 flex gap-2">
        <input
          value={baru}
          onChange={(e) => setBaru(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (tambah(baru)) setBaru('');
            }
          }}
          placeholder="Ketik keterampilan lalu tekan Tambah"
          className={inputCls + ' mt-0'}
          aria-label="Keterampilan baru"
        />
        <button
          onClick={() => {
            if (tambah(baru)) setBaru('');
          }}
          className="min-h-[44px] rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white"
        >
          Tambah
        </button>
      </div>
      <ul className="mt-2 space-y-1.5">
        {cv.keterampilan.map((k, i) => (
          <li key={k + i} className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2 py-1 text-sm">
            <span className="flex-1">{k}</span>
            <button onClick={() => setCv({ ...cv, keterampilan: pindah(cv.keterampilan, i, -1) })} disabled={i === 0} className={tombolKecil} aria-label={`Naikkan ${k}`}>
              ↑
            </button>
            <button onClick={() => setCv({ ...cv, keterampilan: pindah(cv.keterampilan, i, 1) })} disabled={i === cv.keterampilan.length - 1} className={tombolKecil} aria-label={`Turunkan ${k}`}>
              ↓
            </button>
            <button onClick={() => hapus.keterampilan(i)} className="min-h-[40px] min-w-[40px] rounded border border-red-200 text-red-600 hover:bg-red-50" aria-label={`Hapus ${k}`}>
              ✕
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-slate-500">Saran (tambahkan hanya yang benar-benar kamu kuasai):</span>
        {daftarSaran
          .filter((s) => !cv.keterampilan.includes(s))
          .map((saran) => (
            <button key={saran} onClick={() => (adaKurung(saran) ? setBaru(saran) : tambah(saran))} className="min-h-[40px] rounded-full bg-slate-100 px-3 text-xs text-slate-600 hover:bg-brand-soft hover:text-brand-dark">
              + {saran}
            </button>
          ))}
      </div>
    </Sub>
  );
}

function EditorSertifikasi({ cv, setCv }: PropsSederhana) {
  const b = BANTUAN_UMUM.sertifikasi;
  const hapus = useContext(HapusCtx);
  const ubah = (id: string, bagian: Partial<CvData['sertifikasi'][number]>) =>
    setCv({ ...cv, sertifikasi: cv.sertifikasi.map((c) => (c.id === id ? { ...c, ...bagian } : c)) });
  return (
    <Sub judul="Sertifikasi & pelatihan" id="bagian-sertifikasi" lipat jumlah={cv.sertifikasi.length} aksi={<CekSembunyi cv={cv} setCv={setCv} kunci="sertifikasi" />}>
      <KotakBantuan judul={b.judul} tips={b.tips} />
      {cv.sertifikasi.map((c, i) => (
        <div key={c.id} className={`mt-3 rounded-lg border p-3 ${sertifikasiContoh(c) ? 'border-amber-400 bg-amber-50' : 'border-slate-200'}`}>
          {sertifikasiContoh(c) && <p className="mb-2 text-xs font-semibold text-amber-900">Ini masih CONTOH (fiktif). Ganti dengan datamu atau hapus.</p>}
          <div className="grid gap-2 sm:grid-cols-3">
            <Kolom field={`sertifikasi:${c.id}:nama`} label="Nama" nilai={c.nama} onChange={(v) => ubah(c.id, { nama: v })} />
            <Kolom field={`sertifikasi:${c.id}:penerbit`} label="Penyelenggara" nilai={c.penerbit} onChange={(v) => ubah(c.id, { penerbit: v })} />
            <Kolom field={`sertifikasi:${c.id}:tahun`} label="Tahun" nilai={c.tahun} onChange={(v) => ubah(c.id, { tahun: v })} />
          </div>
          <BarisAksi
            indeks={i}
            total={cv.sertifikasi.length}
            onPindah={(arah) => setCv({ ...cv, sertifikasi: pindah(cv.sertifikasi, i, arah) })}
            onHapus={() => hapus.item('sertifikasi', c.id, 'Sertifikasi')}
          />
        </div>
      ))}
      <button onClick={() => setCv({ ...cv, sertifikasi: [...cv.sertifikasi, { id: UID(), nama: '', penerbit: '', tahun: '' }] })} className={tombolTambah}>
        + Tambah sertifikasi
      </button>
    </Sub>
  );
}

function EditorBahasa({ cv, setCv }: PropsSederhana) {
  const b = BANTUAN_UMUM.bahasa;
  const hapus = useContext(HapusCtx);
  const ubah = (id: string, bagian: Partial<CvData['bahasa'][number]>) =>
    setCv({ ...cv, bahasa: cv.bahasa.map((x) => (x.id === id ? { ...x, ...bagian } : x)) });
  return (
    <Sub judul="Bahasa" id="bagian-bahasa" lipat jumlah={cv.bahasa.length} aksi={<CekSembunyi cv={cv} setCv={setCv} kunci="bahasa" />}>
      <KotakBantuan judul={b.judul} tips={b.tips} />
      {cv.bahasa.map((x, i) => (
        <div key={x.id} className="mt-3 rounded-lg border border-slate-200 p-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <Kolom field={`bahasa:${x.id}:nama`} label="Bahasa" nilai={x.nama} onChange={(v) => ubah(x.id, { nama: v })} />
            <Kolom field={`bahasa:${x.id}:level`} label="Tingkat" nilai={x.level} onChange={(v) => ubah(x.id, { level: v })} placeholder="mis. Aktif, Pasif" />
          </div>
          <BarisAksi
            indeks={i}
            total={cv.bahasa.length}
            onPindah={(arah) => setCv({ ...cv, bahasa: pindah(cv.bahasa, i, arah) })}
            onHapus={() => hapus.item('bahasa', x.id, 'Bahasa')}
          />
        </div>
      ))}
      <button onClick={() => setCv({ ...cv, bahasa: [...cv.bahasa, { id: UID(), nama: '', level: '' }] })} className={tombolTambah}>
        + Tambah bahasa
      </button>
    </Sub>
  );
}
