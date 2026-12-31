-- Skema Supabase untuk transaksi anonim CVSatSet (BUKAN penyimpanan isi CV).
-- Jalankan di Supabase: SQL Editor -> New query -> tempel -> Run. Aman dijalankan berulang kali.

create table if not exists pesanan (
  id text primary key,
  paket text not null,
  jumlah bigint not null,
  status text not null,
  penyedia text not null,
  dibuat timestamptz not null,
  kedaluwarsa timestamptz not null,
  diperbarui timestamptz not null
);

-- Catatan pembeli (mis. nama pengirim) untuk memudahkan admin mencocokkan pembayaran manual.
alter table pesanan add column if not exists catatan text not null default '';

-- Penyedia gateway (iPaymu, QRIS dinamis). Pesanan manual/simulasi membiarkan kolom ini kosong.
--   metode      : jenis pembayaran, mis. 'qris'
--   ref_gateway : TransactionId gateway untuk percobaan QR terbaru (unik)
--   info_bayar  : data untuk ditampilkan ke pembeli (isi QR, tautan, batas waktu)
--   percobaan   : berapa kali QR dibuat untuk pesanan ini (QRIS dinamis hanya hidup beberapa menit, jadi dibuat ulang)
alter table pesanan add column if not exists metode text not null default '';
alter table pesanan add column if not exists ref_gateway text;
alter table pesanan add column if not exists info_bayar jsonb;
alter table pesanan add column if not exists percobaan integer not null default 0;
create unique index if not exists pesanan_ref_gateway_uq on pesanan (ref_gateway) where ref_gateway is not null;

create index if not exists pesanan_dibuat_idx on pesanan (dibuat desc);

create table if not exists event (
  id bigint generated always as identity primary key,
  nama text not null,
  waktu timestamptz not null default now()
);

-- Label sumber kunjungan dari tautan berparameter utm (mis. 'tiktok/video1'). Kosong = tanpa label.
alter table event add column if not exists sumber text not null default '';

-- Corong 7 hari terakhir per sumber (jalankan sendiri di SQL Editor). Angka = jumlah peristiwa, bukan jumlah orang.
--   select coalesce(nullif(sumber, ''), '(tanpa label)') as sumber, nama, count(*)
--   from event where waktu > now() - interval '7 days'
--   group by 1, 2 order by 1, 3 desc;

-- Kunci akses: RLS aktif TANPA policy, sehingga anon key tidak bisa membaca/menulis apa pun.
-- Server memakai service role key (melewati RLS); kunci itu tidak pernah dikirim ke browser.
alter table pesanan enable row level security;
alter table event enable row level security;
revoke all on pesanan from anon, authenticated;
revoke all on event from anon, authenticated;

-- Project Supabase baru tidak otomatis memberi izin tabel ke service_role untuk tabel yang dibuat lewat SQL Editor
-- (galat 42501 "permission denied for table"). Beri izin seperlunya saja; anon dan authenticated tetap tanpa akses.
grant usage on schema public to service_role;
grant select, insert, update on public.pesanan to service_role;
grant select, insert on public.event to service_role;
grant usage, select on all sequences in schema public to service_role;
