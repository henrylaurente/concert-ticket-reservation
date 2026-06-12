-- PostgreSQL Schema for Concert Ticket Reservation System (Supabase)

-- 1. ENUMS & TYPE DEFINITIONS
create type public.user_role as enum ('customer', 'admin');
create type public.concert_status as enum ('draft', 'published', 'cancelled', 'completed');
create type public.booking_status as enum ('pending', 'confirmed', 'cancelled', 'expired');
create type public.seat_category as enum ('vip', 'premium', 'standard');
create type public.ticket_status as enum ('valid', 'used', 'refunded');

-- 2. TABLES

-- Profiles (Linked to Supabase Auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  avatar_url text,
  role public.user_role default 'customer'::public.user_role not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Venues
create table public.venues (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  address text not null,
  city text not null,
  state text not null,
  capacity integer not null,
  layout_config jsonb, -- Dynamic row/seat layouts
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Artists
create table public.artists (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  bio text,
  genre text,
  image_url text,
  social_links jsonb, -- e.g., {"spotify": "...", "instagram": "..."}
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Concerts
create table public.concerts (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  date timestamp with time zone not null,
  artist_id uuid references public.artists(id) on delete cascade not null,
  venue_id uuid references public.venues(id) on delete cascade not null,
  status public.concert_status default 'published'::public.concert_status not null,
  banner_url text,
  category text not null, -- Rock, Pop, Jazz, Classical, Hip-Hop, EDM
  price_tiers jsonb not null, -- {"vip": 150, "premium": 95, "standard": 45}
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Seats (Dynamic seat structure mapping to Venues)
create table public.seats (
  id uuid default gen_random_uuid() primary key,
  venue_id uuid references public.venues(id) on delete cascade not null,
  section text not null,
  row_num text not null,
  seat_num integer not null,
  category public.seat_category not null,
  unique(venue_id, section, row_num, seat_num)
);

-- Bookings (Supports holding/locking seats)
create table public.bookings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  concert_id uuid references public.concerts(id) on delete cascade not null,
  status public.booking_status default 'pending'::public.booking_status not null,
  total_price numeric(10, 2) not null,
  expires_at timestamp with time zone not null, -- If status is pending, expires after 10m
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tickets
create table public.tickets (
  id uuid default gen_random_uuid() primary key,
  booking_id uuid references public.bookings(id) on delete cascade not null,
  seat_id uuid references public.seats(id) on delete cascade not null,
  price numeric(10, 2) not null,
  qr_code text unique not null,
  status public.ticket_status default 'valid'::public.ticket_status not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(booking_id, seat_id)
);

-- Payments
create table public.payments (
  id uuid default gen_random_uuid() primary key,
  booking_id uuid references public.bookings(id) on delete cascade not null,
  amount numeric(10, 2) not null,
  status text not null check (status in ('pending', 'completed', 'failed', 'refunded')),
  payment_method text not null,
  transaction_id text unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. TRIGGERS & PL/PGSQL FUNCTIONS

-- Automatically create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Concert Fan'),
    new.raw_user_meta_data->>'avatar_url',
    'customer'::public.user_role
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper function to release expired seat locks
create or replace function public.cleanup_expired_bookings()
returns void as $$
begin
  update public.bookings
  set status = 'expired'::public.booking_status
  where status = 'pending'::public.booking_status
    and expires_at < now();
end;
$$ language plpgsql security definer;

-- 4. ROW LEVEL SECURITY (RLS) POLICIES
alter table public.profiles enable row level security;
alter table public.venues enable row level security;
alter table public.artists enable row level security;
alter table public.concerts enable row level security;
alter table public.seats enable row level security;
alter table public.bookings enable row level security;
alter table public.tickets enable row level security;
alter table public.payments enable row level security;

-- Profiles: Users can read all profiles, but edit only their own. Admins can do anything.
create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);

create policy "Users can update their own profile." on public.profiles
  for update using (auth.uid() = id);

-- Venues: Viewable by anyone, writeable by admins.
create policy "Venues are viewable by everyone." on public.venues
  for select using (true);

create policy "Venues are manageable by admins only." on public.venues
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'::public.user_role)
  );

-- Artists: Viewable by anyone, writeable by admins.
create policy "Artists are viewable by everyone." on public.artists
  for select using (true);

create policy "Artists are manageable by admins only." on public.artists
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'::public.user_role)
  );

-- Concerts: Customers can view published concerts. Admins can manage all.
create policy "Concerts are viewable by everyone." on public.concerts
  for select using (status = 'published'::public.concert_status or exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'::public.user_role
  ));

create policy "Concerts are manageable by admins only." on public.concerts
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'::public.user_role)
  );

-- Seats: Viewable by anyone. Admins can manage.
create policy "Seats are viewable by everyone." on public.seats
  for select using (true);

create policy "Seats are manageable by admins only." on public.seats
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'::public.user_role)
  );

-- Bookings: Customers can view & edit their own. Admins can view/manage all.
create policy "Users can view their own bookings." on public.bookings
  for select using (
    auth.uid() = user_id or exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'::public.user_role
    )
  );

create policy "Users can insert their own bookings." on public.bookings
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own bookings." on public.bookings
  for update using (
    auth.uid() = user_id or exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'::public.user_role
    )
  );

-- Tickets: Users can view their own tickets. Admins can view/manage all.
create policy "Users can view their own tickets." on public.tickets
  for select using (
    exists (
      select 1 from public.bookings
      where bookings.id = tickets.booking_id and bookings.user_id = auth.uid()
    ) or exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'::public.user_role
    )
  );

create policy "Admins can manage all tickets." on public.tickets
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'::public.user_role)
  );
