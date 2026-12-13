import { Suspense } from 'react'
import SignupClient from '@/components/auth/SignupClient'

// Public signup page — a real route (not a popup), so it can't
// auto-close on backdrop click or Escape. Reads `?redirect=` so the
// booking flow can bounce a logged-out visitor here and back to the
// exact hall after they sign up. The backend health is checked on
// mount so a dead server shows a clear banner up-front.
//
// useSearchParams() must be wrapped in a <Suspense> boundary or the
// build fails with "useSearchParams() should be wrapped in a
// suspense boundary".
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Create your account',
  description: 'Join Mehfil Bithao — book wedding halls, caterers, decorators and more across Pakistan.',
  robots: { index: false, follow: true },
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-burg flex items-center justify-center text-gold">Loading…</div>}>
      <SignupClient />
    </Suspense>
  )
}
