import { JsonRepository } from './jsonRepository.js';

/**
 * Create the configured repository.
 * DATA_STORE=json (default) reads server/data/*.json.
 * DATA_STORE=mongodb loads the MongoRepository adapter (requires the optional
 * `mongodb` driver and MONGODB_URI; see DATABASE_SCHEMA.md).
 */
export async function createRepository(env = process.env) {
  const store = String(env.DATA_STORE || 'json').toLowerCase();
  if (store === 'json') {
    return new JsonRepository().init();
  }
  if (store === 'mongodb' || store === 'mongo') {
    if (!env.MONGODB_URI) {
      throw new Error('DATA_STORE=mongodb requires MONGODB_URI to be set.');
    }
    let mongodb;
    try {
      mongodb = await import('mongodb');
    } catch {
      throw new Error('DATA_STORE=mongodb requires the "mongodb" package. Install it with: npm install mongodb --workspace server');
    }
    const { MongoRepository } = await import('./mongoRepository.js');
    const client = new mongodb.MongoClient(env.MONGODB_URI);
    await client.connect();
    return new MongoRepository({ db: client, dbName: env.MONGODB_DB || 'apex_garage' }).init();
  }
  throw new Error(`Unsupported DATA_STORE "${store}". Use "json" or "mongodb".`);
}
