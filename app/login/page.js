import { Suspense } from 'react'
import LoginClient from '@/components/auth/LoginClient'

// Public login page — a real route (not a popup), so it can't
// auto-close on backdrop click or Escape. Reads `?redirect=` so the
// booking flow can bounce a logged-out visitor here and back to the
// exact hall after they authenticate. The backend health is checked
// on mount so a dead server shows a clear banner up-front.
//
// useSearchParams() must be wrapped in a <Suspense> boundary or the
// build fails with "useSearchParams() should be wrapped in a
// suspense boundary".
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Login',
  description: 'Login to Mehfil Bithao to book halls and manage your wedding.',
  robots: { index: false, follow: true },
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-burg flex items-center justify-center text-gold">Loading…</div>}>
      <LoginClient />
    </Suspense>
  )
}
