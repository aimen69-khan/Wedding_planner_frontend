import './globals.css'
import Providers from '@/components/Providers'

// ── Global site metadata ────────────────────────────────────────
// In the Vite/React version these were hand-written <meta> tags in
// index.html plus react-helmet-async per-page overrides. In Next.js
// the App Router builds the <head> from this `metadata` export and
// the per-page `generateMetadata` functions — and crucially it
// renders them into the initial server HTML, so crawlers see them
// without running any JavaScript. That's the SEO win.

export const metadata = {
  metadataBase: new URL('https://mehfilbithao.pk'),
  title: {
    default: 'Mehfil Bithao — Wedding Venues, Vendors & Planners',
    template: '%s | Mehfil Bithao',
  },
  description:
    'Plan your Pakistani wedding on one platform. Browse verified wedding halls, caterers, decorators, makeup artists, henna artists, wedding cars and bridal wear across Islamabad, Karachi and Lahore — with transparent pricing and a smart budget matcher.',
  keywords: [
    'wedding halls Pakistan', 'wedding venues Islamabad', 'wedding venues Karachi',
    'wedding vendors Pakistan', 'bridal makeup', 'caterers', 'decorators',
    'mehndi artists', 'wedding planner Pakistan',
  ],
  authors: [{ name: 'Mehfil Bithao' }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    url: 'https://mehfilbithao.pk',
    siteName: 'Mehfil Bithao',
    title: 'Mehfil Bithao — Wedding Venues, Vendors & Planners',
    description:
      'Browse verified wedding halls, caterers, decorators, makeup artists, henna artists, wedding cars and bridal wear across Pakistan. Transparent pricing and a smart budget matcher.',
    images: [{ url: '/images/general/general-hero.jpg', width: 1200, height: 630, alt: 'Mehfil Bithao' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mehfil Bithao — Wedding Venues, Vendors & Planners',
    description: 'Browse verified wedding halls, caterers, decorators, makeup artists and more across Pakistan.',
    images: ['/images/general/general-hero.jpg'],
  },
  robots: { index: true, follow: true },
  // Browser tab icon: the 💍 on a burgundy disc is provided by
  // app/icon.svg, which Next.js auto-detects and serves on every page.
}

export const viewport = {
  themeColor: '#5B1A2E',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

// Organization JSON-LD — renders into the initial server HTML so
// search engines see the structured data without JS. Same shape as
// the old index.html script, now part of the Next.js metadata
// pipeline via the `other` field.
const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Mehfil Bithao',
  url: 'https://mehfilbithao.pk',
  description: "Pakistan's wedding marketplace — verified venues, vendors and planners with transparent pricing and a smart budget matcher.",
  areaServed: 'PK',
  sameAs: [],
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,500&family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
