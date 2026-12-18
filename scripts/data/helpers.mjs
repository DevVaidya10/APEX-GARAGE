export const ACCESSED = '2026-12-16';

export const spec = (label, value, opts = {}) => ({
  label,
  value: value === undefined ? null : value,
  ...(opts.sourceId ? { sourceId: opts.sourceId } : {}),
  ...(opts.note ? { note: opts.note } : {}),
});

export const section = (id, title, items) => ({ id, title, items });

export const source = (id, title, publisher, url, type) => ({
  id,
  title,
  publisher,
  url,
  type,
  accessed: ACCESSED,
});

/**
 * Component / hotspot definition.
 * `viewer` is either { node: 'gltfNodeName' } (resolved against the real mesh) or
 * { anchor: [x, y, z] } in normalised showroom coordinates (length 4.6 along +Z,
 * front at +Z, ground at y = 0, car centred on X/Z).
 */
export const component = (id, name, shortName, category, viewer, summary, specs, sourceIds) => ({
  id,
  name,
  shortName,
  category,
  viewer,
  summary,
  specs: specs.map(([label, value, note]) => ({ label, value, ...(note ? { note } : {}) })),
  sourceIds,
});

export const cue = (id, label, description) => ({ id, label, description });
