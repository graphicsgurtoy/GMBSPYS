# GMBSPYS v3.0
Business research and CRM for authorized data. Original GrowReview and legacy extension sources are retained, but the active v3 extension does not intercept Google Maps traffic.

## Windows setup
Extract to a new directory (keep your current project as backup). Open extracted folder in VS Code:
```powershell
Copy-Item web\.env.example web\.env.local
npm run setup
npm run dev
```
Open http://localhost:3000. Verify public Supabase project credentials with your account. Do not copy a service-role key into web or extension. In Vercel, use Root Directory **web** and configure the public environment variables; no deployment is included.

## Extension
1. Open chrome://extensions and enable Developer mode.
2. Keep your old extension installed but disabled until you back up any authorized local records. Select **Load unpacked** and choose the new **extension** folder (containing manifest.json).
3. Click GMBSPYS and Open data workspace.
4. Import samples/authorized-test-data.csv (fictional test data), confirm authorization, and download CSV/XLSX. No cloud login needed for local exports.
5. For CRM sync, sign into the same Supabase account as the web app and verify the cloud DB setup below.

## Database (review before applying)
Existing database migrations are preserved. Check the actual live database first. Use a backup/staging project and apply 0004_legacy_owner_security.sql only if not already applied; then review and apply supabase/review/authorized-crm.sql. This adds lead fields and user-scoped RPCs; it makes existing NULL-owner records inaccessible to ordinary users without deleting them. Do not blindly assign ownership. Live access was denied; cloud functionality has not been verified.

## Documentation
docs/RELEASE-REPORT.md: source findings, changes, test evidence and remaining issues. This is an integrated development release, not a fully deployed multi-tenant SaaS.
