import api from './client'
export const authApi = {
  getRoles:      ()            => api.get('/auth/roles').then(r => r.data),
  register:      (data)        => api.post('/auth/register', data).then(r => r.data),
  login:         (data)        => api.post('/auth/login', data).then(r => r.data),
  getMe:         ()            => api.get('/auth/me').then(r => r.data),
  logout:        ()            => api.post('/auth/logout').then(r => r.data),
  getVendors:    (role, params) => api.get(`/auth/vendors/${role}`, { params }).then(r => r.data),
  getVendorProfile: (id)       => api.get(`/auth/vendors/profile/${id}`).then(r => r.data),
  updateProfile: (data)        => api.patch('/auth/update-profile', data).then(r => r.data),
  // Profile update WITH a profile-picture upload. `data` is a FormData
  // (multipart) carrying the text fields + the image file under the
  // 'profileImage' field, matching the backend's upload.single().
  updateProfileWithImage: (formData) => api.patch('/auth/update-profile', formData,
    { headers: { 'Content-Type': undefined } }).then(r => r.data),
  // Change password — { currentPassword, newPassword }. Backend rejects
  // if currentPassword is wrong or newPassword < 8 chars.
  changePassword: (data)      => api.patch('/auth/change-password', data).then(r => r.data),

  // Backend health probe — used by the /signup and /login pages so a
  // dead backend (no mongod, wrong port, slugify missing) shows a
  // clear "Cannot reach the server" banner BEFORE the user submits,
  // instead of every submit silently failing with the same error.
  getHealth:     ()            => api.get('/auth/health', { timeout: 8000 }).then(r => r.data),

  // Portfolio images — works for every vendor role. `formData`
  // carries one or more image files under the 'images' field.
  addPortfolioImages:    (formData) => api.post('/auth/portfolio', formData,
    { headers: { 'Content-Type': undefined } }).then(r => r.data),
  removePortfolioImage:   (imageUrl) => api.delete('/auth/portfolio',
    { data: { imageUrl } }).then(r => r.data),
}
