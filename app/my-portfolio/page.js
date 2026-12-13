import MyPortfolioClient from '@/components/dashboard/MyPortfolioClient'

export const dynamic = 'force-dynamic'

// Auth-only page — noindex.
export const metadata = {
  title: 'My Portfolio',
  robots: { index: false, follow: false },
}

export default function MyPortfolioPage() {
  return <MyPortfolioClient />
}
