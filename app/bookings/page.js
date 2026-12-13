import BookingsClient from '@/components/dashboard/BookingsClient'

export const dynamic = 'force-dynamic'

// Auth-only page — noindex so Google doesn't index logged-in state.
export const metadata = {
  title: 'My Bookings',
  robots: { index: false, follow: false },
}

export default function BookingsPage() {
  return <BookingsClient />
}
