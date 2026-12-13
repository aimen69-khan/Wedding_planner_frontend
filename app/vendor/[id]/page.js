import VendorDetailClient from '@/components/vendors/VendorDetailClient'
import { serverAuth, absoluteUrl } from '@/lib/api/server'
import { fmtPKR, ROLE_LABELS } from '@/lib/utils/format'
import { notFound } from 'next/navigation'

// ── generateMetadata (server-side, per-vendor) ──
// Each vendor profile gets a unique title, description, OG image and
// LocalBusiness / PhotographAction JSON-LD — all server-rendered so
// Google indexes the vendor's name, city, price and rating from the
// raw HTML without running any JavaScript.
export async function generateMetadata({ params }) {
  const data = await serverAuth.getVendorProfile(params.id)
  const vendor = data?.data?.vendor
  if (!vendor) return { title: 'Vendor not found' }

  const vendorName = vendor.businessName || vendor.fullName
  const title = `${vendorName} — ${ROLE_LABELS[vendor.role] || 'Vendor'} in ${vendor.city || 'Pakistan'}`
  const description = `${vendorName}${vendor.city ? ` in ${vendor.city}` : ''}. ${ROLE_LABELS[vendor.role] || 'Wedding vendor'}${vendor.basePrice ? ` from PKR ${fmtPKR(vendor.basePrice)} ${vendor.pricingType ? `/ ${vendor.pricingType.replace('_', ' ')}` : ''}` : ''}. ${vendor.businessDescription ? vendor.businessDescription.slice(0, 90) : 'Verified profile with portfolio, reviews and direct booking on Mehfil Bithao.'}`
  const path = `/vendor/${vendor._id}`
  const img = absoluteUrl(vendor.portfolioImages?.[0])

  const localBusinessLd = {
    '@context': 'https://schema.org',
    '@type': vendor.role === 'photographer' ? 'PhotographAction' : 'LocalBusiness',
    name: vendorName,
    ...(vendor.businessDescription ? { description: vendor.businessDescription } : {}),
    image: img,
    ...(vendor.city ? { address: { '@type': 'PostalAddress', addressLocality: vendor.city, addressCountry: 'PK' } } : {}),
    ...(vendor.basePrice ? { offers: { '@type': 'Offer', price: vendor.basePrice, priceCurrency: 'PKR' } } : {}),
    ...(vendor.averageRating ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: vendor.averageRating, reviewCount: vendor.totalReviews || 0 } } : {}),
    url: `https://mehfilbithao.pk/vendor/${vendor._id}`,
  }

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | Mehfil Bithao`, description, url: `https://mehfilbithao.pk${path}`, images: img ? [img] : undefined, type: 'profile' },
    twitter: { card: 'summary_large_image', title, description, images: img ? [img] : undefined },
    other: { 'ld:localbusiness': JSON.stringify(localBusinessLd) },
  }
}

// Server component — fetch the vendor profile server-side so the
// business name, pricing, services and portfolio render in the
// initial HTML. Client component handles share + contact actions.
export default async function VendorDetailPage({ params }) {
  const data = await serverAuth.getVendorProfile(params.id)
  const vendor = data?.data?.vendor
  if (!vendor) notFound()

  return <VendorDetailClient vendor={vendor} />
}
