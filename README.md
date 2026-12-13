# Mehfil Bithao — Frontend (Next.js)

The public wedding marketplace frontend, rebuilt with **Next.js 14
App Router** for server-side rendering and first-class SEO.

This replaces the old Vite + React SPA (`frontend/`), which has been
removed. The admin-panel is unchanged.

## Why Next.js

The previous Vite SPA rendered everything client-side, so Google's
crawler saw a near-empty `<div id="root">` until JavaScript ran. The
Next.js migration makes every public page a **server-rendered HTML
document** with real content (venue names, prices, capacity,
vendor portfolios) baked in at request time — plus per-page
`<title>`, `<meta description>`, canonical URLs, Open Graph / Twitter
cards and JSON-LD structured data via the App Router `metadata` and
`generateMetadata` APIs.

## Stack

- **Next.js 14** (App Router) — server components for the public
  pages, client components for the interactive bits
- **Tailwind CSS** — same brand palette / typography as before
- **TanStack Query** — client-side data fetching (filters, search)
- **Zustand** — auth session, bookings, favourites (SSR-safe)
- **react-hook-form** — auth + booking forms
- **framer-motion** — animations (client-only)

## Routes

| Route | Type | SEO |
| --- | --- | --- |
| `/` | Server component | `metadata` + WebSite JSON-LD |
| `/halls` | Server + client | `generateMetadata` (per-city title) |
| `/halls/[id]` | Server + client | `generateMetadata` + **EventVenue JSON-LD** |
| `/vendors/[role]` | Server + client | `generateMetadata` (per-role + per-city) |
| `/vendor/[id]` | Server + client | `generateMetadata` + **LocalBusiness JSON-LD** |
| `/my-halls`, `/my-portfolio`, `/bookings`, `/profile` | Client | `noindex` |
| `/robots.txt` | Server route | allows all, blocks dashboard |
| `/sitemap.xml` | Server route | dynamic — pulls every hall + vendor ID from the backend |
| `/manifest.webmanifest` | Server route | PWA manifest |

## Development

```bash
cd frontend-next
npm install
npm run dev      # local http://localhost:3000  | live https://wedding-planner-frontend-coral.vercel.app
```

The dev server proxies `/api` and `/uploads` to the Express backend
(`https://wedding-planner-backend-nine.vercel.app` by default — override with `BACKEND_URL`).

## Production

```bash
npm run build
npm start
```

Set `BACKEND_URL` to your backend origin at deploy time so the server
components fetch from the right place.

## Environment variables

| Var | Default | Purpose |
| --- | --- | --- |
| `BACKEND_URL` | `https://wedding-planner-backend-nine.vercel.app` | Express backend origin (server fetches + rewrites) |

## SEO checklist (what this gives you out of the box)

- ✅ Unique `<title>` + `<meta description>` per page (server-rendered)
- ✅ Canonical URLs per route
- ✅ Open Graph + Twitter card per page
- ✅ EventVenue JSON-LD on every hall detail page → rich results
- ✅ LocalBusiness JSON-LD on every vendor detail page → rich results
- ✅ WebSite + SearchAction JSON-LD on the homepage → sitelinks search box
- ✅ Organization JSON-LD in the root layout (renders before JS)
- ✅ Dynamic sitemap (`/sitemap.xml`) with every hall + vendor URL
- ✅ `robots.txt` that blocks private pages and points to the sitemap
- ✅ `noindex` on all auth-only pages
- ✅ Web app manifest (`/manifest.webmanifest`)

## Deploy

1. Deploy the backend (Express + MongoDB) and note its public URL.
2. Deploy `frontend-next` (Vercel / Netlify / self-hosted Node) with
   `BACKEND_URL` set to the backend URL.
3. Submit `https://yourdomain/sitemap.xml` in Google Search Console.
