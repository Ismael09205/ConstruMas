-- The listings SELECT policy queried conversations while the conversations INSERT
-- policy queried listings, which Postgres rejects as infinite recursion.
-- The buyer check moves into a SECURITY DEFINER helper in the unexposed private
-- schema; it only ever answers for the calling user (auth.uid()).

create function private.is_buyer_of_listing(target_listing_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversations c
    where c.listing_id = target_listing_id
      and c.buyer_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_buyer_of_listing(uuid) from public, anon;
grant execute on function private.is_buyer_of_listing(uuid) to authenticated;

drop policy "active listings, own listings and chatted listings are readable" on public.listings;

create policy "active listings, own listings and chatted listings are readable"
  on public.listings for select to authenticated
  using (
    status = 'active'
    or vendor_id = (select auth.uid())
    or private.is_buyer_of_listing(id)
  );
