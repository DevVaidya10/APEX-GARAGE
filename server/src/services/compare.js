/**
 * Dual-vehicle comparison engine.
 *
 * All values come from the verified dataset. Numeric metrics carry raw values
 * and display strings; text rows never declare a winner. `profile` values are
 * percentile ranks within the verified collection (not synthetic scores).
 */

const fmt = (v, unit, digits = 0) => (v === null || v === undefined ? 'Not available' : `${Number(v).toFixed(digits)}${unit ? ` ${unit}` : ''}`);

const getSpecValue = (car, label) => {
  for (const section of car.specifications) {
    const hit = section.items.find((i) => i.label === label);
    if (hit && hit.value !== null && hit.value !== undefined) return hit.value;
  }
  return null;
};

const priceDisplay = (car) => {
  const p = car.price;
  if (!p || p.amount === null || p.amount === undefined) return 'Not available';
  const symbol = p.currency === 'USD' ? '$' : p.currency === 'EUR' ? '€' : p.currency === 'GBP' ? '£' : `${p.currency} `;
  return `${symbol}${Number(p.amount).toLocaleString('en-US')}`;
};

function numericRow(def, first, second) {
  const a = def.get(first);
  const b = def.get(second);
  const an = typeof a === 'number' && Number.isFinite(a) ? a : null;
  const bn = typeof b === 'number' && Number.isFinite(b) ? b : null;
  let winner = null;
  if (an !== null && bn !== null && def.better) {
    if (an === bn) winner = 'tie';
    else if (def.better === 'higher') winner = an > bn ? 'first' : 'second';
    else winner = an < bn ? 'first' : 'second';
  }
  return {
    id: def.id,
    group: def.group,
    label: def.label,
    kind: 'numeric',
    better: def.better || null,
    unit: def.unit || null,
    first: { raw: an, display: def.display ? def.display(first, an) : fmt(an, def.unit, def.digits || 0) },
    second: { raw: bn, display: def.display ? def.display(second, bn) : fmt(bn, def.unit, def.digits || 0) },
    winner,
    ...(def.note ? { note: def.note } : {}),
  };
}

function textRow(id, group, label, firstText, secondText, extra = {}) {
  return {
    id,
    group,
    label,
    kind: 'text',
    better: null,
    first: { raw: firstText, display: firstText ?? 'Not available' },
    second: { raw: secondText, display: secondText ?? 'Not available' },
    winner: null,
    ...extra,
  };
}

const GROUPS = ['Powertrain', 'Performance', 'Chassis & drivetrain', 'Dimensions & weight', 'Ownership'];

const NUMERIC = [
  { id: 'powerPs', group: 'Powertrain', label: 'Max power', unit: 'PS', better: 'higher', get: (c) => c.metrics.powerPs },
  { id: 'powerKw', group: 'Powertrain', label: 'Max power (kW)', unit: 'kW', better: 'higher', get: (c) => c.metrics.powerKw },
  { id: 'torqueNm', group: 'Powertrain', label: 'Max torque', unit: 'Nm', better: 'higher', get: (c) => c.metrics.torqueNm },
  { id: 'specificOutput', group: 'Powertrain', label: 'Specific output', unit: 'PS/L', better: 'higher', digits: 1, get: (c) => c.metrics.specificOutputPsPerL },
  { id: 'displacementCc', group: 'Powertrain', label: 'Displacement', unit: 'cc', better: null, get: (c) => c.metrics.displacementCc },
  { id: 'cylinders', group: 'Powertrain', label: 'Cylinders', unit: '', better: null, get: (c) => c.metrics.cylinders },
  { id: 'powerToWeight', group: 'Performance', label: 'Power-to-weight', unit: 'PS/t', better: 'higher', digits: 1, get: (c) => c.metrics.powerToWeightPsPerT },
  { id: 'zeroTo100', group: 'Performance', label: '0–100 km/h', unit: 's', better: 'lower', digits: 1, get: (c) => c.metrics.zeroTo100, note: 'Lower is quicker.' },
  { id: 'zeroTo200', group: 'Performance', label: '0–200 km/h', unit: 's', better: 'lower', digits: 1, get: (c) => c.metrics.zeroTo200, note: 'Lower is quicker.' },
  {
    id: 'topSpeedKph',
    group: 'Performance',
    label: 'Top speed',
    unit: 'km/h',
    better: 'higher',
    get: (c) => c.metrics.topSpeedKph,
    display: (c, v) => (v === null ? 'Not available' : `${v} km/h${c.metrics.topSpeedNote ? ` (${c.metrics.topSpeedNote})` : ''}`),
  },
  {
    id: 'weightKg',
    group: 'Dimensions & weight',
    label: 'Weight',
    unit: 'kg',
    better: 'lower',
    get: (c) => c.metrics.weightKg,
    display: (c, v) => (v === null ? 'Not available' : `${Number(v).toLocaleString('en-US')} kg (${c.metrics.weightBasis.toLowerCase()})`),
    note: 'Weight bases follow each manufacturer’s headline figure (dry or DIN kerb); compare with care.',
  },
  { id: 'seats', group: 'Dimensions & weight', label: 'Seats', unit: '', better: null, get: (c) => c.metrics.seats },
  { id: 'doors', group: 'Dimensions & weight', label: 'Doors', unit: '', better: null, get: (c) => c.metrics.doors },
];

function percentile(values, value, lowerIsBetter) {
  const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (typeof value !== 'number' || !Number.isFinite(value) || nums.length < 2) return null;
  let score = 0;
  for (const v of nums) {
    if (v === value) score += 0.5;
    else if (lowerIsBetter ? v > value : v < value) score += 1;
  }
  return Math.round((score / (nums.length - 1)) * 100);
}

export function buildCompare(first, second, allCars = [first, second]) {
  const rows = NUMERIC.map((def) => numericRow(def, first, second));

  // Text rows derived from verified fields.
  rows.push(
    textRow('induction', 'Powertrain', 'Induction / hybrid', first.induction, second.induction),
    textRow('engine', 'Powertrain', 'Engine summary', first.engineSummary, second.engineSummary),
    textRow('gearbox', 'Chassis & drivetrain', 'Gearbox', getSpecValue(first, 'Gearbox'), getSpecValue(second, 'Gearbox')),
    textRow('layout', 'Chassis & drivetrain', 'Layout', first.drivetrainSummary, second.drivetrainSummary),
    textRow('drivenWheels', 'Chassis & drivetrain', 'Driven wheels', getSpecValue(first, 'Drive') || getSpecValue(first, 'Drivetrain'), getSpecValue(second, 'Drive') || getSpecValue(second, 'Drivetrain')),
    textRow('body', 'Dimensions & weight', 'Body style', first.bodyStyle, second.bodyStyle),
    textRow('length', 'Dimensions & weight', 'Length', getSpecValue(first, 'Length'), getSpecValue(second, 'Length')),
    textRow('wheelbase', 'Dimensions & weight', 'Wheelbase', getSpecValue(first, 'Wheelbase'), getSpecValue(second, 'Wheelbase')),
    textRow('production', 'Ownership', 'Production years', first.modelYears, second.modelYears),
    textRow('status', 'Ownership', 'Production status', first.productionStatus, second.productionStatus),
    textRow('price', 'Ownership', 'Price when new', priceDisplay(first), priceDisplay(second), { note: 'Prices are historical launch figures in different markets and currencies; they are shown for context, not as a like-for-like comparison.' })
  );

  // Sort rows by group order, keeping definition order inside groups.
  rows.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group));

  // Chart-friendly series.
  const chartDefs = [
    { id: 'powerPs', label: 'Power', unit: 'PS', get: (c) => c.metrics.powerPs, lowerIsBetter: false },
    { id: 'torqueNm', label: 'Torque', unit: 'Nm', get: (c) => c.metrics.torqueNm, lowerIsBetter: false },
    { id: 'powerToWeight', label: 'Power-to-weight', unit: 'PS/t', get: (c) => c.metrics.powerToWeightPsPerT, lowerIsBetter: false, digits: 1 },
    { id: 'zeroTo100', label: '0–100 km/h', unit: 's', get: (c) => c.metrics.zeroTo100, lowerIsBetter: true, digits: 1 },
    { id: 'topSpeedKph', label: 'Top speed', unit: 'km/h', get: (c) => c.metrics.topSpeedKph, lowerIsBetter: false },
    { id: 'weightKg', label: 'Weight', unit: 'kg', get: (c) => c.metrics.weightKg, lowerIsBetter: true },
  ];
  const charts = chartDefs.map((d) => ({
    id: d.id,
    label: d.label,
    unit: d.unit,
    lowerIsBetter: d.lowerIsBetter,
    digits: d.digits || 0,
    data: [
      { key: 'first', name: first.name, shortName: first.brandName, value: d.get(first) ?? null, accent: first.accent },
      { key: 'second', name: second.name, shortName: second.brandName, value: d.get(second) ?? null, accent: second.accent },
    ],
    winner:
      d.get(first) === null || d.get(second) === null
        ? null
        : d.get(first) === d.get(second)
          ? 'tie'
          : (d.lowerIsBetter ? d.get(first) < d.get(second) : d.get(first) > d.get(second))
            ? 'first'
            : 'second',
  }));

  // Percentile profile within the verified collection (radar chart).
  const profileDefs = [
    { id: 'power', label: 'Power', get: (c) => c.metrics.powerPs, lowerIsBetter: false },
    { id: 'torque', label: 'Torque', get: (c) => c.metrics.torqueNm, lowerIsBetter: false },
    { id: 'powerToWeight', label: 'Power-to-weight', get: (c) => c.metrics.powerToWeightPsPerT, lowerIsBetter: false },
    { id: 'specificOutput', label: 'Specific output', get: (c) => c.metrics.specificOutputPsPerL, lowerIsBetter: false },
    { id: 'acceleration', label: 'Acceleration', get: (c) => c.metrics.zeroTo100, lowerIsBetter: true },
    { id: 'topSpeed', label: 'Top speed', get: (c) => c.metrics.topSpeedKph, lowerIsBetter: false },
    { id: 'lightness', label: 'Lightness', get: (c) => c.metrics.weightKg, lowerIsBetter: true },
  ];
  const profile = profileDefs.map((d) => ({
    id: d.id,
    label: d.label,
    lowerIsBetter: d.lowerIsBetter,
    first: percentile(allCars.map(d.get), d.get(first), d.lowerIsBetter),
    second: percentile(allCars.map(d.get), d.get(second), d.lowerIsBetter),
  }));

  const wins = { first: [], second: [], ties: [], sharedMissing: [] };
  for (const row of rows) {
    if (row.winner === 'first') wins.first.push(row.label);
    else if (row.winner === 'second') wins.second.push(row.label);
    else if (row.winner === 'tie') wins.ties.push(row.label);
    else if (row.kind === 'numeric' && row.better && (row.first.raw === null || row.second.raw === null)) wins.sharedMissing.push(row.label);
  }

  const slim = (c) => ({
    id: c.id,
    slug: c.slug,
    brandId: c.brandId,
    brandName: c.brandName,
    fullName: c.fullName,
    name: c.name,
    modelYears: c.modelYears,
    category: c.category,
    accent: c.accent,
    finish: c.finish,
    engineSummary: c.engineSummary,
    summary: c.summary,
    metrics: c.metrics,
    heroImage: c.assets?.gallery?.find((g) => g.view === 'hero')?.src || null,
    audioAvailable: c.audioAvailable,
    interiorAvailable: Boolean(c.viewer?.interiorAvailable),
  });

  return {
    first: slim(first),
    second: slim(second),
    groups: GROUPS,
    rows,
    charts,
    profile,
    profileNote: 'Percentile ranks (0–100) within the verified APEX GARAGE collection. 100 = strongest in the collection for that metric; null means no verified value.',
    winSummary: {
      first: wins.first,
      second: wins.second,
      ties: wins.ties,
      firstCount: wins.first.length,
      secondCount: wins.second.length,
      notCompared: wins.sharedMissing,
    },
  };
}
