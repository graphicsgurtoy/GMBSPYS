-- Review existing policies and ownership before applying in staging.
-- Existing NULL-owner rows are preserved but inaccessible to ordinary users.
begin;
do $$ declare t text; begin
 foreach t in array array['businesses','searches','leads'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('create index if not exists %I on public.%I(user_id,created_at desc)',t||'_owner_created_idx',t);
 execute format('drop policy if exists owner_guard on public.%I',t);
 execute format('create policy owner_guard on public.%I as restrictive for all to public using (auth.uid() = user_id) with check (auth.uid() = user_id)',t);
 execute format('drop policy if exists owner_access on public.%I',t);
 execute format('create policy owner_access on public.%I for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)',t);
 end loop;
end $$;
-- Prevent linking a lead to another user's business.
drop policy if exists lead_business_guard on public.leads;
create policy lead_business_guard on public.leads as restrictive for all to public using (true) with check (business_id is null or exists(select 1 from public.businesses b where b.id=business_id and b.user_id=auth.uid()));
commit;
