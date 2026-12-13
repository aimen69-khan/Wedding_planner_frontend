import ProfileClient from '@/components/dashboard/ProfileClient'

export const dynamic = 'force-dynamic'

// Auth-only page — noindex.
export const metadata = {
  title: 'My Profile',
  robots: { index: false, follow: false },
}

export default function ProfilePage() {
  return <ProfileClient />
}
