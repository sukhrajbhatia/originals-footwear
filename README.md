# Originals — Footwear Web Application

Full-stack shoe e-commerce & editorial platform for **Originals**, built with **HTML, Tailwind CSS, Vanilla JS, Node.js (Express), and SQLite**, engineered for **Google & Bing SEO** and one-click deployment on **Render**.

## Tech Stack
- **Frontend:** Server-Side Rendered semantic HTML5, built **Tailwind CSS** (`public/css/styles.css`), bespoke CSS animations, Vanilla JS
- **Backend:** **Node.js** + **Express** + Helmet + Compression + signed HTTP-only sessions
- **Database:** **SQLite** (via pure JS/WASM `sql.js` — zero native compile issues on Windows or Render Linux)
- **Assets:** Bespoke geometric SVG `Originals` logo mark & lockups + editorial shoe photography

## Key Features
- **Brand Identity & UI/UX:** Warm alabaster/obsidian/vermilion editorial palette, floating hero sneaker switcher, 3D tilt & sheen shoe cards, infinite marquee ticker, scroll-triggered reveals, animated counters, slide-over shopping bag, live search command palette (`Ctrl+K`), scroll progress bar.
- **Actors & Auth:**
  - **User:** Registration (`Name`, `Email`, `Contact`, `Address`, `Password` stored as **SHA-1**), Login, Profile editing, Order History, GDPR JSON Data Export & Account Erasure.
  - **Admin:** Protected Admin Console (`/admin`) with Product CRUD, SEO Blog CRUD, Order status updates, User directory, Contact/Newsletter/Cookie Consent inbox, and live **SEO Health Audit**.
  - Default Admin Credentials: `sukhrajsinghbhatia.cse24@sbjit.edu.in` / `sukhraj@123` (seeded automatically on startup, hashed with SHA-1).
- **SEO & Legal Compliance:**
  - Unique Meta Title, Meta Description, Meta Keywords, Canonical URL, Open Graph, and Twitter Cards on every page.
  - **6 Long-Form SEO Blogs** targeting high-intent footwear keywords with internal links, comparison tables, and `FAQPage` + `BlogPosting` JSON-LD rich snippets.
  - Dynamic `/sitemap.xml` and open `/robots.txt` (allows all bots including Googlebot & Bingbot).
  - JSON-LD Structured Data: `Organization`, `WebSite` (`SearchAction`), `Product`, `Offer`, `AggregateRating`, `BlogPosting`, `FAQPage`, `BreadcrumbList`.
  - Complete Legal Suite: `/terms`, `/privacy`, `/cookies`, `/gdpr` (interactive data export & erasure center).
  - **GDPR Cookie Consent Banner + Preferences Modal** (Strictly Necessary, Functional, Analytics, Marketing) persisted in `localStorage` and logged anonymized to SQLite `/api/consent`.

## Local Development
```bash
npm install
npm run build
npm start
```
Visit `http://localhost:3000`.

## Deploying on Render
1. Push this repository to GitHub.
2. Create a new **Blueprint** or **Web Service** on [Render](https://render.com) (uses the included `render.yaml`).
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
3. Optional environment variables:
   - `BASE_URL` — your production domain (used in canonical tags, `sitemap.xml`, `robots.txt`)
   - `SESSION_SECRET` — automatically generated via `render.yaml`
   - `DB_PATH` — path to SQLite database (defaults to `./data/originals.db`)
   - `GOOGLE_SITE_VERIFICATION` — Google Search Console verification code
   - `BING_SITE_VERIFICATION` — Bing Webmaster Tools verification code
