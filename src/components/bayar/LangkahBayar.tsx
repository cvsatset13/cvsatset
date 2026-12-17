// Penunjuk langkah halaman pembayaran: 1 Pesan, 2 Bayar, 3 Selesai.
const LANGKAH = ['Buat pesanan', 'Bayar QRIS', 'Unduh'] as const;

export default function LangkahBayar({ tahap }: { tahap: 1 | 2 | 3 }) {
  return (
    <ol className="mt-4 flex items-center gap-2" aria-label="Langkah pembayaran">
      {LANGKAH.map((nama, i) => {
        const no = i + 1;
        const selesai = no < tahap || tahap === 3;
        const aktif = no === tahap && tahap !== 3;
        return (
          <li key={nama} className="flex flex-1 items-center gap-2" aria-current={aktif ? 'step' : undefined}>
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                selesai ? 'bg-brand text-white' : aktif ? 'border-2 border-brand text-brand' : 'border border-slate-300 text-slate-400'
              }`}
            >
              {selesai ? '✓' : no}
            </span>
            <span className={`text-xs ${aktif ? 'font-semibold text-navy-900' : selesai ? 'text-slate-700' : 'text-slate-400'}`}>{nama}</span>
            {no < LANGKAH.length && <span className={`h-px flex-1 ${selesai ? 'bg-brand' : 'bg-slate-200'}`} aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
