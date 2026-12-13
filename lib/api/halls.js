import api from './client'
export const hallsApi = {
  getAll:  (params={}) => api.get('/halls', { params }).then(r => r.data),
  getById: (id)        => api.get(`/halls/${id}`).then(r => r.data),
  getAreas:(params={}) => api.get('/halls/areas', { params }).then(r => r.data),
  getCities:()        => api.get('/halls/cities').then(r => r.data),
  getStats: ()        => api.get('/halls/stats').then(r => r.data),

  // Hall-owner self-service -- `payload` can be a plain object or a
  // FormData (when it carries an uploaded photo file under 'image'
  // and optional gallery files under 'images').
  getMy:    ()              => api.get('/halls/my/all').then(r => r.data),
  createMy: (payload)       => api.post('/halls/my', payload,
    payload instanceof FormData ? { headers: { 'Content-Type': undefined } } : undefined).then(r => r.data),
  updateMy: (id, payload)   => api.patch(`/halls/my/${id}`, payload,
    payload instanceof FormData ? { headers: { 'Content-Type': undefined } } : undefined).then(r => r.data),
  deleteMy: (id)            => api.delete(`/halls/my/${id}`).then(r => r.data),

  // Gallery image management for a hall owner's own listing.
  addImages:    (id, formData) => api.post(`/halls/my/${id}/images`, formData,
    { headers: { 'Content-Type': undefined } }).then(r => r.data),
  removeImage:  (id, imageUrl) => api.delete(`/halls/my/${id}/images`,
    { data: { imageUrl } }).then(r => r.data),

  // ── Hall bookings (auth required) ───────────────────────────
  // Dedicated hall-booking endpoints (separate from the vendor
  // marketplace Booking flow, which references a Service +
  // VendorProfile). Wedding halls live in their own Hall collection
  // and have no VendorProfile, so booking a hall through
  // /api/v1/bookings would 404. These endpoints are protected
  // server-side (`protect` + `restrictTo('customer')` for create)
  // and prevent double-bookings with a conflict check + unique
  // index.
  createBooking: (payload)  => api.post('/halls/bookings', payload).then(r => r.data),
  getMyBookings: ()         => api.get('/halls/bookings/my').then(r => r.data),
  cancelBooking: (id)       => api.patch(`/halls/bookings/${id}/cancel`).then(r => r.data),

  // Availability for a single hall — auth required. Returns the
  // booked dates + timeSlots so the booking modal can grey them out
  // on the calendar. `from`/`to` are optional ISO date strings.
  getAvailability: (id, { from, to } = {}) =>
    api.get(`/halls/${id}/availability`, { params: { from, to } })
       .then(r => r.data?.availability || r.data?.data?.availability || []),
}
