export function changeSession(method: 'POST' | 'DELETE', body: { code?: string }) {
  return fetch('/api/session', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  })
}
