import axios from 'axios'
import { toast } from 'sonner'
import { useAuthStore } from '../stores/auth-store'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'https://infnova-intern.vercel.app/api'

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 12_000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach auth token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor — enhanced error handling with network detection
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    // Network offline
    if (!navigator.onLine) {
      toast.error('You are offline. Please check your internet connection.')
      return Promise.reject(new Error('NETWORK_OFFLINE'))
    }

    if (axios.isCancel(error)) {
      return Promise.reject(error)
    }

    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const message =
        error.response?.data && typeof error.response.data === 'object'
          ? ((error.response.data as Record<string, unknown>)?.message as string) ?? error.message
          : error.message

      // 401 — Session expired
      if (status === 401) {
        const authStore = useAuthStore.getState()
        if (authStore.token) {
          authStore.clearSession()
          toast.error('Session expired. Please sign in again.')
          if (location.pathname !== '/login') {
            location.assign('/login')
          }
        }
        return Promise.reject(new Error('SESSION_EXPIRED'))
      }

      // 403 — Forbidden
      if (status === 403) {
        toast.error('You do not have permission to perform this action.')
        return Promise.reject(new Error('FORBIDDEN'))
      }

      // 404 — Not Found
      if (status === 404) {
        toast.error('The requested resource was not found.')
        return Promise.reject(new Error('NOT_FOUND'))
      }

      // 429 — Rate Limited
      if (status === 429) {
        toast.error('Too many requests. Please slow down.')
        return Promise.reject(new Error('RATE_LIMITED'))
      }

      // 500+ — Server Errors
      if (status && status >= 500) {
        toast.error('Server error. Please try again later.')
        return Promise.reject(new Error('SERVER_ERROR'))
      }

      // Timeout
      if (error.code === 'ECONNABORTED') {
        toast.error('Request timed out. Please check your connection and try again.')
        return Promise.reject(new Error('TIMEOUT'))
      }

      // Generic API error
      const errMsg = typeof message === 'string' ? message : 'An unexpected error occurred.'
      toast.error(errMsg)
      return Promise.reject(error)
    }

    // Unknown error
    const fallbackMsg = error instanceof Error ? error.message : 'An unexpected error occurred.'
    toast.error(fallbackMsg)
    return Promise.reject(error)
  },
)

// Network status listener
let wasOffline = false
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    if (wasOffline) {
      toast.success('Network restored.')
      wasOffline = false
    }
  })
  window.addEventListener('offline', () => {
    wasOffline = true
    toast.error('You are offline. Some features may be unavailable.')
  })
}
