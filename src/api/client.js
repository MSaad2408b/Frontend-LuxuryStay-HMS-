import axios from 'axios'
import { useAuthStore } from '../store/authStore'

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshPromise = null

const isAuthCall = (url = '') => url.includes('/api/auth/login') || url.includes('/api/auth/refresh') || url.includes('/api/auth/register')

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response, config } = error
    if (!response || !config) throw error

    const shouldRefresh = response.status === 401 && !config._retry && !isAuthCall(config.url)
    if (!shouldRefresh) throw error

    const { refreshToken, clear } = useAuthStore.getState()
    if (!refreshToken) {
      clear()
      throw error
    }

    config._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(`${API_URL}/api/auth/refresh`, { refreshToken })
          .then((res) => res.data)
          .finally(() => {
            refreshPromise = null
          })
      }

      const data = await refreshPromise
      useAuthStore.getState().setSession({
        token: data.token,
        refreshToken: data.refreshToken,
        user: data.user,
      })
      config.headers.Authorization = `Bearer ${data.token}`
      return api(config)
    } catch (refreshError) {
      clear()
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login?expired=1')
      }
      throw refreshError
    }
  }
)

export const unwrap = (promise) => promise.then((response) => response.data)
