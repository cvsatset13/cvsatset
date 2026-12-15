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

create index if not exists pesanan_dibuat_idx on pesanan (dibuat desc);

create table if not exists event (
  id bigint generated always as identity primary key,
  nama text not null,
  waktu timestamptz not null default now()
);

-- Kunci akses: RLS aktif TANPA policy, sehingga anon key tidak bisa membaca/menulis apa pun.
-- Server memakai service role key (melewati RLS); kunci itu tidak pernah dikirim ke browser.
alter table pesanan enable row level security;
alter table event enable row level security;
revoke all on pesanan from anon, authenticated;
revoke all on event from anon, authenticated;
