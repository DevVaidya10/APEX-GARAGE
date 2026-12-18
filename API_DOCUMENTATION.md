# API Documentation

Base URL (local development): `http://127.0.0.1:4000/api`
In production the API is served from the same origin as the web app under `/api`.

All responses are JSON (`Content-Type: application/json; charset=utf-8`) and are compressed. Only `GET` and `OPTIONS` are supported. Every `/api` route is rate limited per IP (default **600 requests / 15 minutes**; override with `RATE_LIMIT_MAX`).

## Conventions

**Success envelope** — list endpoints return counts plus `data`; single-resource endpoints wrap the object in `{ "data": … }`. Health is returned flat.

**Error envelope** — every error uses the same shape:

```json
{
  "error": {
    "code": "CAR_NOT_FOUND",
    "message": "No vehicle found for \"nope\". Use a valid car id or slug from GET /api/cars.",
    "status": 404
  }
}
```

| HTTP | `code` | When |
| --- | --- | --- |
| 400 | `MISSING_COMPARE_PARAMS` | `/api/compare` called without `first` and `second` |
| 400 | `SAME_VEHICLE` | `/api/compare` called with the same vehicle twice |
| 400 | `BAD_REQUEST` | `/api/audio/search` called without `q` |
| 400 | `INVALID_JSON` | Request body is not valid JSON |
| 413 | `PAYLOAD_TOO_LARGE` | Request body exceeds the 64 kB limit |
| 404 | `CAR_NOT_FOUND` | Unknown vehicle id or slug |
| 404 | `BRAND_NOT_FOUND` | Unknown brand id or slug |
| 404 | `NOT_FOUND` | Unknown `/api/*` path |
| 429 | `RATE_LIMITED` | Rate limit exceeded; see `RateLimit-*` headers |
| 502 | `FREESOUND_UPSTREAM_ERROR` | Freesound API returned an error |
| 503 | `FREESOUND_NOT_CONFIGURED` | `FREESOUND_API_KEY` missing on the server |
| 500 | `INTERNAL_ERROR` | Unexpected server failure |

**Missing data rule** — unverifiable specifications are `null` in JSON and displayed as `"Not available"` in the UI.

**Identifiers** — vehicles may be addressed by `id` or `slug` (identical for all current cars), e.g. `ferrari-458-italia`. Brands use their `id`/`slug`, e.g. `bmw`.

**Security headers** — Helmet sets a strict Content-Security-Policy (`default-src 'self'`; `script-src 'self' 'wasm-unsafe-eval'` for the self-hosted Draco WebAssembly decoder, with `unsafe-eval` and inline scripts still blocked; `connect-src 'self' blob:`; `img-src 'self' data: blob:`; `worker-src 'self' blob:`; `object-src 'none'`; `frame-ancestors 'none'`), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and disables `X-Powered-By`.

---

## `GET /api/health`

Liveness probe and active data store.

```json
{
  "status": "ok",
  "service": "apex-garage-api",
  "version": "1.0.0",
  "dataStore": "json",
  "time": "2026-12-16T23:20:00.000Z"
}
```

---

## `GET /api/meta`

Service metadata, dataset manifest and endpoint list.

```json
{
  "data": {
    "name": "APEX GARAGE API",
    "version": "1.0.0",
    "dataStore": "json",
    "dataset": {
      "name": "APEX GARAGE dataset",
      "generatedAt": "2026-12-16T17:21:18.512Z",
      "rules": ["…"],
      "counts": {
        "brands": 10, "brandsWithVerifiedCars": 4, "brandsAssetPending": 6,
        "cars": 9, "verifiedModels": 9, "carsWithAudio": 6, "carsWithoutAudio": 3,
        "carsWithInterior": 1, "renderedAudioCues": 36
      },
      "models": [{ "id": "ferrari-458-italia", "file": "/models/ferrari-458-italia.glb", "bytes": 1681572, "sha256": "…", "license": "CC BY 4.0", "creator": "vicent091036" }]
    },
    "brandCount": 10,
    "carCount": 9,
    "freesoundSearchConfigured": false,
    "endpoints": ["GET /api/health", "GET /api/meta", "…"]
  }
}
```

---

## `GET /api/brands`

All mapped marques with verification status and counts.

```json
{
  "count": 10,
  "verifiedCount": 4,
  "pendingCount": 6,
  "data": [
    {
      "id": "ferrari", "slug": "ferrari", "name": "Ferrari", "legalName": "Ferrari N.V.",
      "monogram": "F", "country": "Italy", "headquarters": "Maranello", "founded": 1939,
      "roadCarsSince": 1947, "accent": "#e0312b", "tagline": "…", "description": "…",
      "focus": ["…"], "status": "verified",
      "carCount": 3, "verifiedModelCount": 3, "audioArchiveCount": 1,
      "carIds": ["ferrari-458-italia", "ferrari-sf90-xx", "ferrari-12cilindri"]
    },
    {
      "id": "porsche", "slug": "porsche", "name": "Porsche", "status": "asset-pending",
      "carCount": 0, "verifiedModelCount": 0, "audioArchiveCount": 0, "carIds": [],
      "pendingReason": "…", "whyAssetPending": "…",
      "whatWeNeed": ["…"], "targetModels": ["911 Carrera (992)", "…"], "pendingSince": "2026-12-16"
    }
  ]
}
```

Brand summaries for `asset-pending` marques include `pendingReason`, `whyAssetPending` (alias), `whatWeNeed`, `targetModels` and `pendingSince`.

---

## `GET /api/brands/:id`

Brand summary plus its verified vehicles (car summaries) and sources, or its asset-pending dossier. `404 BRAND_NOT_FOUND` if unknown.

```json
{
  "data": {
    "id": "mclaren", "name": "McLaren", "status": "verified",
    "cars": [{ "id": "mclaren-570s", "fullName": "McLaren 570S Coupé", "heroImage": "/images/cars/mclaren-570s/hero.webp", "…": "…" }],
    "sources": [{ "id": "mclaren-570s-official", "title": "…", "publisher": "…", "url": "https://…", "type": "manufacturer", "accessed": "2026-12-16" }],
    "assetPending": null
  }
}
```

For a pending marque (`/api/brands/porsche`): `"cars": []`, `"assetPending": { "reason": "…", "pendingSince": "2026-12-16", "whatWeNeed": ["…"], "targetModels": ["…"] }`.

---

## `GET /api/cars`

Returns verified vehicle **summaries**, with filtering and sorting. `total` is the size of the full verified collection; `count` is the number returned after filters.

### Query parameters

| Parameter | Values | Behaviour |
| --- | --- | --- |
| `q` | free text | Every whitespace-separated term must appear (case-insensitive) in name, brand, year, category, body style, engine, drivetrain, induction, tagline or summary |
| `brand` | brand id (`ferrari`, `lamborghini`, `mclaren`, `bmw`) | Exact brand match |
| `category` | `Supercar`, `Hypercar`, `Grand tourer`, `Sports car`, `Performance coupé`, `Performance saloon` | Exact category match |
| `induction` | `Naturally aspirated`, `Twin-turbo`, `Plug-in hybrid` (aliases: `na`, `naturally`, `turbo`, `hybrid`, `phev`) | Powertrain filter |
| `audio` | `available` \| `unavailable` (also `true` \| `false`) | Vehicles with/without a licensed recording |
| `interior` | `1` \| `true` | Only models with a calibrated, verified in-cabin camera view (currently the Ferrari 458 Italia) |
| `sort` | `featured` (default), `name-asc`, `name-desc`, `power-desc`, `power-asc`, `zeroTo100-asc`, `weight-asc`, `topSpeed-desc`, `newest`, `oldest` | Unknown keys fall back to `featured`. Vehicles with `null` sort values always sort last |

### Response

```json
{
  "count": 2,
  "total": 9,
  "meta": {
    "sort": "power-desc",
    "availableSorts": ["featured", "name-asc", "name-desc", "power-desc", "power-asc", "zeroTo100-asc", "weight-asc", "topSpeed-desc", "newest", "oldest"],
    "filters": {
      "brands": ["ferrari", "lamborghini", "mclaren", "bmw"],
      "categories": ["Grand tourer", "Hypercar", "Performance coupé", "Performance saloon", "Sports car", "Supercar"],
      "inductions": ["Naturally aspirated", "Twin-turbo", "Plug-in hybrid"],
      "sorts": ["featured", "…"]
    },
    "applied": { "q": null, "brand": "ferrari", "category": null, "induction": null, "audio": null, "interior": null }
  },
  "data": [
    {
      "id": "ferrari-sf90-xx", "slug": "ferrari-sf90-xx",
      "brandId": "ferrari", "brandName": "Ferrari",
      "name": "SF90 XX Stradale", "fullName": "Ferrari SF90 XX Stradale",
      "year": 2023, "modelYears": "2023–2024 (limited series)",
      "productionStatus": "Limited series — 799 coupés",
      "category": "Hypercar", "bodyStyle": "Berlinetta (2-door coupé)", "country": "Italy",
      "engineSummary": "4.0 L twin-turbo V8 plug-in hybrid",
      "drivetrainSummary": "Mid-engine, all-wheel drive (electric front axle)",
      "induction": "Plug-in hybrid", "forcedInduction": true, "hybrid": true,
      "tagline": "…", "summary": "…",
      "finish": { "name": "…", "hex": "#…" }, "accent": "#e0312b",
      "price": { "amount": null, "currency": "EUR", "note": "…" },
      "metrics": {
        "powerPs": 1030, "powerKw": 758, "torqueNm": 804, "zeroTo100": 2.3, "zeroTo200": null,
        "topSpeedKph": 320, "topSpeedNote": null, "weightKg": 1560, "weightBasis": "Dry weight",
        "displacementCc": 3990, "cylinders": 8, "seats": 2, "doors": 2, "modelYear": 2023,
        "powerToWeightPsPerT": 660.3, "specificOutputPsPerL": 258.1, "torquePerLitre": 201.5
      },
      "audioAvailable": false, "modelAvailable": true, "interiorAvailable": false,
      "heroImage": "/images/cars/ferrari-sf90-xx/hero.webp",
      "gallery": [{ "view": "hero", "src": "/images/cars/ferrari-sf90-xx/hero.webp", "alt": "…", "caption": "…" }],
      "highlights": ["…"]
    }
  ]
}
```

---

## `GET /api/cars/:id`

Full vehicle record for the detail page. Adds `brand` (summary), `related` (up to 3 same-brand/same-category summaries), `interiorAvailable` (mirror of `viewer.interiorAvailable`), `availableViews`, and `unknownSpecCount` (number of `null` spec values). `404 CAR_NOT_FOUND` if unknown.

```json
{
  "data": {
    "id": "ferrari-458-italia", "slug": "ferrari-458-italia",
    "brandId": "ferrari", "brandName": "Ferrari",
    "name": "458 Italia", "fullName": "Ferrari 458 Italia",
    "year": 2009, "modelYears": "2009–2015", "productionStatus": "…",
    "category": "Supercar", "bodyStyle": "Berlinetta (2-door coupé)", "country": "Italy",
    "engineSummary": "4.5-litre naturally aspirated V8", "drivetrainSummary": "Mid-engine, rear-wheel drive",
    "induction": "Naturally aspirated", "forcedInduction": false, "hybrid": false,
    "tagline": "…", "summary": "…",
    "overview": ["paragraph", "…"], "highlights": ["…"],
    "finish": { "name": "Rosso red (baked finish)", "hex": "#d4221c" },
    "accent": "#e0312b",
    "price": { "amount": null, "currency": "USD", "note": "…" },
    "metrics": { "powerPs": 570, "…": "…" },
    "specifications": [
      {
        "id": "engine", "title": "Engine",
        "items": [{ "label": "Configuration", "value": "4.5-litre V8, naturally aspirated", "sourceId": "ferrari-official" }]
      }
    ],
    "components": [
      {
        "id": "engine", "name": "Naturally aspirated V8", "shortName": "Engine", "category": "Powertrain",
        "summary": "…", "specs": [{ "label": "Displacement", "value": "4,499 cc" }], "sourceIds": ["ferrari-official"]
      }
    ],
    "sources": [{ "id": "ferrari-official", "title": "…", "publisher": "Ferrari N.V.", "url": "https://…", "type": "manufacturer", "accessed": "2026-12-16" }],
    "viewer": {
      "modelUrl": "/models/ferrari-458-italia.glb",
      "rotation": [0, 180, 0],
      "interiorAvailable": true,
      "interiorCamera": { "position": [0.24, 0.82, -0.13], "target": [0.06, 0.7, 0.72] },
      "finishNote": "…",
      "hotspots": [{ "id": "engine", "label": "Engine", "node": "engine" }],
      "normalisedLength": 4.6,
      "hotspotCoordinateSystem": "…",
      "mouseControls": "…"
    },
    "audio": { "available": true, "…": "see /audio" },
    "audioAvailable": true, "modelAvailable": true, "interiorAvailable": true,
    "assets": { "model": { "…": "see /assets" }, "gallery": ["…"], "licenseSummary": "…", "viewerNote": "…" },
    "brand": { "id": "ferrari", "name": "Ferrari", "…": "…" },
    "related": [{ "id": "ferrari-sf90-xx", "fullName": "Ferrari SF90 XX Stradale", "…": "…" }],
    "availableViews": ["hero", "side", "rear", "front", "interior"],
    "unknownSpecCount": 3
  }
}
```

**Hotspots:** each hotspot is `{ id, label, node }` or `{ id, label, anchor: [x, y, z] }`. Every hotspot `id` matches a component `id`. `node` hotspots are anchored at runtime to the computed bounding-box centre of that glTF mesh; `anchor` hotspots use coordinates in the normalised showroom space (see [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md)).

---

## `GET /api/cars/:id/specifications`

Sectioned specification sheet with source references and numeric metrics.

```json
{
  "data": {
    "carId": "ferrari-458-italia", "slug": "ferrari-458-italia",
    "fullName": "Ferrari 458 Italia", "modelYears": "2009–2015",
    "sections": [
      {
        "id": "engine", "title": "Engine",
        "items": [{ "label": "Displacement", "value": "4,499 cc", "sourceId": "ferrari-official", "note": "optional clarification" }]
      }
    ],
    "numeric": { "powerPs": 570, "powerKw": 419, "torqueNm": 540, "zeroTo100": 3.4, "zeroTo200": null, "weightKg": 1380, "weightBasis": "Dry weight", "…": "…" },
    "unknownSpecCount": 3,
    "missingValueLabel": "Not available",
    "sources": [{ "id": "ferrari-official", "title": "…", "publisher": "…", "url": "https://…", "type": "manufacturer", "accessed": "2026-12-16" }]
  }
}
```

Values that could not be verified are `null`. Sections are `engine`, `performance`, `chassis`, `dimensions`, `ownership`.

---

## `GET /api/cars/:id/components`

Engineering components shown in the studio’s Component Explorer, each paired with its hotspot definition.

```json
{
  "data": {
    "carId": "ferrari-458-italia", "fullName": "Ferrari 458 Italia",
    "modelUrl": "/models/ferrari-458-italia.glb",
    "interiorAvailable": true,
    "hotspotNote": "Hotspots with a node are anchored to that glTF mesh’s computed bounds at runtime; others use verified coordinates in the normalised showroom.",
    "components": [
      {
        "id": "engine", "name": "Naturally aspirated V8", "shortName": "Engine", "category": "Powertrain",
        "summary": "…", "specs": [{ "label": "Displacement", "value": "4,499 cc" }],
        "sourceIds": ["ferrari-official"],
        "hotspot": { "id": "engine", "label": "Engine", "node": "engine" }
      }
    ],
    "sources": ["…"]
  }
}
```

---

## `GET /api/cars/:id/audio`

The vehicle’s engine/exhaust audio archive. Six cue slots always exist (`start`, `idle`, `rev`, `acceleration`, `exhaust`, `racing`).

### Available recording

```json
{
  "data": {
    "carId": "lamborghini-aventador", "fullName": "Lamborghini Aventador LP 700-4",
    "available": true,
    "cues": [
      {
        "id": "start", "label": "Start engine", "description": "…",
        "available": true,
        "file": "/audio/lamborghini-aventador/start.mp3",
        "duration": 6,
        "peaks": [0.42, 0.61, "… 72 normalised values 0–1"],
        "sourceStart": 0, "sourceEnd": 6
      }
    ],
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "recording": {
      "title": "Lamborghini Aventador - engine and exhaust sound",
      "performer": "Super Cars for you (YouTube)",
      "source": "Wikimedia Commons",
      "sourcePage": "https://commons.wikimedia.org/wiki/File:…",
      "originalUrl": "https://www.youtube.com/watch?v=oMKxhIcSmZs",
      "sourceFile": "…opus",
      "durationSeconds": 600,
      "modificationNote": "Vehicle-specific Aventador recording … Six short excerpts were trimmed, faded and loudness-normalised (-16 LUFS); …"
    },
    "attribution": "“Lamborghini Aventador - engine and exhaust sound” by Super Cars for you (YouTube), via Wikimedia Commons, licensed under CC BY 3.0 (…). Excerpts edited by APEX GARAGE.",
    "notice": "Cue buttons play short, loudness-normalised excerpts of the licensed source recording; …"
  }
}
```

Cue labels: `Start engine`, `Idle`, `Rev engine`, `Acceleration`, `Exhaust`, `Racing sound`. `peaks` is a 72-value waveform used by the console for rendering and seeking.

### Unavailable recording

For vehicles with no verified, vehicle-specific, commercially licensed recording (`ferrari-sf90-xx`, `ferrari-12cilindri`, `mclaren-artura`):

```json
{
  "data": {
    "carId": "mclaren-artura", "fullName": "McLaren Artura (2023)",
    "available": false,
    "unavailableMessage": "Authentic recording currently unavailable.",
    "reason": "No vehicle-specific Artura recording with a verified, commercially compatible license was located as of 2026-12-16.",
    "cues": [
      { "id": "start", "label": "Start engine", "available": false, "file": null, "duration": null, "peaks": [] }
    ],
    "notice": "…"
  }
}
```

The UI shows `"Authentic recording currently unavailable."` and disables every cue. Audio is never borrowed from another vehicle and never synthesised.

---

## `GET /api/cars/:id/assets`

Provenance and licence record for the 3D model, plus the rendered gallery.

```json
{
  "data": {
    "carId": "ferrari-458-italia", "fullName": "Ferrari 458 Italia",
    "finish": { "name": "…", "hex": "#…" },
    "licenseSummary": "…",
    "model": {
      "available": true,
      "format": "GLB (glTF 2.0 binary)",
      "url": "/models/ferrari-458-italia.glb",
      "localPath": "client/public/models/ferrari-458-italia.glb",
      "bytes": 1681572,
      "sha256": "cafe3f48da6797aa9bde75ca768bc5b57db366575fd233e90df186ae988a876e",
      "title": "Ferrari 458 Italia",
      "creator": "vicent091036",
      "creatorUrl": "https://sketchfab.com/…",
      "sourcePlatform": "Sketchfab — mirrored in the three.js examples repository",
      "sourcePage": "https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6",
      "downloadUrl": "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/ferrari.glb",
      "mirrorUrl": "https://github.com/mrdoob/three.js/blob/dev/examples/models/gltf/ferrari.glb",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "commercialUse": "Permitted with attribution",
      "modifications": "None by APEX GARAGE. …",
      "attributionLine": "“Ferrari 458 Italia” by vicent091036, licensed CC BY 4.0 (…).",
      "licenseEvidence": "…",
      "verification": ["…", "…"],
      "verifiedOn": "2026-12-16"
    },
    "gallery": [{ "view": "hero", "src": "/images/cars/ferrari-458-italia/hero.webp", "alt": "…", "caption": "…" }],
    "interiorAvailable": true,
    "dracoDecoderPath": "/draco/",
    "viewerNote": "…",
    "audioSummary": {
      "available": true,
      "unavailableMessage": "Authentic recording currently unavailable.",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
      "attribution": "…",
      "sourcePage": "https://commons.wikimedia.org/wiki/File:…"
    }
  }
}
```

For cars without audio, `audioSummary` has `available: false`, `unavailableMessage` and `reason`.

---

## `GET /api/compare?first={id}&second={id}`

Compares two distinct verified vehicles. Parameters `first` and `second` are required.

- Missing either → `400 MISSING_COMPARE_PARAMS`
- Unknown id → `404 CAR_NOT_FOUND`
- Same vehicle twice → `400 SAME_VEHICLE`

### Response structure

```json
{
  "data": {
    "first": { "id": "ferrari-458-italia", "brandName": "Ferrari", "fullName": "Ferrari 458 Italia", "name": "458 Italia", "modelYears": "2009–2015", "accent": "#e0312b", "engineSummary": "…", "metrics": { "…": "…" }, "heroImage": "/images/cars/ferrari-458-italia/hero.webp", "audioAvailable": true, "interiorAvailable": true, "…": "…" },
    "second": { "id": "bmw-m4-competition", "…": "…" },
    "groups": ["Powertrain", "Performance", "Chassis & drivetrain", "Dimensions & weight", "Ownership"],
    "rows": [
      {
        "id": "powerPs", "group": "Powertrain", "label": "Max power", "kind": "numeric",
        "better": "higher", "unit": "PS",
        "first": { "raw": 570, "display": "570 PS" },
        "second": { "raw": 510, "display": "510 PS" },
        "winner": "first"
      },
      {
        "id": "engine", "group": "Powertrain", "label": "Engine summary", "kind": "text",
        "better": null, "unit": null,
        "first": { "raw": "4.5 L naturally aspirated V8", "display": "4.5 L naturally aspirated V8" },
        "second": { "raw": "3.0 L twin-turbo inline-six", "display": "3.0 L twin-turbo inline-six" },
        "winner": null
      }
    ],
    "charts": [
      {
        "id": "powerPs", "label": "Power", "unit": "PS", "lowerIsBetter": false, "digits": 0,
        "data": [
          { "key": "first", "name": "458 Italia", "shortName": "Ferrari", "value": 570, "accent": "#e0312b" },
          { "key": "second", "name": "M4 Competition", "shortName": "BMW M", "value": 510, "accent": "#e0c21c" }
        ],
        "winner": "first"
      }
    ],
    "profile": [
      { "id": "power", "label": "Power", "lowerIsBetter": false, "first": 56, "second": 44 }
    ],
    "profileNote": "Percentile ranks (0–100) within the verified APEX GARAGE collection. 100 = strongest in the collection for that metric; null means no verified value.",
    "winSummary": {
      "first": ["Max power", "Max power (kW)", "Power-to-weight", "0–100 km/h", "Top speed", "Weight"],
      "second": ["Max torque", "Specific output"],
      "ties": [],
      "firstCount": 6, "secondCount": 2,
      "notCompared": ["0–200 km/h"]
    }
  }
}
```

### Row semantics

- **Numeric rows** have `first.raw` / `second.raw` as numbers or `null`. `winner` is `"first"`, `"second"`, `"tie"`, or `null` when either value is missing or when the row has no better direction (`better: null`, e.g. displacement, cylinders, seats, doors).
- **Text rows** (`kind: "text"`) are informational and never award a winner.
- **`charts`** — six headline measures: `powerPs`, `torqueNm`, `powerToWeight`, `zeroTo100`, `topSpeedKph`, `weightKg`.
- **`profile`** — percentile rank (0–100) of each car against all 9 verified cars for seven axes (`power`, `torque`, `powerToWeight`, `specificOutput`, `acceleration`, `topSpeed`, `lightness`). `null` when the car lacks that value.
- **`winSummary.notCompared`** lists comparable numeric rows that could not be judged because one or both values are `null`.

---

## `GET /api/audio/search?q={query}&page={n}&pageSize={n}` (optional)

Server-side proxy to the Freesound API v2. **Requires `FREESOUND_API_KEY` in the server environment**; the key never reaches the browser. Results are informational leads only — nothing is added to the archive automatically.

| Parameter | Default | Notes |
| --- | --- | --- |
| `q` | – | Required search text; missing → `400 BAD_REQUEST` |
| `page` | `1` | ≥ 1 |
| `pageSize` | `12` | Clamped 1–30 |

```json
{
  "data": {
    "query": "Lamborghini Huracan",
    "count": 42,
    "next": "https://freesound.org/apiv2/search/text/?…",
    "results": [
      {
        "id": 564373, "name": "…", "username": "JaimeLopes", "duration": 31.2,
        "license": "Creative Commons 0",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
        "commercialUse": true,
        "previewUrl": "https://cdn.freesound.org/previews/…-hq.mp3",
        "pageUrl": "https://freesound.org/people/JaimeLopes/sounds/564373/"
      }
    ],
    "notice": "Results come from the Freesound API. Always verify that a recording is vehicle-specific …"
  }
}
```

Without a key: `503 FREESOUND_NOT_CONFIGURED`. `commercialUse` is `false` for NonCommercial licences so the UI can flag them. Note: sound 585215 (`myeclecticself`, a 2018 Maserati GranTurismo, CC0) is a Maserati-only recording and must **never** be assigned to any vehicle outside Maserati.

---

## Static assets served by the production server

| Path | Content | Cache-Control |
| --- | --- | --- |
| `/assets/*` | Hashed Vite bundles | `public, max-age=31536000, immutable` |
| `/models/*.glb`, `/draco/*`, `/audio/**/*.mp3`, `/images/**/*.webp` | 3D models, Draco decoder, cue excerpts, gallery renders | `public, max-age=604800` |
| `/`, `/collection`, `/cars/:id`, … | `index.html` (SPA fallback) | `no-cache` |

These paths are served by Express only when `client/dist` exists and `SERVE_CLIENT !== 'false'`.
