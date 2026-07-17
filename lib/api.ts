/**
 * Central API client for the LegalEase backend (Express + MongoDB).
 *
 * All requests go to NEXT_PUBLIC_API_URL (defaults to the local backend on
 * port 5000). The JWT returned at login/register is stored in localStorage
 * and attached to every request as `Authorization: Bearer <token>`.
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'

const TOKEN_KEY = 'legalease_token'
const USER_KEY = 'legalease_user'

// ── Token / user persistence (localStorage) ─────────────────────────────────

export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(USER_KEY)
}

export function getStoredUser<T = any>(): T | null {
  if (typeof window === 'undefined') return null
  const raw = window.localStorage.getItem(USER_KEY)
  return raw ? (JSON.parse(raw) as T) : null
}

export function setStoredUser(user: unknown) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(USER_KEY, JSON.stringify(user))
}

// ── Core request helper ──────────────────────────────────────────────────────

export class ApiError extends Error {
  status: number
  errors?: Record<string, string>

  constructor(message: string, status: number, errors?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: Record<string, string | number | boolean | undefined | null>
  auth?: boolean // defaults to true — attach Bearer token if present
}

function buildQuery(query?: RequestOptions['query']) {
  if (!query) return ''
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export async function apiRequest<T = any>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, auth = true } = options

  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth) {
    const token = getToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  let res: Response
  try {
    res = await fetch(`${API_BASE_URL}${path}${buildQuery(query)}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (err) {
    throw new ApiError(
      'Could not reach the server. Make sure the backend is running on ' + API_BASE_URL,
      0
    )
  }

  // 204 No Content
  if (res.status === 204) return undefined as unknown as T

  let data: any = null
  try {
    data = await res.json()
  } catch {
    // non-JSON response
  }

  if (!res.ok) {
    const message = data?.message || `Request failed with status ${res.status}`
    throw new ApiError(message, res.status, data?.errors)
  }

  return data as T
}

/**
 * Same transport as apiRequest, but for multipart/form-data uploads
 * (profile photo, bar certificate). Deliberately does NOT set a
 * Content-Type header — the browser sets one with the correct multipart
 * boundary automatically when the body is a FormData instance. Setting it
 * manually would break the upload.
 */
async function apiUpload<T = any>(path: string, formData: FormData): Promise<T> {
  const headers: Record<string, string> = {}
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: formData,
    })
  } catch (err) {
    throw new ApiError(
      'Could not reach the server. Make sure the backend is running on ' + API_BASE_URL,
      0
    )
  }

  let data: any = null
  try {
    data = await res.json()
  } catch {
    // non-JSON response
  }

  if (!res.ok) {
    const message = data?.message || `Request failed with status ${res.status}`
    throw new ApiError(message, res.status, data?.errors)
  }

  return data as T
}

// ── Domain types (trimmed to what the UI needs) ──────────────────────────────

export interface ApiUser {
  _id: string
  name: string
  email: string
  role: 'client' | 'lawyer' | 'admin'
  phone?: string
  profile_image?: string
  created_at?: string
}

export interface ApiLawyer {
  _id: string
  user_id: ApiUser | string
  specialization: string[]
  experience_years: number
  bar_license_id: string
  fee_per_hour: number
  average_rating: number
  total_reviews: number
  city?: string
  languages: string[]
  bio?: string
  profile_image?: string
  certificate_url?: string
  consultation_types: string[]
  availability: { day: string; slots: { start: string; end: string }[] }[]
  verification_status?: 'Pending' | 'Verified'
}

export interface ApiAppointment {
  _id: string
  client_id: ApiUser | string
  lawyer_id: ApiUser | string
  appointment_date: string
  appointment_time: string
  consultation_type: 'Video' | 'Physical'
  reason: string
  notes?: string
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Completed' | 'Cancelled'
  meeting_link?: string
  created_at?: string
}

export interface ApiNotification {
  _id: string
  title: string
  message: string
  type: 'appointment' | 'case' | 'document' | 'system'
  isRead: boolean
  createdAt: string
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: { name: string; email: string; password: string; role: 'client' | 'lawyer'; phone?: string }) =>
    apiRequest<{ user: ApiUser }>('/auth/register', { method: 'POST', body: data, auth: false }),

  login: (data: { email: string; password: string }) =>
    apiRequest<{ jwt_token: string; user: ApiUser }>('/auth/login', {
      method: 'POST',
      body: data,
      auth: false,
    }),

  logout: () => apiRequest<void>('/auth/logout', { method: 'POST' }),

  me: () => apiRequest<{ user: ApiUser }>('/auth/me'),
  updateMe: (data: { name?: string; phone?: string; email?: string; password?: string }) =>
    apiRequest<{ user: ApiUser }>('/auth/me', { method: 'PUT', body: data }),

 uploadProfileImage: (base64Image: string) =>
  apiRequest<{ success: boolean; message: string; profile_image: string; user: ApiUser }>(
    '/auth/me/profile-image',
    { 
      method: 'POST', 
      body: { image: base64Image },
    }
  ),


}

// ── Lawyers ───────────────────────────────────────────────────────────────────

export const lawyersApi = {
  list: (query?: {
    q?: string
    specialty?: string
    city?: string
    rate_max?: number
    min_rating?: number
    page?: number
    limit?: number
    sort?: string
  }) =>
    apiRequest<{ lawyers: ApiLawyer[]; total: number; page: number; totalPages: number }>('/lawyers', {
      query,
      auth: false,
    }),

  getById: (id: string) => apiRequest<{ lawyer: ApiLawyer }>(`/lawyers/${id}`, { auth: false }),

  getMyProfile: () => apiRequest<{ lawyer: ApiLawyer }>('/lawyers/me/profile'),

  updateMyProfile: (data: Partial<ApiLawyer> & { name?: string; phone?: string }) =>
    apiRequest<{ lawyer: ApiLawyer }>('/lawyers/me/profile', { method: 'PUT', body: data }),

  uploadProfileImage: (file: File) => {
    const formData = new FormData()
    formData.append('profile_image', file)
    return apiUpload<{ success: boolean; message: string; profile_image: string; lawyer: ApiLawyer }>(
      '/lawyers/me/profile-image',
      formData
    )
  },

  uploadCertificate: (file: File) => {
    const formData = new FormData()
    formData.append('certificate', file)
    return apiUpload<{ success: boolean; message: string; certificate_url: string; lawyer: ApiLawyer }>(
      '/lawyers/me/certificate',
      formData
    )
  },
}

// ── Appointments ──────────────────────────────────────────────────────────────

export const appointmentsApi = {
  create: (data: {
    lawyerId: string
    appointmentDate: string
    appointmentTime: string
    consultationType: 'Video' | 'Physical'
    reason: string
    notes?: string
  }) => apiRequest<{ appointment: ApiAppointment }>('/appointments', { method: 'POST', body: data }),

  getMine: (query?: { status?: string; history?: string; sortBy?: string; page?: number; limit?: number }) =>
    apiRequest<{ appointments: ApiAppointment[]; total: number; page: number; totalPages: number }>(
      '/appointments/me',
      { query }
    ),

  updateStatus: (id: string, status: ApiAppointment['status']) =>
    apiRequest<{ appointment: ApiAppointment }>(`/appointments/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),

  remove: (id: string) => apiRequest<void>(`/appointments/${id}`, { method: 'DELETE' }),
}

// ── Notifications ─────────────────────────────────────────────────────────────

export const notificationsApi = {
  list: () => apiRequest<{ notifications: ApiNotification[]; count: number }>('/notifications'),
  markAsRead: (id: string) => apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllAsRead: () => apiRequest('/notifications/read-all', { method: 'PATCH' }),
  remove: (id: string) => apiRequest(`/notifications/${id}`, { method: 'DELETE' }),
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export const adminApi = {
  stats: () =>
    apiRequest<{
      stats: {
        totalUsers: number
        totalClients: number
        totalLawyers: number
        totalAdmins: number
        totalAppointments: number
        pendingLawyerVerifications: number
      }
    }>('/admin/stats'),

  users: (query?: { page?: number; limit?: number; role?: string; q?: string }) =>
    apiRequest<{ users: ApiUser[]; total: number; page: number; totalPages: number }>('/admin/users', {
      query,
    }),

  lawyers: (query?: { page?: number; limit?: number }) =>
    apiRequest<{ lawyers: ApiLawyer[]; total: number; page: number; totalPages: number }>('/admin/lawyers', {
      query,
    }),

  appointments: (query?: { page?: number; limit?: number; status?: string }) =>
    apiRequest<{ appointments: ApiAppointment[]; total: number; page: number; totalPages: number }>(
      '/admin/appointments',
      { query }
    ),
}
