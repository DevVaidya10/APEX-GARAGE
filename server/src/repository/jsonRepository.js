import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const defaultDataDir = path.resolve(here, '..', '..', 'data');

/**
 * Structured-JSON repository.
 *
 * The JSON documents in server/data are the default persistent store. Shapes are
 * deliberately MongoDB-friendly: `brands` and `cars` are top-level collections
 * of documents keyed by `id` / `slug`, so migrating to MongoDB means loading the
 * same documents into two collections and switching DATA_STORE=mongodb.
 */
export class JsonRepository {
  constructor({ dataDir = defaultDataDir } = {}) {
    this.name = 'json';
    this.dataDir = dataDir;
    this.cache = null;
  }

  async init() {
    if (this.cache) return this;
    const read = async (file) => JSON.parse(await fs.readFile(path.join(this.dataDir, file), 'utf8'));
    const [brands, cars, audioCues, manifest] = await Promise.all([
      read('brands.json'),
      read('cars.json'),
      read('audio-cues.json'),
      read('manifest.json'),
    ]);
    this.cache = { brands, cars, audioCues, manifest };
    return this;
  }

  async getBrands() {
    return this.cache.brands;
  }

  async getBrand(key) {
    const k = String(key || '').toLowerCase();
    return this.cache.brands.find((b) => b.id === k || b.slug === k) || null;
  }

  async getCars() {
    return this.cache.cars;
  }

  async getCar(key) {
    const k = String(key || '').toLowerCase();
    return this.cache.cars.find((c) => c.id === k || c.slug === k) || null;
  }

  async getManifest() {
    return this.cache.manifest;
  }
}
