import MyMenuClient from '@/components/dashboard/MyMenuClient'

export const dynamic = 'force-dynamic'

// Auth-only page — noindex.
export const metadata = {
  title: 'My Menu',
  robots: { index: false, follow: false },
}

export default function MyMenuPage() {
  return <MyMenuClient />
}
