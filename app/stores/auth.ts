import { acceptHMRUpdate, defineStore } from 'pinia'
import type { AuthResponse, AuthUser } from '~/types'

const ACCESS_KEY = 'mebix_cms_access'
const REFRESH_KEY = 'mebix_cms_refresh'
const USER_KEY = 'mebix_cms_user'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(null)
  const refreshToken = ref<string | null>(null)
  const user = ref<AuthUser | null>(null)
  const ready = ref(false)
  let refreshPromise: Promise<boolean> | null = null

  const isAuthenticated = computed(() => Boolean(accessToken.value && user.value))
  const isStaff = computed(() => {
    const role = user.value?.role
    return role === 'ADMIN' || role === 'EDITOR' || role === 'GUEST'
  })
  const canWrite = computed(() => {
    const role = user.value?.role
    return role === 'ADMIN' || role === 'EDITOR'
  })
  const isReadOnly = computed(() => user.value?.role === 'GUEST')

  function persist() {
    if (!import.meta.client) return
    if (accessToken.value) localStorage.setItem(ACCESS_KEY, accessToken.value)
    else localStorage.removeItem(ACCESS_KEY)

    if (refreshToken.value) localStorage.setItem(REFRESH_KEY, refreshToken.value)
    else localStorage.removeItem(REFRESH_KEY)

    if (user.value) localStorage.setItem(USER_KEY, JSON.stringify(user.value))
    else localStorage.removeItem(USER_KEY)
  }

  function hydrate() {
    if (!import.meta.client) {
      ready.value = true
      return
    }
    accessToken.value = localStorage.getItem(ACCESS_KEY)
    refreshToken.value = localStorage.getItem(REFRESH_KEY)
    const raw = localStorage.getItem(USER_KEY)
    if (raw) {
      try {
        user.value = JSON.parse(raw) as AuthUser
      } catch {
        user.value = null
      }
    }
    ready.value = true
  }

  function applyAuth(payload: AuthResponse) {
    accessToken.value = payload.accessToken
    refreshToken.value = payload.refreshToken
    user.value = payload.user
    persist()
  }

  function clearAuth() {
    accessToken.value = null
    refreshToken.value = null
    user.value = null
    persist()
  }

  async function login(email: string, password: string) {
    const config = useRuntimeConfig()
    const data = await $fetch<AuthResponse>('/auth/login', {
      baseURL: config.public.baseURL as string,
      method: 'POST',
      body: { email, password },
    })
    applyAuth(data)
    return data.user
  }

  async function refresh(): Promise<boolean> {
    if (!refreshToken.value) {
      clearAuth()
      return false
    }

    if (refreshPromise) return refreshPromise

    refreshPromise = (async () => {
      try {
        const config = useRuntimeConfig()
        const data = await $fetch<AuthResponse>('/auth/refresh', {
          baseURL: config.public.baseURL as string,
          method: 'POST',
          body: { refreshToken: refreshToken.value },
        })
        applyAuth(data)
        return true
      } catch {
        clearAuth()
        return false
      } finally {
        refreshPromise = null
      }
    })()

    return refreshPromise
  }

  async function logout() {
    const config = useRuntimeConfig()
    const token = refreshToken.value
    clearAuth()
    if (!token) return
    try {
      await $fetch('/auth/logout', {
        baseURL: config.public.baseURL as string,
        method: 'POST',
        body: { refreshToken: token },
      })
    } catch {
      // ignore logout errors
    }
  }

  async function fetchMe() {
    if (!accessToken.value) return null
    const { apiClient } = useApi()
    const me = await apiClient<AuthUser>('/auth/me')
    user.value = me
    persist()
    return me
  }

  return {
    accessToken,
    refreshToken,
    user,
    ready,
    isAuthenticated,
    isStaff,
    canWrite,
    isReadOnly,
    hydrate,
    login,
    refresh,
    logout,
    clearAuth,
    fetchMe,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
