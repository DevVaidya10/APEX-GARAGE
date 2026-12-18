# Database Schema

APEX GARAGE reads its data through a narrow **repository interface** (`init`, `getBrands`, `getBrand`, `getCars`, `getCar`, `getManifest`). Two adapters implement it:

| `DATA_STORE` | Adapter | Storage |
| --- | --- | --- |
| `json` (default) | `JsonRepository` (`server/src/repository/jsonRepository.js`) | `server/data/*.json`, loaded once into memory at boot |
| `mongodb` | `MongoRepository` (`server/src/repository/mongoRepository.js`) | MongoDB collections `brands`, `cars` and `meta` |

The MongoDB document shapes are **identical** to the JSON documents, so migration is a straight import (see §5). Routes and services never know which store is active.

## 1. Source of truth and generated files

```
scripts/data/*.mjs           hand-authored facts, provenance, hotspot anchors, recording sources
scripts/data/cues-meta.json  measured audio cue output (durations, peaks, source windows) per rendered cue
        │
        ▼  npm run data:build  (scripts/build-data.mjs)
server/data/brands.json        array of 10 brand documents
server/data/cars.json          array of 9 car documents (full detail incl. specs, components, viewer, audio)
server/data/audio-cues.json    map carId → cue descriptors (duration, peaks, source window) for every car
server/data/manifest.json      dataset manifest (counts, rules, model checksums)
```

`server/data/*.json` are generated artefacts. Edit `scripts/data/*.mjs` and rebuild rather than editing JSON by hand.

---

## 2. JSON files

### 2.1 `brands.json` — `Brand[]`

```jsonc
{
  "id": "ferrari",                      // string, primary key (also slug)
  "slug": "ferrari",
  "name": "Ferrari",
  "legalName": "Ferrari N.V.",
  "monogram": "F",                      // typographic monogram used instead of manufacturer logos
  "country": "Italy",
  "headquarters": "Maranello",
  "founded": 1939,
  "roadCarsSince": 1947,                // nullable
  "accent": "#e0312b",                  // brand accent colour (hex)
  "tagline": "…",
  "description": "…",
  "status": "verified",                 // "verified" | "asset-pending"
  "focus": ["…"],                       // verified brands: engineering themes covered
  "sources": [                          // brand-level references
    { "title": "…", "publisher": "…", "url": "https://…", "type": "manufacturer", "accessed": "2026-12-16" }
  ],

  // asset-pending brands only:
  "pendingSince": "2026-12-16",
  "pendingReason": "…",                 // specific, factual reason no model is shown
  "whatWeNeed": ["…"],                  // checklist a replacement model must satisfy
  "targetModels": ["911 Carrera (992)", "…"],

  // derived by scripts/build-data.mjs from cars.json:
  "carCount": 3,
  "verifiedModelCount": 3,
  "audioArchiveCount": 1,
  "carIds": ["ferrari-458-italia", "ferrari-sf90-xx", "ferrari-12cilindri"]
}
```

Validation rules enforced by the generator: unique `id`; `verified` brands must reference at least one car; `asset-pending` brands must have `carIds: []`, a non-empty `pendingReason` and `whatWeNeed`.

### 2.2 `cars.json` — `Car[]`

Top-level document (one per verified production vehicle):

| Field | Type | Notes |
| --- | --- | --- |
| `id`, `slug` | string | Primary key, e.g. `ferrari-458-italia` |
| `brandId`, `brandName` | string | FK → `brands.id` |
| `name`, `fullName` | string | e.g. `458 Italia`, `Ferrari 458 Italia` |
| `year`, `modelYears`, `productionStatus` | number / string | Model year the data describes / production span / status |
| `category`, `bodyStyle`, `country` | string | e.g. `Supercar`, `Berlinetta (2-door coupé)`, `Italy` |
| `engineSummary`, `drivetrainSummary` | string | One-line summaries |
| `induction` | string | `Naturally aspirated` \| `Twin-turbo` \| `Plug-in hybrid` |
| `forcedInduction`, `hybrid` | boolean | Machine-readable powertrain flags |
| `tagline`, `summary` | string | Editorial one-liner and paragraph |
| `overview` | string[] | 3–4 paragraphs |
| `highlights` | string[] | Key engineering points |
| `finish` | `{ name, hex }` | Baked finish of the verified model |
| `accent` | string | UI accent (hex) |
| `price` | `{ amount: number\|null, currency, note }` | `null` amount → “Not available” |
| `metrics` | object | Numeric metrics, see below |
| `specifications` | `SpecSection[]` | 5 sections (`engine`, `performance`, `chassis`, `dimensions`, `ownership`) |
| `components` | `Component[]` | Engineering components shown in the Studio explorer |
| `sources` | `Source[]` | Every source cited by a spec item, component or metric |
| `viewer` | object | 3D configuration (below) |
| `audio` | object | Audio archive (below) |
| `audioAvailable` | boolean | Convenience mirror of `audio.available` |
| `modelAvailable` | boolean | `true` for all listed cars (verified GLB exists) |
| `assets` | object | Model provenance + gallery (below) |

**`metrics`**

```jsonc
{
  "powerPs": 570, "powerKw": 419, "torqueNm": 540,
  "zeroTo100": 3.4, "zeroTo200": null,
  "topSpeedKph": 325, "topSpeedNote": null,       // optional qualifier shown after the value
  "weightKg": 1380, "weightBasis": "Dry weight",  // "Dry weight" | "Lightest dry weight" | "DIN kerb weight" …
  "displacementCc": 4499, "cylinders": 8, "seats": 2, "doors": 2, "modelYear": 2009,
  "powerToWeightPsPerT": 413.0,                   // derived from powerPs / (weightKg/1000)
  "specificOutputPsPerL": 126.7,                  // derived
  "torquePerLitre": 120.0                         // derived
}
```

Any value that could not be verified is `null`. Derived metrics are also `null` if an input is missing.

**`SpecSection` / `SpecItem`**

```jsonc
{
  "id": "engine",
  "title": "Engine",
  "items": [
    { "label": "Configuration", "value": "4.5-litre V8, naturally aspirated", "sourceId": "ferrari-official" },
    { "label": "Compression ratio", "value": "12.5:1", "sourceId": "ferrari-official" },
    { "label": "Some unverified value", "value": null, "sourceId": "ferrari-official", "note": "optional" }
  ]
}
```

`value: null` is a first-class, validated state; the UI renders it as *Not available*. `sourceId` references `sources[].id`.

**`Component`**

```jsonc
{
  "id": "engine",                                  // matches viewer.hotspots[].id
  "name": "4.5-litre naturally aspirated V8",
  "shortName": "V8 engine",
  "category": "Powertrain",                        // Powertrain | Chassis | Aero | Interior | …
  "summary": "…",
  "specs": [{ "label": "Displacement", "value": "4,499 cc" }],
  "sourceIds": ["ferrari-official", "ferrari-wiki"]
}
```

**`Source`**

```jsonc
{ "id": "ferrari-official", "title": "Ferrari 458 Italia — official model page", "publisher": "Ferrari N.V.",
  "url": "https://www.ferrari.com/en-EN/auto/458-italia", "type": "manufacturer", "accessed": "2026-12-16" }
```

**`viewer`**

```jsonc
{
  "modelUrl": "/models/ferrari-458-italia.glb",
  "rotation": [0, 180, 0],                         // degrees; converted to radians at runtime
  "interiorAvailable": true,
  "interiorCamera": { "position": [0.24, 0.82, -0.13], "target": [0.06, 0.7, 0.72] },   // or null
  "finishNote": "…",
  "hotspots": [
    { "id": "engine", "name": "…", "shortName": "…", "anchor": [0, 0.86, -1.32] },       // normalised showroom coords (metres)
    { "id": "interior", "name": "…", "shortName": "…", "node": "steering_wheel" }          // mesh-anchored at runtime
  ],
  "normalisedLength": 4.6,                         // every model is scaled to 4.6 m along +Z
  "hotspotCoordinateSystem": "…",
  "mouseControls": "…"
}
```

**`audio`**

```jsonc
// available
{
  "available": true,
  "unavailableMessage": "Authentic recording currently unavailable.",
  "cues": [                                        // always six: start, idle, rev, acceleration, exhaust, racing
    { "id": "start", "label": "Start engine", "description": "Start-up excerpt", "available": true,
      "file": "/audio/ferrari-458-italia/start.mp3", "duration": 4.2, "peaks": [0.0, 0.42, "…72 values 0–1"],
      "sourceStart": 0.0, "sourceEnd": 4.2, "bytes": 60123 }
  ],
  "recording": {
    "title": "…", "performer": "…", "source": "Wikimedia Commons", "sourcePage": "https://commons.wikimedia.org/wiki/File:…",
    "originalUrl": "https://www.youtube.com/watch?v=…", "sourceFile": "…opus", "durationSeconds": 120,
    "modificationNote": "…"
  },
  "attribution": "“…” by … via Wikimedia Commons, licensed under CC BY 3.0 (…). Excerpts edited by APEX GARAGE.",
  "notice": "…",
  "license": "CC BY 3.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/3.0/"
}

// unavailable
{
  "available": false,
  "unavailableMessage": "Authentic recording currently unavailable.",
  "reason": "No vehicle-specific … recording with a verified, commercially compatible license was located as of 2026-12-16.",
  "cues": [{ "id": "start", "label": "Start engine", "description": "…", "available": false, "file": null, "duration": null, "peaks": [], "sourceStart": null, "sourceEnd": null }],
  "recording": null, "attribution": null,
  "notice": "…"
}
```

**`assets`**

```jsonc
{
  "model": {
    "available": true,
    "format": "GLB (glTF 2.0 binary)",
    "url": "/models/ferrari-458-italia.glb",
    "localPath": "client/public/models/ferrari-458-italia.glb",
    "bytes": 1681572,
    "sha256": "cafe3f48…",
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
    "modifications": "…",
    "attributionLine": "…",
    "licenseEvidence": "…",
    "verification": ["…", "…"],
    "verifiedOn": "2026-12-16"
  },
  "gallery": [
    { "view": "hero", "src": "/images/cars/ferrari-458-italia/hero.webp", "alt": "…", "caption": "…" }
    // views: hero, front, side, rear, and interior when viewer.interiorAvailable
  ],
  "interiorAvailable": true,
  "dracoDecoderPath": "/draco/",
  "viewerNote": "…",
  "licenseSummary": "Ferrari 458 Italia by vicent091036 — CC BY 4.0"
}
```

### 2.3 `audio-cues.json`

Object keyed by car id, recording the measured output of the audio pipeline for each cue (`duration`, concatenated `peaks`, `sourceStart`, `sourceEnd`, `bytes`). Generated by `scripts/build-data.mjs` from `scripts/data/cues-meta.json` and the MP3 files under `client/public/audio/`. `JsonRepository` loads it alongside the other data files; API responses are built from `cars.json`.

### 2.4 `manifest.json`

```jsonc
{
  "name": "APEX GARAGE dataset",
  "generatedAt": "2026-12-16T17:21:18.512Z",
  "rules": ["Unknown specifications are stored as null …", "…"],
  "counts": { "brands": 10, "brandsWithVerifiedCars": 4, "brandsAssetPending": 6, "cars": 9, "verifiedModels": 9,
              "carsWithAudio": 6, "carsWithoutAudio": 3, "carsWithInterior": 1, "renderedAudioCues": 36 },
  "models": [{ "id": "ferrari-458-italia", "file": "/models/ferrari-458-italia.glb", "bytes": 1681572, "sha256": "…", "license": "CC BY 4.0", "creator": "vicent091036" }]
}
```

---

## 3. MongoDB collections

Database name: `MONGODB_DB` (default `apex_garage`). The server needs no migrations: documents are written by `npm run data:migrate`.

### `brands`

One document per brand, `_id` = brand id. All fields from `brands.json` plus `_id`.

```jsonc
{ "_id": "ferrari", "id": "ferrari", "slug": "ferrari", "name": "Ferrari", "status": "verified", "carIds": ["…"], "…": "…" }
```

Recommended indexes: `{ status: 1 }`, `{ slug: 1 }` (unique, sparse).

### `cars`

One document per vehicle, `_id` = car id. All fields from `cars.json` plus `_id`.

```jsonc
{ "_id": "ferrari-458-italia", "id": "ferrari-458-italia", "slug": "ferrari-458-italia", "brandId": "ferrari",
  "metrics": { "powerPs": 570, "…": "…" }, "specifications": [ … ], "components": [ … ], "viewer": { … }, "audio": { … }, "assets": { … }, "…": "…" }
```

Recommended indexes: `{ slug: 1 }` (unique, sparse), `{ brandId: 1 }`, `{ category: 1 }`, `{ "metrics.powerPs": -1 }`.

### `meta`

Single document holding the manifest:

```jsonc
{ "_id": "manifest", "name": "APEX GARAGE dataset", "counts": { … }, "models": [ … ], "rules": [ … ], "generatedAt": "…" }
```

---

## 4. Entity relationships

```
brands (1) ────< cars (many)            cars.brandId → brands.id          (enforced by generator: brandId must exist)
cars.sources[] ──< specs / components   sourceId(s) → cars[].sources[].id (enforced by generator: every sourceId resolves)
cars.components[].id ══ cars.viewer.hotspots[].id                         (enforced: 1:1 by id)
cars.viewer.interiorAvailable → controls presence of "interior" gallery view and interior hotspots
cars.audio.cues[].file → client/public/audio/<carId>/<cue>.mp3            (enforced: file exists when available)
cars.assets.model.url → client/public/models/<carId>.glb                  (enforced: file exists + sha256 matches)
```

---

## 5. Migration: JSON → MongoDB

1. Install the optional driver:
   ```bash
   npm install mongodb --workspace server
   ```
2. Configure `.env`:
   ```env
   DATA_STORE=mongodb
   MONGODB_URI=mongodb://127.0.0.1:27017
   MONGODB_DB=apex_garage
   ```
3. Import the dataset:
   ```bash
   npm run data:migrate
   ```
   `scripts/migrate-mongo.mjs` upserts every brand document into `brands`, every car document into `cars` (keyed by `id`), and writes the manifest into `meta` with `_id: "manifest"`. It is idempotent — re-run it after `npm run data:build` to refresh the database. It prints the upserted counts and exits non-zero on failure.
4. Start normally: `npm start`. `GET /api/health` → `"dataStore": "mongodb"`.

**Rollback:** set `DATA_STORE=json` (or remove the variable) and restart. No code or data changes are required.

**Note:** media (GLB models, audio cues, gallery images) always remain static files served from `client/public/`, regardless of the data store. MongoDB stores only structured data and provenance metadata.
