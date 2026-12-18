import { HttpError } from '../lib/http.js';

/**
 * Freesound API proxy. The API key lives only in the server environment
 * (FREESOUND_API_KEY) and is never exposed to the browser. If no key is
 * configured the endpoint reports a clear 503 and the UI continues to use the
 * verified, bundled CC BY 3.0 recordings.
 */

const LICENSE_URLS = {
  'Creative Commons 0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  'Attribution': 'https://creativecommons.org/licenses/by/4.0/',
  'Attribution NonCommercial': 'https://creativecommons.org/licenses/by-nc/4.0/',
  'Attribution 3.0': 'https://creativecommons.org/licenses/by/3.0/',
};

export async function searchFreesound({ q, page = 1, pageSize = 12 } = {}, env = process.env) {
  const key = env.FREESOUND_API_KEY;
  if (!key) {
    throw new HttpError(
      503,
      'FREESOUND_NOT_CONFIGURED',
      'Freesound search is disabled because FREESOUND_API_KEY is not configured on the server. The bundled vehicle recordings remain available.'
    );
  }
  const query = String(q || '').trim();
  if (!query) throw new HttpError(400, 'BAD_REQUEST', 'Provide a search query with ?q=.');

  const params = new URLSearchParams({
    query,
    page: String(Math.max(1, Number(page) || 1)),
    page_size: String(Math.min(30, Math.max(1, Number(pageSize) || 12))),
    fields: 'id,name,description,license,username,duration,previews,url',
    token: key,
  });
  const response = await fetch(`https://freesound.org/apiv2/search/text/?${params.toString()}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'ApexGarage/1.0 (Freesound proxy)' },
  });
  if (!response.ok) {
    throw new HttpError(502, 'FREESOUND_UPSTREAM_ERROR', `Freesound responded with HTTP ${response.status}.`);
  }
  const json = await response.json();
  return {
    query,
    count: json.count ?? 0,
    next: json.next || null,
    results: (json.results || []).map((r) => ({
      id: r.id,
      name: r.name,
      username: r.username,
      duration: r.duration,
      license: r.license,
      licenseUrl: LICENSE_URLS[r.license] || null,
      commercialUse: !/NonCommercial/i.test(r.license || ''),
      previewUrl: r.previews?.['preview-hq-mp3'] || r.previews?.['preview-lq-mp3'] || null,
      pageUrl: r.url || `https://freesound.org/s/${r.id}/`,
    })),
    notice: 'Results come from the Freesound API. Always verify that a recording is vehicle-specific and that its license permits your intended use (avoid NC licenses for commercial use).',
  };
}
