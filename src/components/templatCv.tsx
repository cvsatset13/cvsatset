'use client';

import { CvData, BagianKunci } from '@/lib/tipe';

interface RiwayatTampil {
  posisi: string;
  tempat: string;
  periode: string;
  butir: string[];
}

function RiwayatBlok({ judul, items }: { judul: string; items: RiwayatTampil[] }) {
  if (!items.length) return null;
  return (
    <div className="mb-3">
      <h3 className="border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-wider">{judul}</h3>
      {items.map((it, i) => (
        <div key={i} className="mt-2">
          <div className="flex justify-between text-[11px] font-bold">
            <span>{it.posisi}</span>
            <span className="font-normal text-slate-500">{it.periode}</span>
          </div>
          <div className="text-[10.5px] text-slate-600">{it.tempat}</div>
          <ul className="ml-4 mt-0.5 list-disc text-[10.5px] leading-snug">
            {it.butir.filter(Boolean).map((b, j) => (
              <li key={j}>{b}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

const mapRiwayat = (arr: CvData['pengalaman']): RiwayatTampil[] =>
  arr.map((p) => ({ posisi: p.posisi, tempat: p.tempat, periode: p.periode, butir: p.butir }));

// ===== Template ATS Professional: satu kolom, hitam putih, tanpa foto =====
export function TemplatAts({ cv }: { cv: CvData }) {
  const fb = (k: BagianKunci) => cv.sembunyikan.includes(k);
  const id = cv.identitas;
  const kontak = [id.telepon, id.email, id.kota].filter(Boolean);

  return (
    <div className="px-10 py-8 text-slate-900">
      <h1 className="text-2xl font-bold">{id.nama || 'Nama Anda'}</h1>
      {id.posisi && <p className="text-sm text-slate-700">{id.posisi}</p>}
      {kontak.length > 0 && <p className="mt-0.5 text-[10.5px] text-slate-500">{kontak.join('  |  ')}</p>}
      {cv.ringkasan && !fb('ringkasan') && (
        <div className="mt-3">
          <h3 className="border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-wider">Ringkasan</h3>
          <p className="mt-1 text-[10.5px] leading-snug">{cv.ringkasan}</p>
        </div>
      )}
      {!fb('pengalaman') && <RiwayatBlok judul="Pengalaman Kerja" items={mapRiwayat(cv.pengalaman)} />}
      {!fb('magang') && <RiwayatBlok judul="Magang / Praktik Kerja" items={mapRiwayat(cv.magang)} />}
      {!fb('organisasi') && <RiwayatBlok judul="Organisasi & Kepanitiaan" items={mapRiwayat(cv.organisasi)} />}
      {!fb('proyek') && <RiwayatBlok judul="Proyek" items={mapRiwayat(cv.proyek)} />}
      {!fb('pendidikan') && cv.pendidikan.length > 0 && (
        <div className="mb-3">
          <h3 className="border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-wider">Pendidikan</h3>
          {cv.pendidikan.map((p) => (
            <div key={p.id} className="mt-2">
              <div className="flex justify-between text-[11px] font-bold">
                <span>{p.jenjang}</span>
                <span className="font-normal text-slate-500">{p.tahun}</span>
              </div>
              <div className="text-[10.5px] text-slate-600">
                {p.institusi}
                {p.detail ? ` — ${p.detail}` : ''}
              </div>
            </div>
          ))}
        </div>
      )}
      {!fb('keterampilan') && cv.keterampilan.length > 0 && (
        <div className="mb-3">
          <h3 className="border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-wider">Keterampilan</h3>
          <p className="mt-1 text-[10.5px]">{cv.keterampilan.join(', ')}</p>
        </div>
      )}
      {!fb('sertifikasi') && cv.sertifikasi.length > 0 && (
        <div className="mb-3">
          <h3 className="border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-wider">Sertifikasi & Pelatihan</h3>
          {cv.sertifikasi.map((c) => (
            <p key={c.id} className="mt-1 text-[10.5px]">
              <span className="font-bold">{c.nama}</span>
              {c.penerbit ? ` — ${c.penerbit}` : ''}
              {c.tahun ? ` (${c.tahun})` : ''}
            </p>
          ))}
        </div>
      )}
      {!fb('bahasa') && cv.bahasa.length > 0 && (
        <div>
          <h3 className="border-b border-slate-400 pb-0.5 text-[11px] font-bold uppercase tracking-wider">Bahasa</h3>
          {cv.bahasa.map((b) => (
            <p key={b.id} className="mt-1 text-[10.5px]">
              {b.nama} — {b.level}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
// ===== Template Modern Professional: dua kolom, sidebar navy, foto opsional =====
export function TemplatModern({ cv }: { cv: CvData }) {
  const fb = (k: BagianKunci) => cv.sembunyikan.includes(k);
  const id = cv.identitas;

  return (
    <div className="flex min-h-full text-slate-900">
      <div className="w-[250px] shrink-0 bg-navy-900 px-5 py-8 text-white">
        {id.foto ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={id.foto} alt="Foto profil" className="mx-auto mb-4 h-28 w-28 rounded-full object-cover" />
        ) : null}
        <h1 className="text-xl font-bold leading-tight">{id.nama || 'Nama Anda'}</h1>
        {id.posisi && <p className="mt-1 text-xs text-brand-soft">{id.posisi}</p>}
        <div className="mt-4 space-y-1 text-[10px] text-slate-200">
          {id.telepon && <p>{id.telepon}</p>}
          {id.email && <p className="break-all">{id.email}</p>}
          {id.kota && <p>{id.kota}</p>}
        </div>
        {!fb('keterampilan') && cv.keterampilan.length > 0 && (
          <div className="mt-5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-brand-soft">Keterampilan</h3>
            <ul className="mt-1.5 space-y-1 text-[10.5px] text-slate-100">
              {cv.keterampilan.map((k, i) => (
                <li key={i}>• {k}</li>
              ))}
            </ul>
          </div>
        )}
        {!fb('bahasa') && cv.bahasa.length > 0 && (
          <div className="mt-5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-brand-soft">Bahasa</h3>
            {cv.bahasa.map((b) => (
              <p key={b.id} className="mt-1 text-[10.5px] text-slate-100">
                {b.nama} — {b.level}
              </p>
            ))}
          </div>
        )}
      </div>
      <div className="flex-1 px-6 py-8">
        {cv.ringkasan && !fb('ringkasan') && (
          <div className="mb-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">Ringkasan</h3>
            <p className="mt-1 text-[10.5px] leading-snug">{cv.ringkasan}</p>
          </div>
        )}
        {!fb('pengalaman') && <RiwayatBlok judul="Pengalaman Kerja" items={mapRiwayat(cv.pengalaman)} />}
        {!fb('magang') && <RiwayatBlok judul="Magang" items={mapRiwayat(cv.magang)} />}
        {!fb('organisasi') && <RiwayatBlok judul="Organisasi" items={mapRiwayat(cv.organisasi)} />}
        {!fb('proyek') && <RiwayatBlok judul="Proyek" items={mapRiwayat(cv.proyek)} />}
        {!fb('pendidikan') && cv.pendidikan.length > 0 && (
          <div className="mb-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">Pendidikan</h3>
            {cv.pendidikan.map((p) => (
              <div key={p.id} className="mt-2">
                <div className="flex justify-between text-[11px] font-bold">
                  <span>{p.jenjang}</span>
                  <span className="font-normal text-slate-500">{p.tahun}</span>
                </div>
                <div className="text-[10.5px] text-slate-600">{p.institusi}</div>
              </div>
            ))}
          </div>
        )}
        {!fb('sertifikasi') && cv.sertifikasi.length > 0 && (
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">Sertifikasi</h3>
            {cv.sertifikasi.map((c) => (
              <p key={c.id} className="mt-1 text-[10.5px]">
                {c.nama}
                {c.penerbit ? ` — ${c.penerbit}` : ''}
                {c.tahun ? ` (${c.tahun})` : ''}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


// ===== Template Creative Professional: header hangat emerald/terracotta =====
export function TemplatCreative({ cv }: { cv: CvData }) {
  const fb = (k: BagianKunci) => cv.sembunyikan.includes(k);
  const id = cv.identitas;

  return (
    <div className="text-slate-900">
      <div className="bg-terra-soft px-10 py-7">
        <div className="flex items-center gap-4">
          {id.foto ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={id.foto} alt="Foto profil" className="h-20 w-20 rounded-full border-4 border-terra object-cover" />
          ) : null}
          <div>
            <h1 className="text-2xl font-extrabold text-terra-dark">{id.nama || 'Nama Anda'}</h1>
            {id.posisi && <p className="mt-0.5 text-sm font-semibold text-terra">{id.posisi}</p>}
            <p className="mt-1 text-[10px] text-slate-600">{[id.telepon, id.email, id.kota].filter(Boolean).join('  |  ')}</p>
          </div>
        </div>
      </div>
      <div className="px-10 py-6">
        {cv.ringkasan && !fb('ringkasan') && (
          <div className="mb-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-terra">Tentang Saya</h3>
            <p className="mt-1 text-[10.5px] leading-snug">{cv.ringkasan}</p>
          </div>
        )}
        {!fb('pengalaman') && <RiwayatBlok judul="Pengalaman Kerja" items={mapRiwayat(cv.pengalaman)} />}
        {!fb('magang') && <RiwayatBlok judul="Magang" items={mapRiwayat(cv.magang)} />}
        {!fb('organisasi') && <RiwayatBlok judul="Organisasi" items={mapRiwayat(cv.organisasi)} />}
        {!fb('proyek') && <RiwayatBlok judul="Proyek" items={mapRiwayat(cv.proyek)} />}
        <div className="flex flex-wrap gap-4">
          {!fb('pendidikan') && cv.pendidikan.length > 0 && (
            <div className="mb-3 min-w-[45%] flex-1">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-terra">Pendidikan</h3>
              {cv.pendidikan.map((p) => (
                <p key={p.id} className="mt-1 text-[10.5px]">
                  <span className="font-bold">{p.jenjang}</span> — {p.institusi} ({p.tahun})
                </p>
              ))}
            </div>
          )}
          {!fb('keterampilan') && cv.keterampilan.length > 0 && (
            <div className="mb-3 min-w-[45%] flex-1">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-terra">Keterampilan</h3>
              <ul className="mt-1 space-y-0.5 text-[10.5px]">
                {cv.keterampilan.map((k, i) => (
                  <li key={i}>• {k}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {!fb('sertifikasi') && cv.sertifikasi.length > 0 && (
          <div className="mb-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-terra">Sertifikasi</h3>
            {cv.sertifikasi.map((c) => (
              <p key={c.id} className="mt-1 text-[10.5px]">
                {c.nama}
                {c.penerbit ? ` — ${c.penerbit}` : ''}
                {c.tahun ? ` (${c.tahun})` : ''}
              </p>
            ))}
          </div>
        )}
        {!fb('bahasa') && cv.bahasa.length > 0 && (
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-terra">Bahasa</h3>
            <p className="mt-1 text-[10.5px]">{cv.bahasa.map((b) => `${b.nama} (${b.level})`).join(', ')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
