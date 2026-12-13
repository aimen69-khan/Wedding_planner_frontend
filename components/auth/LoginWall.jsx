'use client'

// Shared "you must be logged in" handler for the auth-only dashboard
// pages (Bookings, Profile, My Halls, My Portfolio, Vendor Category).
//
// Replaces the old "Login Required" placeholder that just showed a
// lock icon + a "Back to Home" button. Now, when a logged-out user
// lands on a protected page, we:
//   1. redirect them to /login?redirect=<this page> so they come back
//      here automatically after they authenticate, AND
//   2. render a tiny inline fallback in case the redirect hasn't
//      fired yet (slow connection / JS disabled).
//
// `to` is the path to return to after login (defaults to the current
// path). It is URL-encoded into the ?redirect= query param.
import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'

export default function LoginWall({ to }) {
  const router = useRouter()
  const pathname = usePathname()
  const target = to || pathname || '/'
  const safeTarget = target.startsWith('/') && !target.startsWith('//') ? target : '/'

  useEffect(() => {
    router.replace(`/login?redirect=${encodeURIComponent(safeTarget)}`)
  }, [router, safeTarget])

  // Inline fallback rendered before/while the redirect fires.
  return (
    <div className="max-w-lg mx-auto text-center py-24 px-4">
      <div className="text-6xl mb-5 animate-float inline-block">🔐</div>
      <h2 className="font-playfair text-2xl font-bold text-burg mb-3">Login Required</h2>
      <p className="text-ink-soft mb-6">Redirecting you to the login page…</p>
      <Link href={`/login?redirect=${encodeURIComponent(safeTarget)}`} className="btn-primary px-8 py-3 inline-block">
        Login →
      </Link>
    </div>
  )
}
