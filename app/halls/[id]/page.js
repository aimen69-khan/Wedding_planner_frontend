import HallDetailClient from '@/components/halls/HallDetailClient'
import { serverHalls, absoluteUrl } from '@/lib/api/server'
import { fmtPKR } from '@/lib/utils/format'
import { notFound } from 'next/navigation'

// ── generateMetadata (server-side, per-hall) ──
// This is the SEO payoff of the Next.js migration: every hall page
// now ships with a unique title, description, canonical, Open Graph
// image, AND EventVenue JSON-LD structured data — all rendered into
// the initial server HTML so Google can index the venue's name,
// city, capacity, price and amenities without running any JS.
export async function generateMetadata({ params }) {
  const data = await serverHalls.getById(params.id)
  const hall = data?.data?.hall
  if (!hall) return { title: 'Venue not found' }

  const title = `${hall.name} — ${hall.city} Wedding Hall`
  const description = `${hall.name} in ${hall.city}${hall.area ? `, ${hall.area}` : ''}. Capacity ${hall.capacity} guests, from PKR ${fmtPKR(hall.price)}/event. ${hall.amenities?.length ? `Amenities: ${hall.amenities.slice(0, 4).join(', ')}. ` : ''}Verified reviews, photos and instant booking on Mehfil Bithao.`
  const path = `/halls/${hall._id}`
  const img = absoluteUrl(hall.img)

  // EventVenue JSON-LD → rich results for the venue in Google Search.
  const eventVenueLd = {
    '@context': 'https://schema.org',
    '@type': 'EventVenue',
    name: hall.name,
    image: img,
    address: {
      '@type': 'PostalAddress',
      addressLocality: hall.city,
      addressRegion: hall.city,
      addressCountry: 'PK',
      ...(hall.area ? { streetAddress: hall.area } : {}),
    },
    ...(hall.capacity ? { maximumAttendeeCapacity: hall.capacity } : {}),
    ...(hall.price ? { offers: { '@type': 'Offer', price: hall.price, priceCurrency: 'PKR' } } : {}),
    ...(hall.amenities?.length ? { amenityFeature: hall.amenities.slice(0, 6).map((a) => ({ '@type': 'LocationFeatureSpecification', name: a, value: true })) } : {}),
    ...(hall.rating ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: hall.rating, reviewCount: hall.reviews || 0 } } : {}),
    url: `https://mehfilbithao.pk/halls/${hall._id}`,
  }

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | Mehfil Bithao`, description, url: `https://mehfilbithao.pk${path}`, images: [img], type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images: [img] },
    other: { 'ld:eventvenue': JSON.stringify(eventVenueLd) },
  }
}

// Server component — fetch the hall on the server so the page's
// initial HTML contains the real venue data (name, price, capacity,
// amenities, gallery). The client component hydrates on top of it
// for the interactive bits (gallery switch, fav, booking modal).
export default async function HallDetailPage({ params }) {
  const data = await serverHalls.getById(params.id)
  const hall = data?.data?.hall
  if (!hall) notFound()

  return <HallDetailClient hall={hall} />
}
