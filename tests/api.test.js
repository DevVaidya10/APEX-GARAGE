import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import supertest from 'supertest';
import { createApp } from '../server/src/app.js';
import { JsonRepository } from '../server/src/repository/jsonRepository.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'client', 'public');

let app;
let request;
let repository;
let cars;
let brands;

before(async () => {
  delete process.env.FREESOUND_API_KEY;
  repository = await new JsonRepository().init();
  cars = await repository.getCars();
  brands = await repository.getBrands();
  app = createApp({
    repository,
    env: { ...process.env, NODE_ENV: 'test', SERVE_CLIENT: 'false', RATE_LIMIT_MAX: '10000' },
  });
  request = supertest(app);
});

after(() => {
  // nothing to tear down for the in-memory JSON repository
});

const carIds = [
  'ferrari-458-italia',
  'ferrari-sf90-xx',
  'ferrari-12cilindri',
  'lamborghini-aventador',
  'lamborghini-temerario',
  'mclaren-570s',
  'mclaren-artura',
  'bmw-m4-competition',
  'bmw-m3-g80',
];

test('GET /api/health reports ok and the active data store', async () => {
  const res = await request.get('/api/health').expect(200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.service, 'apex-garage-api');
  assert.equal(res.body.dataStore, 'json');
});

test('GET /api/meta lists endpoints and dataset counts', async () => {
  const res = await request.get('/api/meta').expect(200);
  const { data } = res.body;
  assert.equal(data.carCount, 9);
  assert.equal(data.brandCount, 10);
  assert.equal(data.dataset.counts.cars, 9);
  assert.equal(data.dataset.counts.verifiedModels, 9);
  assert.equal(data.dataset.counts.carsWithAudio, 6);
  assert.equal(data.dataset.counts.carsWithoutAudio, 3);
  assert.equal(data.freesoundSearchConfigured, false);
  for (const required of [
    '/api/brands',
    '/api/cars',
    '/api/cars/:id/specifications',
    '/api/cars/:id/components',
    '/api/cars/:id/audio',
    '/api/cars/:id/assets',
    '/api/compare?first=ID&second=ID',
  ]) {
    assert.ok(data.endpoints.some((e) => e.includes(required)), `endpoint list missing ${required}`);
  }
});

test('GET /api/brands returns 10 marques: 4 verified and 6 asset-pending', async () => {
  const res = await request.get('/api/brands').expect(200);
  assert.equal(res.body.count, 10);
  assert.equal(res.body.data.length, 10);
  assert.equal(res.body.verifiedCount, 4);
  assert.equal(res.body.pendingCount, 6);
  const verified = res.body.data.filter((b) => b.status === 'verified').map((b) => b.id).sort();
  assert.deepEqual(verified, ['bmw', 'ferrari', 'lamborghini', 'mclaren']);
  const pending = res.body.data.filter((b) => b.status === 'asset-pending');
  for (const b of pending) {
    assert.equal(b.carCount, 0);
    assert.ok(b.whyAssetPending && b.whyAssetPending.length > 40, `${b.id} should explain why it is pending`);
    assert.ok(Array.isArray(b.whatWeNeed) && b.whatWeNeed.length >= 2);
    assert.ok(Array.isArray(b.targetModels) && b.targetModels.length >= 1);
  }
});

test('GET /api/brands/:id returns verified brand with cars and sources', async () => {
  const res = await request.get('/api/brands/ferrari').expect(200);
  const brand = res.body.data;
  assert.equal(brand.id, 'ferrari');
  assert.equal(brand.cars.length, 3);
  assert.ok(brand.sources.length >= 3);
  assert.ok(brand.sources.every((s) => s.url.startsWith('https://')));
  assert.equal(brand.assetPending, null);
  assert.deepEqual(brand.cars.map((c) => c.id).sort(), ['ferrari-12cilindri', 'ferrari-458-italia', 'ferrari-sf90-xx']);
});

test('GET /api/brands/:id handles asset-pending marques honestly', async () => {
  const res = await request.get('/api/brands/porsche').expect(200);
  const brand = res.body.data;
  assert.equal(brand.status, 'asset-pending');
  assert.equal(brand.cars.length, 0);
  assert.ok(brand.assetPending.reason.includes('rejected'));
  assert.ok(brand.assetPending.targetModels.includes('911 Carrera (992)'));
  await request.get('/api/brands/not-a-brand').expect(404).expect((r) => {
    assert.equal(r.body.error.code, 'BRAND_NOT_FOUND');
  });
});

test('GET /api/cars lists the 9 verified vehicles with summary fields', async () => {
  const res = await request.get('/api/cars').expect(200);
  assert.equal(res.body.count, 9);
  assert.equal(res.body.total, 9);
  assert.deepEqual(res.body.data.map((c) => c.id).sort(), [...carIds].sort());
  for (const car of res.body.data) {
    assert.equal(car.modelAvailable, true);
    assert.ok(car.heroImage.startsWith('/images/cars/'));
    assert.ok(car.metrics.powerPs > 0);
    assert.ok(car.metrics.powerToWeightPsPerT > 0);
    assert.ok(car.brandName);
    assert.ok(car.engineSummary);
    assert.equal(typeof car.audioAvailable, 'boolean');
  }
  assert.equal(res.body.meta.filters.brands.length, 4);
});

test('GET /api/cars filters and sorts correctly', async () => {
  const ferrari = await request.get('/api/cars?brand=ferrari').expect(200);
  assert.equal(ferrari.body.count, 3);

  const hybrid = await request.get('/api/cars?induction=hybrid').expect(200);
  assert.deepEqual(hybrid.body.data.map((c) => c.id).sort(), ['ferrari-sf90-xx', 'lamborghini-temerario', 'mclaren-artura']);

  const na = await request.get('/api/cars?induction=na').expect(200);
  assert.deepEqual(na.body.data.map((c) => c.id).sort(), ['ferrari-12cilindri', 'ferrari-458-italia', 'lamborghini-aventador']);

  const turbo = await request.get('/api/cars?induction=turbo').expect(200);
  assert.deepEqual(turbo.body.data.map((c) => c.id).sort(), ['bmw-m3-g80', 'bmw-m4-competition', 'mclaren-570s']);

  // Display labels from meta.filters.inductions must work exactly like their short aliases.
  for (const [label, expected] of [
    ['Naturally aspirated', na.body.data.map((c) => c.id)],
    ['Twin-turbo', turbo.body.data.map((c) => c.id)],
    ['Plug-in hybrid', hybrid.body.data.map((c) => c.id)],
  ]) {
    const res = await request.get(`/api/cars?induction=${encodeURIComponent(label)}`).expect(200);
    assert.deepEqual(res.body.data.map((c) => c.id).sort(), [...expected].sort(), `induction=${label}`);
    assert.equal(res.body.meta.applied.induction, label);
  }

  const audio = await request.get('/api/cars?audio=available').expect(200);
  assert.equal(audio.body.count, 6);
  const noAudio = await request.get('/api/cars?audio=unavailable').expect(200);
  assert.deepEqual(noAudio.body.data.map((c) => c.id).sort(), ['ferrari-12cilindri', 'ferrari-sf90-xx', 'mclaren-artura']);

  const interior = await request.get('/api/cars?interior=1').expect(200);
  assert.deepEqual(interior.body.data.map((c) => c.id), ['ferrari-458-italia']);

  const search = await request.get('/api/cars?q=twin-turbo inline-six').expect(200);
  assert.deepEqual(search.body.data.map((c) => c.id).sort(), ['bmw-m3-g80', 'bmw-m4-competition']);

  const fastest = await request.get('/api/cars?sort=power-desc').expect(200);
  assert.equal(fastest.body.data[0].id, 'ferrari-sf90-xx');
  assert.equal(fastest.body.meta.sort, 'power-desc');

  const quickest = await request.get('/api/cars?sort=zeroTo100-asc').expect(200);
  assert.equal(quickest.body.data[0].id, 'ferrari-sf90-xx');

  const cheapestWeight = await request.get('/api/cars?sort=weight-asc').expect(200);
  assert.equal(cheapestWeight.body.data[0].id, 'mclaren-570s');

  const fallback = await request.get('/api/cars?sort=not-a-sort').expect(200);
  assert.equal(fallback.body.meta.sort, 'featured');

  const none = await request.get('/api/cars?q=zzzz-no-match').expect(200);
  assert.equal(none.body.count, 0);
  assert.equal(none.body.total, 9);
});

test('GET /api/cars/:id returns full detail by id or slug with related cars', async () => {
  const byId = await request.get('/api/cars/ferrari-458-italia').expect(200);
  const car = byId.body.data;
  assert.equal(car.fullName, 'Ferrari 458 Italia');
  assert.equal(car.brand.id, 'ferrari');
  assert.equal(car.components.length, 6);
  assert.equal(car.viewer.hotspots.length, 6);
  assert.equal(car.viewer.interiorAvailable, true);
  assert.equal(car.interiorAvailable, true, 'detail envelope must mirror viewer.interiorAvailable at top level');
  assert.ok(car.related.length >= 1 && car.related.length <= 3);
  assert.ok(!car.related.some((r) => r.id === car.id));
  assert.ok(car.availableViews.includes('interior'));
  assert.equal(car.unknownSpecCount > 0, true, '458 should honestly record at least one missing spec');

  const bySlug = await request.get('/api/cars/ferrari-sf90-xx-stradale').expect(200);
  assert.equal(bySlug.body.data.id, 'ferrari-sf90-xx');
  assert.equal(bySlug.body.data.viewer.interiorAvailable, false);
  assert.equal(bySlug.body.data.interiorAvailable, false);
  assert.ok(!bySlug.body.data.availableViews.includes('interior'));

  await request.get('/api/cars/does-not-exist').expect(404).expect((r) => {
    assert.equal(r.body.error.code, 'CAR_NOT_FOUND');
    assert.equal(r.body.error.status, 404);
  });
});

test('GET /api/cars/:id/specifications returns grouped specs and numeric metrics', async () => {
  const res = await request.get('/api/cars/ferrari-12cilindri/specifications').expect(200);
  const d = res.body.data;
  assert.equal(d.carId, 'ferrari-12cilindri');
  assert.equal(d.missingValueLabel, 'Not available');
  assert.ok(d.sections.length >= 4);
  assert.ok(d.sections.every((s) => s.id && s.title && Array.isArray(s.items)));
  assert.equal(d.numeric.powerPs, 830);
  assert.equal(d.numeric.cylinders, 12);
  assert.equal(d.numeric.zeroTo200, 7.9);
  const zeroTo200 = d.sections.flatMap((s) => s.items).find((i) => i.label === '0–200 km/h');
  assert.equal(zeroTo200.value, '7.9 s');
  // Every spec has a label; unknown values are null, never empty strings or guesses.
  for (const item of d.sections.flatMap((s) => s.items)) {
    assert.ok(item.label);
    assert.ok(item.value === null || (typeof item.value === 'string' && item.value.length > 0 && item.value.toLowerCase() !== 'n/a'));
  }
  await request.get('/api/cars/nope/specifications').expect(404);
});

test('GET /api/cars/:id/components exposes hotspot mappings and sources', async () => {
  const res = await request.get('/api/cars/ferrari-458-italia/components').expect(200);
  const d = res.body.data;
  assert.equal(d.components.length, 6);
  assert.equal(d.interiorAvailable, true);
  for (const c of d.components) {
    assert.ok(c.id && c.name && c.category && c.summary.length > 30);
    assert.ok(c.specs.length >= 2);
    assert.ok(c.sourceIds.length >= 1);
    assert.ok(c.hotspot, `component ${c.id} must map to a hotspot`);
    assert.ok(c.hotspot.node || c.hotspot.anchor, `hotspot ${c.id} must define node or anchor`);
  }
  const interior = d.components.find((c) => c.id === 'interior');
  assert.equal(interior.hotspot.node, 'steering_wheel');
  assert.equal(interior.viewer, undefined, 'internal viewer field should not leak');

  const sf90 = await request.get('/api/cars/ferrari-sf90-xx/components').expect(200);
  assert.equal(sf90.body.data.interiorAvailable, false);
  for (const c of sf90.body.data.components) {
    assert.ok(Array.isArray(c.hotspot.anchor) && c.hotspot.anchor.length === 3);
  }
});

test('GET /api/cars/:id/audio returns six cues with peaks or the honest unavailable state', async () => {
  const res = await request.get('/api/cars/lamborghini-aventador/audio').expect(200);
  const d = res.body.data;
  assert.equal(d.available, true);
  assert.equal(d.cues.length, 6);
  assert.deepEqual(d.cues.map((c) => c.id), ['start', 'idle', 'rev', 'acceleration', 'exhaust', 'racing']);
  for (const cue of d.cues) {
    assert.equal(cue.available, true);
    assert.ok(cue.file.startsWith('/audio/lamborghini-aventador/'));
    assert.equal(cue.peaks.length, 72);
    assert.ok(cue.peaks.every((p) => p >= 0.05 && p <= 1));
    assert.ok(cue.duration > 4 && cue.duration < 13);
    assert.ok(cue.sourceEnd > cue.sourceStart);
    const abs = path.join(publicDir, cue.file.replace(/^\//, ''));
    assert.ok(fs.existsSync(abs), `audio file missing: ${abs}`);
    assert.ok(fs.statSync(abs).size > 20000);
  }
  assert.equal(d.license, 'CC BY 3.0');
  assert.equal(d.licenseUrl, 'https://creativecommons.org/licenses/by/3.0/');
  assert.ok(d.attribution.includes('CC BY 3.0'));
  assert.ok(d.recording.sourcePage.includes('commons.wikimedia.org'));
  assert.ok(d.recording.performer);

  for (const id of ['ferrari-sf90-xx', 'ferrari-12cilindri', 'mclaren-artura']) {
    const r = await request.get(`/api/cars/${id}/audio`).expect(200);
    assert.equal(r.body.data.available, false);
    assert.equal(r.body.data.unavailableMessage, 'Authentic recording currently unavailable.');
    assert.equal(r.body.data.recording, null);
    assert.equal(r.body.data.cues.length, 6);
    assert.ok(r.body.data.cues.every((c) => c.available === false && c.file === null));
    assert.ok(r.body.data.reason.length > 20);
  }
});

test('Audio dataset integrity: vehicle-specific, CC BY 3.0, attribution present, no misassigned Maserati recording', async () => {
  const seenSources = new Set();
  for (const car of cars) {
    assert.equal(car.audio.unavailableMessage, 'Authentic recording currently unavailable.');
    if (!car.audio.available) continue;
    const rec = car.audio.recording;
    assert.ok(!seenSources.has(rec.sourcePage), 'each car must use its own recording');
    seenSources.add(rec.sourcePage);
    assert.ok(!/585215|maserati/i.test(rec.sourcePage + rec.title + rec.sourceFile), 'Maserati recording 585215 must never be assigned to another car');
    assert.ok(!/noncommercial|by-nc/i.test(car.audio.licenseUrl));
    // Vehicle model keyword must appear in the recording title.
    const keywords = { 'ferrari-458-italia': /458 italia/i, 'lamborghini-aventador': /aventador/i, 'lamborghini-temerario': /temerario/i, 'mclaren-570s': /570s/i, 'bmw-m4-competition': /m4 competition/i, 'bmw-m3-g80': /m3/i };
    assert.match(rec.title, keywords[car.id], `${car.id} recording must mention the vehicle`);
    for (const cue of car.audio.cues) {
      const abs = path.join(publicDir, cue.file.replace(/^\//, ''));
      assert.ok(fs.existsSync(abs), `missing ${abs}`);
    }
  }
  assert.equal(seenSources.size, 6);
});

test('GET /api/cars/:id/assets documents model provenance, license and gallery', async () => {
  for (const id of carIds) {
    const res = await request.get(`/api/cars/${id}/assets`).expect(200);
    const d = res.body.data;
    assert.equal(d.model.available, true);
    assert.equal(d.model.format, 'GLB (glTF 2.0 binary)');
    assert.equal(d.model.license, 'CC BY 4.0');
    assert.equal(d.model.licenseUrl, 'https://creativecommons.org/licenses/by/4.0/');
    assert.ok(d.model.creator.length > 1);
    assert.ok(d.model.sourcePage.startsWith('https://'));
    assert.ok(d.model.downloadUrl.startsWith('https://'));
    assert.ok(d.model.bytes > 500000);
    assert.match(d.model.sha256, /^[0-9a-f]{64}$/);
    assert.ok(d.model.attributionLine.includes('CC BY 4.0'));
    assert.ok(d.model.verification.length >= 3);
    assert.ok(d.model.verifications === undefined);
    assert.ok(d.model.title.length > 3);
    assert.ok(d.model.modifications.length > 10);
    const abs = path.join(publicDir, d.model.url.replace(/^\//, ''));
    assert.ok(fs.existsSync(abs), `model file missing: ${abs}`);
    assert.equal(fs.statSync(abs).size, d.model.bytes);
    assert.equal(d.model.bytes, (await repository.getCar(id)).assets.model.bytes);
    assert.ok(d.gallery.length >= 4);
    assert.equal(d.gallery[0].src, `/images/cars/${id}/hero.webp`);
    assert.equal(d.interiorAvailable, id === 'ferrari-458-italia');
    if (id === 'ferrari-458-italia') assert.ok(d.gallery.some((g) => g.view === 'interior'));
    else assert.ok(!d.gallery.some((g) => g.view === 'interior'));
  }
});

test('GET /api/compare builds rows, charts, percentile profile and win summary', async () => {
  const res = await request.get('/api/compare?first=ferrari-458-italia&second=bmw-m4-competition').expect(200);
  const d = res.body.data;
  assert.equal(d.first.id, 'ferrari-458-italia');
  assert.equal(d.second.id, 'bmw-m4-competition');
  assert.equal(d.charts.length, 6);
  assert.equal(d.profile.length, 7);
  assert.equal(d.profileNote.includes('Percentile'), true);
  for (const p of d.profile) {
    assert.ok(p.first === null || (p.first >= 0 && p.first <= 100));
    assert.ok(p.second === null || (p.second >= 0 && p.second <= 100));
  }
  const power = d.rows.find((r) => r.id === 'powerPs');
  assert.equal(power.first.raw, 570);
  assert.equal(power.second.raw, 510);
  assert.equal(power.winner, 'first');
  assert.equal(power.first.display, '570 PS');

  const accel = d.rows.find((r) => r.id === 'zeroTo100');
  assert.equal(accel.first.raw, 3.4);
  assert.equal(accel.second.raw, 3.9);
  assert.equal(accel.winner, 'first', 'quicker 0-100 time (3.4 s vs 3.9 s) should win');
  assert.equal(accel.better, 'lower');

  const m3vsm4 = await request.get('/api/compare?first=bmw-m4-competition&second=bmw-m3-g80').expect(200);
  const accel2 = m3vsm4.body.data.rows.find((r) => r.id === 'zeroTo100');
  assert.equal(accel2.winner, 'second', 'lower is better: the 3.5 s M3 beats the 3.9 s M4');
  const weightRow = m3vsm4.body.data.rows.find((r) => r.id === 'weightKg');
  assert.equal(weightRow.first.raw, 1800);
  assert.equal(weightRow.second.raw, 1780);
  assert.equal(weightRow.winner, 'second');
  const m3ZeroTo200 = m3vsm4.body.data.rows.find((r) => r.id === 'zeroTo200');
  assert.equal(m3ZeroTo200.first.raw, null);
  assert.equal(m3ZeroTo200.second.raw, 11.8);
  assert.equal(m3ZeroTo200.winner, null, 'no winner when only one car has a verified 0-200 time');

  const zeroTo200 = d.rows.find((r) => r.id === 'zeroTo200');
  assert.equal(zeroTo200.first.display, 'Not available');
  assert.equal(zeroTo200.winner, null);

  // Both the 458 and the M4 lack a verified 0-200 time here, so the row is skipped without a winner.
  assert.ok(d.winSummary.firstCount >= 1);
  assert.ok(d.winSummary.secondCount >= 1);
  assert.ok(d.winSummary.notCompared.includes('0–200 km/h'));
  assert.ok(d.groups.includes('Powertrain'));

  const slugRes = await request.get('/api/compare?first=ferrari-sf90-xx-stradale&second=mclaren-artura').expect(200);
  const hybridChart = slugRes.body.data.charts.find((c) => c.id === 'powerPs');
  assert.equal(hybridChart.winner, 'first');
  assert.equal(hybridChart.data[0].value, 1030);
  assert.equal(hybridChart.data[1].value, 680);
});

test('GET /api/compare validates parameters', async () => {
  await request.get('/api/compare').expect(400).expect((r) => assert.equal(r.body.error.code, 'MISSING_COMPARE_PARAMS'));
  await request.get('/api/compare?first=ferrari-458-italia').expect(400);
  await request.get('/api/compare?first=ferrari-458-italia&second=nope').expect(404).expect((r) => assert.equal(r.body.error.code, 'CAR_NOT_FOUND'));
  await request.get('/api/compare?first=ferrari-458-italia&second=ferrari-458-italia').expect(400).expect((r) => assert.equal(r.body.error.code, 'SAME_VEHICLE'));
});

test('Freesound proxy refuses to run without a server-side key and never leaks secrets', async () => {
  const res = await request.get('/api/audio/search?q=lamborghini').expect(503);
  assert.equal(res.body.error.code, 'FREESOUND_NOT_CONFIGURED');
  assert.ok(!JSON.stringify(res.body).includes('api_key'));
});

test('Unknown API routes return the standard JSON error envelope', async () => {
  const res = await request.get('/api/nope').expect(404);
  assert.equal(res.body.error.code, 'NOT_FOUND');
  assert.equal(res.body.error.status, 404);
  assert.ok(res.body.error.message.includes('/api/nope'));
});

test('Dataset integrity: verified models, licenses and no invented placeholder vehicles', () => {
  assert.deepEqual(cars.map((c) => c.id).sort(), [...carIds].sort());
  assert.equal(new Set(cars.map((c) => c.assetKey || c.assets.model.url)).size, 9);
  for (const car of cars) {
    assert.ok(car.assets.model.license === 'CC BY 4.0');
    assert.ok(car.assets.model.sourcePage.includes('sketchfab.com'));
    assert.ok(!/placeholder|generic|lorem/i.test(JSON.stringify({ n: car.name, s: car.summary, m: car.assets.model.downloadUrl })));
    for (const c of car.components) {
      const hotspotIds = car.viewer.hotspots.map((h) => h.id);
      assert.ok(hotspotIds.includes(c.id), `${car.id}: component ${c.id} has no hotspot`);
    }
    for (const s of car.sources) {
      assert.ok(s.url.startsWith('https://'), `${car.id}: source ${s.title} must use https`);
      assert.ok(s.type);
    }
    // Numeric comparison fields must be finite numbers where non-null.
    for (const key of ['powerPs', 'powerKw', 'torqueNm', 'weightKg', 'displacementCc', 'cylinders']) {
      assert.equal(typeof car.metrics[key], 'number', `${car.id}.${key}`);
    }
    assert.ok(car.metrics.powerPs > car.metrics.powerKw, 'PS should be numerically larger than kW');
  }
  assert.equal(brands.length, 10);
  assert.equal(new Set(brands.map((b) => b.id)).size, 10);
});
