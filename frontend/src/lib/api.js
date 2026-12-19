import { load, save, remove } from './storage'

// In production the backend serves the app, so the API lives at the same address.
const BASE = (import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? '' : 'http://127.0.0.1:8000')).replace(/\/$/, '')
const SESSION_KEY = 'nexora.session'

export const getSession = () => load(SESSION_KEY, null)
export const setSession = session => (session ? save(SESSION_KEY, session) : remove(SESSION_KEY))

let onAuthLost = () => {}
export const setAuthLostHandler = fn => { onAuthLost = fn }

export async function api(path, options = {}) {
  const token = getSession()?.token
  let response
  try {
    response = await fetch(`${BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    })
  } catch {
    throw new Error("Can't reach NEXORA. Check your internet connection and try again.")
  }
  if (!response.ok) {
    let detail = `Something went wrong (error ${response.status}).`
    try {
      const body = await response.json()
      if (typeof body.detail === 'string') detail = body.detail
      else if (Array.isArray(body.detail)) detail = 'Please check what you entered and try again.'
    } catch { /* keep the default message */ }
    if (response.status === 401 && token && !path.startsWith('/api/auth/')) onAuthLost()
    throw new Error(detail)
  }
  if (response.status === 204) return null
  return response.json()
}

export function ask(messages, { mode = 'chat', context = true } = {}) {
  return api('/api/chat/', {
    method: 'POST',
    body: JSON.stringify({
      messages: messages.map(({ role, content }) => ({ role, content })),
      mode,
      use_workspace_context: context,
    }),
  })
}

export const signIn = (username, password) =>
  api('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) })

export const signUp = (username, password, invite) =>
  api('/api/auth/register', { method: 'POST', body: JSON.stringify({ username, password, invite }) })
