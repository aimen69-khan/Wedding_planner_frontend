// Global loading state — shown by Next.js while a server component
// route is fetching data (e.g. hall/vendor detail pages hitting the
// backend). Keeps the chrome (navbar/footer) visible so the page
// doesn't flash white.
import Spinner from '@/components/ui/Spinner'

export default function Loading() {
  return (
    <div className="flex flex-col items-center py-24 gap-4">
      <Spinner size="lg" />
      <p className="text-ink-muted">Loading…</p>
    </div>
  )
}
