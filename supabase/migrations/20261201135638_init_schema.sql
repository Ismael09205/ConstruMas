-- RemanenteObra: initial schema (profiles, listings, conversations, messages, storage).
-- Authorization never reads user_metadata: the role is copied once into public.profiles
-- at sign-up and cannot be updated afterwards (no UPDATE grant on the role column).

create schema if not exists private;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  role text not null check (role in ('vendor', 'customer')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

create policy "profiles are readable by signed-in users"
  on public.profiles for select to authenticated
  using (true);

create policy "users update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Usuario'),
    new.raw_user_meta_data ->> 'role'
  );
  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.has_role(required_role text)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = required_role
  );
$$;

grant execute on function private.has_role(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Listings
-- ---------------------------------------------------------------------------
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  description text not null check (char_length(description) <= 2000),
  category text not null check (category in (
    'tiles', 'electrical', 'drywall', 'paint', 'plumbing', 'tools', 'finishes', 'other'
  )),
  quantity numeric(12, 2) not null check (quantity > 0),
  unit text not null check (unit in ('unit', 'box', 'm2', 'm', 'roll', 'gallon', 'kg')),
  condition text not null check (condition in ('new_sealed', 'new_opened', 'used_good')),
  price_usd numeric(12, 2) not null check (price_usd >= 0),
  location text not null check (char_length(location) between 2 and 120),
  photo_paths text[] not null default '{}' check (cardinality(photo_paths) <= 2),
  status text not null default 'active' check (status in ('active', 'paused', 'sold')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index listings_vendor_id_idx on public.listings (vendor_id);
create index listings_active_recent_idx on public.listings (created_at desc) where status = 'active';
create index listings_category_idx on public.listings (category);

create function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger listings_touch_updated_at
  before update on public.listings
  for each row execute function private.touch_updated_at();

alter table public.listings enable row level security;

revoke all on public.listings from anon, authenticated;
grant select, insert, update, delete on public.listings to authenticated;

-- ---------------------------------------------------------------------------
-- Conversations (one per buyer and listing)
-- ---------------------------------------------------------------------------
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  buyer_id uuid not null references public.profiles (id) on delete cascade,
  vendor_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (listing_id, buyer_id),
  check (buyer_id <> vendor_id)
);

create index conversations_buyer_id_idx on public.conversations (buyer_id);
create index conversations_vendor_id_idx on public.conversations (vendor_id);

alter table public.conversations enable row level security;

revoke all on public.conversations from anon, authenticated;
grant select, insert on public.conversations to authenticated;

create policy "participants read their conversations"
  on public.conversations for select to authenticated
  using ((select auth.uid()) in (buyer_id, vendor_id));

create policy "customers start conversations on active listings"
  on public.conversations for insert to authenticated
  with check (
    buyer_id = (select auth.uid())
    and (select private.has_role('customer'))
    and exists (
      select 1 from public.listings l
      where l.id = listing_id
        and l.vendor_id = conversations.vendor_id
        and l.status = 'active'
    )
  );

-- Listing policies are declared after conversations because buyers keep
-- seeing a listing they already talk about, even when it is paused or sold.
create policy "active listings, own listings and chatted listings are readable"
  on public.listings for select to authenticated
  using (
    status = 'active'
    or vendor_id = (select auth.uid())
    or exists (
      select 1 from public.conversations c
      where c.listing_id = listings.id and c.buyer_id = (select auth.uid())
    )
  );

create policy "vendors create their own listings"
  on public.listings for insert to authenticated
  with check (vendor_id = (select auth.uid()) and (select private.has_role('vendor')));

create policy "vendors update their own listings"
  on public.listings for update to authenticated
  using (vendor_id = (select auth.uid()))
  with check (vendor_id = (select auth.uid()));

create policy "vendors delete their own listings"
  on public.listings for delete to authenticated
  using (vendor_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Messages
-- ---------------------------------------------------------------------------
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index messages_conversation_created_idx on public.messages (conversation_id, created_at);
create index messages_sender_id_idx on public.messages (sender_id);

alter table public.messages enable row level security;

revoke all on public.messages from anon, authenticated;
grant select, insert on public.messages to authenticated;

create policy "participants read messages"
  on public.messages for select to authenticated
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (select auth.uid()) in (c.buyer_id, c.vendor_id)
    )
  );

create policy "participants send messages as themselves"
  on public.messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (select auth.uid()) in (c.buyer_id, c.vendor_id)
    )
  );

alter publication supabase_realtime add table public.messages;

-- ---------------------------------------------------------------------------
-- Storage: listing photos (public read, vendors write only inside their folder)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-photos', 'listing-photos', true, 2097152, array['image/jpeg']);

create policy "vendors upload photos to their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select private.has_role('vendor'))
  );

create policy "vendors read their own photo objects"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "vendors delete their own photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
