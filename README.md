# GrowReview × GMBSPYS — Integrated Studio v4
One Next.js website, one Supabase Auth account, two business workflows. The active app is in **web/**. Chrome extension is **extension/**. Original PHP/MySQL GrowReview source remains in **growreview/** for reference and migration, NOT executed by Next.js/Vercel.

## 1. Windows / VS Code
Extract this ZIP into a **new** folder. Keep your old source and extension data as backups.
Open that folder in VS Code and run these PowerShell commands:
```powershell
Copy-Item web\.env.example web\.env.local
npm run setup
npm run dev
```
Open http://localhost:3000. The included example uses the existing GMBSPYS public URL/key. Check them against your Supabase project settings. Reuse your current login. Do not overwrite a real .env.local; merge missing optional values instead.

## 2. Supabase (existing project)
You previously confirmed V3 cloud sync. Do not reset your database or run the old migrations again just because this is a new ZIP. Back up your production project and first test on a staging copy.
Open **supabase/review/growreview-suite.sql** and run its entire contents in your GMBSPYS Supabase SQL Editor. It is additive: creates isolated GrowReview tables, policies, functions and indexes. Existing businesses/leads/searches and legacy GrowReview tables are not deleted or migrated. It assumes the existing legacy CRM schema and RPCs already work.
If starting with a totally empty Supabase project, review/apply 0001_initial_schema.sql, 0004_legacy_owner_security.sql, authorized-crm.sql, then growreview-suite.sql. Do not apply 0002/0003 blindly; overlapping workspace designs are retained as historical files.

## 3. First use
1. Go to /login and sign in with the same account used by the extension.
2. /admin → Add business. Enter the real business name, unique lower-case slug (e.g. seo-bridal-studio), category, city, actual review/profile/social links and optional logo image URL. Do not add made-up reviews.
3. Enable “Publish customer page” after reviewing fields. Open /r/seo-bridal-studio (with your actual slug). Generate and download a QR in the profile section.
4. Staff → add real staff; Customers → add customer and follow-up; Feedback inbox → see genuine private feedback and consented contact data. Account access → assign an already registered & email-confirmed Supabase user as client admin or staff. Owner controls membership; client data is isolated via RLS.
5. Google Business studio → draft posts/replies, plan dates, save photos/services/products/keyword/audit notes. AI needs optional server-side OpenAI configuration; Google live posts/replies need approved OAuth configuration. See docs/INTEGRATION-V4.md. Status completed is a workflow status, not proof of externally published content; publish route marks completed only on verified API success.
6. GMBSPYS → Discover & import → import licensed CSV/JSON or search configured provider; Businesses → filter/select/export or add to leads; Leads → edit, mark won, Convert to client (duplicate-safe private GrowReview client). No data is silently posted or made public.

## 4. Extension
Keep the working V3 extension installed; export your local records before updating. Replace the contents of its currently loaded directory with the new extension directory contents (keep the path so Chrome retains the same ID). chrome://extensions → reload GMBSPYS. Keep just one version enabled. Local CSV/XLSX exports work without sign-in; sync requires the existing GMBSPYS session.
The popup now has shortcuts for GrowReview, integrated CRM and business discovery. Its URL points to https://gmbspys.vercel.app; until deployment it points to the existing website. In development use localhost in your browser. The old undocumented Google Maps extraction engine is not active; automated discovery uses a configured licensed provider.
 
## 5. Deploy after staging test
Push this source to your repository only after verifying it. Vercel project GMBSPYS → root directory **web**, framework Next.js, environment variables from web/.env.example (server secrets must NOT have NEXT_PUBLIC_). Set Supabase Site URL and redirect URLs to your actual production URL and localhost development callback. Deploy with the existing domain only after staging testing. Existing growreview.vercel.app is untouched; it may remain a standalone public site until you migrate its actual configuration.
 
## Test commands
```powershell
npm install
npm run setup
npm test
npm run typecheck
npm run build
node tests/database-test.mjs
node tests/growreview-db-test.mjs
```
See docs/INTEGRATION-V4.md for architecture, compatibility, provider contract, setup and limitations. No live database or Vercel account was changed by delivering this source code.
