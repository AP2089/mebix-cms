import type { FetchError } from 'ofetch'

type QueryValue = string | number | boolean | undefined | null

function cleanQueryObject(query?: Record<string, QueryValue>) {
  const cleanQuery: Record<string, string | number | boolean> = {}
  if (!query) return cleanQuery
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === '') continue
    cleanQuery[k] = v
  }
  return cleanQuery
}

export function useApi() {
  const config = useRuntimeConfig()
  const baseURL = config.public.baseURL as string
  const auth = useAuthStore()

  function authHeaders(extra?: HeadersInit): HeadersInit {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    }
    if (auth.accessToken) {
      headers.Authorization = `Bearer ${auth.accessToken}`
    }
    if (extra) {
      const e = new Headers(extra)
      e.forEach((v, k) => {
        headers[k] = v
      })
    }
    return headers
  }

  async function apiClient<T>(
    path: string,
    opts: {
      method?: string
      query?: Record<string, QueryValue>
      body?: unknown
      auth?: boolean
      _retried?: boolean
    } = {},
  ): Promise<T> {
    const cleanQuery = cleanQueryObject(opts.query)
    const withAuth = opts.auth !== false

    try {
      return await $fetch<T>(path, {
        baseURL,
        method: (opts.method as 'GET') || 'GET',
        query: Object.keys(cleanQuery).length ? cleanQuery : undefined,
        body: opts.body as BodyInit | Record<string, unknown> | null | undefined,
        headers: authHeaders(
          opts.body ? { 'Content-Type': 'application/json' } : undefined,
        ),
      })
    } catch (err) {
      const error = err as FetchError
      const status = error?.response?.status ?? error?.statusCode
      if (withAuth && status === 401 && !opts._retried) {
        const ok = await auth.refresh()
        if (ok) {
          return apiClient<T>(path, { ...opts, _retried: true })
        }
        await navigateTo('/login')
      }
      throw err
    }
  }

  async function uploadFile(file: File): Promise<{ url: string }> {
    const body = new FormData()
    body.append('file', file)

    try {
      return await $fetch<{ url: string }>('/cms/upload', {
        baseURL,
        method: 'POST',
        body,
        headers: authHeaders(),
      })
    } catch (err) {
      const error = err as FetchError
      const status = error?.response?.status ?? error?.statusCode
      if (status === 401) {
        const ok = await auth.refresh()
        if (ok) {
          return await $fetch<{ url: string }>('/cms/upload', {
            baseURL,
            method: 'POST',
            body,
            headers: authHeaders(),
          })
        }
        await navigateTo('/login')
      }
      throw err
    }
  }

  return {
    baseURL,
    apiClient,
    uploadFile,
  }
}

export function formatPrice(value: number | null | undefined): string {
  if (value == null || Number.isNaN(Number(value))) return '—'
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(Number(value))
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[ё]/g, 'e')
    .replace(/[^a-z0-9а-я\s-]/gi, '')
    .replace(/[а-я]/gi, (ch) => {
      const map: Record<string, string> = {
        а: 'a',
        б: 'b',
        в: 'v',
        г: 'g',
        д: 'd',
        е: 'e',
        ж: 'zh',
        з: 'z',
        и: 'i',
        й: 'y',
        к: 'k',
        л: 'l',
        м: 'm',
        н: 'n',
        о: 'o',
        п: 'p',
        р: 'r',
        с: 's',
        т: 't',
        у: 'u',
        ф: 'f',
        х: 'h',
        ц: 'ts',
        ч: 'ch',
        ш: 'sh',
        щ: 'sch',
        ъ: '',
        ы: 'y',
        ь: '',
        э: 'e',
        ю: 'yu',
        я: 'ya',
      }
      return map[ch] ?? ''
    })
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}
