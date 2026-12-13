import MyHallsClient from '@/components/dashboard/MyHallsClient'

export const dynamic = 'force-dynamic'

// Auth-only page — noindex.
export const metadata = {
  title: 'My Halls',
  robots: { index: false, follow: false },
}

export default function MyHallsPage() {
  return <MyHallsClient />
}
