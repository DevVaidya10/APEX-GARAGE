/**
 * MongoDB repository adapter (migration path).
 *
 * The API talks only to the repository interface (init, getBrands, getBrand,
 * getCars, getCar, getManifest), so switching stores requires no route changes.
 *
 * To enable:
 *   1. npm install mongodb --workspace server
 *   2. Set DATA_STORE=mongodb and MONGODB_URI=mongodb://127.0.0.1:27017 in .env
 *   3. npm run data:migrate   (imports server/data/*.json into the database)
 *
 * Document shapes are identical to the JSON files: `brands` and `cars`
 * collections, plus a single `meta` document holding the manifest.
 */
export class MongoRepository {
  constructor({ db, dbName = 'apex_garage' }) {
    this.name = 'mongodb';
    this.client = db.client || null;
    this.dbName = dbName;
    this.db = db.db(dbName);
    this.manifest = null;
  }

  async init() {
    await this.db.command({ ping: 1 });
    const meta = await this.db.collection('meta').findOne({ _id: 'manifest' });
    if (!meta) {
      throw new Error('MongoDB is empty. Run "npm run data:migrate" before starting with DATA_STORE=mongodb.');
    }
    this.manifest = meta.data;
    return this;
  }

  async getBrands() {
    return this.db.collection('brands').find({}, { projection: { _id: 0 } }).sort({ order: 1 }).toArray();
  }

  async getBrand(key) {
    const k = String(key || '').toLowerCase();
    return this.db.collection('brands').findOne({ $or: [{ id: k }, { slug: k }] }, { projection: { _id: 0 } });
  }

  async getCars() {
    return this.db.collection('cars').find({}, { projection: { _id: 0 } }).sort({ order: 1 }).toArray();
  }

  async getCar(key) {
    const k = String(key || '').toLowerCase();
    return this.db.collection('cars').findOne({ $or: [{ id: k }, { slug: k }] }, { projection: { _id: 0 } });
  }

  async getManifest() {
    return this.manifest;
  }
}
