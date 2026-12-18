/**
 * APEX GARAGE — dataset generator.
 *
 * Produces:
 *   server/data/brands.json      10 marques (4 with verified vehicles, 6 asset-pending)
 *   server/data/cars.json        9 verified vehicles with specs, components, sources, viewer config
 *   server/data/audio-cues.json  per-cue file, timeline peaks and exact source time ranges
 *   server/data/manifest.json    counts + asset checksums
 *
 * Rules enforced here:
 *   - No invented specifications. Anything we could not verify is `null`.
 *   - Every 3D model and audio recording carries creator, source URL, license and verification notes.
 *   - Cues are excerpts of vehicle-specific, CC BY 3.0 recordings from Wikimedia Commons.
 *
 * Run: npm run data:build
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

import { ACCESSED } from './data/helpers.mjs';
import { BRANDS } from './data/brands.mjs';
import { FERRARI_CARS } from './data/cars-ferrari.mjs';
import { LAMBORGHINI_CARS } from './data/cars-lamborghini.mjs';
import { MCLAREN_CARS } from './data/cars-mclaren.mjs';
import { BMW_CARS } from './data/cars-bmw.mjs';
import { CUE_ORDER, RECORDINGS, UNAVAILABLE_MESSAGE, UNAVAILABLE_REASONS } from './data/audio.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(root, 'server', 'data');
const publicDir = path.join(root, 'client', 'public');
fs.mkdirSync(dataDir, { recursive: true });

// Measured output of the audio cue pipeline (durations, waveform peaks, source windows),
// kept beside the other data sources so `npm run data:build` never depends on scratch folders.
const cuesMeta = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'data', 'cues-meta.json'), 'utf8'));

const rawCars = [...FERRARI_CARS, ...LAMBORGHINI_CARS, ...MCLAREN_CARS, ...BMW_CARS];

function fileInfo(absPath) {
  if (!fs.existsSync(absPath)) throw new Error(`Missing asset: ${absPath}`);
  const buf = fs.readFileSync(absPath);
  return { bytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') };
}

function buildAudio(car) {
  const recording = RECORDINGS[car.audioKey];
  if (!recording) {
    return {
      available: false,
      unavailableMessage: UNAVAILABLE_MESSAGE,
      reason: UNAVAILABLE_REASONS[car.id] || 'No vehicle-specific recording with a verified commercial-use license has been located.',
      cues: CUE_ORDER.map((c) => ({ ...c, available: false, file: null, duration: null, peaks: [], sourceStart: null, sourceEnd: null })),
      recording: null,
      attribution: null,
    };
  }
  const meta = cuesMeta[car.id];
  if (!meta) throw new Error(`No rendered cues for ${car.id}`);
  const cues = CUE_ORDER.map((c) => {
    const m = meta[c.id];
    if (!m) throw new Error(`Missing cue ${car.id}/${c.id}`);
    const abs = path.join(publicDir, m.file.replace(/^\//, ''));
    if (!fs.existsSync(abs)) throw new Error(`Missing audio file ${abs}`);
    return { ...c, available: true, file: m.file, duration: m.duration, peaks: m.peaks, sourceStart: m.sourceStart, sourceEnd: m.sourceEnd, bytes: fs.statSync(abs).size };
  });
  return {
    available: true,
    unavailableMessage: UNAVAILABLE_MESSAGE,
    cues,
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    recording: {
      title: recording.title,
      performer: recording.performer,
      source: 'Wikimedia Commons',
      sourcePage: recording.sourcePage,
      originalUrl: recording.originalUrl,
      sourceFile: recording.sourceFile,
      durationSeconds: recording.durationSeconds,
      modificationNote: recording.modificationNote,
    },
    attribution: `“${recording.title}” by ${recording.performer}, via Wikimedia Commons, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Excerpts edited by APEX GARAGE.`,
    attributionRequired: true,
    notice: 'Cue buttons play short, loudness-normalised excerpts of the licensed source recording; they are approximate slices of one continuous recording, not isolated studio samples.',
  };
}

function buildModel(car) {
  const a = car.modelAsset;
  const abs = path.join(publicDir, 'models', a.glb);
  const info = fileInfo(abs);
  const isThree = Boolean(a.mirrorUrl);
  return {
    available: true,
    format: 'GLB (glTF 2.0 binary)',
    url: `/models/${a.glb}`,
    localPath: `client/public/models/${a.glb}`,
    bytes: info.bytes,
    sha256: info.sha256,
    title: a.title,
    creator: a.creator,
    ...(a.creatorUrl ? { creatorUrl: a.creatorUrl } : {}),
    sourcePlatform: a.sourcePlatform,
    sourcePage: a.sourcePage,
    ...(a.shortUrl ? { shortUrl: a.shortUrl } : {}),
    ...(a.repoUrl ? { repoUrl: a.repoUrl } : {}),
    downloadUrl: a.downloadUrl,
    ...(a.mirrorUrl ? { mirrorUrl: a.mirrorUrl } : {}),
    license: a.license,
    licenseUrl: a.licenseUrl,
    commercialUse: 'Permitted with attribution (CC BY 4.0)',
    modifications: a.modifications,
    attributionLine: a.attributionLine,
    licenseEvidence: a.licenseEvidence,
    verification: isThree
      ? [
          'Sketchfab model page metadata (preserved via Wayback Machine) names the creator and displays Creative Commons Attribution 4.0.',
          'The same GLB is distributed in the official three.js examples repository under the model’s own CC BY 4.0 terms.',
          'Downloaded from the three.js repository, checksummed and stored locally; no generic or AI-generated substitute is used.',
        ]
      : [
          'Sketchfab model metadata (title, creator, UID and license) verified through the public Sketchfab API.',
          'Repository license.txt for this model confirms CC Attribution 4.0 and links to the original Sketchfab page.',
          'GLB downloaded from the supercar3d repository, checksummed and stored locally; title/year verified against the vehicle data.',
        ],
    verifiedOn: ACCESSED,
  };
}

const cars = rawCars.map((car) => {
  const brand = BRANDS.find((b) => b.id === car.brandId);
  if (!brand) throw new Error(`Unknown brand ${car.brandId}`);
  const model = buildModel(car);
  const audio = buildAudio(car);
  const metrics = {
    ...car.metrics,
    powerToWeightPsPerT: +(car.metrics.powerPs / (car.metrics.weightKg / 1000)).toFixed(1),
    specificOutputPsPerL: +(car.metrics.powerPs / (car.metrics.displacementCc / 1000)).toFixed(1),
    torquePerLitre: +(car.metrics.torqueNm / (car.metrics.displacementCc / 1000)).toFixed(1),
  };
  const galleryViews = ['hero', 'front', 'side', 'rear', ...(car.viewer.interiorAvailable ? ['interior'] : [])];
  const gallery = galleryViews.map((view) => ({
    view,
    src: `/images/cars/${car.id}/${view}.webp`,
    alt: `${car.fullName} — ${view === 'hero' ? 'three-quarter showroom view' : view + ' view'}`,
    caption:
      view === 'interior'
        ? 'In-cabin view rendered from the verified 3D model using its calibrated interior camera rig.'
        : `Rendered from the verified CC BY 4.0 ${car.fullName} 3D model in the APEX GARAGE showroom.`,
  }));
  const components = car.components.map((c) => ({ ...c, viewer: undefined }));
  const hotspots = car.components.map((c) => ({
    id: c.id,
    name: c.name,
    shortName: c.shortName,
    ...(c.viewer.node ? { node: c.viewer.node } : {}),
    ...(c.viewer.anchor ? { anchor: c.viewer.anchor } : {}),
  }));
  return {
    id: car.id,
    slug: car.slug,
    brandId: car.brandId,
    brandName: brand.name,
    name: car.name,
    fullName: car.fullName,
    year: car.year,
    modelYears: car.modelYears,
    productionStatus: car.productionStatus,
    category: car.category,
    bodyStyle: car.bodyStyle,
    country: brand.country,
    engineSummary: car.engineSummary,
    drivetrainSummary: car.drivetrainSummary,
    induction: /plug-in hybrid/i.test(car.engineSummary) ? 'Plug-in hybrid' : /twin-turbo/i.test(car.engineSummary) ? 'Twin-turbo' : 'Naturally aspirated',
    forcedInduction: /turbo/i.test(car.engineSummary),
    hybrid: /hybrid/i.test(car.engineSummary),
    tagline: car.tagline,
    summary: car.summary,
    overview: car.overview,
    highlights: car.highlights,
    finish: car.finish,
    accent: car.accent || brand.accent,
    price: car.price,
    metrics,
    specifications: car.specifications,
    components,
    sources: (car.sources || []).map((s) => ({ ...s, accessed: s.accessed || ACCESSED })),
    viewer: {
      modelUrl: model.url,
      rotation: car.viewer.rotation,
      interiorAvailable: car.viewer.interiorAvailable,
      ...(car.viewer.interiorCamera ? { interiorCamera: car.viewer.interiorCamera } : {}),
      finishNote: car.viewer.finishNote,
      hotspots,
      normalisedLength: 4.6,
      hotspotCoordinateSystem: 'Normalised showroom: length 4.6 along Z (front at +Z), ground at y=0, car centred on X/Z.',
      mouseControls: 'Drag to orbit · scroll / pinch to zoom · toolbar for camera presets',
    },
    audio,
    audioAvailable: audio.available,
    modelAvailable: true,
    assets: {
      model,
      gallery,
      interiorAvailable: car.viewer.interiorAvailable,
      dracoDecoderPath: '/draco/',
      viewerNote: 'Models are normalised at runtime to a 4.6 m showroom length; colours and liveries are baked into the creator’s model and cannot be configured.',
      licenseSummary: `${model.title} by ${model.creator} — ${model.license}`,
    },
  };
});

const brands = BRANDS.map((b) => {
  const brandCars = cars.filter((c) => c.brandId === b.id);
  return {
    ...b,
    slug: b.id,
    status: brandCars.length ? 'verified' : 'asset-pending',
    carCount: brandCars.length,
    verifiedModelCount: brandCars.filter((c) => c.modelAvailable).length,
    audioArchiveCount: brandCars.filter((c) => c.audioAvailable).length,
    carIds: brandCars.map((c) => c.id),
    sources: (b.sources || []).map((s) => ({ ...s, accessed: ACCESSED })),
  };
});

const audioCues = Object.fromEntries(cars.map((c) => [c.id, { available: c.audio.available, cues: c.audio.cues }]));

const manifest = {
  name: 'APEX GARAGE dataset',
  generatedAt: new Date().toISOString(),
  rules: [
    'Unknown specifications are stored as null and displayed as "Not available".',
    'Only production-vehicle GLB models with verified creator, source URL, license and download location are listed as available.',
    'Audio recordings are vehicle-specific, CC BY 3.0 excerpts from Wikimedia Commons; missing recordings are marked unavailable.',
  ],
  counts: {
    brands: brands.length,
    brandsWithVerifiedCars: brands.filter((b) => b.carCount > 0).length,
    brandsAssetPending: brands.filter((b) => b.carCount === 0).length,
    cars: cars.length,
    verifiedModels: cars.filter((c) => c.modelAvailable).length,
    carsWithAudio: cars.filter((c) => c.audioAvailable).length,
    carsWithoutAudio: cars.filter((c) => !c.audioAvailable).length,
    carsWithInterior: cars.filter((c) => c.viewer.interiorAvailable).length,
    renderedAudioCues: cars.reduce((n, c) => n + c.audio.cues.filter((q) => q.available).length, 0),
  },
  models: cars.map((c) => ({ id: c.id, file: c.assets.model.url, bytes: c.assets.model.bytes, sha256: c.assets.model.sha256, license: c.assets.model.license, creator: c.assets.model.creator })),
};

fs.writeFileSync(path.join(dataDir, 'brands.json'), JSON.stringify(brands, null, 2));
fs.writeFileSync(path.join(dataDir, 'cars.json'), JSON.stringify(cars, null, 2));
fs.writeFileSync(path.join(dataDir, 'audio-cues.json'), JSON.stringify(audioCues, null, 2));
fs.writeFileSync(path.join(dataDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

console.log('Dataset built:', JSON.stringify(manifest.counts));
for (const c of cars) console.log(` - ${c.id.padEnd(24)} model=${(c.assets.model.bytes / 1024 / 1024).toFixed(2)} MB  audio=${c.audioAvailable}  interior=${c.viewer.interiorAvailable}`);
