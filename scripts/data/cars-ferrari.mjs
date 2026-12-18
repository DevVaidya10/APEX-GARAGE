import { spec, section, source, component } from './helpers.mjs';

const S = {
  official: (id, title, url) => source(id, title, 'Ferrari N.V.', url, 'manufacturer'),
  wiki: (id, title, url) => source(id, title, 'Wikipedia', url, 'reference'),
  vpic: (year) =>
    source(
      `nhtsa-vpic-${year}`,
      `NHTSA vPIC — Ferrari passenger cars, model year ${year}`,
      'NHTSA (U.S. Department of Transportation)',
      `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/ferrari/modelyear/${year}/vehicletype/passenger%20car?format=json`,
      'government'
    ),
};

const CC_BY_4 = { license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' };

export const FERRARI_CARS = [
  /* ------------------------------------------------------------------ */
  /*  Ferrari 458 Italia                                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'ferrari-458-italia',
    slug: 'ferrari-458-italia',
    brandId: 'ferrari',
    name: '458 Italia',
    fullName: 'Ferrari 458 Italia',
    year: 2009,
    modelYears: '2009–2015',
    productionStatus: 'Out of production',
    category: 'Supercar',
    bodyStyle: 'Berlinetta (2-door coupé)',
    engineSummary: '4.5 L naturally aspirated V8',
    drivetrainSummary: 'Mid-engine, rear-wheel drive',
    tagline: 'The last great naturally aspirated mid-engine Ferrari V8 berlinetta of its era.',
    summary:
      'A 9,000 rpm, 4.5-litre V8 mounted behind the cabin, a 7-speed dual-clutch transaxle and a cabin that put the driver at the centre of every control. The 458 Italia reset the supercar benchmark in 2009.',
    overview: [
      'Launched at the 2009 Frankfurt Motor Show, the 458 Italia replaced the F430 with an all-new aluminium structure, direct-injected 4.5-litre V8 and a seven-speed dual-clutch gearbox. Its name marked 4.5 litres and eight cylinders; “Italia” celebrated the marque’s home.',
      'The engine revs to 9,000 rpm and produces 570 PS without turbocharging. Every 458 Italia left Maranello with carbon-ceramic brakes and an electronically controlled differential, and this verified 3D model includes a complete modelled interior with a calibrated in-cabin camera — the only model in the collection with a verified interior camera view.',
    ],
    highlights: [
      'Naturally aspirated 4.5-litre V8 revving to 9,000 rpm',
      '570 PS and 540 Nm with no turbocharger or hybrid assistance',
      '7-speed dual-clutch transaxle with E-Diff',
      'Verified 3D model includes a full interior mesh',
    ],
    finish: { name: 'Rosso red (baked finish)', hex: '#d4221c' },
    accent: '#e0312b',
    price: { amount: null, currency: 'USD', note: 'Out of production since 2015. Clean examples now trade on the collector market, so the original list price is not comparable with current new-car prices.' },
    metrics: {
      powerPs: 570,
      powerKw: 419,
      torqueNm: 540,
      zeroTo100: 3.4,
      zeroTo200: null,
      topSpeedKph: 325,
      topSpeedNote: null,
      weightKg: 1380,
      weightBasis: 'Dry weight',
      displacementCc: 4499,
      cylinders: 8,
      seats: 2,
      doors: 2,
      modelYear: 2009,
    },
    specifications: [
      section('engine', 'Engine', [
        spec('Engine type', '4.5 L naturally aspirated 90° V8 (Ferrari F136 F)', { sourceId: 'ferrari-wiki' }),
        spec('Displacement', '4,499 cc', { sourceId: 'ferrari-wiki' }),
        spec('Induction', 'Naturally aspirated, direct injection', { sourceId: 'ferrari-official' }),
        spec('Max power', '570 PS (419 kW; 562 hp) @ 9,000 rpm', { sourceId: 'ferrari-wiki' }),
        spec('Max torque', '540 Nm @ 6,000 rpm', { sourceId: 'ferrari-wiki' }),
        spec('Specific output', '127 PS/L'),
        spec('Redline', '9,000 rpm', { sourceId: 'ferrari-official' }),
        spec('Compression ratio', '12.5:1'),
        spec('Hybrid assistance', 'None'),
      ]),
      section('performance', 'Performance', [
        spec('0–100 km/h', '3.4 s', { sourceId: 'ferrari-official' }),
        spec('0–200 km/h', null),
        spec('Top speed', '325 km/h', { sourceId: 'ferrari-official' }),
        spec('Power-to-weight', '413 PS/t (dry)'),
      ]),
      section('chassis', 'Chassis & drivetrain', [
        spec('Layout', 'Mid-engine, rear-wheel drive', { sourceId: 'ferrari-wiki' }),
        spec('Gearbox', '7-speed dual-clutch automatic (Getrag 7DCL750)', { sourceId: 'ferrari-wiki' }),
        spec('Differential', 'Electronically controlled E-Diff'),
        spec('Suspension', 'Double wishbones front and rear; adaptive magnetorheological dampers'),
        spec('Brakes', 'Carbon-ceramic discs (CCM) with ABS and EBD'),
        spec('Weight distribution', '42% front / 58% rear'),
      ]),
      section('dimensions', 'Dimensions & weight', [
        spec('Length', '4,527 mm', { sourceId: 'ferrari-wiki' }),
        spec('Width', '1,937 mm', { sourceId: 'ferrari-wiki' }),
        spec('Height', '1,213 mm', { sourceId: 'ferrari-wiki' }),
        spec('Wheelbase', '2,650 mm', { sourceId: 'ferrari-wiki' }),
        spec('Dry weight', '1,380 kg', { sourceId: 'ferrari-official' }),
        spec('Seats', '2'),
        spec('Doors', '2'),
      ]),
      section('ownership', 'Production & ownership', [
        spec('Production years', '2009–2015', { sourceId: 'ferrari-wiki' }),
        spec('Units built', null),
        spec('Combined fuel consumption', '13.3 L/100 km (EU cycle)', { sourceId: 'ferrari-official' }),
        spec('CO₂ emissions', '307 g/km (EU cycle)', { sourceId: 'ferrari-official' }),
        spec('Price when new', null, 'Out of production — collector market pricing applies.'),
      ]),
    ],
    sources: [
      S.official('ferrari-official', 'Ferrari 458 Italia — official model page', 'https://www.ferrari.com/en-EN/auto/458-italia'),
      S.wiki('ferrari-wiki', 'Ferrari 458 — Wikipedia', 'https://en.wikipedia.org/wiki/Ferrari_458'),
      S.vpic(2012),
    ],
    components: [
      component(
        'engine',
        '4.5-litre naturally aspirated V8',
        'V8 engine',
        'Powertrain',
        { anchor: [0, 0.86, -1.32] },
        'Mounted longitudinally behind the cabin, the F136 V8 uses a flat-plane crankshaft and dry-sump lubrication so it can rev to 9,000 rpm. In the 458 Italia it produces 570 PS at 9,000 rpm and 540 Nm at 6,000 rpm.',
        [
          ['Configuration', '90° V8, naturally aspirated'],
          ['Displacement', '4,499 cc'],
          ['Max power', '570 PS (419 kW) @ 9,000 rpm'],
          ['Max torque', '540 Nm @ 6,000 rpm'],
          ['Compression ratio', '12.5:1'],
        ],
        ['ferrari-official', 'ferrari-wiki']
      ),
      component(
        'transmission',
        '7-speed F1 dual-clutch transaxle',
        'Dual-clutch',
        'Powertrain',
        { anchor: [0.32, 0.5, -1.78] },
        'A Getrag 7DCL750 seven-speed dual-clutch gearbox sits in the rear transaxle. Shift paddles on the steering wheel control it, while the E-Diff manages torque split between the rear wheels.',
        [
          ['Gears', '7 + reverse'],
          ['Type', 'Dual-clutch, paddle-shifted'],
          ['Differential', 'Electronically controlled E-Diff'],
        ],
        ['ferrari-wiki']
      ),
      component(
        'exhaust',
        'Triple-exit centre exhaust',
        'Exhaust',
        'Powertrain',
        { anchor: [0.3, 0.3, -2.29] },
        'The 458 Italia’s signature triple centre-exit exhaust sits above the rear diffuser. Equal-length headers and the high-revving V8 give the car its sharp, metallic note.',
        [
          ['Outlets', 'Three, centrally mounted'],
          ['Location', 'Rear diffuser'],
          ['Aftermarket fitment in recording', 'FiExhaust Valvetronic system (see audio disclosure)'],
        ],
        ['ferrari-official']
      ),
      component(
        'aero',
        'Aerodynamic body & S-duct',
        'Aero body',
        'Aerodynamics',
        { anchor: [0, 0.74, 1.1] },
        'Air entering the front grille is redirected over the bonnet through deformable winglets that flatten at speed to reduce drag; the aluminium body is shaped to generate downforce without a fixed rear wing.',
        [
          ['Body structure', 'Aluminium body over aluminium spaceframe'],
          ['Active aero', 'Deformable front winglets'],
          ['Rear wing', 'None (fixed)'],
          ['Drag coefficient', null],
        ],
        ['ferrari-official', 'ferrari-wiki']
      ),
      component(
        'interior',
        'Driver-focused cockpit',
        'Cockpit',
        'Interior',
        { node: 'steering_wheel' },
        'The cabin wraps around the driver: the steering wheel carries the manettino drive-mode selector and most secondary controls. This 3D model includes a complete modelled interior and a calibrated, verified in-cabin camera, so the Studio’s Interior view is enabled.',
        [
          ['Seating', '2'],
          ['Steering wheel', 'With manettino drive-mode selector'],
          ['3D interior mesh', 'Present and verified in this model'],
        ],
        ['ferrari-official']
      ),
      component(
        'wheels-brakes',
        '20-inch wheels & carbon-ceramic brakes',
        'Wheels & brakes',
        'Chassis',
        { node: 'wheel_fl' },
        'Five-spoke 20-inch wheels are paired with carbon-ceramic brake discs (CCM) as standard, keeping unsprung mass low for sharp turn-in.',
        [
          ['Front tyres', '235/35 ZR20'],
          ['Rear tyres', '295/35 ZR20'],
          ['Brakes', 'Carbon-ceramic (CCM), standard'],
        ],
        ['ferrari-official']
      ),
    ],
    modelAsset: {
      glb: 'ferrari-458-italia.glb',
      title: 'Ferrari 458 Italia',
      creator: 'vicent091036',
      creatorUrl: 'https://sketchfab.com/vicent091036',
      sourcePlatform: 'Sketchfab — mirrored in the three.js examples repository',
      sourcePage: 'https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6',
      downloadUrl: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/ferrari.glb',
      mirrorUrl: 'https://github.com/mrdoob/three.js/blob/dev/examples/models/gltf/ferrari.glb',
      licenseEvidence:
        'The Sketchfab page (now disabled, preserved via Wayback Machine) names vicent091036 as creator and displays “Creative Commons Attribution 4.0”. The file is distributed in the official three.js examples repository, whose README lists it under CC Attribution 4.0.',
      modifications:
        'None by APEX GARAGE. Loaded as supplied by three.js examples; interior, steering wheel and wheels are separate meshes used for mesh-anchored hotspots.',
      attributionLine: '“Ferrari 458 Italia” by vicent091036, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).',
      ...CC_BY_4,
    },
    viewer: {
      rotation: [0, 180, 0],
      interiorAvailable: true,
      interiorCamera: { position: [0.24, 0.82, -0.13], target: [0.06, 0.7, 0.72] },
      finishNote: 'Red finish as authored in the verified model; paint configuration is not offered.',
    },
    audioKey: 'ferrari-458-italia',
  },

  /* ------------------------------------------------------------------ */
  /*  Ferrari SF90 XX Stradale                                           */
  /* ------------------------------------------------------------------ */
  {
    id: 'ferrari-sf90-xx',
    slug: 'ferrari-sf90-xx-stradale',
    brandId: 'ferrari',
    name: 'SF90 XX Stradale',
    fullName: 'Ferrari SF90 XX Stradale',
    year: 2023,
    modelYears: '2023–2024 (limited series)',
    productionStatus: 'Limited series — 799 coupés',
    category: 'Hypercar',
    bodyStyle: 'Berlinetta (2-door coupé)',
    engineSummary: '4.0 L twin-turbo V8 plug-in hybrid',
    drivetrainSummary: 'Mid-engine, all-wheel drive (electric front axle)',
    tagline: 'An XX programme car with number plates: 1,030 PS of hybrid V8 and a fixed rear wing.',
    summary:
      'The first road-legal XX car takes Ferrari’s 986 PS SF90 Stradale and pushes it to 1,030 PS, with a fixed rear wing, revised aero and a more vocal twin-turbo V8. Just 799 were built.',
    overview: [
      'Ferrari’s XX programmes were track-only experiments for the marque’s most committed customers. The SF90 XX Stradale broke that rule: it is road-legal, produced in a sold-out series of 799, and developed around a plug-in hybrid powertrain combining a 4.0-litre twin-turbo V8 with three electric motors.',
      'System output rises to 1,030 PS, the eight-speed dual-clutch gearbox gains a launch-oriented calibration and the body adopts a fixed rear wing — a first for a road-going Ferrari since the F50 — along with a redesigned underbody and brake cooling.',
    ],
    highlights: [
      '1,030 PS combined from a twin-turbo V8 and three electric motors',
      'Limited series of 799 coupés — the first road-legal XX model',
      'Fixed rear wing and reworked active aerodynamics',
      '0–100 km/h in 2.3 s',
    ],
    finish: { name: 'Bianco white with orange accents (baked finish)', hex: '#f0ede8' },
    accent: '#ff5a36',
    price: { amount: null, currency: 'EUR', note: 'Limited series of 799 cars, allocated to selected clients; list price is not published in our verified sources.' },
    metrics: {
      powerPs: 1030,
      powerKw: 758,
      torqueNm: 804,
      zeroTo100: 2.3,
      zeroTo200: null,
      topSpeedKph: 320,
      topSpeedNote: null,
      weightKg: 1560,
      weightBasis: 'Dry weight',
      displacementCc: 3990,
      cylinders: 8,
      seats: 2,
      doors: 2,
      modelYear: 2023,
    },
    specifications: [
      section('engine', 'Powertrain', [
        spec('Engine type', '4.0 L twin-turbocharged 90° V8 + 3 electric motors', { sourceId: 'ferrari-official' }),
        spec('Displacement', '3,990 cc'),
        spec('V8 max power', '797 PS (586 kW) @ 7,900 rpm', { sourceId: 'ferrari-official' }),
        spec('System max power', '1,030 PS (758 kW) @ 7,900 rpm', { sourceId: 'ferrari-official' }),
        spec('System max torque', '804 Nm', { sourceId: 'ferrari-official' }),
        spec('Specific output (V8)', '≈200 PS/L'),
        spec('Hybrid system', 'Plug-in hybrid; two front-axle motors, one rear motor', { sourceId: 'ferrari-official' }),
        spec('Battery', '7.45 kWh lithium-ion', { sourceId: 'ferrari-official' }),
        spec('Electric-only range', '25 km (manufacturer figure)', { sourceId: 'ferrari-official' }),
      ]),
      section('performance', 'Performance', [
        spec('0–100 km/h', '2.3 s', { sourceId: 'ferrari-official' }),
        spec('0–200 km/h', null),
        spec('Top speed', '320 km/h', { sourceId: 'ferrari-official' }),
        spec('Power-to-weight', '660 PS/t (dry; system output)'),
      ]),
      section('chassis', 'Chassis & drivetrain', [
        spec('Layout', 'Mid-engine, all-wheel drive via electric front axle', { sourceId: 'ferrari-official' }),
        spec('Gearbox', '8-speed dual-clutch automatic', { sourceId: 'ferrari-official' }),
        spec('Brakes', 'Carbon-ceramic discs with brake-by-wire', { sourceId: 'ferrari-official' }),
        spec('Suspension', 'Double wishbones with adaptive dampers'),
        spec('Differential', 'Electronic limited-slip differential (rear axle)'),
      ]),
      section('dimensions', 'Dimensions & weight', [
        spec('Length', '4,710 mm'),
        spec('Width', '1,972 mm'),
        spec('Height', '1,186 mm'),
        spec('Wheelbase', '2,650 mm'),
        spec('Dry weight', '1,560 kg', { sourceId: 'ferrari-official' }),
        spec('Seats', '2'),
        spec('Doors', '2'),
      ]),
      section('ownership', 'Production & ownership', [
        spec('Production years', '2023–2024', { sourceId: 'ferrari-official' }),
        spec('Units built', '799 (coupé series)', { sourceId: 'ferrari-official' }),
        spec('Combined fuel consumption', null),
        spec('CO₂ emissions', null),
        spec('Price when new', null, 'Allocation-based limited series; list price not published in verified sources.'),
      ]),
    ],
    sources: [
      S.official('ferrari-official', 'Ferrari SF90 XX Stradale — official model page', 'https://www.ferrari.com/en-EN/auto/sf90-xx-stradale'),
      S.wiki('ferrari-wiki', 'Ferrari SF90 Stradale — Wikipedia (includes XX Stradale section)', 'https://en.wikipedia.org/wiki/Ferrari_SF90_Stradale'),
      S.vpic(2023),
    ],
    components: [
      component(
        'engine',
        'Twin-turbo V8 + three electric motors',
        'Hybrid V8',
        'Powertrain',
        { anchor: [0, 0.84, -1.12] },
        'The 4.0-litre V8 is boosted to 797 PS on its own, while three electric motors — two on the front axle and one between the engine and gearbox — lift system output to 1,030 PS. The 7.45 kWh battery can be charged externally or by the engine.',
        [
          ['V8 max power', '797 PS (586 kW) @ 7,900 rpm'],
          ['System power', '1,030 PS (758 kW)'],
          ['System torque', '804 Nm'],
          ['Battery', '7.45 kWh lithium-ion'],
          ['Electric-only range', '25 km (manufacturer figure)'],
        ],
        ['ferrari-official', 'ferrari-wiki']
      ),
      component(
        'wing',
        'Fixed rear wing',
        'Rear wing',
        'Aerodynamics',
        { anchor: [0, 1.03, -1.92] },
        'A fixed wing on the rear deck marks the XX out from the standard SF90 Stradale. It works with a redesigned underbody and larger brake-cooling ducts to raise downforce without a movable flap.',
        [
          ['Type', 'Fixed rear wing'],
          ['End plates', 'Sculpted, motorsport-derived'],
          ['Downforce figure', null],
        ],
        ['ferrari-official']
      ),
      component(
        'transmission',
        '8-speed dual-clutch transaxle',
        'Gearbox',
        'Powertrain',
        { anchor: [0.28, 0.5, -1.72] },
        'The eight-speed dual-clutch gearbox sits behind the V8 and houses the rear electric motor. XX-specific calibration delivers faster shifts and a launch-control strategy tuned for the extra power.',
        [
          ['Gears', '8 + reverse'],
          ['Type', 'Dual-clutch, paddle-shifted'],
          ['Integrated motor', 'One electric motor (MGU-K style)'],
        ],
        ['ferrari-official']
      ),
      component(
        'cockpit',
        'Driver-focused cockpit',
        'Cockpit',
        'Interior',
        { anchor: [0.26, 0.84, 0.0] },
        'The cabin is trimmed in lightweight materials with fixed racing seats available. The verified 3D model contains interior geometry, but no interior camera view has been calibrated for it.',
        [
          ['Seating', '2'],
          ['Interior 3D view', 'Not calibrated for this model'],
        ],
        ['ferrari-official']
      ),
      component(
        'wheels-brakes',
        'Forged wheels & carbon-ceramic brakes',
        'Wheels & brakes',
        'Chassis',
        { anchor: [1.07, 0.39, 1.33] },
        'Forged lightweight wheels sit over carbon-ceramic discs with brake-by-wire, fed by enlarged cooling ducts carved into the XX’s front bodywork.',
        [
          ['Brakes', 'Carbon-ceramic (CCM-R) discs'],
          ['Brake actuation', 'Brake-by-wire'],
          ['Wheel style', 'Forged, motorsport-derived'],
        ],
        ['ferrari-official']
      ),
      component(
        'exhaust',
        'Rear exhaust & diffuser',
        'Exhaust',
        'Powertrain',
        { anchor: [0.3, 0.45, -2.28] },
        'The exhaust exits through a motorsport-style rear diffuser. Together with the revised engine calibration it gives the XX a more aggressive note than the standard SF90.',
        [
          ['Position', 'Rear, above the diffuser'],
          ['Diffuser', 'Redesigned underbody extractor'],
        ],
        ['ferrari-official']
      ),
    ],
    modelAsset: {
      glb: 'ferrari-sf90-xx.glb',
      title: '2023 Ferrari SF90 XX Stradale',
      creator: 'Ddiaz Design',
      creatorUrl: 'https://sketchfab.com/Ddiaz',
      sourcePlatform: 'Sketchfab — distributed via supercar3d/supercar_3D_asssets',
      sourcePage: 'https://sketchfab.com/models/2c80c667232544649328cf3589921bcd',
      shortUrl: 'https://skfb.ly/pqNIt',
      repoUrl: 'https://github.com/supercar3d/supercar_3D_asssets',
      downloadUrl: 'https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/ferrari/sf90/sf90.glb',
      licenseEvidence:
        'Repository license.txt: “2023 Ferrari SF90 XX Stradale” (https://skfb.ly/pqNIt) by Ddiaz Design is licensed under Creative Commons Attribution 4.0. The Sketchfab API entry for UID 2c80c667232544649328cf3589921bcd confirms the title, creator and CC Attribution license.',
      modifications:
        'The repository’s license file notes that the model has been modified for use in the supercar3d project (format/packaging). APEX GARAGE renders the GLB exactly as downloaded.',
      attributionLine: '“2023 Ferrari SF90 XX Stradale” (https://skfb.ly/pqNIt) by Ddiaz Design, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.',
      ...CC_BY_4,
    },
    viewer: {
      rotation: [0, 0, 0],
      interiorAvailable: false,
      finishNote: 'White and orange finish as authored in the verified model.',
    },
    audioKey: 'ferrari-sf90-xx',
  },

  /* ------------------------------------------------------------------ */
  /*  Ferrari 12Cilindri                                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'ferrari-12cilindri',
    slug: 'ferrari-12cilindri',
    brandId: 'ferrari',
    name: '12Cilindri',
    fullName: 'Ferrari 12Cilindri',
    year: 2024,
    modelYears: '2024–present',
    productionStatus: 'In production',
    category: 'Grand tourer',
    bodyStyle: 'Berlinetta (2-door coupé)',
    engineSummary: '6.5 L naturally aspirated V12',
    drivetrainSummary: 'Front-mid engine, rear-wheel drive',
    tagline: 'A 9,500 rpm V12, a rear transaxle and a name that simply counts the cylinders.',
    summary:
      'Ferrari’s front-engined V12 flagship strips things back to the essentials: 6.5 litres, twelve cylinders, no turbocharging and 830 PS at 9,250 rpm, wrapped in a low, wide body with active aero.',
    overview: [
      'The 12Cilindri succeeds the 812 Superfast with an evolution of Ferrari’s F140 V12: 6.5 litres, 830 PS at 9,250 rpm, 678 Nm at 7,250 rpm and a 9,500 rpm redline. There is no hybrid assistance — just a naturally aspirated V12 driving the rear wheels through an eight-speed dual-clutch transaxle.',
      'Its proportions are deliberately dramatic: a long bonnet, a cab-rearward cabin and a clean nose with active aerodynamic surfaces, including a two-position rear spoiler. Independent rear-wheel steering and a “virtual short wheelbase” philosophy aim to make a 4.7-metre grand tourer feel compact on a favourite road.',
    ],
    highlights: [
      '830 PS at 9,250 rpm from a 6.5-litre naturally aspirated V12',
      '9,500 rpm redline with 678 Nm at 7,250 rpm',
      '8-speed dual-clutch rear transaxle and four-wheel steering',
      'Active rear spoiler; 0–100 km/h in 2.9 s',
    ],
    finish: { name: 'Giallo yellow (baked finish)', hex: '#e8c21a' },
    accent: '#e3b319',
    price: { amount: 395000, currency: 'EUR', note: 'Manufacturer list price in Italy (2024), before taxes; market-specific.' },
    metrics: {
      powerPs: 830,
      powerKw: 611,
      torqueNm: 678,
      zeroTo100: 2.9,
      zeroTo200: 7.9,
      topSpeedKph: 340,
      topSpeedNote: 'Over 340 km/h (manufacturer claim)',
      weightKg: 1560,
      weightBasis: 'Dry weight',
      displacementCc: 6496,
      cylinders: 12,
      seats: 2,
      doors: 2,
      modelYear: 2024,
    },
    specifications: [
      section('engine', 'Engine', [
        spec('Engine type', '6.5 L naturally aspirated 65° V12 (Ferrari F140 HD)', { sourceId: 'ferrari-wiki' }),
        spec('Displacement', '6,496 cc'),
        spec('Bore × stroke', null),
        spec('Max power', '830 PS (611 kW) @ 9,250 rpm', { sourceId: 'ferrari-official' }),
        spec('Max torque', '678 Nm @ 7,250 rpm', { sourceId: 'ferrari-official' }),
        spec('Specific output', '128 PS/L'),
        spec('Redline', '9,500 rpm', { sourceId: 'ferrari-official' }),
        spec('Compression ratio', '13.5:1'),
        spec('Hybrid assistance', 'None'),
      ]),
      section('performance', 'Performance', [
        spec('0–100 km/h', '2.9 s', { sourceId: 'ferrari-official' }),
        spec('0–200 km/h', '7.9 s', { sourceId: 'ferrari-official' }),
        spec('Top speed', 'Over 340 km/h', { sourceId: 'ferrari-official' }),
        spec('Power-to-weight', '532 PS/t (dry)'),
      ]),
      section('chassis', 'Chassis & drivetrain', [
        spec('Layout', 'Front-mid engine, rear-wheel drive', { sourceId: 'ferrari-wiki' }),
        spec('Gearbox', '8-speed dual-clutch transaxle', { sourceId: 'ferrari-official' }),
        spec('Rear-wheel steering', 'Independent four-wheel steering', { sourceId: 'ferrari-official' }),
        spec('Active aerodynamics', 'Active rear spoiler', { sourceId: 'ferrari-official' }),
        spec('Brakes', 'Carbon-ceramic discs'),
        spec('Suspension', 'Double wishbones with adaptive dampers'),
      ]),
      section('dimensions', 'Dimensions & weight', [
        spec('Length', '4,730 mm', { sourceId: 'ferrari-wiki' }),
        spec('Width', '2,176 mm', { sourceId: 'ferrari-wiki' }),
        spec('Height', '1,290 mm', { sourceId: 'ferrari-wiki' }),
        spec('Wheelbase', '2,700 mm', { sourceId: 'ferrari-wiki' }),
        spec('Dry weight', '1,560 kg', { sourceId: 'ferrari-wiki' }),
        spec('Seats', '2'),
        spec('Doors', '2'),
      ]),
      section('ownership', 'Production & ownership', [
        spec('Production years', '2024–present', { sourceId: 'ferrari-wiki' }),
        spec('Units built', null),
        spec('Combined fuel consumption', null),
        spec('CO₂ emissions', null),
        spec('Price when new', '€395,000 (Italy, before taxes, at launch)', { sourceId: 'ferrari-official' }),
      ]),
    ],
    sources: [
      S.official('ferrari-official', 'Ferrari 12Cilindri — official model page', 'https://www.ferrari.com/en-EN/auto/ferrari-12cilindri'),
      S.wiki('ferrari-wiki', 'Ferrari 12Cilindri — Wikipedia', 'https://en.wikipedia.org/wiki/Ferrari_12Cilindri'),
      S.vpic(2024),
    ],
    components: [
      component(
        'engine',
        '6.5-litre V12 (F140 HD)',
        'V12 engine',
        'Powertrain',
        { anchor: [0, 0.86, 1.12] },
        'The V12 sits entirely behind the front axle line for a front-mid layout. It revs to 9,500 rpm and produces 830 PS at 9,250 rpm, with no turbocharging or electrical assistance.',
        [
          ['Configuration', '65° V12, naturally aspirated'],
          ['Displacement', '6,496 cc'],
          ['Max power', '830 PS (611 kW) @ 9,250 rpm'],
          ['Max torque', '678 Nm @ 7,250 rpm'],
          ['Compression ratio', '13.5:1'],
        ],
        ['ferrari-official', 'ferrari-wiki']
      ),
      component(
        'transmission',
        '8-speed DCT transaxle & four-wheel steering',
        'Transaxle',
        'Powertrain',
        { anchor: [0.3, 0.5, -1.62] },
        'Power flows to an eight-speed dual-clutch transaxle on the rear axle. Independent rear-wheel steering shortens the car’s effective wheelbase at low speed and stabilises it at high speed.',
        [
          ['Gears', '8 + reverse'],
          ['Type', 'Dual-clutch transaxle'],
          ['Rear-wheel steering', 'Independent, electronically controlled'],
        ],
        ['ferrari-official']
      ),
      component(
        'aero',
        'Active rear spoiler',
        'Active spoiler',
        'Aerodynamics',
        { anchor: [0, 0.85, -2.02] },
        'A flush rear spoiler deploys into a high-downforce position under braking and at speed, while the underbody and front intakes are shaped to reduce drag in normal driving.',
        [
          ['Type', 'Active, two-position rear spoiler'],
          ['Front aero', 'Integrated intake and underbody management'],
          ['Downforce figure', null],
        ],
        ['ferrari-official']
      ),
      component(
        'cockpit',
        'Cockpit',
        'Cockpit',
        'Interior',
        { anchor: [0.26, 0.86, -0.3] },
        'The two-seat cabin is set well back behind the long bonnet. The verified 3D model contains interior geometry, but no interior camera view has been calibrated for it.',
        [
          ['Seating', '2'],
          ['Interior 3D view', 'Not calibrated for this model'],
        ],
        ['ferrari-official']
      ),
      component(
        'wheels-brakes',
        'Forged wheels & carbon-ceramic brakes',
        'Wheels & brakes',
        'Chassis',
        { anchor: [1.02, 0.4, 1.34] },
        'Staggered forged wheels (20 inches front, 21 inches rear) cover carbon-ceramic brake discs.',
        [
          ['Front wheels', '20-inch forged alloy'],
          ['Rear wheels', '21-inch forged alloy'],
          ['Brakes', 'Carbon-ceramic discs'],
        ],
        ['ferrari-official']
      ),
      component(
        'exhaust',
        'Rear exhaust & diffuser',
        'Exhaust',
        'Powertrain',
        { anchor: [0.4, 0.38, -2.26] },
        'The V12 breathes out through a rear diffuser, with the exhaust note tuned for the 12Cilindri’s grand-touring brief.',
        [
          ['Position', 'Rear diffuser'],
          ['System', 'Naturally aspirated V12 exhaust'],
        ],
        ['ferrari-official']
      ),
    ],
    modelAsset: {
      glb: 'ferrari-12cilindri.glb',
      title: '2025 Ferrari 12Cilindri',
      creator: 'Ddiaz Design',
      creatorUrl: 'https://sketchfab.com/Ddiaz',
      sourcePlatform: 'Sketchfab — distributed via supercar3d/supercar_3D_asssets',
      sourcePage: 'https://sketchfab.com/models/cb0b42a5bda844bd8ccd62451f1db427',
      shortUrl: 'https://skfb.ly/p8NQn',
      repoUrl: 'https://github.com/supercar3d/supercar_3D_asssets',
      downloadUrl: 'https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/ferrari/cilindri/cilindri.glb',
      licenseEvidence:
        'Repository license.txt: “2025 Ferrari 12Cilindri” (https://skfb.ly/p8NQn) by Ddiaz Design is licensed under Creative Commons Attribution 4.0. Sketchfab API metadata for UID cb0b42a5bda844bd8ccd62451f1db427 confirms creator and CC Attribution license.',
      modifications:
        'The repository’s license file notes the model has been modified for use in the supercar3d project (format/packaging). APEX GARAGE renders the GLB as downloaded.',
      attributionLine: '“2025 Ferrari 12Cilindri” (https://skfb.ly/p8NQn) by Ddiaz Design, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.',
      ...CC_BY_4,
    },
    viewer: {
      rotation: [0, 0, 0],
      interiorAvailable: false,
      finishNote: 'Giallo yellow finish as authored in the verified model.',
    },
    audioKey: 'ferrari-12cilindri',
  },
];
