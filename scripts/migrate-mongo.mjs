/**
 * Migrates the structured JSON dataset (server/data/*.json) into MongoDB.
 *
 * Usage:
 *   npm install mongodb --workspace server
 *   set DATA_STORE=mongodb and MONGODB_URI in .env
 *   npm run data:migrate
 *
 * Safe to re-run: it replaces documents with matching ids (upsert) and keeps
 * the collection shapes identical to the JSON repository.
 */
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(root, '.env') });

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'apex_garage';
if (!uri) {
  console.error('MONGODB_URI is not set. Add it to .env (see .env.example).');
  process.exit(1);
}

let mongodb;
try {
  mongodb = await import('mongodb');
} catch {
  console.error('The "mongodb" package is not installed. Run: npm install mongodb --workspace server');
  process.exit(1);
}

const dataDir = path.join(root, 'server', 'data');
const read = async (file) => JSON.parse(await fs.readFile(path.join(dataDir, file), 'utf8'));
const [brands, cars, manifest] = await Promise.all([read('brands.json'), read('cars.json'), read('manifest.json')]);

const client = new mongodb.MongoClient(uri);
await client.connect();
const db = client.db(dbName);

const brandOps = brands.map((b, index) => ({
  replaceOne: { filter: { id: b.id }, replacement: { ...b, order: index }, upsert: true },
}));
const carOps = cars.map((c, index) => ({
  replaceOne: { filter: { id: c.id }, replacement: { ...c, order: index }, upsert: true },
}));

if (brandOps.length) await db.collection('brands').bulkWrite(brandOps);
if (carOps.length) await db.collection('cars').bulkWrite(carOps);
await db.collection('meta').replaceOne({ _id: 'manifest' }, { _id: 'manifest', data: manifest }, { upsert: true });

await db.collection('brands').createIndex({ id: 1 }, { unique: true });
await db.collection('brands').createIndex({ slug: 1 });
await db.collection('cars').createIndex({ id: 1 }, { unique: true });
await db.collection('cars').createIndex({ slug: 1 });
await db.collection('cars').createIndex({ brandId: 1 });

console.log(`Migrated ${brands.length} brands and ${cars.length} cars into ${dbName}.`);
await client.close();
