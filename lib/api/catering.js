import api from './client'

// Catering menu — a caterer manages the food items they can serve at
// weddings. Each item carries name / description / category / price /
// serving unit / quantity-available / photo / veg flag / active flag.
// The `quantityAvailable` field is the "amount of food item he has"
// the user explicitly asked for — it lets a customer see whether a dish
// is still bookable before they request it.
export const cateringApi = {
  // Category + serving-unit lists for the form (public).
  getOptions: () => api.get('/catering/options').then(r => r.data),

  // Public: browse any vendor's menu (for customers viewing a caterer).
  getByVendor: (vendorId) => api.get(`/catering/vendor/${vendorId}`).then(r => r.data),

  // Caterer self-service: their own menu.
  getMy:    ()           => api.get('/catering/my').then(r => r.data),

  // `payload` can be a plain object (JSON) or a FormData (when it
  // carries an uploaded dish photo under 'image').
  create:   (payload)    => api.post('/catering', payload,
    payload instanceof FormData ? { headers: { 'Content-Type': undefined } } : undefined).then(r => r.data),
  update:   (id, payload) => api.patch(`/catering/${id}`, payload,
    payload instanceof FormData ? { headers: { 'Content-Type': undefined } } : undefined).then(r => r.data),
  remove:   (id)         => api.delete(`/catering/${id}`).then(r => r.data),
  toggle:   (id)         => api.patch(`/catering/${id}/toggle`).then(r => r.data),
}
