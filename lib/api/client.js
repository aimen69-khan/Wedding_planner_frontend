// Browser-only axios client, used by client components and the
// auth-aware API modules in lib/api/*. Ported verbatim from the
// Vite version — the interceptor logic (attach Bearer token from
// localStorage, redirect home on a 401 except for login/register)
// is unchanged so the auth flow behaves exactly as before.
import axios from 'axios'

const api = axios.create({ baseURL: '/api/v1', headers: { 'Content-Type': 'application/json' } })

api.interceptors.request.use(config => {
  try {
    const s = localStorage.getItem('sp_session')
    if (s) {
      const { token } = JSON.parse(s)
      if (token) config.headers.Authorization = `Bearer ${token}`
    }
  } catch (e) {}
  return config
})

// Don't hard-reload on a 401 from /auth/login or /auth/register —
// those are normal "wrong password / duplicate email" responses and
// the Login/Register forms need to show the error inline instead of
// the whole page reloading and swallowing it. A 401 from anything
// else (an expired session on a protected route) still clears the
// session and bounces home.
api.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401) {
    const url = err.config?.url || ''
    const isAuthRequest = url.includes('/auth/login') || url.includes('/auth/register')
    if (!isAuthRequest) {
      localStorage.removeItem('sp_session')
      window.location.href = '/'
    }
  }
  return Promise.reject(err)
})

export default api
