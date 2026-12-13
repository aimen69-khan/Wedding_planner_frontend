import Link from 'next/link'

// 404 — noindex so Google doesn't index the error page. Dynamic so
// it doesn't get statically prerendered (the app is fully dynamic and
// static prerender of the not-found page trips the metadata URL
// resolver when the backend isn't reachable at build time).
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Page Not Found',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <div className="text-center py-24 px-4">
      <div className="text-6xl mb-4 animate-float inline-block">🏛️</div>
      <h2 className="font-playfair text-2xl font-bold text-burg mb-3">Page Not Found</h2>
      <p className="text-ink-muted mb-6">The page you're looking for doesn't exist or has moved.</p>
      <Link href="/" className="btn-primary px-8 py-3 inline-block">← Back to Home</Link>
    </div>
  )
}
