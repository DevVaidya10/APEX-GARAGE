/* Catalog helpers: shared by the JSON and MongoDB repositories. */

export function toCarSummary(car) {
  const hero = car.assets?.gallery?.find((g) => g.view === 'hero');
  return {
    id: car.id,
    slug: car.slug,
    brandId: car.brandId,
    brandName: car.brandName,
    name: car.name,
    fullName: car.fullName,
    year: car.year,
    modelYears: car.modelYears,
    productionStatus: car.productionStatus,
    category: car.category,
    bodyStyle: car.bodyStyle,
    country: car.country,
    engineSummary: car.engineSummary,
    drivetrainSummary: car.drivetrainSummary,
    induction: car.induction,
    forcedInduction: car.forcedInduction,
    hybrid: car.hybrid,
    tagline: car.tagline,
    summary: car.summary,
    finish: car.finish,
    accent: car.accent,
    price: car.price,
    metrics: car.metrics,
    audioAvailable: car.audioAvailable,
    modelAvailable: car.modelAvailable,
    interiorAvailable: Boolean(car.viewer?.interiorAvailable),
    heroImage: hero?.src || null,
    gallery: car.assets?.gallery || [],
    highlights: car.highlights,
  };
}

export function toBrandSummary(brand) {
  return {
    id: brand.id,
    slug: brand.slug || brand.id,
    name: brand.name,
    legalName: brand.legalName,
    monogram: brand.monogram,
    country: brand.country,
    headquarters: brand.headquarters,
    founded: brand.founded,
    roadCarsSince: brand.roadCarsSince ?? null,
    accent: brand.accent,
    tagline: brand.tagline,
    description: brand.description,
    focus: brand.focus || [],
    status: brand.status,
    carCount: brand.carCount,
    verifiedModelCount: brand.verifiedModelCount,
    audioArchiveCount: brand.audioArchiveCount,
    carIds: brand.carIds || [],
    ...(brand.status === 'asset-pending'
      ? { pendingReason: brand.pendingReason, whyAssetPending: brand.pendingReason, whatWeNeed: brand.whatWeNeed, targetModels: brand.targetModels, pendingSince: brand.pendingSince }
      : {}),
  };
}

const SORTS = {
  featured: null,
  'name-asc': (a, b) => a.fullName.localeCompare(b.fullName),
  'name-desc': (a, b) => b.fullName.localeCompare(a.fullName),
  'power-desc': (a, b) => (b.metrics.powerPs ?? -1) - (a.metrics.powerPs ?? -1),
  'power-asc': (a, b) => (a.metrics.powerPs ?? 1e9) - (b.metrics.powerPs ?? 1e9),
  'zeroTo100-asc': (a, b) => (a.metrics.zeroTo100 ?? 1e9) - (b.metrics.zeroTo100 ?? 1e9),
  'weight-asc': (a, b) => (a.metrics.weightKg ?? 1e9) - (b.metrics.weightKg ?? 1e9),
  'topSpeed-desc': (a, b) => (b.metrics.topSpeedKph ?? -1) - (a.metrics.topSpeedKph ?? -1),
  newest: (a, b) => b.metrics.modelYear - a.metrics.modelYear,
  oldest: (a, b) => a.metrics.modelYear - b.metrics.modelYear,
};

export const SORT_OPTIONS = Object.keys(SORTS);

const isNaturallyAspirated = (c) => !c.forcedInduction && !c.hybrid;
const isTurbo = (c) => Boolean(c.forcedInduction) && !c.hybrid;

// Accept both the full display labels (`?induction=Twin-turbo`) and short aliases.
const INDUCTION_MATCH = {
  na: isNaturallyAspirated,
  naturally: isNaturallyAspirated,
  'naturally aspirated': isNaturallyAspirated,
  turbo: isTurbo,
  'twin-turbo': isTurbo,
  'twin turbo': isTurbo,
  hybrid: (c) => Boolean(c.hybrid),
  'plug-in hybrid': (c) => Boolean(c.hybrid),
  'plug in hybrid': (c) => Boolean(c.hybrid),
  phev: (c) => Boolean(c.hybrid),
};

export function filterAndSortCars(cars, query = {}) {
  const q = typeof query.q === 'string' ? query.q.trim().toLowerCase() : '';
  const brand = typeof query.brand === 'string' ? query.brand.trim().toLowerCase() : '';
  const category = typeof query.category === 'string' ? query.category.trim().toLowerCase() : '';
  const induction = typeof query.induction === 'string' ? query.induction.trim().toLowerCase() : '';
  const audio = typeof query.audio === 'string' ? query.audio.trim().toLowerCase() : '';
  const interior = typeof query.interior === 'string' ? query.interior.trim().toLowerCase() : '';
  const sortKey = SORTS[query.sort] ? query.sort : 'featured';

  let list = [...cars];
  if (brand) list = list.filter((c) => c.brandId.toLowerCase() === brand);
  if (category) list = list.filter((c) => c.category.toLowerCase() === category);
  if (induction) {
    const match = INDUCTION_MATCH[induction];
    if (match) list = list.filter(match);
  }
  if (audio === 'available' || audio === 'true') list = list.filter((c) => c.audioAvailable);
  if (audio === 'unavailable' || audio === 'false') list = list.filter((c) => !c.audioAvailable);
  if (interior === '1' || interior === 'true') list = list.filter((c) => c.viewer?.interiorAvailable);
  if (q) {
    const terms = q.split(/\s+/).filter(Boolean);
    list = list.filter((c) => {
      const haystack = [
        c.fullName,
        c.name,
        c.brandName,
        c.year,
        c.modelYears,
        c.category,
        c.bodyStyle,
        c.engineSummary,
        c.drivetrainSummary,
        c.induction,
        c.tagline,
        c.summary,
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }
  const sorter = SORTS[sortKey];
  if (sorter) list.sort(sorter);
  return { list, meta: { sort: sortKey, availableSorts: SORT_OPTIONS } };
}

export function uniqueFilterValues(cars) {
  return {
    brands: [...new Set(cars.map((c) => c.brandId))],
    categories: [...new Set(cars.map((c) => c.category))].sort(),
    inductions: ['Naturally aspirated', 'Twin-turbo', 'Plug-in hybrid'],
    sorts: SORT_OPTIONS,
  };
}
