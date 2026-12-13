// Backend (Node.js + Express + MongoDB) ilə əlaqə qatı.
// Dev server /api sorğularını http://127.0.0.1:4000 ünvanına ötürür (vite.config.js).

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

const TOKEN_KEY = 'yelpkamp_token'
const USER_KEY = 'yelpkamp_user'

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
  getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },
  setUser: (user) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
  clearUser: () => localStorage.removeItem(USER_KEY),
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const token = tokenStore.get()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Serverə qoşulmaq olmadı. İnternet və ya server işləmir.', 0)
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.message || `API xətası: ${res.status}`, res.status, data.details)
  return data
}

const qs = (params = {}) => {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') search.set(k, v)
  })
  const str = search.toString()
  return str ? `?${str}` : ''
}

export const api = {
  health: () => request('/health', { auth: false }),

  auth: {
    register: (payload) => request('/auth/register', { method: 'POST', body: payload, auth: false }),
    login: (payload) => request('/auth/login', { method: 'POST', body: payload, auth: false }),
    me: () => request('/auth/me'),
    update: (payload) => request('/auth/me', { method: 'PATCH', body: payload }),
  },

  destinations: {
    list: (params) => request(`/destinations${qs(params)}`, { auth: false }),
    get: (slug) => request(`/destinations/${slug}`, { auth: false }),
    reviews: (slug) => request(`/destinations/${slug}/reviews`, { auth: false }),
    create: (body) => request('/destinations', { method: 'POST', body }),
    update: (slug, body) => request(`/destinations/${slug}`, { method: 'PUT', body }),
    remove: (slug) => request(`/destinations/${slug}`, { method: 'DELETE' }),
  },

  tours: {
    list: (params) => request(`/tours${qs(params)}`, { auth: false }),
    get: (slug) => request(`/tours/${slug}`, { auth: false }),
    create: (body) => request('/tours', { method: 'POST', body }),
    update: (slug, body) => request(`/tours/${slug}`, { method: 'PUT', body }),
    remove: (slug) => request(`/tours/${slug}`, { method: 'DELETE' }),
  },

  hotels: {
    list: (params) => request(`/hotels${qs(params)}`, { auth: false }),
    get: (slug) => request(`/hotels/${slug}`, { auth: false }),
    create: (body) => request('/hotels', { method: 'POST', body }),
    update: (slug, body) => request(`/hotels/${slug}`, { method: 'PUT', body }),
    remove: (slug) => request(`/hotels/${slug}`, { method: 'DELETE' }),
  },

  bookings: {
    create: (body) => request('/bookings', { method: 'POST', body }),
    createTour: (body) => request('/bookings/tour', { method: 'POST', body }),
    createHotel: (body) => request('/bookings/hotel', { method: 'POST', body }),
    mine: () => request('/bookings/my'),
    get: (id) => request(`/bookings/${id}`),
    all: (params) => request(`/bookings${qs(params)}`),
    setStatus: (id, status) => request(`/bookings/${id}/status`, { method: 'PATCH', body: { status } }),
    cancel: (id) => request(`/bookings/${id}/cancel`, { method: 'PATCH' }),
    remove: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),
  },

  favorites: {
    list: () => request('/favorites'),
    toggle: (kind, slug) => request('/favorites/toggle', { method: 'POST', body: { kind, slug } }),
    remove: (kind, slug) => request(`/favorites/${kind}/${slug}`, { method: 'DELETE' }),
  },

  notifications: {
    list: () => request('/notifications'),
    markRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
    markAllRead: () => request('/notifications/read-all', { method: 'PATCH' }),
    remove: (id) => request(`/notifications/${id}`, { method: 'DELETE' }),
  },

  reviews: {
    list: (slug) => request(`/destinations/${slug}/reviews`, { auth: false }),
    listAll: () => request('/reviews'),
    create: (body) => request('/reviews', { method: 'POST', body }),
    remove: (id) => request(`/reviews/${id}`, { method: 'DELETE' }),
  },

  users: {
    list: () => request('/users'),
    setRole: (id, role) => request(`/users/${id}/role`, { method: 'PATCH', body: { role } }),
    remove: (id) => request(`/users/${id}`, { method: 'DELETE' }),
  },

  request,
}

export default api
