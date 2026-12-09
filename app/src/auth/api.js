// Talks to the ByteGuard server (../server) at /api on the same address.
// Errors come back as an ApiError; status 0 means "server not reachable".
export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error ?? 'network')
    this.status = status
    this.body = body
  }
}

export async function api(path, { method = 'GET', body, keepalive } = {}) {
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      keepalive,
    })
  } catch {
    throw new ApiError(0, null) // offline, or the server is not running
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  // A non-JSON answer (for example the dev server's own error page) counts as "not reachable".
  if (!res.ok) throw new ApiError(data ? res.status : res.status === 401 ? 401 : 0, data)
  return data
}
