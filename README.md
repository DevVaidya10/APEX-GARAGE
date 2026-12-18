# APEX GARAGE

**An automotive exploration platform built on verified 3D models, licensed vehicle-specific engine recordings and sourced specifications.** Explore a real-time showroom, orbit production cars in 3D, follow mesh-anchored hotspots to the engineering underneath, listen to licensed exhaust recordings, and compare any two verified vehicles with charts, a sourced spec table and honest “Not available” gaps.

> Independent project. Not affiliated with, endorsed by or sponsored by any vehicle manufacturer.

---

## What is inside

| Area | Highlights |
| --- | --- |
| **Virtual Garage** (`/garage`) | Save cars, keep recent views and build a two-car comparison — stored only in `localStorage` |
| **Manufacturers** (`/manufacturers`) | 10 mapped marques: 4 verified with production-car models, 6 transparently **asset-pending** with the specific reason, checklist and target models |
| **Vehicle Collection** (`/collection`) | URL-synced search + filters (brand, category, induction, audio, interior) and 10 sort orders |
| **Vehicle Details** (`/cars/:carId`) | Overview, highlights, embedded 3D studio, sourced specification tables, audio console, rendered gallery, full provenance panel |
| **3D Inspection Studio** (`/studio`, `/studio/:carId`) | Cinematic showroom with a verified GLB, camera presets, orbit / zoom / reset / fullscreen, auto-rotate, hotspots, lite quality mode and a 2D gallery fallback where WebGL is unavailable |
| **Comparison** (`/compare`) | Two vehicles side by side: percentile radar profile, six metric bars, winner logic that never rewards missing data, and a grouped spec table |
| **Knowledge Centre** (`/knowledge`, `/knowledge/:articleId`) | Six in-depth explainers, a glossary and a transparent account of how models, audio and figures are verified |
| **Credits** (`/credits`) | Machine-generated credit roll for every model and recording, with attribution lines, licences and modification notes |
| **About** (`/about`) | Editorial and verification policy, sourcing hierarchy, data policy and technology stack |

### The verified collection

9 production vehicles with downloaded, checksummed CC BY 4.0 models:

| Marque | Vehicles | Audio archive | Calibrated interior camera |
| --- | --- | --- | --- |
| Ferrari | 458 Italia, SF90 XX Stradale, 12Cilindri | 458 Italia only | 458 Italia only |
| Lamborghini | Aventador LP 700-4, Temerario | Both | — (cabin geometry present, camera not calibrated) |
| McLaren | 570S Coupé, Artura | 570S only | — (cabin geometry present, camera not calibrated) |
| BMW M | M4 Competition (G82), M3 Competition (G80) | Both | — (cabin geometry present, camera not calibrated) |

**Asset-pending marques:** Porsche, Bugatti, Mercedes-AMG, Audi, Aston Martin, Koenigsegg. No generic, relabelled or AI-generated stand-in is ever used — each pending marque explains exactly what is missing.

### Integrity rules enforced throughout

- **Models:** real production vehicles only; named creator, traceable source page, commercial-use licence (CC BY 4.0), stored locally with a SHA-256 checksum and licence evidence. No NC or SA licences are accepted.
- **Audio:** vehicle-specific recordings only, licensed CC BY 3.0 (Wikimedia Commons), cut into six labelled excerpts (`START ENGINE`, `IDLE`, `REV ENGINE`, `ACCELERATION`, `EXHAUST`, `RACING SOUND`) per car. Where none exists, the console displays **“Authentic recording currently unavailable.”** A recording is never reassigned to another car and engine audio is never synthesised. Aftermarket exhaust fitments in source recordings are disclosed.
- **Specifications:** manufacturer material first, reference sources to cross-check. Unverifiable values are stored as `null` and displayed as **“Not available”** — never estimated. Comparison winners are awarded only where both cars have a verified numeric value.
- **Interior view:** unlocked only for the Ferrari 458 Italia, the one model whose in-cabin camera rig is calibrated and verified. Several other GLBs contain cabin geometry too, but their interior camera stays locked with an explanation.
- **Privacy:** no accounts, no analytics, no tracking. Optional Freesound search runs only through the server so credentials never reach the browser.

---

## Tech stack

**Frontend** — React 18, Vite 6, Tailwind CSS 3, Three.js, React Three Fiber, Drei, GSAP, Howler.js, Recharts, React Router, lucide-react, self-hosted Fontsource typefaces (Bebas Neue, Manrope, JetBrains Mono).

**Backend** — Node.js ≥ 20, Express 4, Helmet (CSP), compression, cors, morgan, express-rate-limit, dotenv.

**Data** — structured JSON repository (`server/data/*.json`) behind a small repository interface, with a MongoDB adapter and migration script (`scripts/migrate-mongo.mjs`).

**Tests** — `node --test` + Supertest API suite; Playwright (system Chrome) end-to-end suite against the production build.

---

## Quick start

Requirements: **Node.js ≥ 20** (developed on Node 26), **npm ≥ 10**. No database, API key or paid service is required.

```bash
npm install                # installs root + client + server workspaces
npm run dev                # API on http://127.0.0.1:4000 + Vite on http://127.0.0.1:5173
```

Open <http://127.0.0.1:5173>.

**Production build (single service):**

```bash
npm run build              # builds client/dist
npm start                  # Express serves the API and the built client on http://127.0.0.1:4000
```

See [INSTALLATION.md](./INSTALLATION.md) for prerequisites, environment variables, MongoDB migration, Docker/Render/Fly deployment notes and troubleshooting.

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run API (`node --watch`) and Vite dev server together |
| `npm run dev:server` / `npm run dev:client` | Run either half on its own |
| `npm run build` | Production build of the React client into `client/dist` |
| `npm start` | Production server: REST API + static client + SPA fallback |
| `npm run data:build` | Regenerate `server/data/*.json` from `scripts/data/*` (authored facts + measured cue metadata) |
| `npm run data:migrate` | Import the JSON dataset into MongoDB (needs `mongodb` driver + `MONGODB_URI`) |
| `npm test` | API integration tests (18 tests) |
| `npm run test:e2e` | Playwright end-to-end tests against the production server |
| `npm run verify` | `npm test` → `npm run build` → `npm run test:e2e` |

---

## Project structure

```
Car/
├─ client/                     React + Vite frontend
│  ├─ public/
│  │  ├─ models/               9 verified GLB files
│  │  ├─ draco/                Draco decoder for compressed glTF
│  │  ├─ audio/<carId>/        36 MP3 cue excerpts (6 cues × 6 cars)
│  │  └─ images/cars/<carId>/  Gallery renders captured from each verified GLB
│  └─ src/
│     ├─ three/ModelStage.jsx  R3F showroom stage (lighting, floor, controls, hotspots)
│     ├─ components/           Viewer, audio console, charts, cards, layout…
│     ├─ pages/                One file per route (+ dev-only Lab route)
│     ├─ lib/                  API client, formatters, hooks, garage store
│     ├─ data/articles.js      Knowledge Centre articles + glossary
│     └─ App.jsx               Router, layout, error boundary, compare tray
├─ server/
│  ├─ data/                    brands.json, cars.json, audio-cues.json, manifest.json
│  └─ src/
│     ├─ app.js                Express app (helmet CSP, cors, rate limit, static, SPA)
│     ├─ routes.js             REST endpoints
│     ├─ services/             catalog, compare engine, Freesound proxy
│     └─ repository/           JsonRepository, MongoRepository, factory
├─ scripts/
│  ├─ build-data.mjs           Dataset generator (provenance → JSON)
│  ├─ data/*.mjs               Source-of-truth brand, car and audio definitions
│  ├─ migrate-mongo.mjs        JSON → MongoDB importer
│  └─ render-gallery.mjs       Renders gallery images from the showroom
├─ tests/
│  ├─ api.test.js              API integration tests
│  └─ e2e.mjs                  Browser end-to-end tests
├─ docs → README.md, INSTALLATION.md, API_DOCUMENTATION.md, DATABASE_SCHEMA.md,
│          PROJECT_ARCHITECTURE.md, ASSET_CREDITS.md, AUDIO_CREDITS.md
└─ .env.example
```

---

## REST API at a glance

Base path `/api`. Full reference with response shapes and error codes: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

| Method & path | Returns |
| --- | --- |
| `GET /api/health` | Service health and active data store |
| `GET /api/meta` | Dataset manifest, counts, endpoint list |
| `GET /api/brands` | All 10 marques with status and counts |
| `GET /api/brands/:id` | Marque detail, verified cars or asset-pending dossier, sources |
| `GET /api/cars` | Filterable, sortable vehicle summaries (`q`, `brand`, `category`, `induction`, `audio`, `interior`, `sort`) |
| `GET /api/cars/:id` | Full vehicle record + brand summary + related cars |
| `GET /api/cars/:id/specifications` | Sectioned, sourced specifications with `null` unknowns |
| `GET /api/cars/:id/components` | Engineering components + their hotspot anchors |
| `GET /api/cars/:id/audio` | Audio archive: available cues with peaks, or honest unavailable state + reason |
| `GET /api/cars/:id/assets` | Model provenance, checksums, licence evidence, gallery, audio summary |
| `GET /api/compare?first=ID&second=ID` | Comparison rows, winners, charts, percentile profile |
| `GET /api/audio/search?q=…` | Optional Freesound proxy (requires server-side `FREESOUND_API_KEY`) |

---

## Documentation

| Document | Contents |
| --- | --- |
| [INSTALLATION.md](./INSTALLATION.md) | Prerequisites, local setup, environment variables, production build, deployment |
| [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) | Every endpoint, parameters, response shapes, error codes |
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | JSON dataset schema, field definitions, MongoDB collections and migration |
| [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md) | System design, 3D stage calibration, audio pipeline, comparison engine, design system |
| [ASSET_CREDITS.md](./ASSET_CREDITS.md) | Every 3D model: creator, source, licence, checksum, verification evidence |
| [AUDIO_CREDITS.md](./AUDIO_CREDITS.md) | Every recording: performer, source, licence, cue editing method, unavailable cars |

---

## Licensing summary

- **3D models:** CC BY 4.0 — © their respective creators (listed in [ASSET_CREDITS.md](./ASSET_CREDITS.md)). Served from `client/public/models/` exactly as downloaded (some files were repackaged upstream by the supercar3d project per its licence notes; no edits are made by APEX GARAGE).
- **Engine recordings:** CC BY 3.0 — © their respective recordists (listed in [AUDIO_CREDITS.md](./AUDIO_CREDITS.md)). Edited by APEX GARAGE: excerpted into six cues, faded, loudness-normalised to −16 LUFS.
- **Code:** original project code. Open-source dependencies retain their own licences (MIT, ISC, BSD, Apache 2.0; GSAP under its standard licence).
- **Typefaces:** SIL Open Font License 1.1 (Bebas Neue, Manrope, JetBrains Mono).

If you reuse a model or recording from this project, credit the original creator with the attribution line shown on the [Credits page](client/src/pages/Credits.jsx) (`/credits`) or in the credit documents, link the licence, and indicate any changes.
