// Central registry of every wedding photo, rewritten for Next.js.
// In the Vite version these were ES-module imports of .jpg files
// (which Vite hashed and served). In Next.js the same photos live
// under /public/images/ and are served at fixed paths, so this map
// just holds URL strings. Components can pass them straight to a
// plain <img src> or to next/image.
//
// All photos are real, license-free wedding images retrieved via the
// z-ai image-search service and bundled locally under
// /public/images/.

const base = '/images'

const cat = (role) => `${base}/categories/cat-${role}.jpg`
const venue = (slug) => `${base}/venues/venue-${slug}.jpg`

// Map a vendor role -> category tile image (used by CategoryShowcase,
// VendorCard backdrop, the search bar dropdown).
export const CATEGORY_IMAGES = {
  halls:          cat('halls'),
  makeup_artist:  cat('makeup_artist'),
  decorator:      cat('decorator'),
  caterer:        cat('caterer'),
  mehndi_artist:  cat('mehndi_artist'),
  transport:      cat('transport'),
  bridal_wear:    cat('bridal_wear'),
  event_planner:  cat('event_planner'),
  photographer:   cat('photographer'),
  dj_musician:    cat('dj_musician'),
  baker:          cat('baker'),
  choreographer:  cat('choreographer'),
  florist:        cat('florist'),
  invitation:     cat('invitation'),
  lighting:       cat('lighting'),
  valet:          cat('valet'),
  jewellery:      cat('jewellery'),
}

// Map a hall `type` -> a venue hero photo (used by HallCard/HallDetail
// fallback and the venue-type seed images when a hall has no own img).
export const VENUE_IMAGES = {
  'Hotel':         venue('hotel'),
  'Marquee':       venue('marquee'),
  'Banquet Hall':  venue('banquet'),
  'Lawn':          venue('lawn'),
  'Rooftop':        venue('rooftop'),
  'Beach':          venue('beach'),
}

// The single hero image for the homepage.
export const HERO_IMAGE = `${base}/general/general-hero.jpg`
// The fallback used when a hall's own image is missing/broken.
export const VENUE_FALLBACK = `${base}/general/general-fallback.jpg`
