import api from './client'
export const bookingsApi = {
  create:  (data) => api.post('/bookings', data).then(r => r.data),
  getMine: ()     => api.get('/bookings/my').then(r => r.data),
  cancel:  (id)   => api.patch(`/bookings/${id}/cancel`).then(r => r.data),

  // Availability for a single service (hall). Returns the raw availability
  // records (date, status, bookingLimit, currentBookings) so the booking
  // modal can grey out dates that are already fully booked or blocked.
  // `from`/`to` are optional ISO date strings (YYYY-MM-DD) to bound the
  // range the calendar is currently showing.
  getAvailability: (serviceId, { from, to } = {}) =>
    api.get(`/services/${serviceId}/availability`, { params: { from, to } })
       .then(r => r.data?.availability || r.data?.data?.availability || []),
}
