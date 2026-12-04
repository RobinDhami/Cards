export type ApiErrorPayload = {
  ok?: boolean
  message?: string
  error?: string
  errors?: Record<string, string[]>
}

export class ApiError extends Error {
  status: number
  errors: Record<string, string[]>

  constructor(message: string, status: number, errors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

const configuredBackendOrigin = String(import.meta.env.VITE_API_BASE_URL ?? '')
  .trim()
  .replace(/\/+$/, '')

export const backendOrigin = configuredBackendOrigin
  || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '')

export function apiHref(href: string) {
  if (!configuredBackendOrigin || href.startsWith('http://') || href.startsWith('https://')) {
    return href
  }
  return `${configuredBackendOrigin}${href.startsWith('/') ? href : `/${href}`}`
}

export function appHref(href: string) {
  if (!href || href.startsWith('/') || !backendOrigin || !href.startsWith(backendOrigin)) {
    return href
  }

  const url = new URL(href)
  return `${url.pathname}${url.search}${url.hash}`
}

export function backendHref(href: string) {
  if (
    !href
    || href.startsWith('http://')
    || href.startsWith('https://')
    || href.startsWith('mailto:')
    || href.startsWith('tel:')
    || href.startsWith('#')
  ) {
    return href
  }
  return `${backendOrigin}${href}`
}

let csrfToken = ''
let csrfRequest: Promise<string> | null = null

function responseFallbackMessage(status: number) {
  if ([502, 503, 504].includes(status)) {
    return 'The backend server is unavailable. Start Django on port 8000 and try again.'
  }
  return 'We could not complete that request. Please try again.'
}

async function readJsonPayload<T>(response: Response): Promise<T | null> {
  const text = await response.text()
  if (!text.trim()) return null
  try {
    return JSON.parse(text) as T
  } catch {
    throw new ApiError('The server returned an invalid response. Please try again.', response.status)
  }
}

function cookieValue(name: string) {
  const prefix = `${name}=`
  const match = document.cookie
    .split(';')
    .map((item) => item.trim())
    .find((item) => item.startsWith(prefix))
  return match ? decodeURIComponent(match.slice(prefix.length)) : ''
}

async function ensureCsrfToken(forceRefresh = false) {
  if (forceRefresh) csrfToken = ''
  if (csrfToken && !forceRefresh) return csrfToken
  const cookieToken = cookieValue('csrftoken')
  if (cookieToken && !forceRefresh) {
    csrfToken = cookieToken
    return csrfToken
  }
  if (!csrfRequest) {
    csrfRequest = fetch(apiHref('/api/session/'), {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
      .then(async (response) => {
        const contentType = response.headers.get('content-type') ?? ''
        const payload = contentType.includes('application/json')
          ? await readJsonPayload<{ csrfToken?: string; message?: string }>(response)
          : null
        if (!response.ok) {
          throw new ApiError(payload?.message ?? responseFallbackMessage(response.status), response.status)
        }
        // Prefer the token actually stored in the browser cookie. Some reverse
        // proxies can serve a masked response token from a different cache
        // variation; the cookie is the source Django validates against.
        csrfToken = cookieValue('csrftoken') || payload?.csrfToken || ''
        return csrfToken
      })
      .finally(() => {
        csrfRequest = null
      })
  }
  return csrfRequest
}

export async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase()
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = await ensureCsrfToken()
    if (token) headers.set('X-CSRFToken', token)
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const request = () => fetch(apiHref(url), {
    ...options,
    credentials: 'include',
    headers,
  })
  let response = await request()

  // A development server restart or switching between localhost and 127.0.0.1
  // can leave the browser with a stale CSRF token. Refresh it once and retry
  // unsafe requests before showing an authentication error.
  const firstContentType = response.headers.get('content-type') ?? ''
  const isCsrfRejection = response.status === 403 && !firstContentType.includes('application/json')
  if (isCsrfRejection && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = await ensureCsrfToken(true)
    if (token) headers.set('X-CSRFToken', token)
    response = await request()
  }
  const contentType = response.headers.get('content-type') ?? ''
  const payload = contentType.includes('application/json')
    ? await readJsonPayload<ApiErrorPayload & T>(response)
    : null

  if (!response.ok) {
    const message = payload?.message ?? payload?.error ?? responseFallbackMessage(response.status)
    notify({ kind: 'error', title: 'Could not complete that action', message })
    throw new ApiError(
      message,
      response.status,
      payload?.errors,
    )
  }
  return payload as T
}

export function jsonBody(value: unknown) {
  return JSON.stringify(value)
}

export function queryString(params: Record<string, string | number | undefined | null>) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value) !== '') {
      query.set(key, String(value))
    }
  })
  const value = query.toString()
  return value ? `?${value}` : ''
}

export function displayError(error: unknown) {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return 'Something went wrong. Please try again.'
}
import { notify } from './notices'
