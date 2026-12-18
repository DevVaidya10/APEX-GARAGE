import { Router } from 'express';
import { HttpError, asyncHandler, badRequest, notFound } from './lib/http.js';
import { toCarSummary, toBrandSummary, filterAndSortCars, uniqueFilterValues } from './services/catalog.js';
import { buildCompare } from './services/compare.js';
import { searchFreesound } from './services/freesound.js';

const PACKAGE_VERSION = '1.0.0';

export function createApiRouter({ repository }) {
  const router = Router();
  const wrap = asyncHandler;

  const requireCar = async (key) => {
    const car = await repository.getCar(key);
    if (!car) throw notFound('CAR_NOT_FOUND', `No vehicle found for "${key}". Use a valid car id or slug from GET /api/cars.`);
    return car;
  };

  const requireBrand = async (key) => {
    const brand = await repository.getBrand(key);
    if (!brand) throw notFound('BRAND_NOT_FOUND', `No brand found for "${key}". Use a valid brand id or slug from GET /api/brands.`);
    return brand;
  };

  const carEnvelope = async (car) => {
    const [cars, brand] = await Promise.all([repository.getCars(), repository.getBrand(car.brandId)]);
    const related = cars
      .filter((c) => c.id !== car.id && (c.brandId === car.brandId || c.category === car.category))
      .sort((a, b) => Number(b.brandId === car.brandId) - Number(a.brandId === car.brandId))
      .slice(0, 3)
      .map(toCarSummary);
    return {
      ...car,
      brand: brand ? toBrandSummary(brand) : null,
      related,
      interiorAvailable: Boolean(car.viewer?.interiorAvailable),
      availableViews: ['hero', 'side', 'rear', 'front', ...(car.viewer.interiorAvailable ? ['interior'] : [])],
      unknownSpecCount: car.specifications.reduce((n, s) => n + s.items.filter((i) => i.value === null || i.value === undefined).length, 0),
    };
  };

  /* ---------------------------------------------------------------- */
  /*  Service metadata                                                 */
  /* ---------------------------------------------------------------- */

  router.get(
    '/health',
    wrap(async (req, res) => {
      res.json({
        status: 'ok',
        service: 'apex-garage-api',
        version: PACKAGE_VERSION,
        dataStore: repository.name,
        time: new Date().toISOString(),
      });
    })
  );

  router.get(
    '/meta',
    wrap(async (req, res) => {
      const [manifest, brands, cars] = await Promise.all([repository.getManifest(), repository.getBrands(), repository.getCars()]);
      res.json({
        data: {
          name: 'APEX GARAGE API',
          version: PACKAGE_VERSION,
          dataStore: repository.name,
          dataset: manifest,
          brandCount: brands.length,
          carCount: cars.length,
          freesoundSearchConfigured: Boolean(process.env.FREESOUND_API_KEY),
          endpoints: [
            'GET /api/health',
            'GET /api/meta',
            'GET /api/brands',
            'GET /api/brands/:id',
            'GET /api/cars',
            'GET /api/cars/:id',
            'GET /api/cars/:id/specifications',
            'GET /api/cars/:id/components',
            'GET /api/cars/:id/audio',
            'GET /api/cars/:id/assets',
            'GET /api/compare?first=ID&second=ID',
            'GET /api/audio/search?q=QUERY (requires FREESOUND_API_KEY)',
          ],
        },
      });
    })
  );

  /* ---------------------------------------------------------------- */
  /*  Brands                                                           */
  /* ---------------------------------------------------------------- */

  router.get(
    '/brands',
    wrap(async (req, res) => {
      const brands = await repository.getBrands();
      res.json({
        count: brands.length,
        verifiedCount: brands.filter((b) => b.status === 'verified').length,
        pendingCount: brands.filter((b) => b.status === 'asset-pending').length,
        data: brands.map(toBrandSummary),
      });
    })
  );

  router.get(
    '/brands/:id',
    wrap(async (req, res) => {
      const brand = await requireBrand(req.params.id);
      const cars = (await repository.getCars()).filter((c) => c.brandId === brand.id);
      res.json({
        data: {
          ...toBrandSummary(brand),
          cars: cars.map(toCarSummary),
          sources: brand.sources || [],
          assetPending:
            brand.status === 'asset-pending'
              ? {
                  reason: brand.pendingReason,
                  pendingSince: brand.pendingSince || null,
                  whatWeNeed: brand.whatWeNeed || [],
                  targetModels: brand.targetModels || [],
                }
              : null,
        },
      });
    })
  );

  /* ---------------------------------------------------------------- */
  /*  Cars                                                             */
  /* ---------------------------------------------------------------- */

  router.get(
    '/cars',
    wrap(async (req, res) => {
      const allCars = await repository.getCars();
      const { list, meta } = filterAndSortCars(allCars, req.query);
      res.json({
        count: list.length,
        total: allCars.length,
        meta: {
          ...meta,
          filters: uniqueFilterValues(allCars),
          applied: {
            q: req.query.q || null,
            brand: req.query.brand || null,
            category: req.query.category || null,
            induction: req.query.induction || null,
            audio: req.query.audio || null,
            interior: req.query.interior || null,
          },
        },
        data: list.map(toCarSummary),
      });
    })
  );

  router.get(
    '/cars/:id/specifications',
    wrap(async (req, res) => {
      const car = await requireCar(req.params.id);
      res.json({
        data: {
          carId: car.id,
          slug: car.slug,
          fullName: car.fullName,
          modelYears: car.modelYears,
          sections: car.specifications,
          numeric: car.metrics,
          unknownSpecCount: car.specifications.reduce((n, s) => n + s.items.filter((i) => i.value === null || i.value === undefined).length, 0),
          missingValueLabel: 'Not available',
          sources: car.sources,
        },
      });
    })
  );

  router.get(
    '/cars/:id/components',
    wrap(async (req, res) => {
      const car = await requireCar(req.params.id);
      const components = car.components.map((c) => ({
        ...c,
        hotspot: car.viewer.hotspots.find((h) => h.id === c.id) || null,
      }));
      res.json({
        data: {
          carId: car.id,
          fullName: car.fullName,
          modelUrl: car.viewer.modelUrl,
          interiorAvailable: car.viewer.interiorAvailable,
          hotspotNote: 'Hotspots with a node are anchored to that glTF mesh’s computed bounds at runtime; others use verified coordinates in the normalised showroom.',
          components,
          sources: car.sources,
        },
      });
    })
  );

  router.get(
    '/cars/:id/audio',
    wrap(async (req, res) => {
      const car = await requireCar(req.params.id);
      res.json({
        data: {
          carId: car.id,
          fullName: car.fullName,
          ...car.audio,
        },
      });
    })
  );

  router.get(
    '/cars/:id/assets',
    wrap(async (req, res) => {
      const car = await requireCar(req.params.id);
      const model = car.assets.model;
      res.json({
        data: {
          carId: car.id,
          fullName: car.fullName,
          finish: car.finish,
          licenseSummary: car.assets.licenseSummary,
          model,
          gallery: car.assets.gallery,
          interiorAvailable: car.assets.interiorAvailable,
          dracoDecoderPath: car.assets.dracoDecoderPath,
          viewerNote: car.assets.viewerNote,
          audioSummary: {
            available: car.audio.available,
            unavailableMessage: car.audio.unavailableMessage,
            ...(car.audio.available ? { license: car.audio.license, licenseUrl: car.audio.licenseUrl, attribution: car.audio.attribution, sourcePage: car.audio.recording.sourcePage } : { reason: car.audio.reason }),
          },
        },
      });
    })
  );

  router.get(
    '/cars/:id',
    wrap(async (req, res) => {
      const car = await requireCar(req.params.id);
      res.json({ data: await carEnvelope(car) });
    })
  );

  /* ---------------------------------------------------------------- */
  /*  Compare                                                          */
  /* ---------------------------------------------------------------- */

  router.get(
    '/compare',
    wrap(async (req, res) => {
      const firstKey = typeof req.query.first === 'string' ? req.query.first.trim() : '';
      const secondKey = typeof req.query.second === 'string' ? req.query.second.trim() : '';
      if (!firstKey || !secondKey) {
        throw badRequest('MISSING_COMPARE_PARAMS', 'Provide both vehicles: GET /api/compare?first=ID&second=ID.');
      }
      const [first, second, allCars] = await Promise.all([repository.getCar(firstKey), repository.getCar(secondKey), repository.getCars()]);
      if (!first) throw notFound('CAR_NOT_FOUND', `No vehicle found for "first=${firstKey}".`);
      if (!second) throw notFound('CAR_NOT_FOUND', `No vehicle found for "second=${secondKey}".`);
      if (first.id === second.id) throw badRequest('SAME_VEHICLE', 'Choose two different vehicles to compare.');
      res.json({ data: buildCompare(first, second, allCars) });
    })
  );

  /* ---------------------------------------------------------------- */
  /*  Optional Freesound proxy (server-side API key only)              */
  /* ---------------------------------------------------------------- */

  router.get(
    '/audio/search',
    wrap(async (req, res) => {
      const data = await searchFreesound({ q: req.query.q, page: req.query.page, pageSize: req.query.pageSize });
      res.json({ data });
    })
  );

  router.use((req, res, next) => {
    next(new HttpError(404, 'NOT_FOUND', `No API route matches ${req.method} ${req.originalUrl}.`));
  });

  return router;
}
