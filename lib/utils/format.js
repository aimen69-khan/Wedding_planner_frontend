export const fmtPKR = (n) => {
  if (!n && n !== 0) return '—'
  if (n >= 10000000) return (n / 10000000).toFixed(1) + ' Cr'
  if (n >= 100000)   return (n / 100000).toFixed(1) + ' Lac'
  return n.toLocaleString()
}

export const stars = (r = 0) =>
  '★'.repeat(Math.floor(r)) + (r % 1 >= 0.5 ? '½' : '')

export const pad = (n) => String(n).padStart(2, '0')

export const timeLeft = (exp) => {
  const r = exp - Date.now()
  if (r <= 0) return null
  const h = Math.floor(r / 3600000)
  const m = Math.floor((r % 3600000) / 60000)
  const s = Math.floor((r % 60000) / 1000)
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '—'

export const shortLoc = (loc = '') => loc.split(',').slice(0, 2).join(',')

export const ROLE_ICONS = {
  customer: '💑', hall_owner: '🏛️', photographer: '📸', caterer: '🍽️',
  decorator: '🌸', makeup_artist: '💄', mehndi_artist: '🌿', dj_musician: '🎵',
  bridal_wear: '👗', event_planner: '📋', baker: '🎂', transport: '🚗',
  choreographer: '💃', florist: '🌹', invitation: '📬', lighting: '💡',
  valet: '🅿️', jewellery: '💍',
}

export const ROLE_LABELS = {
  customer: 'Customer (Planning a Wedding)', hall_owner: 'Hall / Marquee Owner',
  photographer: 'Photographer / Videographer', caterer: 'Caterer / Food Services',
  decorator: 'Decorator / Floral Designer', makeup_artist: 'Makeup Artist',
  mehndi_artist: 'Mehndi / Henna Artist', dj_musician: 'DJ / Musician / Dhol',
  bridal_wear: 'Bridal & Groom Wear', event_planner: 'Event / Wedding Planner',
  baker: 'Baker / Wedding Cakes', transport: 'Wedding Cars / Transport',
  choreographer: 'Choreographer / Dance', florist: 'Florist',
  invitation: 'Invitation Cards & Printing', lighting: 'Lighting & AV',
  valet: 'Valet Parking', jewellery: 'Jewellery & Accessories',
}

// Every role that should be treated as a vendor for the My Portfolio
// page and the navbar "Add Photos" link. Hall owners have their own
// /my-halls flow; everyone else uses /my-portfolio.
export const VENDOR_ROLES = [
  'photographer','caterer','decorator','makeup_artist','mehndi_artist',
  'dj_musician','bridal_wear','event_planner','baker','transport',
  'choreographer','florist','invitation','lighting','valet','jewellery',
]

export const isVendorRole = (role) => VENDOR_ROLES.includes(role)
export const isHallOwner = (role) => role === 'hall_owner'

export const VENDOR_CATS = [
  { role: 'photographer',  label: 'Photography',  icon: '📸' },
  { role: 'caterer',       label: 'Catering',      icon: '🍽️' },
  { role: 'decorator',     label: 'Decoration',    icon: '🌸' },
  { role: 'makeup_artist', label: 'Makeup',        icon: '💄' },
  { role: 'mehndi_artist', label: 'Mehndi',        icon: '🌿' },
  { role: 'dj_musician',   label: 'DJ & Music',    icon: '🎵' },
  { role: 'bridal_wear',   label: 'Bridal Wear',   icon: '👗' },
  { role: 'event_planner', label: 'Planners',      icon: '📋' },
  { role: 'baker',         label: 'Cakes',          icon: '🎂' },
  { role: 'transport',     label: 'Transport',     icon: '🚗' },
  { role: 'choreographer', label: 'Dance',         icon: '💃' },
  { role: 'florist',       label: 'Florists',      icon: '🌹' },
  { role: 'invitation',    label: 'Invitations',   icon: '📬' },
  { role: 'lighting',      label: 'Lighting',      icon: '💡' },
  { role: 'valet',         label: 'Valet',         icon: '🅿️' },
  { role: 'jewellery',     label: 'Jewellery',     icon: '💍' },
]

// The featured tiles shown on the homepage + the search bar's
// primary list. Each one carries a cover image (a real, locally-
// bundled photo — see images.js — so the tiles can never break
// like the old hotlinked Unsplash URLs did).
// `halls` is the venue category — it routes to /halls; the vendor
// roles route to /vendors/:role; the special `budget` role opens the
// BudgetMatcher modal on the homepage (it doesn't navigate).
//
// Images are injected lazily in CategoryShowcase from the CATEGORY_IMAGES
// map (kept out of format.js so this file stays free of static-asset
// imports that bundlers process specially). Here we only store the tone.
export const FEATURED_CATEGORIES = [
  { role: 'halls',         label: 'Wedding Venues',    icon: '🏛️', tone: 'bg-gold-soft' },
  { role: 'makeup_artist', label: 'Bridal Makeup',    icon: '💄', tone: 'bg-rose-soft' },
  { role: 'decorator',     label: 'Décor & Flowers',  icon: '🌸', tone: 'bg-sage-soft' },
  { role: 'caterer',       label: 'Catering',         icon: '🍽️', tone: 'bg-gold-soft' },
  { role: 'mehndi_artist', label: 'Henna Artists',    icon: '🌿', tone: 'bg-sage-soft' },
  { role: 'transport',     label: 'Wedding Cars',     icon: '🚗', tone: 'bg-blush' },
  { role: 'bridal_wear',   label: 'Bridal Wear',      icon: '👗', tone: 'bg-rose-soft' },
  // Special tile: opens the Budget Matcher, doesn't navigate.
  { role: 'budget',        label: 'Set Your Budget',   icon: '💰', tone: 'bg-gold-soft', special: 'budget' },
]

// `event_planner` is no longer a homepage featured tile, but it's
// still a valid vendor role (vendors can register as planners and
// appear in search). Kept here so the search bar's "More Services"
// list still surfaces it.
export const EVENT_PLANNER_CAT = { role: 'event_planner', label: 'Wedding Planners', icon: '📋', tone: 'bg-gold-soft' }

// The remaining vendor categories — shown in a second "More
// services" row on the homepage so every service is reachable, not
// just the 8 featured ones. Includes Wedding Planners here so the
// role is still reachable from the homepage.
export const MORE_CATEGORIES = [
  { role: 'event_planner',  label: 'Wedding Planners',icon: '📋', tone: 'bg-gold-soft' },
  { role: 'photographer',   label: 'Photography',     icon: '📸', tone: 'bg-blush' },
  { role: 'dj_musician',    label: 'DJ & Music',      icon: '🎵', tone: 'bg-gold-soft' },
  { role: 'baker',          label: 'Wedding Cakes',   icon: '🎂', tone: 'bg-rose-soft' },
  { role: 'choreographer',  label: 'Dance',          icon: '💃', tone: 'bg-sage-soft' },
  { role: 'florist',        label: 'Florists',       icon: '🌹', tone: 'bg-rose-soft' },
  { role: 'invitation',     label: 'Invitations',    icon: '📬', tone: 'bg-gold-soft' },
  { role: 'lighting',       label: 'Lighting & AV',  icon: '💡', tone: 'bg-blush' },
  { role: 'jewellery',      label: 'Jewellery',      icon: '💍', tone: 'bg-rose-soft' },
]

// All 17 categories (featured + more) in one list — used by the search
// bar's full service list.
export const ALL_CATEGORIES = [...FEATURED_CATEGORIES, ...MORE_CATEGORIES]

// Pretty labels for the hall `type` field.
export const TYPE_LABELS = {
  'Hotel': 'Hotel Ballroom',
  'Marquee': 'Marquee',
  'Banquet Hall': 'Banquet Hall',
  'Lawn': 'Lawn / Garden',
  'Rooftop': 'Rooftop',
  'Beach': 'Beachside',
}

export const PAKISTANI_CITIES = [
  'Karachi','Lahore','Islamabad','Rawalpindi','Faisalabad',
  'Multan','Peshawar','Quetta','Hyderabad','Sialkot',
  'Gujranwala','Bahawalpur','Abbottabad','Muzaffarabad',
]

// The default city shown in the search bar — the user specifically
// asked for Islamabad here. Exposed so other components can read it
// instead of hard-coding the string in multiple places.
// Karachi is Pakistan's largest wedding market (75 of 142 venues),
// so it's the sensible default for the search bar, halls listing,
// budget matcher and vendor pages. Users can always switch cities.
export const DEFAULT_CITY = 'Karachi'
