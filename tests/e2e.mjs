#!/usr/bin/env node
/**
 * APEX GARAGE — end-to-end browser tests.
 *
 * Starts the production server (Express serving the built client + API) on a
 * free port, drives it with real Chrome via playwright-core, and checks every
 * route, the 3D showroom, the audio console, comparisons, 404 handling and the
 * mobile layout. No console errors are tolerated on working pages.
 *
 * Prerequisites:
 *   npm run build          (client/dist must exist)
 *   Google Chrome installed (override with CHROME_PATH)
 *
 * Usage:
 *   npm run test:e2e       (add E2E_HEADED=1 to watch, E2E_KEEP_OPEN=1 to keep the server on failure)
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distIndex = path.join(root, 'client', 'dist', 'index.html');

if (!fs.existsSync(distIndex)) {
  console.error('\n[e2e] client/dist is missing. Run `npm run build` before `npm run test:e2e` (or use `npm run verify`).\n');
  process.exit(1);
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, { timeout = 15000, interval = 150, label = 'condition' } = {}) {
  const deadline = Date.now() + timeout;
  let lastError;
  while (Date.now() < deadline) {
    try {
      const value = await fn();
      if (value) return value;
    } catch (err) {
      lastError = err;
    }
    await sleep(interval);
  }
  throw new Error(`Timed out after ${timeout} ms waiting for ${label}${lastError ? ` (${lastError.message})` : ''}`);
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

function resolveChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const candidates = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) {
    console.error('[e2e] Could not find Chrome. Set CHROME_PATH to a Chrome/Chromium/Edge executable.\n');
    process.exit(1);
  }
  return found;
}

async function startServer(port) {
  const logs = [];
  const child = spawn(process.execPath, ['server/src/index.js'], {
    cwd: root,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      HOST: '127.0.0.1',
      PORT: String(port),
      SERVE_CLIENT: 'true',
      RATE_LIMIT_MAX: '100000',
      DATA_STORE: 'json',
      FREESOUND_API_KEY: '',
      CLIENT_ORIGIN: 'http://127.0.0.1:5173',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (d) => logs.push(String(d)));
  child.stderr.on('data', (d) => logs.push(String(d)));
  const base = `http://127.0.0.1:${port}`;
  try {
    await waitFor(
      async () => {
        if (child.exitCode !== null) throw new Error(`server exited with code ${child.exitCode}`);
        const res = await fetch(`${base}/api/health`);
        return res.ok;
      },
      { timeout: 30000, interval: 250, label: 'production server /api/health' }
    );
  } catch (err) {
    console.error('[e2e] Server failed to start.\n' + logs.join(''));
    child.kill();
    throw err;
  }
  return {
    base,
    logs,
    stop: async () => {
      if (child.exitCode !== null) return;
      child.kill();
      await waitFor(() => child.exitCode !== null || child.signalCode !== null, { timeout: 5000, interval: 100, label: 'server exit' }).catch(() => child.kill('SIGKILL'));
    },
  };
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

const port = await getFreePort();
const server = await startServer(port);
const BASE = server.base;
const chromePath = resolveChrome();

const browser = await chromium.launch({
  executablePath: chromePath,
  headless: process.env.E2E_HEADED !== '1',
  args: [
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--enable-webgl',
    '--mute-audio',
    '--autoplay-policy=no-user-gesture-required',
    '--hide-scrollbars',
  ],
});

/** Opens an isolated context + page and records unexpected console/page errors. */
async function openPage({ viewport = { width: 1366, height: 900 }, ignoreConsole = [], ...contextOpts } = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, ...contextOpts });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(60000);
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (ignoreConsole.some((re) => re.test(text))) return;
    errors.push(`console: ${text.slice(0, 300)}`);
  });
  const close = async () => {
    await context.close().catch(() => {});
    if (errors.length) {
      // Surfaced by assertNoErrors() in each test; this guards against forgetting.
    }
  };
  return { context, page, errors, close };
}

function assertClean(errors, label = 'page') {
  assert.deepEqual(errors, [], `${label} produced console/page errors:\n  ${errors.join('\n  ')}`);
}

async function storage(page, key) {
  return page.locator('body').evaluate((_, k) => {
    try {
      return window.localStorage.getItem(k);
    } catch {
      return null;
    }
  }, key);
}

async function cardHrefs(page, scope = '[data-testid="collection-grid"]') {
  return page.locator(`${scope} [data-testid="car-card"] a[href^="/cars/"]`).evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('href').replace('/cars/', '')))]);
}

/** Waits until the 3D stage has finished loading (overlay aria-hidden=true) and there is no fallback. */
async function waitForViewer(page, timeout = 180000) {
  const overlay = page.locator('[data-testid="viewer-loading"]');
  await waitFor(async () => (await overlay.getAttribute('aria-hidden').catch(() => null)) === 'true', {
    timeout,
    interval: 400,
    label: '3D viewer to finish loading',
  });
  assert.equal(await page.locator('[data-testid="viewer-fallback"]').count(), 0, 'viewer must not fall back to 2D when WebGL works');
  assert.ok((await page.locator('[data-testid="vehicle-viewer"] canvas').count()) >= 1, 'viewer canvas missing');
}

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

const tests = [];
const test = (name, fn, options = {}) => tests.push({ name, fn, timeout: options.timeout || 120000 });

/* 1 ------------------------------------------------------------------ */
test('Production server: health, SPA fallback, CSP and static assets', async () => {
  const health = await fetch(`${BASE}/api/health`);
  assert.equal(health.status, 200);
  const healthJson = await health.json();
  assert.equal(healthJson.status, 'ok');
  assert.equal(healthJson.dataStore, 'json');

  const home = await fetch(`${BASE}/`);
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-type') || '', /text\/html/);
  const csp = home.headers.get('content-security-policy') || '';
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /script-src 'self' 'wasm-unsafe-eval'/, 'CSP must allow the self-hosted Draco WebAssembly decoder');
  assert.match(csp, /connect-src 'self' blob:/, 'CSP must allow GLTFLoader blob: texture buffers');
  assert.match(csp, /img-src 'self' data: blob:/);
  assert.equal(home.headers.get('x-powered-by'), null);
  assert.ok(!/script-src[^;]*\s'unsafe-eval'/.test(csp), 'general eval must stay blocked');
  assert.match(await home.text(), /<div id="root">/);

  // Client-side route deep link is served the SPA shell.
  const deep = await fetch(`${BASE}/cars/ferrari-458-italia`);
  assert.equal(deep.status, 200);
  assert.match(await deep.text(), /<div id="root">/);

  // Unknown API route → JSON error envelope (not the SPA).
  const missing = await fetch(`${BASE}/api/definitely-not-a-route`);
  assert.equal(missing.status, 404);
  assert.match(missing.headers.get('content-type') || '', /application\/json/);
  const missingJson = await missing.json();
  assert.equal(missingJson.error.code, 'NOT_FOUND');
  assert.equal(missingJson.error.status, 404);

  // Verified model + Draco decoder are served with long-lived caching.
  const model = await fetch(`${BASE}/models/ferrari-458-italia.glb`, { method: 'HEAD' });
  assert.equal(model.status, 200);
  assert.match(model.headers.get('cache-control') || '', /max-age=604800/);
  assert.equal(Number(model.headers.get('content-length')), 1681572);
  const wasm = await fetch(`${BASE}/draco/draco_decoder.wasm`, { method: 'HEAD' });
  assert.equal(wasm.status, 200);

  // API honesty checks through the production server.
  const hybrid = await (await fetch(`${BASE}/api/cars?induction=${encodeURIComponent('Plug-in hybrid')}`)).json();
  assert.deepEqual(hybrid.data.map((c) => c.id).sort(), ['ferrari-sf90-xx', 'lamborghini-temerario', 'mclaren-artura']);
  const badCompare = await fetch(`${BASE}/api/compare?first=ferrari-458-italia`);
  assert.equal(badCompare.status, 400);
  assert.equal((await badCompare.json()).error.code, 'MISSING_COMPARE_PARAMS');
  const freesound = await fetch(`${BASE}/api/audio/search?q=ferrari`);
  assert.equal(freesound.status, 503);
  assert.equal((await freesound.json()).error.code, 'FREESOUND_NOT_CONFIGURED');
  const meta = await (await fetch(`${BASE}/api/meta`)).json();
  assert.equal(meta.data.brandCount, 10);
  assert.equal(meta.data.carCount, 9);
  assert.equal(meta.data.freesoundSearchConfigured, false);
});

/* 2 ------------------------------------------------------------------ */
test('Home page: hero, loaded renders, featured cars and client-side navigation', async () => {
  const { page, errors, close } = await openPage();
  try {
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="car-card"]');
    assert.match(await page.title(), /APEX GARAGE/);
    assert.match((await page.locator('h1').first().textContent()).replace(/\s+/g, ' '), /THE MACHINE,\s*EXAMINED\./i);

    // Hero render actually decoded (not a broken image).
    const heroImg = page.locator('img[src="/images/cars/ferrari-sf90-xx/hero.webp"]').first();
    await waitFor(async () => heroImg.evaluate((el) => el.complete && el.naturalWidth > 0), { timeout: 15000, label: 'hero image decode' });

    const cards = await page.locator('[data-testid="car-card"]').count();
    assert.ok(cards >= 3, `expected at least 3 featured car cards, got ${cards}`);
    assert.ok((await page.locator('main a[href^="/cars/"]').count()) >= 6, 'home should link to several vehicles');

    const navLinks = page.locator('nav[aria-label="Primary"] a');
    assert.equal(await navLinks.count(), 8, 'primary navigation should expose all 8 sections');

    // Client-side navigation: Home → Collection → Home (logo).
    await page.locator('nav[aria-label="Primary"] a', { hasText: 'Collection' }).click();
    await page.waitForURL('**/collection');
    await page.waitForSelector('[data-testid="collection-grid"]');
    assert.match(page.url(), /\/collection$/);

    await page.locator('header a[aria-label="APEX GARAGE — home"]').click();
    await page.waitForURL((url) => new URL(url).pathname === '/');
    await page.waitForSelector('[data-testid="car-card"]');

    // Footer exposes credits / about links.
    assert.ok((await page.locator('footer a[href="/credits"]').count()) >= 1, 'footer should link to /credits');
    assertClean(errors, 'home');
  } finally {
    await close();
  }
});

/* 3 ------------------------------------------------------------------ */
test('Vehicle Collection: search, brand/induction/audio/interior filters, sorting and empty state', async () => {
  const { page, errors, close } = await openPage();
  const grid = '[data-testid="collection-grid"]';
  try {
    await page.goto(`${BASE}/collection`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector(grid);
    assert.match((await page.locator('[data-testid="collection-total"]').textContent()).trim(), /^09\b/);
    assert.equal(await page.locator(`${grid} [data-testid="car-card"]`).count(), 9);

    // Brand chip click → URL-synced filter, 3 Ferraris.
    await page.locator('[data-testid="brand-chip-ferrari"]').click();
    await waitFor(async () => (await cardHrefs(page, grid)).length === 3, { label: '3 Ferrari cards' });
    assert.match(page.url(), /brand=ferrari/);
    assert.deepEqual((await cardHrefs(page, grid)).sort(), ['ferrari-12cilindri', 'ferrari-458-italia', 'ferrari-sf90-xx']);
    const summary = await page.locator('[data-testid="collection-summary"]').textContent();
    assert.match(summary, /3 of 9/i);

    // Display-label induction filter (Plug-in hybrid) combined with brand.
    await page.goto(`${BASE}/collection?brand=ferrari&induction=Plug-in%20hybrid`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector(grid);
    await waitFor(async () => (await cardHrefs(page, grid)).length === 1, { label: 'SF90 XX only' });
    assert.deepEqual(await cardHrefs(page, grid), ['ferrari-sf90-xx']);

    // Audio availability filter + brand.
    await page.goto(`${BASE}/collection?brand=mclaren&audio=available`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector(grid);
    await waitFor(async () => (await cardHrefs(page, grid)).length === 1, { label: 'McLaren 570S only' });
    assert.deepEqual(await cardHrefs(page, grid), ['mclaren-570s']);

    // Interior toggle → only the Ferrari 458 Italia.
    await page.goto(`${BASE}/collection`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector(grid);
    await page.locator('[data-testid="filter-interior"]').click();
    await waitFor(async () => (await cardHrefs(page, grid)).length === 1, { label: 'interior filter → 458 only' });
    assert.deepEqual(await cardHrefs(page, grid), ['ferrari-458-italia']);
    assert.match(page.url(), /interior=1/);

    // Debounced search.
    await page.goto(`${BASE}/collection`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector(grid);
    await page.locator('[data-testid="collection-search"]').fill('artura');
    await waitFor(async () => (await cardHrefs(page, grid)).length === 1, { label: 'search "artura"' });
    assert.deepEqual(await cardHrefs(page, grid), ['mclaren-artura']);
    assert.match(page.url(), /q=artura/);
    await page.locator('[data-testid="collection-search"]').fill('zzzz-no-such-car');
    await page.waitForSelector('[data-testid="collection-empty"]');
    assert.equal(await page.locator(`${grid} [data-testid="car-card"]`).count(), 0);

    // Sorting: most powerful first = SF90 XX (1030 PS).
    await page.goto(`${BASE}/collection?sort=power-desc`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector(grid);
    const sorted = await cardHrefs(page, grid);
    assert.equal(sorted[0], 'ferrari-sf90-xx');
    assert.equal(sorted.length, 9);

    assertClean(errors, 'collection');
  } finally {
    await close();
  }
});

/* 4 ------------------------------------------------------------------ */
test('Manufacturers: 4 verified marques, 6 honest asset-pending dossiers, brand detail', async () => {
  const { page, errors, close } = await openPage();
  try {
    await page.goto(`${BASE}/manufacturers`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="brand-card-verified"]');
    assert.equal(await page.locator('[data-testid="brand-card-verified"]').count(), 4);
    assert.equal(await page.locator('[data-testid="brand-card-pending"]').count(), 6);

    await page.locator('[data-testid="brand-link-porsche"]').click();
    await page.waitForURL('**/manufacturers/porsche');
    await page.waitForSelector('h1');
    assert.match((await page.locator('h1').first().textContent()).trim(), /PORSCHE/i);
    const text = await page.locator('main').textContent();
    assert.match(text, /asset.?pending/i, 'pending marque must be labelled asset-pending');
    assert.match(text, /930/, 'Porsche dossier should explain the rejected 930-mismatch model');
    assert.equal(await page.locator('[data-testid="car-card"]').count(), 0, 'pending marque must not show any vehicle');

    await page.goto(`${BASE}/manufacturers/ferrari`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="car-card"]');
    assert.equal(await page.locator('[data-testid="car-card"]').count(), 3);

    assertClean(errors, 'manufacturers');
  } finally {
    await close();
  }
});

/* 5 ------------------------------------------------------------------ */
test('Vehicle detail (458 Italia): glance, interior badge, sourced specs, gallery, provenance, garage persistence', async () => {
  const { page, errors, close } = await openPage();
  try {
    await page.goto(`${BASE}/cars/ferrari-458-italia`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="detail-glance"]');
    assert.match((await page.locator('h1').first().textContent()).trim(), /FERRARI 458 ITALIA/);
    assert.match(await page.title(), /Ferrari 458 Italia/);

    const glance = await page.locator('[data-testid="detail-glance"]').textContent();
    assert.match(glance, /570/);
    assert.match(glance, /540/);
    assert.match(glance, /1,380/);

    // Interior badge regression: the 458 has the one calibrated, verified in-cabin camera rig.
    const pageText = await page.locator('main').textContent();
    assert.match(pageText, /Interior camera verified/, '458 Italia must advertise its verified interior camera view');
    assert.equal(await page.getByText('Interior view locked', { exact: true }).count(), 0);

    // Spec table: 5 sections and honest "Not available" entries.
    assert.equal(await page.locator('[data-testid^="spec-section-"]').count(), 5);
    assert.match(await page.locator('[data-testid="spec-section-engine"]').textContent(), /4,499|4\.5/i);
    assert.match(pageText, /Not available/);
    assert.match(await page.locator('[data-testid="detail-sources"]').textContent(), /Ferrari/i);
    assert.ok((await page.locator('[data-testid="detail-sources"] a[href^="http"]').count()) >= 2);

    // Provenance panel carries the full SHA-256 of the stored GLB.
    assert.ok(pageText.includes('cafe3f48da6797aa9bde75ca768bc5b57db366575fd233e90df186ae988a876e'), 'provenance panel must show model checksum');
    assert.ok(pageText.includes('vicent091036'), 'model creator must be credited');
    assert.match(pageText, /CC BY 4\.0/);

    // Gallery holds 5 real showroom renders of this GLB.
    const galleryImgs = page.locator('#gallery img');
    assert.equal(await galleryImgs.count(), 5);
    const gallerySrcs = await galleryImgs.evaluateAll((els) => els.map((e) => e.getAttribute('src')));
    assert.ok(gallerySrcs.every((s) => s.startsWith('/images/cars/ferrari-458-italia/')), 'gallery images must be the 458 renders');
    await galleryImgs.first().scrollIntoViewIfNeeded();
    await waitFor(async () => galleryImgs.first().evaluate((el) => el.complete && el.naturalWidth > 0), { timeout: 15000, label: 'gallery image decode' });

    assert.equal(await page.locator('[data-testid="open-studio"]').getAttribute('href'), '/studio/ferrari-458-italia');

    // Component explorer is present in the embedded studio section.
    await page.locator('#studio').scrollIntoViewIfNeeded();
    assert.equal(await page.locator('[data-testid="component-tab-engine"]').count(), 1);

    // Save + compare persist to localStorage and update the navbar counter.
    await page.locator('[data-testid="detail-save"]').click();
    await waitFor(async () => ((await storage(page, 'apex.garage.saved.v1')) || '').includes('ferrari-458-italia'), { label: 'saved list persisted' });
    await waitFor(async () => /1 saved/.test((await page.locator('a[aria-label^="My garage"]').first().getAttribute('aria-label')) || ''), { label: 'garage counter = 1' });

    await page.locator('[data-testid="detail-compare"]').click();
    await waitFor(async () => ((await storage(page, 'apex.garage.compare.v1')) || '').includes('ferrari-458-italia'), { label: 'compare slot persisted' });

    // Recent views are tracked too.
    await waitFor(async () => ((await storage(page, 'apex.garage.recent.v1')) || '').includes('ferrari-458-italia'), { label: 'recent list persisted' });

    assertClean(errors, 'car detail');
  } finally {
    await close();
  }
}, { timeout: 240000 });

/* 6 ------------------------------------------------------------------ */
test('3D Inspection Studio: verified GLB loads, hotspot pins drive the component explorer, presets and controls work', async () => {
  const { page, errors, close } = await openPage({ viewport: { width: 1440, height: 960 } });
  try {
    await page.goto(`${BASE}/studio/ferrari-458-italia`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="viewer-experience"]');
    await waitForViewer(page);

    // No loading overlay caption visible once ready.
    assert.equal(await page.locator('[data-testid="viewer-loading"]').getAttribute('aria-hidden'), 'true');

    // Six hotspot pins anchored on the real model.
    await waitFor(async () => (await page.locator('button.hotspot-pin').count()) === 6, { label: '6 hotspot pins' });

    // Component tab → detail + matching pin highlighted.
    await page.locator('[data-testid="component-tab-engine"]').click();
    await page.waitForSelector('[data-testid="component-detail"]');
    assert.match(await page.locator('[data-testid="component-detail"]').textContent(), /4\.5-litre naturally aspirated V8/);
    assert.equal(await page.locator('[data-testid="component-tab-engine"]').getAttribute('aria-selected'), 'true');
    // Drei's <Html> pins render in their own React root, so the highlight can lag one frame behind the main tree.
    await waitFor(
      async () => (await page.locator('button.hotspot-pin[aria-label="Inspect 4.5-litre naturally aspirated V8"]').getAttribute('aria-pressed')) === 'true',
      { label: 'engine pin highlighted' }
    );

    // Clicking a hotspot pin updates the component explorer (shared state).
    await page.locator('button.hotspot-pin[aria-label="Inspect Driver-focused cockpit"]').click();
    await waitFor(async () => (await page.locator('[data-testid="component-tab-interior"]').getAttribute('aria-selected')) === 'true', { label: 'pin click selects interior component' });
    assert.match(await page.locator('[data-testid="component-detail"]').textContent(), /Driver-focused cockpit/);
    assert.match(await page.locator('[data-testid="component-detail"]').textContent(), /Enter interior view/);
    assert.ok((await page.locator('[data-testid="component-detail"] a[href^="http"]').count()) >= 1, 'component detail must cite its sources');

    // Interior camera: available for the 458 only, hides pins, and can be exited.
    const interiorBtn = page.locator('[data-testid="view-interior"]');
    assert.equal(await interiorBtn.isDisabled(), false, 'interior view must be enabled for the 458');
    await interiorBtn.click();
    await waitFor(async () => (await interiorBtn.getAttribute('aria-pressed')) === 'true', { label: 'interior view active' });
    await waitFor(async () => (await page.locator('button.hotspot-pin').count()) === 0, { label: 'pins hidden in interior view' });
    await page.waitForTimeout(900);
    await page.locator('[data-testid="view-hero"]').click();
    await waitFor(async () => (await page.locator('[data-testid="view-hero"]').getAttribute('aria-pressed')) === 'true', { label: 'hero view active' });
    await waitFor(async () => (await page.locator('button.hotspot-pin').count()) === 6, { label: 'pins restored in exterior view' });

    // Exterior presets.
    for (const v of ['front', 'side', 'rear']) {
      await page.locator(`[data-testid="view-${v}"]`).click();
      await waitFor(async () => (await page.locator(`[data-testid="view-${v}"]`).getAttribute('aria-pressed')) === 'true', { label: `${v} view active` });
      await page.waitForTimeout(250);
    }

    // Hotspot visibility toggle.
    await page.locator('[data-testid="toggle-hotspots"]').click();
    await waitFor(async () => (await page.locator('button.hotspot-pin').count()) === 0, { label: 'pins hidden by toggle' });
    await page.locator('[data-testid="toggle-hotspots"]').click();
    await waitFor(async () => (await page.locator('button.hotspot-pin').count()) === 6, { label: 'pins shown again' });

    // Quality + auto-rotate toggles report pressed state.
    const quality = page.locator('[data-testid="toggle-quality"]');
    const beforeQuality = await quality.getAttribute('aria-pressed');
    await quality.click();
    await waitFor(async () => (await quality.getAttribute('aria-pressed')) !== beforeQuality, { label: 'quality toggled' });
    await quality.click();

    const autoRotate = page.locator('[data-testid="toggle-autorotate"]');
    await autoRotate.click();
    await waitFor(async () => (await autoRotate.getAttribute('aria-pressed')) === 'true', { label: 'auto-rotate on' });
    await autoRotate.click();
    await waitFor(async () => (await autoRotate.getAttribute('aria-pressed')) === null, { label: 'auto-rotate off' });

    // Zoom + reset commands run without breaking the stage.
    await page.locator('[data-testid="zoom-in"]').click();
    await page.waitForTimeout(200);
    await page.locator('[data-testid="zoom-out"]').click();
    await page.waitForTimeout(200);
    await page.locator('[data-testid="reset-view"]').click();
    await waitFor(async () => (await page.locator('[data-testid="view-hero"]').getAttribute('aria-pressed')) === 'true', { label: 'reset returns to hero' });

    // Fullscreen control (native or CSS pseudo-fullscreen) enters and exits cleanly.
    await page.locator('[data-testid="toggle-fullscreen"]').click();
    await page.waitForTimeout(500);
    await page.locator('[data-testid="toggle-fullscreen"]').click();
    await page.waitForTimeout(400);

    // Stage survived every interaction.
    assert.equal(await page.locator('[data-testid="viewer-fallback"]').count(), 0);
    assert.equal(await page.locator('[data-testid="vehicle-viewer"] canvas').count(), 1);
    assert.equal(await page.locator('[data-testid="studio-switch"]').count(), 1);
    assertClean(errors, 'studio');
  } finally {
    await close();
  }
}, { timeout: 420000 });

/* 7 ------------------------------------------------------------------ */
test('Audio: licensed 458 cue plays and stops, aftermarket disclosure, SF90 XX + Artura show honest unavailable state', async () => {
  const { page, errors, close } = await openPage({ viewport: { width: 1366, height: 900 } });
  try {
    // --- Available recording (Ferrari 458 Italia) ---
    await page.goto(`${BASE}/cars/ferrari-458-italia`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="audio-console"]');
    for (const cue of ['start', 'idle', 'rev', 'acceleration', 'exhaust', 'racing']) {
      assert.equal(await page.locator(`[data-testid="audio-cue-${cue}"]`).isDisabled(), false, `cue ${cue} should be playable`);
    }
    assert.equal(await page.locator('[data-testid="audio-unavailable"]').count(), 0);
    const consoleText = await page.locator('[data-testid="audio-console"]').first().textContent();
    assert.match(consoleText, /Wikimedia Commons/);
    assert.match(consoleText, /CC BY 3\.0/);
    assert.match(consoleText, /FiExhaust/);
    assert.match(consoleText, /aftermarket/i, 'aftermarket exhaust must be disclosed on the console');

    // Waveform + volume + stop controls exist.
    assert.ok((await page.locator('[data-testid="audio-volume"]').count()) >= 1);
    const stop = page.locator('[data-testid="audio-stop"]').first();
    assert.equal(await stop.isDisabled(), true, 'Stop is disabled before playback');

    // User gesture starts playback (Howler/Web Audio).
    const startCue = page.locator('[data-testid="audio-cue-start"]').first();
    await startCue.scrollIntoViewIfNeeded();
    await startCue.click();
    await waitFor(async () => /Now playing/i.test((await page.locator('[data-testid="audio-now-playing"]').first().textContent()) || ''), { timeout: 30000, label: 'audio playback to start' });
    await waitFor(async () => !(await stop.isDisabled()), { timeout: 10000, label: 'stop button enabled' });
    const timeText = await page.locator('[data-testid="audio-time"]').first().textContent();
    assert.match(timeText, /\d:\d\d\s*\/\s*\d:\d\d/);

    await stop.click();
    await waitFor(async () => !/Now playing/i.test((await page.locator('[data-testid="audio-now-playing"]').first().textContent()) || ''), { timeout: 5000, label: 'audio to stop' });

    // --- Unavailable recording (Ferrari SF90 XX Stradale) ---
    await page.goto(`${BASE}/cars/ferrari-sf90-xx`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="audio-unavailable"]');
    const unavailableText = await page.locator('[data-testid="audio-unavailable"]').first().textContent();
    assert.match(unavailableText, /Authentic recording currently unavailable\./);
    for (const cue of ['start', 'idle', 'rev', 'acceleration', 'exhaust', 'racing']) {
      assert.equal(await page.locator(`[data-testid="audio-cue-${cue}"]`).first().isDisabled(), true, `SF90 XX cue ${cue} must be disabled`);
    }
    assert.equal(await page.locator('[data-testid="audio-stop"]').count(), 0, 'no transport controls when no recording exists');

    // --- Unavailable recording (McLaren Artura) in the studio ---
    await page.goto(`${BASE}/studio/mclaren-artura?focus=engine`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="audio-unavailable"]', { timeout: 30000 });
    assert.match(await page.locator('[data-testid="audio-unavailable"]').first().textContent(), /Authentic recording currently unavailable\./);
    assert.equal(await page.locator('[data-testid="audio-cue-rev"]').first().isDisabled(), true);

    assertClean(errors, 'audio');
  } finally {
    await close();
  }
}, { timeout: 420000 });

/* 8 ------------------------------------------------------------------ */
test('Comparison: verdict, radar + metric charts, spec table, swap, select change, same-car guard and 404', async () => {
  const { page, errors, close } = await openPage();
  try {
    await page.goto(`${BASE}/compare?first=ferrari-458-italia&second=bmw-m4-competition`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="compare-verdict"]');
    await page.waitForSelector('[data-testid="compare-table"]');

    // Radar profile rendered by Recharts.
    await page.waitForSelector('[data-testid="compare-radar-chart"] svg');
    assert.ok((await page.locator('[data-testid="compare-radar-chart"] svg').count()) >= 1);

    // Six headline metric charts.
    for (const id of ['powerPs', 'torqueNm', 'zeroTo100', 'topSpeedKph', 'weightKg']) {
      await page.waitForSelector(`[data-testid="compare-chart-${id}"]`);
    }
    assert.match(await page.locator('[data-testid="compare-chart-powerPs"]').textContent(), /570[\s\S]*510/);

    // Spec table rows show both sourced values and honest gaps.
    const powerRow = await page.locator('[data-testid="compare-row-powerPs"]').textContent();
    assert.match(powerRow, /570 PS/);
    assert.match(powerRow, /510 PS/);
    const tableText = await page.locator('[data-testid="compare-table"]').textContent();
    assert.match(tableText, /Not available/);
    assert.ok((await page.locator('[data-testid^="compare-group-"]').count()) >= 4, 'rows must be grouped');
    assert.ok((await page.locator('[data-testid^="compare-row-"]').count()) >= 15);

    const winsFirstBefore = Number((await page.locator('[data-testid="wins-first"]').textContent()).trim());
    const winsSecondBefore = Number((await page.locator('[data-testid="wins-second"]').textContent()).trim());
    assert.ok(winsFirstBefore + winsSecondBefore > 0, 'verdict must award wins where both cars have verified values');

    // Swap reverses the pair and the verdict.
    await page.locator('[data-testid="compare-swap"]').click();
    await waitFor(async () => /first=bmw-m4-competition&second=ferrari-458-italia/.test(page.url()), { label: 'URL swapped' });
    await waitFor(async () => Number((await page.locator('[data-testid="wins-first"]').textContent()).trim()) === winsSecondBefore && Number((await page.locator('[data-testid="wins-second"]').textContent()).trim()) === winsFirstBefore, { label: 'verdict swapped' });

    // Changing a select updates the URL and the verdict.
    await page.locator('[data-testid="compare-select-1"]').selectOption('lamborghini-aventador');
    await waitFor(async () => /second=lamborghini-aventador/.test(page.url()), { label: 'select updates URL' });
    await waitFor(async () => /Aventador/i.test((await page.locator('[data-testid="compare-verdict"]').textContent()) || ''), { label: 'Aventador in verdict' });

    // Two cars without available audio compare with honest gaps.
    await page.goto(`${BASE}/compare?first=lamborghini-temerario&second=mclaren-artura`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="compare-verdict"]');
    const temerarioText = await page.locator('[data-testid="compare-table"]').textContent();
    assert.match(temerarioText, /Not available/);
    assert.match(await page.locator('[data-testid="compare-chart-zeroTo100"]').textContent(), /2\.7|3\.0/);

    // Same vehicle in both slots → guard panel, no verdict.
    await page.goto(`${BASE}/compare?first=ferrari-458-italia&second=ferrari-458-italia`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=TWO DIFFERENT CARS, PLEASE');
    assert.equal(await page.locator('[data-testid="compare-verdict"]').count(), 0);

    assertClean(errors, 'compare');
  } finally {
    await close();
  }
});

/* 9 ------------------------------------------------------------------ */
test('Knowledge Centre: articles, glossary search and article reader', async () => {
  const { page, errors, close } = await openPage();
  try {
    await page.goto(`${BASE}/knowledge`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    assert.match((await page.locator('h1').first().textContent()).trim(), /READ THE NUMBERS PROPERLY/i);
    const articleLinks = page.locator('a[href^="/knowledge/"]');
    assert.ok((await articleLinks.count()) >= 6, 'six articles must be linked');

    // Glossary search narrows results.
    const glossaryInput = page.locator('#glossary-search');
    await glossaryInput.scrollIntoViewIfNeeded();
    await glossaryInput.fill('downforce');
    await page.waitForTimeout(300);
    const glossarySection = page.locator('section[aria-labelledby="glossary-heading"]');
    assert.match(await glossarySection.textContent(), /Downforce/i);
    await glossaryInput.fill('zzzz-not-a-term');
    await waitFor(async () => /No glossary term matches/.test((await glossarySection.textContent()) || ''), { label: 'empty glossary state' });

    // Open an article from the grid.
    await page.goto(`${BASE}/knowledge`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('a[href="/knowledge/induction-turbo-hybrid"]');
    await page.locator('a[href="/knowledge/induction-turbo-hybrid"]').first().click();
    await page.waitForURL('**/knowledge/induction-turbo-hybrid');
    await page.waitForSelector('article h1');
    assert.match((await page.locator('article h1').textContent()).toString(), /NATURALLY ASPIRATED, TURBOCHARGED, HYBRID/i);
    assert.ok((await page.locator('article h2').count()) >= 3, 'article should have section headings');
    assert.match(await page.locator('section[aria-label="Sources"]').textContent(), /SOURCES/i);
    assert.ok((await page.locator('aside a[href^="/cars/"]').count()) >= 1, 'article should link related vehicles');

    // Unknown article id → friendly not-found state.
    await page.goto(`${BASE}/knowledge/not-a-real-article`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    assert.match((await page.locator('h1').first().textContent()).trim(), /Article not found/i);

    assertClean(errors, 'knowledge');
  } finally {
    await close();
  }
});

/* 10 ----------------------------------------------------------------- */
test('About, Credits (9 models + 9 audio entries, licences, unavailable notes) and 404 states', async () => {
  const { page, errors, close } = await openPage({ ignoreConsole: [/Failed to load resource: the server responded with a status of 404/i] });
  try {
    await page.goto(`${BASE}/about`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    assert.match((await page.locator('h1').first().textContent()).trim(), /BUILT ON RECEIPTS, NOT GUESSWORK/i);
    const aboutText = await page.locator('main').textContent();
    assert.match(aboutText, /Porsche/);
    assert.match(aboutText, /Not available/);

    await page.goto(`${BASE}/credits`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid^="credit-model-"]');
    assert.equal(await page.locator('[data-testid^="credit-model-"]').count(), 9);
    assert.equal(await page.locator('[data-testid^="credit-audio-"]').count(), 9);

    const model458 = await page.locator('[data-testid="credit-model-ferrari-458-italia"]').textContent();
    assert.match(model458, /vicent091036/);
    assert.match(model458, /CC BY 4\.0/);
    assert.ok(model458.includes('cafe3f48da6797aa9bde75ca768bc5b57db366575fd233e90df186ae988a876e'));
    assert.ok(model458.includes('creativecommons.org/licenses/by/4.0'));

    const audioAventador = await page.locator('[data-testid="credit-audio-lamborghini-aventador"]').textContent();
    assert.match(audioAventador, /Super Cars for you/);
    assert.match(audioAventador, /CC BY 3\.0/);
    assert.match(audioAventador, /Wikimedia Commons/);

    const audioArtura = await page.locator('[data-testid="credit-audio-mclaren-artura"]').textContent();
    assert.match(audioArtura, /Authentic recording currently unavailable\./);

    // Attribution copy control is present.
    assert.ok((await page.locator('[data-testid="credit-model-ferrari-458-italia"] button[aria-label$="attribution"]').count()) >= 1);

    // Maserati recording 585215 must never appear in the archive.
    const creditsText = await page.locator('main').textContent();
    assert.ok(!/585215/.test(creditsText), 'the Maserati-only recording 585215 must not be assigned anywhere');

    // 404 states.
    await page.goto(`${BASE}/route-that-does-not-exist`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    assert.match((await page.locator('h1').first().textContent()).trim(), /THIS PAGE ISN.T IN THE GARAGE/i);

    await page.goto(`${BASE}/lab?car=m4`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    assert.match((await page.locator('h1').first().textContent()).trim(), /THIS PAGE ISN.T IN THE GARAGE/i, 'dev-only /lab must not be routed in production');

    await page.goto(`${BASE}/cars/no-such-car`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    assert.match((await page.locator('h1').first().textContent()).trim(), /Vehicle not found/i);
    assert.equal(await page.locator('a[href="/collection"]').count() >= 1, true);

    await page.goto(`${BASE}/studio/no-such-car`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    assert.match((await page.locator('h1').first().textContent()).trim(), /not in the studio/i);

    await page.goto(`${BASE}/manufacturers/no-such-marque`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    assert.match((await page.locator('h1').first().textContent()).trim(), /Marque not found/i);

    assertClean(errors, 'about/credits/404');
  } finally {
    await close();
  }
});

/* 11 ----------------------------------------------------------------- */
test('Virtual Garage: compare builder, swap, open comparison, and localStorage persistence across reloads', async () => {
  const { page, errors, close } = await openPage();
  try {
    await page.goto(`${BASE}/garage`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="garage-compare-slot-0"]');
    assert.equal(await page.locator('[data-testid="saved-grid"]').count(), 0, 'fresh garage has no saved cars');
    assert.equal(await page.locator('[data-testid="garage-open-compare"]').count(), 0, 'comparison locked until two cars chosen');

    await page.locator('[data-testid="garage-compare-slot-0"]').selectOption('ferrari-458-italia');
    await page.locator('[data-testid="garage-compare-slot-1"]').selectOption('lamborghini-aventador');
    await page.waitForSelector('[data-testid="garage-open-compare"]');
    assert.match(await page.locator('#compare-builder-heading').locator('xpath=ancestor::div[contains(@class,"panel")]').textContent(), /ready to compare/i);

    // Swap slots.
    await page.locator('[data-testid="garage-swap"]').click();
    await waitFor(async () => (await page.locator('[data-testid="garage-compare-slot-0"]').inputValue()) === 'lamborghini-aventador', { label: 'slots swapped' });
    await page.locator('[data-testid="garage-swap"]').click();
    await waitFor(async () => (await page.locator('[data-testid="garage-compare-slot-0"]').inputValue()) === 'ferrari-458-italia', { label: 'slots swapped back' });

    // Persistence: stored in localStorage and restored after reload.
    const stored = await waitFor(async () => {
      const raw = await storage(page, 'apex.garage.compare.v1');
      return raw && raw.includes('ferrari-458-italia') && raw.includes('lamborghini-aventador') ? raw : null;
    }, { label: 'compare slots persisted' });
    assert.ok(stored.length > 0);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="garage-compare-slot-1"]');
    await waitFor(async () => (await page.locator('[data-testid="garage-compare-slot-1"]').inputValue()) === 'lamborghini-aventador', { label: 'slot restored after reload' });

    // Open the comparison from the builder.
    await page.locator('[data-testid="garage-open-compare"]').click();
    await page.waitForURL('**/compare?first=ferrari-458-italia&second=lamborghini-aventador');
    await page.waitForSelector('[data-testid="compare-verdict"]');
    assert.match(await page.locator('[data-testid="compare-verdict"]').textContent(), /Aventador/i);

    assertClean(errors, 'garage');
  } finally {
    await close();
  }
});

/* 12 ----------------------------------------------------------------- */
test('Mobile (390×844): navigation overlay works and key pages do not overflow horizontally', async () => {
  const { page, errors, close } = await openPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const overflow = async () => page.locator('html').evaluate((el) => ({ scrollWidth: el.scrollWidth, innerWidth: window.innerWidth }));
  try {
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="car-card"]');

    // Mobile navigation overlay.
    const openBtn = page.locator('button[aria-label="Open menu"]');
    assert.equal(await openBtn.isVisible(), true, 'hamburger should be visible at 390px');
    await openBtn.click();
    const menu = page.locator('#mobile-menu');
    await waitFor(async () => /opacity-100/.test((await menu.getAttribute('class')) || ''), { label: 'mobile menu open' });
    assert.match(await menu.textContent(), /Collection[\s\S]*Studio[\s\S]*Compare[\s\S]*Knowledge/);
    await page.locator('#mobile-menu button[aria-label="Close menu"]').click();
    await waitFor(async () => /opacity-0/.test((await menu.getAttribute('class')) || ''), { label: 'mobile menu closed' });

    let m = await overflow();
    assert.ok(m.scrollWidth <= m.innerWidth + 1, `home overflows horizontally: ${m.scrollWidth} > ${m.innerWidth}`);

    // Collection: single-column cards, no page overflow.
    await page.goto(`${BASE}/collection`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="collection-grid"]');
    m = await overflow();
    assert.ok(m.scrollWidth <= m.innerWidth + 1, `collection overflows horizontally: ${m.scrollWidth} > ${m.innerWidth}`);
    assert.ok((await page.locator('[data-testid="car-card"]').count()) >= 3);

    // Vehicle detail (top of page): heading fits, meta viewport applied, no overflow.
    await page.goto(`${BASE}/cars/ferrari-458-italia`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="detail-glance"]');
    m = await overflow();
    assert.ok(m.scrollWidth <= m.innerWidth + 1, `car detail overflows horizontally: ${m.scrollWidth} > ${m.innerWidth}`);

    // Compare: container scrolls internally, the page itself does not overflow.
    await page.goto(`${BASE}/compare`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="compare-verdict"]');
    m = await overflow();
    assert.ok(m.scrollWidth <= m.innerWidth + 1, `compare overflows horizontally: ${m.scrollWidth} > ${m.innerWidth}`);
    await page.waitForSelector('[data-testid="compare-radar-chart"] svg');

    // Studio picker grid.
    await page.goto(`${BASE}/studio`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="studio-pick-ferrari-458-italia"]');
    m = await overflow();
    assert.ok(m.scrollWidth <= m.innerWidth + 1, `studio picker overflows horizontally: ${m.scrollWidth} > ${m.innerWidth}`);

    assertClean(errors, 'mobile');
  } finally {
    await close();
  }
}, { timeout: 300000 });

/* ------------------------------------------------------------------ */
/*  Runner                                                             */
/* ------------------------------------------------------------------ */

let passed = 0;
let failed = 0;
const failures = [];
const t0 = Date.now();

console.log(`\nAPEX GARAGE — E2E suite · ${BASE} · Chrome: ${chromePath}\n`);

for (const t of tests) {
  const started = Date.now();
  let timer;
  try {
    await Promise.race([
      t.fn(),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Test exceeded ${Math.round(t.timeout / 1000)} s`)), t.timeout);
      }),
    ]);
    clearTimeout(timer);
    passed += 1;
    console.log(`  PASS  ${t.name}  (${((Date.now() - started) / 1000).toFixed(1)} s)`);
  } catch (err) {
    clearTimeout(timer);
    failed += 1;
    failures.push({ name: t.name, error: err });
    console.log(`  FAIL  ${t.name}  (${((Date.now() - started) / 1000).toFixed(1)} s)`);
    console.log(`        ${String(err && err.message ? err.message : err).split('\n').join('\n        ')}`);
  }
}

await browser.close().catch(() => {});
await server.stop();

console.log(`\n${passed} passed, ${failed} failed · ${((Date.now() - t0) / 1000).toFixed(0)} s total\n`);

if (failed && process.env.E2E_KEEP_OPEN !== '1') {
  // Print the tail of the server log to help diagnose failures.
  const tail = server.logs.join('').split('\n').slice(-25).join('\n');
  if (tail.trim()) console.log('Server log tail:\n' + tail + '\n');
}
process.exit(failed ? 1 : 0);
