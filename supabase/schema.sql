-- Jalankan SQL ini di Supabase SQL Editor untuk mengaktifkan penyimpanan permanen BOENDA MOELIA RESORT.

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  invoice_number text unique not null,
  villa_id text not null,
  villa_name text not null,
  price_per_night bigint not null,
  nights integer not null,
  weekday_nights integer not null default 0,
  weekend_nights integer not null default 0,
  guests integer not null,
  check_in_date date not null,
  check_out_date date not null,
  room_total bigint not null default 0,
  addons_total bigint not null default 0,
  addons jsonb not null default '[]'::jsonb,
  amount bigint not null,
  customer jsonb not null,
  status text not null default 'PENDING' check (status in ('PENDING', 'PAID', 'FAILED')),
  mode text not null default 'mock',
  payment_method text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists idx_bookings_invoice_number on public.bookings (invoice_number);
create index if not exists idx_bookings_villa_status on public.bookings (villa_id, status);
