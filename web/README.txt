GrowReview website redesign files

1. Replace web/app/page.tsx with app/page.tsx from this package.
2. Copy growreview-crm.css to web/app/growreview-crm.css.
3. In web/app/layout.tsx add this import alongside the other CSS imports:
   import "./growreview-crm.css";
   Keep import "./globals.css"; as well. Do not add a CSS @import at the end of globals.css.
4. Start the app from the web folder:
   cd "D:\Neejanand\New folder\GMB-Scraper-main\web"
   npm run dev
5. Open http://localhost:3000

Notes:
- Image URLs are remote Unsplash images; internet access is needed to display them.
- Pricing is shown as supplied (₹1,999, ₹4,999, ₹9,999). Confirm billing period and plan entitlements before publishing.
- Blog cards currently point to /blog as placeholders; build the actual blog route before launch.
- This is the marketing homepage UI. It does not by itself implement Google API integration, AI replies, auto-posting, or CRM backend workflows.
