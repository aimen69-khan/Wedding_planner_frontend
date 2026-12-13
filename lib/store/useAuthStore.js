import { create } from 'zustand'

const SESSION_KEY = 'sp_session'
const FAVS_KEY = (id) => `sp_favs_${id}`
const BK_KEY   = (id) => `sp_mybk_${id}`
const BK_WINDOW = 24 * 60 * 60 * 1000

// SSR-safe: localStorage only exists in the browser. On the server
// (during Next.js pre-render) this returns null and the store starts
// empty, then hydrates with the real session once mounted client-side.
const loadSession = () => {
  if (typeof window === 'undefined') return null
  try { const s = localStorage.getItem(SESSION_KEY); return s ? JSON.parse(s) : null } catch { return null }
}

export const useAuthStore = create((set, get) => ({
  user:  loadSession()?.user  || null,
  token: loadSession()?.token || null,

  setAuth: (user, token) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ user, token }))
    set({ user, token })
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY)
    set({ user: null, token: null })
  },

  updateUser: (updates) => {
    const user = { ...get().user, ...updates }
    const token = get().token
    localStorage.setItem(SESSION_KEY, JSON.stringify({ user, token }))
    set({ user })
  },
}))

export const useBookingStore = create((set, get) => ({
  bookings: {},

  loadBookings: (userId) => {
    if (!userId) return
    try {
      const raw = localStorage.getItem(BK_KEY(userId))
      if (!raw) return
      const parsed = JSON.parse(raw)
      const now = Date.now()
      Object.keys(parsed).forEach(k => { if (parsed[k].expiresAt <= now) delete parsed[k] })
      set({ bookings: parsed })
    } catch {}
  },

  addBooking: (hallId, bk, userId) => {
    const bookings = { ...get().bookings, [hallId]: bk }
    localStorage.setItem(BK_KEY(userId), JSON.stringify(bookings))
    set({ bookings })
  },

  removeBooking: (hallId, userId) => {
    const bookings = { ...get().bookings }
    delete bookings[hallId]
    localStorage.setItem(BK_KEY(userId), JSON.stringify(bookings))
    set({ bookings })
  },

  isBooked: (hallId) => !!get().bookings[hallId],
  getBooking: (hallId) => get().bookings[hallId] || null,
  BK_WINDOW,
}))

export const useFavStore = create((set, get) => ({
  favs: new Set(),

  loadFavs: (userId) => {
    if (!userId) return
    try { const raw = localStorage.getItem(FAVS_KEY(userId)); set({ favs: new Set(JSON.parse(raw || '[]')) }) } catch {}
  },

  toggle: (hallId, userId) => {
    const favs = new Set(get().favs)
    if (favs.has(hallId)) favs.delete(hallId)
    else favs.add(hallId)
    localStorage.setItem(FAVS_KEY(userId), JSON.stringify([...favs]))
    set({ favs })
    return favs.has(hallId)
  },

  isFav: (hallId) => get().favs.has(hallId),
}))
