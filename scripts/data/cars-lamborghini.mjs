import { spec, section, source, component } from './helpers.mjs';

const S = {
  official: (id, title, url) => source(id, title, 'Automobili Lamborghini S.p.A.', url, 'manufacturer'),
  wiki: (id, title, url) => source(id, title, 'Wikipedia', url, 'reference'),
  vpic: (year) =>
    source(
      `nhtsa-vpic-${year}`,
      `NHTSA vPIC — Lamborghini passenger cars, model year ${year}`,
      'NHTSA (U.S. Department of Transportation)',
      `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/lamborghini/modelyear/${year}/vehicletype/passenger%20car?format=json`,
      'government'
    ),
};

const CC_BY_4 = { license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' };
const REPO = 'https://github.com/supercar3d/supercar_3D_asssets';
const RAW = 'https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/';

export const LAMBORGHINI_CARS = [
  /* ------------------------------------------------------------------ */
  /*  Lamborghini Aventador LP 700-4                                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'lamborghini-aventador',
    slug: 'lamborghini-aventador-lp700-4',
    brandId: 'lamborghini',
    name: 'Aventador LP 700-4',
    fullName: 'Lamborghini Aventador LP 700-4',
    year: 2011,
    modelYears: '2011–2016 (LP 700-4)',
    productionStatus: 'Out of production',
    category: 'Supercar',
    bodyStyle: 'Coupé (2-door, scissor doors)',
    engineSummary: '6.5 L naturally aspirated V12',
    drivetrainSummary: 'Mid-engine, all-wheel drive',
    tagline: 'A carbon monocoque, pushrod suspension and a 700 PS V12: the V12 flagship that defined a decade.',
    summary:
      'Unveiled at Geneva in 2011, the Aventador LP 700-4 replaced the Murciélago with an all-new 6.5-litre V12, a carbon-fibre monocoque, pushrod suspension and a single-clutch ISR gearbox — a deliberately theatrical supercar.',
    overview: [
      'The Aventador was a clean-sheet design. Its carbon-fibre monocoque is moulded in-house and bonded to aluminium front and rear subframes; the 6.5-litre L539 V12 is an entirely new engine, and the four-wheel-drive system uses a Haldex coupling on the front axle.',
      'The LP 700-4’s numbers were startling for 2011: 700 PS, 0–100 km/h in 2.9 seconds and a 350 km/h top speed. Its scissor doors and jet-fighter cabin made it a poster car for a generation, and the model range remained in production in evolving form until 2022.',
    ],
    highlights: [
      '700 PS at 8,250 rpm from a 6.5-litre V12',
      'Carbon-fibre monocoque with aluminium subframes',
      'Pushrod suspension and 7-speed ISR single-clutch gearbox',
      '0–100 km/h in 2.9 s; 350 km/h top speed',
    ],
    finish: { name: 'Blu Nethuns blue with carbon trim (baked finish)', hex: '#26498f' },
    accent: '#4f7dff',
    price: { amount: 379700, currency: 'USD', note: 'US MSRP at launch (2012 model year LP 700-4 coupé), excluding destination and options. Out of production.' },
    metrics: {
      powerPs: 700,
      powerKw: 515,
      torqueNm: 690,
      zeroTo100: 2.9,
      zeroTo200: null,
      topSpeedKph: 350,
      topSpeedNote: null,
      weightKg: 1575,
      weightBasis: 'Dry weight',
      displacementCc: 6498,
      cylinders: 12,
      seats: 2,
      doors: 2,
      modelYear: 2011,
    },
    specifications: [
      section('engine', 'Engine', [
        spec('Engine type', '6.5 L naturally aspirated 60° V12 (Lamborghini L539)', { sourceId: 'lamborghini-wiki' }),
        spec('Displacement', '6,498 cc', { sourceId: 'lamborghini-wiki' }),
        spec('Max power', '700 PS (515 kW) @ 8,250 rpm', { sourceId: 'lamborghini-wiki' }),
        spec('Max torque', '690 Nm @ 5,500 rpm', { sourceId: 'lamborghini-wiki' }),
        spec('Specific output', '108 PS/L'),
        spec('Compression ratio', '11.8:1'),
        spec('Lubrication', 'Dry sump'),
        spec('Hybrid assistance', 'None'),
      ]),
      section('performance', 'Performance', [
        spec('0–100 km/h', '2.9 s', { sourceId: 'lamborghini-official' }),
        spec('0–200 km/h', null),
        spec('Top speed', '350 km/h', { sourceId: 'lamborghini-official' }),
        spec('Power-to-weight', '444 PS/t (dry)'),
      ]),
      section('chassis', 'Chassis & drivetrain', [
        spec('Layout', 'Mid-engine, all-wheel drive', { sourceId: 'lamborghini-wiki' }),
        spec('Gearbox', '7-speed ISR automated manual (single-clutch)', { sourceId: 'lamborghini-wiki' }),
        spec('Front axle coupling', 'Haldex electronically controlled coupling'),
        spec('Suspension', 'Pushrod double wishbones front and rear, inboard springs and dampers'),
        spec('Brakes', 'Carbon-ceramic discs'),
        spec('Weight distribution', '43% front / 57% rear'),
      ]),
      section('dimensions', 'Dimensions & weight', [
        spec('Length', '4,780 mm', { sourceId: 'lamborghini-wiki' }),
        spec('Width', '2,030 mm', { sourceId: 'lamborghini-wiki' }),
        spec('Height', '1,136 mm', { sourceId: 'lamborghini-wiki' }),
        spec('Wheelbase', '2,700 mm', { sourceId: 'lamborghini-wiki' }),
        spec('Dry weight', '1,575 kg', { sourceId: 'lamborghini-official' }),
        spec('Seats', '2'),
        spec('Doors', '2 (scissor)'),
      ]),
      section('ownership', 'Production & ownership', [
        spec('Production years', '2011–2016 (LP 700-4; Aventador family to 2022)', { sourceId: 'lamborghini-wiki' }),
        spec('Units built', null, 'Lamborghini quotes combined Aventador-family production; LP 700-4 coupé volume is not listed.'),
        spec('Combined fuel consumption', '17.2 L/100 km (EU cycle)', { sourceId: 'lamborghini-official' }),
        spec('CO₂ emissions', '398 g/km (EU cycle)', { sourceId: 'lamborghini-official' }),
        spec('Price when new', '$379,700 (US MSRP, 2012)', { sourceId: 'lamborghini-wiki' }),
      ]),
    ],
    sources: [
      S.official('lamborghini-official', 'Lamborghini Aventador — official heritage page', 'https://www.lamborghini.com/en-en/history/aventador'),
      S.wiki('lamborghini-wiki', 'Lamborghini Aventador — Wikipedia', 'https://en.wikipedia.org/wiki/Lamborghini_Aventador'),
      S.vpic(2012),
    ],
    components: [
      component(
        'engine',
        '6.5-litre V12 (L539)',
        'V12 engine',
        'Powertrain',
        { anchor: [0, 0.74, -1.2] },
        'The L539 is Lamborghini’s own 60° V12, mounted longitudinally behind the cabin and visible beneath the rear deck. It produces 700 PS at 8,250 rpm and 690 Nm at 5,500 rpm.',
        [
          ['Configuration', '60° V12, naturally aspirated'],
          ['Displacement', '6,498 cc'],
          ['Max power', '700 PS (515 kW) @ 8,250 rpm'],
          ['Max torque', '690 Nm @ 5,500 rpm'],
          ['Compression ratio', '11.8:1'],
        ],
        ['lamborghini-official', 'lamborghini-wiki']
      ),
      component(
        'monocoque',
        'Carbon-fibre monocoque',
        'Carbon monocoque',
        'Chassis',
        { anchor: [0.28, 0.92, 0.12] },
        'The passenger cell is a moulded carbon-fibre monocoque, bonded to aluminium front and rear subframes that carry the suspension and powertrain.',
        [
          ['Structure', 'Carbon-fibre monocoque with aluminium subframes'],
          ['Torsional rigidity figure', null],
          ['Body panels', 'Carbon-fibre and aluminium'],
        ],
        ['lamborghini-official', 'lamborghini-wiki']
      ),
      component(
        'suspension',
        'Pushrod suspension',
        'Pushrod suspension',
        'Chassis',
        { anchor: [1.0, 0.56, 1.08] },
        'Inboard springs and dampers are operated by pushrods at both ends — a layout derived from single-seater racing that keeps unsprung mass low and frees space around the engine.',
        [
          ['Front', 'Double wishbones, pushrod-operated inboard dampers'],
          ['Rear', 'Double wishbones, pushrod-operated inboard dampers'],
          ['Damping control', 'Adaptive (optional, market-dependent)'],
        ],
        ['lamborghini-official']
      ),
      component(
        'transmission',
        '7-speed ISR gearbox & Haldex AWD',
        'ISR gearbox',
        'Powertrain',
        { anchor: [0.22, 0.48, -1.7] },
        'The Graziano-built ISR (Independent Shifting Rod) automated manual uses one clutch and no synchromesh, firing through shifts in a fraction of a second. A Haldex coupling distributes drive to the front axle.',
        [
          ['Gears', '7 + reverse'],
          ['Type', 'Single-clutch automated manual (ISR)'],
          ['Drive', 'All-wheel drive via Haldex front coupling'],
        ],
        ['lamborghini-wiki']
      ),
      component(
        'exhaust',
        'Rear exhaust & diffuser',
        'Exhaust',
        'Powertrain',
        { anchor: [0.35, 0.46, -2.27] },
        'The V12 exhales through the rear diffuser. The Aventador’s sharper exhaust note under load is a hallmark of the L539 engine.',
        [
          ['Position', 'Rear, integrated with diffuser'],
          ['System', 'Naturally aspirated V12 exhaust'],
        ],
        ['lamborghini-official']
      ),
      component(
        'cockpit',
        'Cockpit & drive modes',
        'Cockpit',
        'Interior',
        { anchor: [0.28, 0.82, 0.16] },
        'The cabin is built around a fighter-jet-style centre tunnel and a steering wheel with selectable drive modes (Strada, Sport, Corsa). The model is titled “with Interior” by its creator and contains cabin geometry, but no interior camera rig has been calibrated or verified for it, so the Studio keeps Interior view disabled.',
        [
          ['Seating', '2'],
          ['Drive modes', 'Strada, Sport, Corsa'],
          ['Interior 3D view', 'Not verified for this model'],
        ],
        ['lamborghini-official']
      ),
    ],
    modelAsset: {
      glb: 'lamborghini-aventador.glb',
      title: 'Lamborghini Aventador with Interior',
      creator: 'BlackCube',
      creatorUrl: 'https://sketchfab.com/blackcube',
      sourcePlatform: 'Sketchfab — distributed via supercar3d/supercar_3D_asssets',
      sourcePage: 'https://sketchfab.com/models/36eb1fa54a0d4be695d4cd90c30f4ff1',
      shortUrl: 'https://skfb.ly/ovA69',
      repoUrl: REPO,
      downloadUrl: `${RAW}basic/lamborghini/aventador/aventador.glb`,
      licenseEvidence:
        'Repository license.txt: “Lamborghini Aventador with Interior” (https://skfb.ly/ovA69) by BlackCube is licensed under Creative Commons Attribution 4.0. Sketchfab API metadata for UID 36eb1fa54a0d4be695d4cd90c30f4ff1 confirms creator and CC Attribution license.',
      modifications:
        'No modification is noted in the repository license file. APEX GARAGE renders the GLB as downloaded; the file is not modified or re-textured.',
      attributionLine: '“Lamborghini Aventador with Interior” (https://skfb.ly/ovA69) by BlackCube, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.',
      ...CC_BY_4,
    },
    viewer: {
      rotation: [0, 0, 0],
      interiorAvailable: false,
      finishNote: 'Blue and carbon finish as authored in the verified model.',
    },
    audioKey: 'lamborghini-aventador',
  },

  /* ------------------------------------------------------------------ */
  /*  Lamborghini Temerario                                              */
  /* ------------------------------------------------------------------ */
  {
    id: 'lamborghini-temerario',
    slug: 'lamborghini-temerario',
    brandId: 'lamborghini',
    name: 'Temerario',
    fullName: 'Lamborghini Temerario',
    year: 2025,
    modelYears: '2025–present',
    productionStatus: 'In production',
    category: 'Supercar',
    bodyStyle: 'Coupé (2-door)',
    engineSummary: '4.0 L twin-turbo V8 plug-in hybrid',
    drivetrainSummary: 'Mid-engine, electric all-wheel drive',
    tagline: 'A 10,000 rpm twin-turbo V8 and three electric motors: the Huracán’s hybrid successor.',
    summary:
      'Revealed at Monterey Car Week in August 2024, the Temerario replaces the Huracán with a bespoke 4.0-litre flat-plane V8 that revs to 10,000 rpm, boosted by three electric motors for 920 PS and electric torque vectoring.',
    overview: [
      'The Temerario (the name means “fearless” in Spanish) is the second plug-in hybrid in Lamborghini’s line-up after the Revuelto. Its new L411 V8 is a 4.0-litre twin-turbo unit with a 90° angle and flat-plane crankshaft, revving to 10,000 rpm — unusually high for a forced-induction engine.',
      'Two electric motors drive the front wheels and a third sits between the V8 and the new eight-speed dual-clutch gearbox, creating an electric all-wheel-drive system with active torque vectoring. Combined output is 920 PS, with a 3.8 kWh battery for short electric-only running.',
    ],
    highlights: [
      '920 PS combined from a 10,000 rpm twin-turbo V8 and three e-motors',
      'V8 alone produces 800 PS and 730 Nm',
      '8-speed dual-clutch gearbox and electric torque-vectoring AWD',
      '0–100 km/h in 2.7 s',
    ],
    finish: { name: 'Giallo yellow (baked finish)', hex: '#f2d21c' },
    accent: '#f4d21f',
    price: { amount: null, currency: 'EUR', note: 'Price on application; varies by market and specification.' },
    metrics: {
      powerPs: 920,
      powerKw: 677,
      torqueNm: 730,
      zeroTo100: 2.7,
      zeroTo200: null,
      topSpeedKph: 340,
      topSpeedNote: 'Over 340 km/h (manufacturer claim)',
      weightKg: 1690,
      weightBasis: 'Dry weight',
      displacementCc: 3995,
      cylinders: 8,
      seats: 2,
      doors: 2,
      modelYear: 2025,
    },
    specifications: [
      section('engine', 'Powertrain', [
        spec('Engine type', '4.0 L twin-turbocharged 90° V8 (Lamborghini L411) + 3 electric motors', { sourceId: 'lamborghini-wiki' }),
        spec('Displacement', '3,995 cc'),
        spec('V8 max power', '800 PS (588 kW) @ 9,000–9,750 rpm', { sourceId: 'lamborghini-official' }),
        spec('V8 max torque', '730 Nm @ 4,000–7,000 rpm', { sourceId: 'lamborghini-official' }),
        spec('System max power', '920 PS (677 kW)', { sourceId: 'lamborghini-wiki' }),
        spec('Specific output (V8)', '≈200 PS/L'),
        spec('Redline', '10,000 rpm', { sourceId: 'lamborghini-official' }),
        spec('Hybrid system', 'Plug-in hybrid e-AWD: two front motors, one rear motor', { sourceId: 'lamborghini-wiki' }),
        spec('Battery', '3.8 kWh lithium-ion', { sourceId: 'lamborghini-wiki' }),
      ]),
      section('performance', 'Performance', [
        spec('0–100 km/h', '2.7 s', { sourceId: 'lamborghini-official' }),
        spec('0–200 km/h', null),
        spec('Top speed', 'Over 340 km/h', { sourceId: 'lamborghini-official' }),
        spec('Power-to-weight', '544 PS/t (dry; system output)'),
      ]),
      section('chassis', 'Chassis & drivetrain', [
        spec('Layout', 'Mid-engine, electric all-wheel drive', { sourceId: 'lamborghini-wiki' }),
        spec('Gearbox', '8-speed dual-clutch automatic', { sourceId: 'lamborghini-wiki' }),
        spec('Front axle', 'Two electric motors with torque vectoring'),
        spec('Brakes', 'Carbon-ceramic discs'),
        spec('Suspension', 'Double wishbones with adaptive dampers'),
        spec('Weight distribution', null),
      ]),
      section('dimensions', 'Dimensions & weight', [
        spec('Length', '4,706 mm', { sourceId: 'lamborghini-wiki' }),
        spec('Width', '1,996 mm', { sourceId: 'lamborghini-wiki' }),
        spec('Height', '1,201 mm', { sourceId: 'lamborghini-wiki' }),
        spec('Wheelbase', '2,658 mm', { sourceId: 'lamborghini-wiki' }),
        spec('Dry weight', '1,690 kg', { sourceId: 'lamborghini-wiki' }),
        spec('Seats', '2'),
        spec('Doors', '2'),
      ]),
      section('ownership', 'Production & ownership', [
        spec('Production years', '2025–present', { sourceId: 'lamborghini-wiki' }),
        spec('Units built', null),
        spec('Combined fuel consumption', null),
        spec('CO₂ emissions', null),
        spec('Price when new', null, 'Price on application; market-dependent.'),
      ]),
    ],
    sources: [
      S.official('lamborghini-official', 'Lamborghini Temerario — official model page', 'https://www.lamborghini.com/en-en/models/temerario'),
      S.wiki('lamborghini-wiki', 'Lamborghini Temerario — Wikipedia', 'https://en.wikipedia.org/wiki/Lamborghini_Temerario'),
      S.vpic(2025),
    ],
    components: [
      component(
        'engine',
        '4.0-litre twin-turbo V8 (L411)',
        'V8 engine',
        'Powertrain',
        { anchor: [0, 0.86, -1.14] },
        'The flat-plane V8 is mounted longitudinally behind the cabin and revs to 10,000 rpm — 800 PS arrives between 9,000 and 9,750 rpm, with 730 Nm of torque from 4,000 to 7,000 rpm.',
        [
          ['Configuration', '90° V8, twin-turbo, flat-plane crankshaft'],
          ['Displacement', '3,995 cc'],
          ['Max power', '800 PS (588 kW) @ 9,000–9,750 rpm'],
          ['Max torque', '730 Nm @ 4,000–7,000 rpm'],
          ['Redline', '10,000 rpm'],
        ],
        ['lamborghini-official', 'lamborghini-wiki']
      ),
      component(
        'hybrid',
        'Plug-in hybrid e-AWD system',
        'Hybrid e-AWD',
        'Powertrain',
        { anchor: [0.45, 0.5, 1.5] },
        'Two electric motors on the front axle and one between the V8 and gearbox provide all-wheel drive, torque vectoring and a short electric-only range from a 3.8 kWh battery.',
        [
          ['Electric motors', '3 (two front, one rear)'],
          ['Battery', '3.8 kWh lithium-ion'],
          ['System power', '920 PS (677 kW)'],
          ['Drive', 'Electric all-wheel drive with torque vectoring'],
        ],
        ['lamborghini-official', 'lamborghini-wiki']
      ),
      component(
        'transmission',
        '8-speed dual-clutch gearbox',
        '8-speed DCT',
        'Powertrain',
        { anchor: [0.26, 0.5, -1.64] },
        'A new eight-speed dual-clutch transaxle replaces the Huracán’s seven-speed unit. The rear electric motor is packaged between the engine and gearbox.',
        [
          ['Gears', '8 + reverse'],
          ['Type', 'Dual-clutch, paddle-shifted'],
          ['Integrated motor', 'One axial-flux electric motor'],
        ],
        ['lamborghini-wiki']
      ),
      component(
        'aero',
        'Active rear wing & aero',
        'Active rear wing',
        'Aerodynamics',
        { anchor: [0, 1.0, -1.95] },
        'An active rear wing and reshaped underbody manage downforce and drag across driving modes, working with the Temerario’s wider, lower body compared with the Huracán.',
        [
          ['Type', 'Active rear wing'],
          ['Rear diffuser', 'Large, motorsport-inspired extractor'],
          ['Downforce figure', null],
        ],
        ['lamborghini-official']
      ),
      component(
        'wheels-brakes',
        'Forged wheels & carbon-ceramic brakes',
        'Wheels & brakes',
        'Chassis',
        { anchor: [1.07, 0.4, 1.35] },
        'Staggered 20-inch front and 21-inch rear wheels sit over carbon-ceramic brakes; the front axle houses the two electric motors.',
        [
          ['Front wheels', '20-inch'],
          ['Rear wheels', '21-inch'],
          ['Brakes', 'Carbon-ceramic discs'],
        ],
        ['lamborghini-official']
      ),
      component(
        'cockpit',
        'Cockpit',
        'Cockpit',
        'Interior',
        { anchor: [0.26, 0.84, 0.2] },
        'A two-seat cockpit with a low centre tunnel and digital instrumentation. The verified 3D model contains interior geometry, but no interior camera view has been calibrated for it.',
        [
          ['Seating', '2'],
          ['Interior 3D view', 'Not calibrated for this model'],
        ],
        ['lamborghini-official']
      ),
    ],
    modelAsset: {
      glb: 'lamborghini-temerario.glb',
      title: 'Lamborghini Temerario (2025)',
      creator: 'Harsh Palan',
      sourcePlatform: 'Sketchfab — distributed via supercar3d/supercar_3D_asssets',
      sourcePage: 'https://sketchfab.com/models/83bcf28aade742a3b726c28812fd9672',
      shortUrl: 'https://skfb.ly/pwoVt',
      repoUrl: REPO,
      downloadUrl: `${RAW}basic/lamborghini/temerario/temerario.glb`,
      licenseEvidence:
        'Repository license.txt: “Lamborghini Temerario (2025)” (https://skfb.ly/pwoVt) by Harsh Palan is licensed under Creative Commons Attribution 4.0. Sketchfab API metadata for UID 83bcf28aade742a3b726c28812fd9672 confirms creator and CC Attribution license.',
      modifications:
        'No modification is noted in the repository license file. APEX GARAGE renders the GLB as downloaded.',
      attributionLine: '“Lamborghini Temerario (2025)” (https://skfb.ly/pwoVt) by Harsh Palan, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.',
      ...CC_BY_4,
    },
    viewer: {
      rotation: [0, 90, 0],
      interiorAvailable: false,
      finishNote: 'Giallo yellow finish as authored in the verified model.',
    },
    audioKey: 'lamborghini-temerario',
  },
];
