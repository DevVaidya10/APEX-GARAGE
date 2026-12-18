const BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request(path, { signal } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      signal,
      headers: { Accept: 'application/json' },
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiError('Could not reach the APEX GARAGE API. Check that the server is running.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }
  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  if (!res.ok) {
    const info = body?.error || {};
    throw new ApiError(info.message || `Request failed with HTTP ${res.status}.`, {
      status: res.status,
      code: info.code || 'HTTP_ERROR',
    });
  }
  return body;
}

function qs(params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  }
  const s = search.toString();
  return s ? `?${s}` : '';
}

export const api = {
  meta: (opts) => request('/api/meta', opts).then((r) => r.data),
  brands: (opts) => request('/api/brands', opts),
  brand: (id, opts) => request(`/api/brands/${encodeURIComponent(id)}`, opts).then((r) => r.data),
  cars: (params, opts) => request(`/api/cars${qs(params)}`, opts),
  car: (id, opts) => request(`/api/cars/${encodeURIComponent(id)}`, opts).then((r) => r.data),
  specifications: (id, opts) => request(`/api/cars/${encodeURIComponent(id)}/specifications`, opts).then((r) => r.data),
  components: (id, opts) => request(`/api/cars/${encodeURIComponent(id)}/components`, opts).then((r) => r.data),
  audio: (id, opts) => request(`/api/cars/${encodeURIComponent(id)}/audio`, opts).then((r) => r.data),
  assets: (id, opts) => request(`/api/cars/${encodeURIComponent(id)}/assets`, opts).then((r) => r.data),
  compare: (first, second, opts) =>
    request(`/api/compare${qs({ first, second })}`, opts).then((r) => r.data),
};

/** Tiny module-level cache for static catalog lists used across pages. */
const cache = new Map();
export function cached(key, loader) {
  if (!cache.has(key)) cache.set(key, loader().catch((err) => { cache.delete(key); throw err; }));
  return cache.get(key);
}
