// Shared helper for calling the Express API.
// Until the Authentication module is merged, the chosen demo user is sent in X-User-Id.

export function getCurrentUserId() {
  return localStorage.getItem('clubhub-user-id') || '';
}

export function setCurrentUserId(id) {
  localStorage.setItem('clubhub-user-id', String(id));
}

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-User-Id': getCurrentUserId() },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
