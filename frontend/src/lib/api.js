// In production the backend serves the app, so the API lives at the same address.
const BASE = (import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? '' : 'http://127.0.0.1:8000')).replace(/\/$/, '')

export async function api(path, options = {}) {
  let response
  try {
    response = await fetch(`${BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    })
  } catch {
    throw new Error("Can't reach the NEXORA backend. Start it, then try again.")
  }
  if (!response.ok) {
    let detail = `Something went wrong (error ${response.status}).`
    try {
      const body = await response.json()
      if (typeof body.detail === 'string') detail = body.detail
    } catch { /* keep the default message */ }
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
