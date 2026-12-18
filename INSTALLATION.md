# Installation & Deployment

APEX GARAGE runs as a single Node.js service in production (Express serves both the REST API and the built React client), and as two processes in development (Vite dev server + Express API). No database, paid service or API key is required for the default setup. All datasets, 3D models, gallery renders and audio recordings are bundled in the repository.

---

## 1. Prerequisites

| Requirement | Version | Notes |
| --- | --- | --- |
| Node.js | **≥ 20** (developed and tested on 26.3.1) | `node --version` |
| npm | ≥ 10 (comes with Node 20+) | `npm --version` |
| Modern browser | Chrome, Edge, Firefox or Safari with WebGL 2 | A 2D gallery fallback is shown where WebGL is unavailable |
| Disk | ~350 MB including `node_modules` | Models (38.8 MB), audio (3.7 MB) and gallery renders (1.5 MB) are in `client/public/` |
| Optional: Google Chrome | Any recent version | Only for `npm run test:e2e`, which drives the installed Chrome via `playwright-core` (no browser download) |
| Optional: ffmpeg | Any build with `libwebp` | Only for regenerating gallery renders (`scripts/render-gallery.mjs`) |

The platform is cross-platform (Windows, macOS, Linux). Windows PowerShell is supported; the `dev`/`build`/`start` scripts do not rely on Unix-only shell syntax (`cross-env` is used for `NODE_ENV`).

---

## 2. Local development setup

```bash
# 1. Install every workspace (root tools, client, server)
npm install

# 2. Optional: copy the environment template
cp .env.example .env            # macOS / Linux
Copy-Item .env.example .env     # Windows PowerShell

# 3. Start API + Vite dev server together
npm run dev
```

- Frontend: <http://127.0.0.1:5173> (Vite proxies `/api/*` to the API server)
- API: <http://127.0.0.1:4000/api/health>

You can also run the two halves separately in different terminals:

```bash
npm run dev:server     # Express with node --watch on http://127.0.0.1:4000
npm run dev:client     # Vite on http://127.0.0.1:5173
```

The dev-only Lab route (`/lab`) exists purely for the gallery renderer and is excluded from production builds (`import.meta.env.DEV`).

---

## 3. Environment variables

Copy `.env.example` to `.env` in the repository root. The server loads it with `dotenv` before reading any configuration. **Nothing here is shipped to the browser.**

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | Port the Express server listens on |
| `HOST` | `127.0.0.1` | Bind address. Set `0.0.0.0` in containers / PaaS |
| `NODE_ENV` | `development` | `development`, `production` or `test`. `npm start` sets `production` |
| `CLIENT_ORIGIN` | `http://127.0.0.1:5173,http://localhost:5173` | Comma-separated origins allowed by CORS. Only matters when the UI is served from a different origin (e.g. the Vite dev server). `*` allows any origin |
| `RATE_LIMIT_MAX` | `600` | Max `/api` requests per IP per 15-minute window |
| `DATA_STORE` | `json` | `json` (default) or `mongodb` |
| `MONGODB_URI` | – | Required when `DATA_STORE=mongodb` |
| `MONGODB_DB` | `apex_garage` | MongoDB database name |
| `FREESOUND_API_KEY` | – | Optional. Enables `GET /api/audio/search`; read on the server only |
| `VITE_API_BASE_URL` | – | Optional client **build-time** variable if the API lives on a different origin. Public — never put secrets in `VITE_*` |

When the built client is served by Express (production), the browser calls the API on the same origin, so `CLIENT_ORIGIN` is not needed.

---

## 4. Production build & run

```bash
npm install
npm run build          # Vite production build → client/dist
npm start              # NODE_ENV=production node server/src/index.js
```

Open <http://127.0.0.1:4000>. One process now serves:

- `/api/*` — REST API (rate limited, compressed, Helmet security headers + CSP)
- everything else — immutable hashed assets from `client/dist/assets/`, `Cache-Control`-tagged models/audio/images, and an SPA fallback to `index.html` for client-side routes such as `/cars/ferrari-458-italia`

Production notes:

- `server/src/app.js` only mounts the static client when `client/dist` exists. Run `npm run build` before `npm start`.
- Content-Security-Policy is locked to `'self'` by default, with a few narrow, documented exceptions so the self-hosted 3D pipeline works: `'wasm-unsafe-eval'` in `script-src` (Draco decoder WebAssembly compilation — general `unsafe-eval` and inline scripts stay blocked), `blob:` in `connect-src` / `img-src` / `worker-src` (GLTFLoader texture buffers), `data:` in `img-src` / `font-src`, and `'unsafe-inline'` in `style-src` because Tailwind/React use style attributes. All fonts and 3D decoders are self-hosted.
- Graceful shutdown on `SIGINT` / `SIGTERM` is handled in `server/src/index.js`.
- The API returns JSON 404s for unknown `/api/*` paths; unknown client routes render the in-app 404 page.

---

## 5. Deployment

### 5.1 Any Node host (Render, Railway, Fly.io, VPS, Azure App Service…)

| Setting | Value |
| --- | --- |
| Build command | `npm install && npm run build` |
| Start command | `npm start` |
| Node version | 20 or newer |
| Environment | `HOST=0.0.0.0`, `NODE_ENV=production`, optionally `CLIENT_ORIGIN=https://your-domain`, `RATE_LIMIT_MAX` |

The app listens on `process.env.PORT` automatically. Health check path: `/api/health`.

> Set `HOST=0.0.0.0` on container platforms — the default `127.0.0.1` only accepts local connections.

### 5.2 Docker

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
COPY client/package.json client/
COPY server/package.json server/
RUN npm ci
COPY . .
RUN npm run build
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4000
EXPOSE 4000
CMD ["npm", "start"]
```

```bash
docker build -t apex-garage .
docker run --rm -p 4000:4000 apex-garage
```

Add a `.dockerignore` containing `node_modules`, `client/dist`, `.env`, `_research` and `*.log` so the host's `node_modules` never overwrites the container's install during `COPY . .`.

### 5.3 Static frontend on a CDN + API elsewhere

The client is a standard SPA. Build it with `VITE_API_BASE_URL=https://api.example.com npm run build`, host `client/dist` on any static host with an SPA rewrite to `/index.html`, and set `CLIENT_ORIGIN=https://your-frontend.example.com` on the server. No secrets are present in the bundle.

### 5.4 MongoDB (optional)

The default JSON store needs no setup. To switch to MongoDB:

```bash
npm install mongodb --workspace server
# .env
# DATA_STORE=mongodb
# MONGODB_URI=mongodb://127.0.0.1:27017
# MONGODB_DB=apex_garage
npm run data:migrate      # imports server/data/*.json into the `brands`, `cars`, `meta` collections
npm start
```

`GET /api/health` and `GET /api/meta` report `"dataStore":"mongodb"` once active. See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for document shapes.

### 5.5 Freesound search (optional)

`GET /api/audio/search?q=…` proxies the Freesound API v2. Put a free API key in `FREESOUND_API_KEY` in the server environment. Without a key the endpoint responds `503 FREESOUND_NOT_CONFIGURED`; the rest of the platform is unaffected. The key never leaves the server.

---

## 6. Tests & verification

```bash
npm test               # API integration tests (node:test + supertest), no browser needed
npm run build          # production bundle
npm run test:e2e       # end-to-end tests (Playwright driving installed Chrome against the built app)
npm run verify         # all three, in order
```

- `tests/api.test.js` boots the Express app in-process with the JSON repository and asserts the full API contract (brands, cars, filters, specifications, components, audio, assets, compare, errors, static assets).
- `tests/e2e.mjs` starts the production server on a free port, opens real pages in headless Chrome (with SwiftShader WebGL flags so the 3D stage runs without a GPU), and checks routing, navigation, viewer loading, hotspots, the audio-unavailable state, comparison charts/table, 404 handling, mobile layout and the absence of console errors.
- If Chrome is installed somewhere non-standard, set `CHROME_PATH` before running `npm run test:e2e`. Set `E2E_HEADED=1` to watch the run.

---

## 7. Regenerating data and media (contributors)

```bash
npm run data:build                # rebuild server/data/*.json from scripts/data/* (facts + cue metadata)
node scripts/render-gallery.mjs   # re-render gallery images (needs dev server + Chrome + ffmpeg + libwebp)
```

- Edit vehicle facts, hotspot anchors, source lists and audio cue metadata in `scripts/data/*.mjs`, then run `npm run data:build`. Never hand-edit `server/data/*.json`.
- Verified GLB files live in `client/public/models/<carId>.glb`; audio cues in `client/public/audio/<carId>/{start,idle,rev,acceleration,exhaust,racing}.mp3`; gallery renders in `client/public/images/cars/<carId>/{hero,front,side,rear}.webp`, plus `interior.webp` only for models with a calibrated, verified in-cabin camera (currently the Ferrari 458 Italia).

---

## 8. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Could not reach the APEX GARAGE API` on `npm run dev` | Make sure `npm run dev:server` is running on port 4000 (the Vite proxy targets `http://127.0.0.1:4000`) |
| Blank page after `npm start` | Run `npm run build` first so `client/dist` exists; otherwise `/` only returns an API status JSON |
| 3D viewer shows “2D gallery” fallback | The browser/GPU blocked WebGL. The fallback is intentional; try enabling hardware acceleration or another browser |
| `EADDRINUSE` on start | Another instance is already listening on the port. The server now prints the exact port and how to find the process. Stop the old process (`Get-NetTCPConnection -LocalPort 4000 -State Listen` on Windows, `lsof -i :4000` on macOS/Linux) or run on another port: `$env:PORT='4001'; npm start` (PowerShell), `set PORT=4001 && npm start` (CMD), `PORT=4001 npm start` (macOS/Linux) |
| `DATA_STORE=mongodb requires the "mongodb" package` | `npm install mongodb --workspace server` |
| `MongoDB is empty. Run "npm run data:migrate"` | Run the migration once with the same `MONGODB_URI` / `MONGODB_DB` |
| E2E tests cannot find Chrome | Set `CHROME_PATH` to your Chrome/Chromium executable, e.g. `C:\Program Files\Google\Chrome\Application\chrome.exe` |
| CORS errors in a split deployment | Add your frontend origin to `CLIENT_ORIGIN` (comma-separated) and restart the server |
| Rate-limit 429 while load-testing | Raise `RATE_LIMIT_MAX` (requests per IP per 15 minutes) |
