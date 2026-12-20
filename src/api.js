const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')
const API_ROOT = `${API_URL}/api`
const MASTER_CLASSES_URL = `${API_ROOT}/master-classes`
const BOOKINGS_URL = `${API_ROOT}/bookings`

export const LOGIN_URL = `${API_ROOT}/auth/login`
export const REGISTER_URL = `${API_ROOT}/auth/register`

export async function request(url, { method = 'GET', token, body, signal } = {}) {
  const headers = {}

  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const response = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })
  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : null

  if (!response.ok) {
    throw new Error(data?.message || `Помилка запиту (${response.status})`)
  }

  return data
}

export function getMasterClasses(signal) {
  return request(MASTER_CLASSES_URL, { signal })
}

export function getMasterClass(id) {
  return request(`${MASTER_CLASSES_URL}/${encodeURIComponent(id)}`)
}

export function createMasterClass(masterClass, token) {
  return request(MASTER_CLASSES_URL, { method: 'POST', token, body: masterClass })
}

export function getMyBookings(token, signal) {
  return request(`${BOOKINGS_URL}/my-bookings`, { token, signal })
}

export function createBooking(masterClassId, token) {
  return request(BOOKINGS_URL, { method: 'POST', token, body: { masterClassId } })
}

export function cancelBooking(bookingId, token) {
  return request(`${BOOKINGS_URL}/${encodeURIComponent(bookingId)}`, { method: 'DELETE', token })
}

export function forgotPassword(email) {
  return request(`${API_ROOT}/auth/forgot-password`, {
    method: 'POST',
    body: { email },
  })
}

export function resetPassword(token, password) {
  return request(`${API_ROOT}/auth/reset-password/${token}`, {
    method: 'POST',
    body: { password },
  })
}

export function updateUserRole(userId, role, token) {
  return request(`${API_ROOT}/auth/role/${encodeURIComponent(userId)}`, {
    method: 'PATCH',
    token,
    body: { role },
  })
}
