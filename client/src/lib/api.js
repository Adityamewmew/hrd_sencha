const BASE = import.meta.env.VITE_API_URL || ''

export const getSessionId = () => sessionStorage.getItem('sencha_sid') || ''
export const setSessionId = (id) => id
  ? sessionStorage.setItem('sencha_sid', id)
  : sessionStorage.removeItem('sencha_sid')

export async function apiFetch(path, opts = {}) {
  const sid = getSessionId()
  const headers = {
    'Content-Type': 'application/json',
    ...(sid ? { 'X-Session-Id': sid } : {}),
    ...(opts.headers || {}),
  }
  const res = await fetch(`${BASE}/api/v1${path}`, { ...opts, headers })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(json.error || res.statusText || 'Request gagal')
    err.status = res.status
    throw err
  }
  return json
}

export const authApi = {
  loginHrd: (username, password) => apiFetch('/auth/hrd', { method: 'POST', body: JSON.stringify({ username, password }) }),
  loginPelamar: (nama, whatsapp) => apiFetch('/auth/pelamar', { method: 'POST', body: JSON.stringify({ nama, whatsapp }) }),
  loginAnon: () => apiFetch('/auth/anon', { method: 'POST' }),
  logout: () => apiFetch('/auth/logout', { method: 'DELETE' }),
}

export const applicantsApi = {
  list: (p = {}) => apiFetch(`/applicants?${new URLSearchParams(p)}`),
  searchPublic: (nama) => apiFetch(`/applicants/search-public?nama=${encodeURIComponent(nama)}`),
  get: (id) => apiFetch(`/applicants/${id}`),
  create: (data) => apiFetch('/applicants', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiFetch(`/applicants/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiFetch(`/applicants/${id}`, { method: 'DELETE' }),
}

export const messagesApi = {
  inbox: () => apiFetch('/messages'),
  list: (id) => apiFetch(`/messages/${id}`),
  send: (id, content) => apiFetch(`/messages/${id}`, { method: 'POST', body: JSON.stringify({ content }) }),
}

export const invitationsApi = {
  list: (p = {}) => apiFetch(`/invitations?${new URLSearchParams(p)}`),
  my: () => apiFetch('/invitations/my'),
  create: (data) => apiFetch('/invitations', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiFetch(`/invitations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  rsvp: (id, rsvp) => apiFetch(`/invitations/${id}/rsvp`, { method: 'PUT', body: JSON.stringify({ rsvp }) }),
}

export const vacanciesApi = {
  list: (p = {}) => apiFetch(`/vacancies?${new URLSearchParams(p)}`),
  create: (data) => apiFetch('/vacancies', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiFetch(`/vacancies/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiFetch(`/vacancies/${id}`, { method: 'DELETE' }),
}

export const blogApi = {
  list: (all = false) => apiFetch(`/blog${all ? '?all=1' : ''}`),
  get: (id) => apiFetch(`/blog/${id}`),
  create: (data) => apiFetch('/blog', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiFetch(`/blog/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiFetch(`/blog/${id}`, { method: 'DELETE' }),
}

export const broadcastsApi = {
  list: () => apiFetch('/broadcasts'),
  listAll: () => apiFetch('/broadcasts/all'),
  create: (data) => apiFetch('/broadcasts', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiFetch(`/broadcasts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiFetch(`/broadcasts/${id}`, { method: 'DELETE' }),
}
