-- Additive GrowReview module. Run AFTER verified legacy GMBSPYS setup.
-- Creates independent tables; does not change existing records or legacy policies.
begin;
create schema if not exists gr_private;
revoke all on schema gr_private from public;
grant usage on schema gr_private to authenticated,anon;
create table if not exists public.gr_clients(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references auth.users(id),
 name text not null check(length(name) between 1 and 160), slug text not null unique check(slug ~ '^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$'),
 category text not null default '', city text not null default '', description text not null default '',
 logo_url text not null default '', phone text not null default '', whatsapp text not null default '',
 website_url text not null default '', review_url text not null default '', profile_url text not null default '',
 instagram_url text not null default '', facebook_url text not null default '', directions_url text not null default '',
 source_lead_id uuid references public.leads(id), public_enabled boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists public.gr_members(
 client_id uuid not null references public.gr_clients(id), user_id uuid not null references auth.users(id),
 role text not null check(role in ('admin','staff')), created_at timestamptz not null default now(), primary key(client_id,user_id)
);
create table if not exists public.gr_staff(
 id uuid primary key default gen_random_uuid(), client_id uuid not null references public.gr_clients(id),
 name text not null check(length(name) between 1 and 140), designation text not null default '', active boolean not null default true, created_at timestamptz not null default now(),
 unique(client_id,id)
);
create table if not exists public.gr_customers(
 id uuid primary key default gen_random_uuid(), client_id uuid not null references public.gr_clients(id),
 name text not null check(length(name) between 1 and 160), email text not null default '', phone text not null default '',
 notes text not null default '', status text not null default 'new' check(status in ('new','contacted','closed')),
 follow_up date, created_at timestamptz not null default now()
);
create table if not exists public.gr_feedback(
 id uuid primary key default gen_random_uuid(), client_id uuid not null references public.gr_clients(id),
 staff_id uuid, rating smallint not null check(rating between 1 and 5),
 experience text not null check(length(experience) between 1 and 1500), customer_name text not null default '',
 email text not null default '', phone text not null default '', consent boolean not null default false,
 status text not null default 'new' check(status in ('new','acknowledged','resolved')),
 created_at timestamptz not null default now(),
 foreign key(client_id,staff_id) references public.gr_staff(client_id,id),
 check(consent or (customer_name='' and email='' and phone=''))
);
create table if not exists public.gr_content(
 id uuid primary key default gen_random_uuid(), client_id uuid not null references public.gr_clients(id),
 kind text not null check(kind in ('post','reply','audit','photo','service','product','keyword')),
 title text not null check(length(title) between 1 and 180), body text not null default '' check(length(body)<=12000),
 status text not null default 'draft' check(status in ('draft','planned','ready','completed')),
 scheduled_at timestamptz, external_ref text not null default '', created_at timestamptz not null default now()
);
create index if not exists gr_clients_owner_idx on public.gr_clients(owner_id);
create index if not exists gr_members_user_idx on public.gr_members(user_id);
create index if not exists gr_staff_client_idx on public.gr_staff(client_id);
create index if not exists gr_customers_client_idx on public.gr_customers(client_id,created_at desc);
create index if not exists gr_feedback_client_idx on public.gr_feedback(client_id,created_at desc);
create index if not exists gr_content_client_idx on public.gr_content(client_id,kind,created_at desc);
-- Non-exposed helper avoids recursive RLS; only returns caller's role.
create or replace function gr_private.client_role(cid uuid) returns text language sql stable security definer set search_path='' as $$
 select case when c.owner_id=auth.uid() then 'owner' else
 (select m.role from public.gr_members m where m.client_id=c.id and m.user_id=auth.uid()) end
 from public.gr_clients c where c.id=cid and auth.uid() is not null
$$;
revoke all on function gr_private.client_role(uuid) from public,anon;
grant execute on function gr_private.client_role(uuid) to authenticated;
alter table public.gr_clients enable row level security;
alter table public.gr_members enable row level security;
alter table public.gr_staff enable row level security;
alter table public.gr_customers enable row level security;
alter table public.gr_feedback enable row level security;
alter table public.gr_content enable row level security;
-- No direct anonymous access to private data.
revoke all on public.gr_clients,public.gr_members,public.gr_staff,public.gr_customers,public.gr_feedback,public.gr_content from public,anon,authenticated;
grant select,insert on public.gr_clients to authenticated;
grant update(name,slug,category,city,description,logo_url,phone,whatsapp,website_url,review_url,profile_url,instagram_url,facebook_url,directions_url,public_enabled) on public.gr_clients to authenticated;
grant select,delete on public.gr_members to authenticated;
grant select,insert on public.gr_staff,public.gr_customers,public.gr_content to authenticated;
grant update(name,designation,active) on public.gr_staff to authenticated;
grant update(name,email,phone,notes,status,follow_up) on public.gr_customers to authenticated;
grant update(title,body,status,scheduled_at,external_ref) on public.gr_content to authenticated;
grant select,update(status) on public.gr_feedback to authenticated;
do $$
begin
 if not exists(select 1 from pg_policies where schemaname='public' and tablename='gr_clients' and policyname='gr_client_read') then
  create policy gr_client_read on public.gr_clients for select to authenticated using(owner_id=(select auth.uid()) or gr_private.client_role(id) is not null);
  create policy gr_client_create on public.gr_clients for insert to authenticated with check(owner_id=(select auth.uid()));
  create policy gr_client_edit on public.gr_clients for update to authenticated using(gr_private.client_role(id) in ('owner','admin')) with check(gr_private.client_role(id) in ('owner','admin'));
  create policy gr_member_read on public.gr_members for select to authenticated using(user_id=(select auth.uid()) or gr_private.client_role(client_id)='owner');
  create policy gr_member_remove on public.gr_members for delete to authenticated using(gr_private.client_role(client_id)='owner');
 end if;
end $$;
do $$
declare t text; roles text;
begin
 foreach t in array array['gr_staff','gr_customers','gr_feedback','gr_content'] loop
  roles:=case when t='gr_staff' then '(''owner'',''admin'')' else '(''owner'',''admin'',''staff'')' end;
  if not exists(select 1 from pg_policies where schemaname='public' and tablename=t and policyname='gr_read') then
   execute format('create policy gr_read on public.%I for select to authenticated using(gr_private.client_role(client_id) is not null)',t);
   if t<>'gr_feedback' then execute format('create policy gr_insert on public.%I for insert to authenticated with check(gr_private.client_role(client_id) in %s)',t,roles); end if;
   execute format('create policy gr_edit on public.%I for update to authenticated using(gr_private.client_role(client_id) in %s) with check(gr_private.client_role(client_id) in %s)',t,roles,roles);
  end if;
 end loop;
end $$;
-- Owner can assign an existing, email-confirmed Supabase account. No account creation / password exposure.
create or replace function gr_private.assign_member(cid uuid, member_email text, member_role text) returns uuid language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 if auth.uid() is null or gr_private.client_role(cid) is distinct from 'owner' then raise exception 'Owner permission required'; end if;
 if member_role not in ('admin','staff') then raise exception 'Invalid role'; end if;
 select id into target from auth.users where lower(email)=lower(trim(member_email)) and email_confirmed_at is not null limit 1;
 if target is null or target=auth.uid() then raise exception 'Use a different registered and confirmed account'; end if;
 insert into public.gr_members(client_id,user_id,role) values(cid,target,member_role) on conflict(client_id,user_id) do update set role=excluded.role;
 return target;
end $$;
create or replace function public.gr_assign_member(cid uuid,member_email text,member_role text) returns uuid language sql security invoker set search_path='' as $$ select gr_private.assign_member(cid,member_email,member_role) $$;
revoke all on function gr_private.assign_member(uuid,text,text),public.gr_assign_member(uuid,text,text) from public,anon;
grant execute on function gr_private.assign_member(uuid,text,text),public.gr_assign_member(uuid,text,text) to authenticated;
-- Public lookup returns only intentionally public business fields and active staff names.
create or replace function gr_private.public_profile(page_slug text) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('name',c.name,'slug',c.slug,'category',c.category,'city',c.city,'description',c.description,'logo_url',c.logo_url,
 'phone',c.phone,'whatsapp',c.whatsapp,'website_url',c.website_url,'review_url',c.review_url,'profile_url',c.profile_url,'instagram_url',c.instagram_url,'facebook_url',c.facebook_url,'directions_url',c.directions_url,
 'staff',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name) order by s.name) from public.gr_staff s where s.client_id=c.id and s.active),'[]'::jsonb))
 from public.gr_clients c where c.slug=page_slug and c.public_enabled
$$;
create or replace function public.gr_public_profile(page_slug text) returns jsonb language sql stable security invoker set search_path='' as $$ select gr_private.public_profile(page_slug) $$;
-- No public table INSERT grant. Validate, serialize and limit anonymous feedback per page.
create or replace function gr_private.submit_feedback(page_slug text,staff uuid,stars integer,experience_text text,contact_name text,contact_email text,contact_phone text,contact_consent boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare cid uuid;
begin
 select id into cid from public.gr_clients where slug=page_slug and public_enabled;
 if cid is null then raise exception 'Page unavailable'; end if;
 if stars is null or stars not between 1 and 5 or length(trim(coalesce(experience_text,''))) not between 1 and 1500 then raise exception 'Provide rating and genuine feedback'; end if;
 if staff is not null and not exists(select 1 from public.gr_staff where id=staff and client_id=cid and active) then raise exception 'Invalid staff member'; end if;
 perform pg_advisory_xact_lock(hashtextextended(cid::text,1));
 if (select count(*) from public.gr_feedback where client_id=cid and created_at>now()-interval '1 minute')>=30 then raise exception 'Too many submissions; please try later'; end if;
 if exists(select 1 from public.gr_feedback where client_id=cid and experience=trim(experience_text) and rating=stars and created_at>now()-interval '2 minutes') then raise exception 'Similar feedback already received'; end if;
 insert into public.gr_feedback(client_id,staff_id,rating,experience,customer_name,email,phone,consent)
 values(cid,staff,stars,trim(experience_text),case when contact_consent then left(trim(coalesce(contact_name,'')),160) else '' end,
 case when contact_consent then left(trim(coalesce(contact_email,'')),320) else '' end,
 case when contact_consent then left(trim(coalesce(contact_phone,'')),40) else '' end,coalesce(contact_consent,false));
 return true;
end $$;
create or replace function public.gr_submit_feedback(page_slug text,staff uuid,stars integer,experience_text text,contact_name text,contact_email text,contact_phone text,contact_consent boolean) returns boolean language sql security invoker set search_path='' as $$
 select gr_private.submit_feedback(page_slug,staff,stars,experience_text,contact_name,contact_email,contact_phone,contact_consent) $$;
revoke all on function gr_private.public_profile(text),public.gr_public_profile(text),gr_private.submit_feedback(text,uuid,integer,text,text,text,text,boolean),public.gr_submit_feedback(text,uuid,integer,text,text,text,text,boolean) from public;
grant execute on function gr_private.public_profile(text),public.gr_public_profile(text),gr_private.submit_feedback(text,uuid,integer,text,text,text,text,boolean),public.gr_submit_feedback(text,uuid,integer,text,text,text,text,boolean) to anon,authenticated;
-- Durable per-content claim: never blindly retry an ambiguous Google write.
create table if not exists public.gr_publish_attempts(
 content_id uuid primary key references public.gr_content(id), client_id uuid not null references public.gr_clients(id),
 status text not null default 'pending' check(status in ('pending','confirmed','uncertain','rejected')),
 external_id text not null default '', created_at timestamptz not null default now()
);
alter table public.gr_publish_attempts enable row level security;
revoke all on public.gr_publish_attempts from public,anon,authenticated;
grant select,insert,update(status,external_id) on public.gr_publish_attempts to authenticated;
do $$ begin
 if not exists(select 1 from pg_policies where schemaname='public' and tablename='gr_publish_attempts' and policyname='gr_publish_read') then
 create policy gr_publish_read on public.gr_publish_attempts for select to authenticated using(gr_private.client_role(client_id)='owner');
 create policy gr_publish_insert on public.gr_publish_attempts for insert to authenticated with check(gr_private.client_role(client_id)='owner' and status='pending' and exists(select 1 from public.gr_content j where j.id=content_id and j.client_id=gr_publish_attempts.client_id and j.status='ready'));
 create policy gr_publish_update on public.gr_publish_attempts for update to authenticated using(gr_private.client_role(client_id)='owner') with check(gr_private.client_role(client_id)='owner');
 end if;
end $$;
create table if not exists gr_private.ai_requests(id bigint generated always as identity primary key, client_id uuid not null, actor uuid, created_at timestamptz not null default now());
alter table gr_private.ai_requests enable row level security;
revoke all on gr_private.ai_requests from public,anon,authenticated;
create index if not exists gr_ai_time_idx on gr_private.ai_requests(created_at);
create or replace function gr_private.reserve_ai(cid uuid,page_slug text) returns boolean language plpgsql security definer set search_path='' as $$
declare actor_id uuid:=auth.uid(); selected_id uuid;
begin
 if cid is not null then
  if actor_id is null or gr_private.client_role(cid) is null then raise exception 'Access denied'; end if;
  selected_id:=cid;
 else
  select id into selected_id from public.gr_clients where slug=page_slug and public_enabled;
  if selected_id is null then raise exception 'Page unavailable'; end if;
 end if;
 perform pg_advisory_xact_lock(772841);
 delete from gr_private.ai_requests where created_at<now()-interval '1 day';
 if (select count(*) from gr_private.ai_requests where created_at>now()-interval '1 hour')>=80 then raise exception 'Draft quota reached; try later'; end if;
 if (select count(*) from gr_private.ai_requests where client_id=selected_id and created_at>now()-interval '1 hour')>=15 then raise exception 'Business draft quota reached; try later'; end if;
 insert into gr_private.ai_requests(client_id,actor) values(selected_id,actor_id);
 return true;
end $$;
create or replace function public.gr_reserve_ai(cid uuid,page_slug text) returns boolean language sql security invoker set search_path='' as $$ select gr_private.reserve_ai(cid,page_slug) $$;
revoke all on function gr_private.reserve_ai(uuid,text),public.gr_reserve_ai(uuid,text) from public;
grant execute on function gr_private.reserve_ai(uuid,text),public.gr_reserve_ai(uuid,text) to anon,authenticated;
create table if not exists gr_private.discovery_requests(id bigint generated always as identity primary key, actor uuid not null, created_at timestamptz not null default now());
alter table gr_private.discovery_requests enable row level security;
revoke all on gr_private.discovery_requests from public,anon,authenticated;
create index if not exists gr_discovery_time_idx on gr_private.discovery_requests(actor,created_at);
create or replace function gr_private.reserve_discovery() returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'Authentication required'; end if;
 perform pg_advisory_xact_lock(772842);
 delete from gr_private.discovery_requests where created_at<now()-interval '1 day';
 if (select count(*) from gr_private.discovery_requests where created_at>now()-interval '1 hour')>=100 or
 (select count(*) from gr_private.discovery_requests where actor=u and created_at>now()-interval '1 hour')>=12 then raise exception 'Discovery quota reached; try later'; end if;
 insert into gr_private.discovery_requests(actor) values(u);
 return true;
end $$;
create or replace function public.gr_reserve_discovery() returns boolean language sql security invoker set search_path='' as $$select gr_private.reserve_discovery()$$;
revoke all on function gr_private.reserve_discovery(),public.gr_reserve_discovery() from public,anon;
grant execute on function gr_private.reserve_discovery(),public.gr_reserve_discovery() to authenticated;
alter table public.gr_clients add column if not exists source_lead_id uuid references public.leads(id);
create unique index if not exists gr_source_lead_unique on public.gr_clients(owner_id,source_lead_id) where source_lead_id is not null;
do $$ begin
 if not exists(select 1 from pg_policies where tablename='gr_clients' and schemaname='public' and policyname='gr_source_lead_guard') then
 create policy gr_source_lead_guard on public.gr_clients as restrictive for insert to authenticated with check(source_lead_id is null or exists(select 1 from public.leads l where l.id=source_lead_id and l.user_id=auth.uid() and l.lead_status='won'));
 end if;
end $$;
create or replace function public.gr_convert_lead(lead_id uuid) returns uuid language plpgsql security invoker set search_path='' as $$
declare result uuid; b record;
begin
 if auth.uid() is null then raise exception 'Authentication required';end if;
 perform pg_advisory_xact_lock(hashtextextended(lead_id::text,7));
 select id into result from public.gr_clients where owner_id=auth.uid() and source_lead_id=lead_id;
 if result is not null then return result; end if;
 select bus.business_name,bus.category,bus.city,bus.phone,bus.website into b from public.leads l join public.businesses bus on bus.id=l.business_id and bus.user_id=auth.uid() where l.id=lead_id and l.user_id=auth.uid() and l.lead_status='won';
 if not found then raise exception 'Owned won lead required'; end if;
 insert into public.gr_clients(owner_id,name,slug,category,city,phone,website_url,source_lead_id)
 values(auth.uid(),left(b.business_name,160),'client-'||lead_id::text,coalesce(left(b.category,160),''),coalesce(left(b.city,160),''),coalesce(left(b.phone,40),''),coalesce(b.website,''),lead_id) returning id into result;
 return result;
end $$;
revoke all on function public.gr_convert_lead(uuid) from public,anon;
grant execute on function public.gr_convert_lead(uuid) to authenticated;
notify pgrst,'reload schema';
commit;
