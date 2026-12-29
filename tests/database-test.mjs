// Optional staging smoke test using WASM PostgreSQL. Run with @electric-sql/pglite available.
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
await db.exec("create role anon; create role authenticated; create schema auth; create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$; grant usage on schema auth to anon,authenticated; grant execute on function auth.uid() to anon,authenticated;");
for(const file of ['supabase/migrations/0001_initial_schema.sql','supabase/migrations/0004_legacy_owner_security.sql','supabase/review/authorized-crm.sql'])await db.exec(readFileSync(new URL('../'+file,import.meta.url),'utf8'));
const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
async function user(id){await db.exec("reset role; set role authenticated; set request.jwt.claim.sub='"+id+"'");}
await user(a);
const record=JSON.stringify([{business_name:'Licensed business',phone:'00123',source:'authorized_import'}]);
let x=await db.query('select public.gmbspys_import_businesses($1::jsonb) as n',[record]);assert.equal(x.rows[0].n,1);
x=await db.query('select public.gmbspys_import_businesses($1::jsonb) as n',[record]);assert.equal(x.rows[0].n,0);
const id=(await db.query('select id from public.businesses')).rows[0].id;
x=await db.query('select public.gmbspys_add_leads($1::uuid[]) as n',[[id]]);assert.equal(x.rows[0].n,1);
x=await db.query('select public.gmbspys_add_leads($1::uuid[]) as n',[[id]]);assert.equal(x.rows[0].n,0);
await db.query("update public.leads set lead_status='contacted', priority='high' where business_id=$1",[id]);
assert.equal((await db.query('select lead_status from public.leads')).rows[0].lead_status,'contacted');
await user(b);assert.equal((await db.query('select * from public.businesses')).rows.length,0);assert.equal((await db.query('select * from public.leads')).rows.length,0);
assert.equal((await db.query('select public.gmbspys_add_leads($1::uuid[]) as n',[[id]])).rows[0].n,0);
await assert.rejects(db.query('insert into public.leads(user_id,business_id) values($1,$2)',[b,id]));
await assert.rejects(db.query('insert into public.businesses(user_id,business_name) values($1,$2)',[a,'Forbidden']));
await db.exec("reset role; set role anon; reset request.jwt.claim.sub");await assert.rejects(db.query('select * from public.businesses'));await assert.rejects(db.query('select public.gmbspys_import_businesses($1::jsonb)',[record]));
await db.close();console.log('PASS: SQL applies, duplicate prevention, lead creation/update, cross-user and anonymous access denied');
