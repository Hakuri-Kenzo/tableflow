-- TableFlow database. Run once in the Supabase SQL editor, then run seed.sql.

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

-- Who counts as staff. Security definer lets policies read the staff table
-- without exposing it to visitors.
create function public.is_staff() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staff where user_id = (select auth.uid())) $$;

alter table public.staff enable row level security;  -- no policies: unreachable through the API
grant execute on function public.is_staff() to anon, authenticated;

create extension if not exists btree_gist with schema extensions;

create table public.restaurant_tables (
  id text primary key,
  zone text not null check (zone in ('Terrace', 'Dining room', 'Bar')),
  seats smallint not null check (seats between 1 and 30)
);

create table public.menu_items (
  id text primary key,
  name text not null check (char_length(name) between 2 and 120),
  section text not null check (section in ('Small plates', 'Pasta', 'From the grill', 'Dessert', 'Drinks')),
  price integer not null check (price > 0),  -- US cents
  description text not null,
  image text,
  tags text[] not null default '{}',
  available boolean not null default true,
  position integer not null default 0
);

create table public.reservations (
  id text primary key check (id ~ '^[A-Z0-9]{6,8}$'),
  table_id text not null references public.restaurant_tables (id),
  date date not null check (extract(isodow from date) <> 1),  -- closed on Mondays
  time text not null check (time ~ '^([01][0-9]|2[0-3]):(00|30)$'),
  guests smallint not null check (guests > 0),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  phone text not null check (char_length(phone) between 7 and 30),
  notes text not null default '' check (char_length(notes) <= 300),
  status text not null default 'Confirmed' check (status in ('Confirmed', 'Seated', 'Finished', 'Cancelled', 'No-show')),
  created_at timestamptz not null default now(),
  -- Minutes since midnight on a running day count, so overlaps are simple ranges.
  held int8range generated always as (int8range(
    (date - date '2000-01-01')::bigint * 1440 + split_part(time, ':', 1)::int * 60 + split_part(time, ':', 2)::int,
    (date - date '2000-01-01')::bigint * 1440 + split_part(time, ':', 1)::int * 60 + split_part(time, ':', 2)::int + 120
  )) stored,
  -- The database itself refuses two live bookings on one table within two hours.
  constraint no_double_booking exclude using gist (table_id with =, held with &&) where (status in ('Confirmed', 'Seated'))
);
create index reservations_by_date on public.reservations (date, time);

alter table public.restaurant_tables enable row level security;
alter table public.menu_items enable row level security;
alter table public.reservations enable row level security;

create policy "Anyone sees tables" on public.restaurant_tables for select using (true);
create policy "Anyone reads the menu" on public.menu_items for select using (true);
create policy "Staff add dishes" on public.menu_items for insert to authenticated with check (public.is_staff());
create policy "Staff edit dishes" on public.menu_items for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "Staff delete dishes" on public.menu_items for delete to authenticated using (public.is_staff());
create policy "Staff read reservations" on public.reservations for select to authenticated using (public.is_staff());
create policy "Staff edit reservations" on public.reservations for update to authenticated using (public.is_staff()) with check (public.is_staff());

grant select on public.restaurant_tables, public.menu_items to anon, authenticated;
grant insert, update, delete on public.menu_items to authenticated;
grant select, update on public.reservations to authenticated;

-- Guests never read the reservations table. These four functions are all they can do.

create function public.taken_tables(p_date date)
returns table (table_id text, "time" text)
language sql stable security definer set search_path = ''
as $$ select r.table_id, r.time from public.reservations r where r.date = p_date and r.status in ('Confirmed', 'Seated') $$;

create function public.book_table(p_table text, p_date date, p_time text, p_guests integer, p_name text, p_email text, p_phone text, p_notes text)
returns public.reservations
language plpgsql security definer set search_path = ''
as $$
declare
  letters constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text := '';
  bytes bytea := extensions.gen_random_bytes(6);
  seats_here integer;
  made public.reservations;
begin
  if p_date < current_date - 1 or p_date > current_date + 61 then raise exception 'Choose a date within the next 60 days.'; end if;
  if not (p_time between '12:00' and '14:00' or p_time between '18:00' and '21:30') then raise exception 'Choose one of the listed times.'; end if;
  select seats into seats_here from public.restaurant_tables where id = p_table;
  if seats_here is null then raise exception 'Choose a table from the plan.'; end if;
  if p_guests < 1 or p_guests > seats_here then raise exception 'Table % seats up to %.', p_table, seats_here; end if;
  for i in 0..5 loop code := code || substr(letters, 1 + get_byte(bytes, i) % 32, 1); end loop;
  insert into public.reservations (id, table_id, date, time, guests, name, email, phone, notes)
  values (code, p_table, p_date, p_time, p_guests, trim(p_name), lower(trim(p_email)), trim(p_phone), coalesce(trim(p_notes), ''))
  returning * into made;
  return made;
exception when exclusion_violation then
  raise exception 'That table has just been taken. Choose another table or time.';
end $$;

create function public.find_booking(p_code text, p_email text)
returns setof public.reservations
language sql stable security definer set search_path = ''
as $$ select * from public.reservations where id = upper(trim(p_code)) and lower(email) = lower(trim(p_email)) $$;

create function public.cancel_booking(p_code text, p_email text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.reservations set status = 'Cancelled'
  where id = upper(trim(p_code)) and lower(email) = lower(trim(p_email)) and status = 'Confirmed';
  if not found then raise exception 'This booking can no longer be cancelled online.'; end if;
end $$;

revoke execute on function public.taken_tables(date), public.find_booking(text, text), public.cancel_booking(text, text),
  public.book_table(text, date, text, integer, text, text, text, text) from public;
grant execute on function public.taken_tables(date), public.find_booking(text, text), public.cancel_booking(text, text),
  public.book_table(text, date, text, integer, text, text, text, text) to anon, authenticated;
