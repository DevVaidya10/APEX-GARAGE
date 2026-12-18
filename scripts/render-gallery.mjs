/**
 * Renders the verified showroom gallery images from the calibrated 3D stage.
 *
 * Each PNG is captured from the /lab route of the Vite dev server with a real
 * Chrome + WebGL session, then converted to WebP with ffmpeg. The images are
 * renders of the licensed CC BY 4.0 GLB models (see ASSET_CREDITS.md).
 *
 * Usage:
 *   npm run dev:client          (in another terminal)
 *   node scripts/render-gallery.mjs [carId ...]
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baseUrl = process.env.GALLERY_BASE_URL || 'http://127.0.0.1:5173';
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const tmpDir = path.join(os.tmpdir(), 'apex-garage-gallery-png');
const outRoot = path.join(root, 'client', 'public', 'images', 'cars');
fs.mkdirSync(tmpDir, { recursive: true });

const cars = [
  { id: 'ferrari-458-italia', lab: 'ferrari458', rot: '0,180,0', interior: true, cam: '0.24,0.82,-0.13,0.06,0.70,0.72' },
  { id: 'ferrari-sf90-xx', lab: 'sf90', rot: '0,0,0' },
  { id: 'ferrari-12cilindri', lab: 'cilindri', rot: '0,0,0' },
  { id: 'lamborghini-aventador', lab: 'aventador', rot: '0,0,0' },
  { id: 'lamborghini-temerario', lab: 'temerario', rot: '0,90,0' },
  { id: 'mclaren-570s', lab: 'mclaren570s', rot: '0,0,0' },
  { id: 'mclaren-artura', lab: 'artura', rot: '0,0,0' },
  { id: 'bmw-m4-competition', lab: 'm4', rot: '0,0,0' },
  { id: 'bmw-m3-g80', lab: 'm3', rot: '0,0,0' },
];

const only = process.argv.slice(2);
const selected = only.length ? cars.filter((c) => only.includes(c.id)) : cars;

const WIDTH = 1600;
const HEIGHT = 1000;

const browser = await chromium.launch({
  executablePath: chrome,
  headless: true,
  args: [
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--enable-webgl',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
  ],
});

let total = 0;
let failed = 0;

for (const car of selected) {
  const outDir = path.join(outRoot, car.id);
  fs.mkdirSync(outDir, { recursive: true });
  const views = ['hero', 'front', 'side', 'rear', ...(car.interior ? ['interior'] : [])];

  for (const view of views) {
    const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const logs = [];
    page.on('pageerror', (err) => logs.push(err.message));
    const params = new URLSearchParams({ car: car.lab, rot: car.rot, view, bare: '1', lite: '0' });
    if (view === 'interior' && car.cam) params.set('cam', car.cam);
    try {
      await page.goto(`${baseUrl}/lab?${params.toString()}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForFunction(() => window.__STAGE_READY__ === true, null, { timeout: 60000 });
      // Let shadows, contact shadows and environment reflections settle.
      await page.waitForTimeout(view === 'interior' ? 2600 : 3200);
      const png = path.join(tmpDir, `${car.id}-${view}.png`);
      await page.screenshot({ path: png });
      const webp = path.join(outDir, `${view}.webp`);
      execFileSync(
        'ffmpeg',
        ['-y', '-loglevel', 'error', '-i', png, '-vf', 'scale=1600:-2', '-c:v', 'libwebp', '-quality', '84', '-compression_level', '6', webp],
        { stdio: 'inherit' }
      );
      total += 1;
      console.log(`OK   ${car.id}/${view}.webp  ${(fs.statSync(webp).size / 1024).toFixed(0)} KB${logs.length ? '  | ' + logs.join(' ; ') : ''}`);
    } catch (err) {
      failed += 1;
      console.log(`FAIL ${car.id}/${view}: ${err.message.slice(0, 200)}`);
    }
    await context.close();
  }
}

await browser.close();
console.log(`Rendered ${total} images, ${failed} failed.`);
process.exit(failed ? 1 : 0);
