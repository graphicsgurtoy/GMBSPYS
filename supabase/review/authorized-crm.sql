-- Reviewed proposal; apply ONLY after backing up and checking 0004 on staging.
-- No deletion or ownership reassignment. Existing records are unchanged.
begin;
alter table public.leads add column if not exists contact_person text;
alter table public.leads add column if not exists priority text default 'normal';
alter table public.leads add column if not exists follow_up_date date;
alter table public.leads add column if not exists updated_at timestamptz default now();
grant select,insert,update on public.businesses,public.searches,public.leads to authenticated;
-- No anonymous access on base CRM tables. 0004 restrictive owner policies remain required.
revoke all on public.businesses,public.searches,public.leads from anon;
create or replace function public.gmbspys_import_businesses(records jsonb)
returns integer language plpgsql security invoker set search_path = '' as $$
declare u uuid := auth.uid(); item jsonb; n integer := 0; nm text; r numeric; rc integer;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if jsonb_typeof(records) is distinct from 'array' then raise exception 'Expected an array'; end if;
 if jsonb_array_length(records)>100 then raise exception 'Maximum 100 rows per batch'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,0));
 for item in select value from jsonb_array_elements(records) loop
  nm:=left(trim(coalesce(item->>'business_name','')),2000);
  if nm='' then raise exception 'Business name required'; end if;
  if coalesce(item->>'source','authorized_import') not in ('authorized_import','manual','licensed_provider') then raise exception 'Unsupported source'; end if;
  r:=nullif(item->>'rating','')::numeric; rc:=nullif(item->>'review_count','')::integer;
  if r<0 or r>5 or rc<0 then raise exception 'Invalid rating or review count'; end if;
  if not exists(select 1 from public.businesses b where b.user_id=u and lower(trim(b.business_name))=lower(nm)
      and lower(trim(coalesce(b.address,'')))=lower(trim(coalesce(item->>'address','')))
      and lower(trim(coalesce(b.city,'')))=lower(trim(coalesce(item->>'city','')))
      and trim(coalesce(b.phone,''))=trim(coalesce(item->>'phone',''))
      and lower(trim(coalesce(b.website,'')))=lower(trim(coalesce(item->>'website','')))) then
   insert into public.businesses(user_id,business_name,category,phone,email,website,address,city,state,country,google_maps_url,rating,review_count,source)
   values(u,nm,left(item->>'category',2000),left(item->>'phone',200),left(item->>'email',320),left(item->>'website',2000),left(item->>'address',2000),left(item->>'city',300),left(item->>'state',300),left(item->>'country',300),left(item->>'google_maps_url',2000),r,rc,coalesce(item->>'source','authorized_import'));
   n:=n+1;
  end if;
 end loop;
 return n;
end $$;
revoke all on function public.gmbspys_import_businesses(jsonb) from public,anon;
grant execute on function public.gmbspys_import_businesses(jsonb) to authenticated;
create or replace function public.gmbspys_add_leads(ids uuid[])
returns integer language plpgsql security invoker set search_path='' as $$
declare u uuid:=auth.uid(); n integer;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if cardinality(ids)>100 then raise exception 'Maximum 100 businesses'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,0));
 insert into public.leads(user_id,business_id,lead_status)
 select u,b.id,'new' from public.businesses b where b.user_id=u and b.id=any(ids)
 and not exists(select 1 from public.leads l where l.user_id=u and l.business_id=b.id);
 get diagnostics n=row_count; return n;
end $$;
revoke all on function public.gmbspys_add_leads(uuid[]) from public,anon;
grant execute on function public.gmbspys_add_leads(uuid[]) to authenticated;
commit;
