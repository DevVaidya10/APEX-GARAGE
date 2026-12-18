import { spec, section, source, component } from './helpers.mjs';

const S = {
  official: (id, title, url) => source(id, title, 'McLaren Automotive Limited', url, 'manufacturer'),
  wiki: (id, title, url) => source(id, title, 'Wikipedia', url, 'reference'),
  vpic: (year) =>
    source(
      `nhtsa-vpic-${year}`,
      `NHTSA vPIC — McLaren passenger cars, model year ${year}`,
      'NHTSA (U.S. Department of Transportation)',
      `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/mclaren/modelyear/${year}/vehicletype/passenger%20car?format=json`,
      'government'
    ),
};

const CC_BY_4 = { license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' };
const REPO = 'https://github.com/supercar3d/supercar_3D_asssets';
const RAW = 'https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/';

export const MCLAREN_CARS = [
  /* ------------------------------------------------------------------ */
  /*  McLaren 570S Coupé                                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'mclaren-570s',
    slug: 'mclaren-570s-coupe',
    brandId: 'mclaren',
    name: '570S Coupé',
    fullName: 'McLaren 570S Coupé',
    year: 2016,
    modelYears: '2015–2021',
    productionStatus: 'Out of production',
    category: 'Sports car',
    bodyStyle: 'Coupé (2-door, dihedral doors)',
    engineSummary: '3.8 L twin-turbo V8',
    drivetrainSummary: 'Mid-engine, rear-wheel drive',
    tagline: 'The Sports Series entry point: carbon tub, twin-turbo V8 and everyday usability.',
    summary:
      'McLaren’s 570S brought the carbon MonoCell II tub and a 570 PS twin-turbo V8 to the sports-car class in 2015, with dihedral doors and a usable cabin wrapped in a compact mid-engine package.',
    overview: [
      'The 570S launched McLaren’s Sports Series in 2015 as a rival to the Porsche 911 Turbo and Audi R8. It uses a version of McLaren’s carbon-fibre MonoCell passenger tub — MonoCell II — with aluminium crash structures front and rear, and the 3.8-litre M838TE twin-turbo V8 mounted behind the cabin.',
      'With 570 PS, 600 Nm and a lightest dry weight of 1,313 kg, the 570S reached 100 km/h in 3.2 seconds and 200 km/h in 9.5 seconds. Dihedral doors, a flat-plane V8 soundtrack and hydraulic steering feel made it a favourite of road testers.',
    ],
    highlights: [
      '570 PS from a 3.8-litre twin-turbo V8',
      'Carbon-fibre MonoCell II tub with aluminium crash structures',
      'Dihedral doors; 0–100 km/h in 3.2 s',
      'Lightest dry weight of 1,313 kg',
    ],
    finish: { name: 'Papaya orange (baked finish)', hex: '#ff7a1a' },
    accent: '#ff7a1a',
    price: { amount: 184900, currency: 'USD', note: 'US MSRP at launch (2016 model year 570S coupé), excluding destination and options. Out of production.' },
    metrics: {
      powerPs: 570,
      powerKw: 419,
      torqueNm: 600,
      zeroTo100: 3.2,
      zeroTo200: 9.5,
      topSpeedKph: 328,
      topSpeedNote: null,
      weightKg: 1313,
      weightBasis: 'Lightest dry weight',
      displacementCc: 3799,
      cylinders: 8,
      seats: 2,
      doors: 2,
      modelYear: 2016,
    },
    specifications: [
      section('engine', 'Engine', [
        spec('Engine type', '3.8 L twin-turbocharged 90° V8 (McLaren M838TE)', { sourceId: 'mclaren-wiki' }),
        spec('Displacement', '3,799 cc'),
        spec('Max power', '570 PS (419 kW) @ 7,500 rpm', { sourceId: 'mclaren-wiki' }),
        spec('Max torque', '600 Nm @ 5,000–6,500 rpm', { sourceId: 'mclaren-official' }),
        spec('Specific output', '150 PS/L'),
        spec('Lubrication', 'Dry sump'),
        spec('Hybrid assistance', 'None'),
      ]),
      section('performance', 'Performance', [
        spec('0–100 km/h', '3.2 s', { sourceId: 'mclaren-official' }),
        spec('0–200 km/h', '9.5 s', { sourceId: 'mclaren-official' }),
        spec('Top speed', '328 km/h', { sourceId: 'mclaren-official' }),
        spec('Power-to-weight', '434 PS/t (lightest dry)'),
      ]),
      section('chassis', 'Chassis & drivetrain', [
        spec('Layout', 'Mid-engine, rear-wheel drive', { sourceId: 'mclaren-wiki' }),
        spec('Gearbox', '7-speed SSG dual-clutch automatic', { sourceId: 'mclaren-wiki' }),
        spec('Structure', 'Carbon-fibre MonoCell II tub with aluminium crash structures'),
        spec('Suspension', 'Double wishbones front and rear with adaptive dampers'),
        spec('Brakes', 'Steel discs standard; carbon-ceramic discs optional (market-dependent)'),
        spec('Weight distribution', null),
      ]),
      section('dimensions', 'Dimensions & weight', [
        spec('Length', '4,530 mm'),
        spec('Width', '1,930 mm'),
        spec('Height', '1,202 mm'),
        spec('Wheelbase', '2,670 mm', { sourceId: 'mclaren-wiki' }),
        spec('Lightest dry weight', '1,313 kg', { sourceId: 'mclaren-official' }),
        spec('Kerb weight (DIN)', '1,440 kg', { sourceId: 'mclaren-official' }),
        spec('Seats', '2'),
        spec('Doors', '2 (dihedral)'),
      ]),
      section('ownership', 'Production & ownership', [
        spec('Production years', '2015–2021', { sourceId: 'mclaren-wiki' }),
        spec('Units built', null),
        spec('Combined fuel consumption', null),
        spec('CO₂ emissions', null),
        spec('Price when new', '$184,900 (US MSRP, 2016)', { sourceId: 'mclaren-wiki' }),
      ]),
    ],
    sources: [
      S.official('mclaren-official', 'McLaren 570S — official model page', 'https://cars.mclaren.com/en/570s'),
      S.wiki('mclaren-wiki', 'McLaren 570S — Wikipedia', 'https://en.wikipedia.org/wiki/McLaren_570S'),
      S.vpic(2016),
    ],
    components: [
      component(
        'engine',
        '3.8-litre twin-turbo V8 (M838TE)',
        'Twin-turbo V8',
        'Powertrain',
        { anchor: [0, 0.86, -1.14] },
        'The M838TE is a dry-sump, flat-plane 90° V8 with two turbochargers mounted low in the valley. In 570S form it produces 570 PS at 7,500 rpm and 600 Nm from 5,000 to 6,500 rpm.',
        [
          ['Configuration', '90° V8, twin-turbo'],
          ['Displacement', '3,799 cc'],
          ['Max power', '570 PS (419 kW) @ 7,500 rpm'],
          ['Max torque', '600 Nm @ 5,000–6,500 rpm'],
          ['Lubrication', 'Dry sump'],
        ],
        ['mclaren-official', 'mclaren-wiki']
      ),
      component(
        'monocell',
        'MonoCell II carbon tub',
        'Carbon tub',
        'Chassis',
        { anchor: [0.26, 0.92, 0.02] },
        'The one-piece carbon-fibre MonoCell II passenger cell is the structural heart of the car, with aluminium crash structures bolted to the front and rear.',
        [
          ['Structure', 'Carbon-fibre MonoCell II monocoque'],
          ['Lightest dry weight', '1,313 kg'],
          ['Kerb weight (DIN)', '1,440 kg'],
        ],
        ['mclaren-official']
      ),
      component(
        'suspension',
        'Adaptive suspension',
        'Adaptive dampers',
        'Chassis',
        { anchor: [1.0, 0.58, 1.08] },
        'Double wishbones front and rear with adaptive dampers and anti-roll bars. Normal, Sport and Track modes alter damping, powertrain and stability settings.',
        [
          ['Front', 'Double wishbones, adaptive dampers'],
          ['Rear', 'Double wishbones, adaptive dampers'],
          ['Drive modes', 'Normal, Sport, Track'],
        ],
        ['mclaren-official']
      ),
      component(
        'doors',
        'Dihedral doors',
        'Dihedral doors',
        'Body',
        { anchor: [1.02, 0.72, 0.25] },
        'The 570S uses roof-hinged dihedral doors that open upwards and outwards, a McLaren signature that also eases entry in tight parking spaces.',
        [
          ['Type', 'Dihedral (butterfly) doors'],
          ['Hinges', 'Roof-mounted'],
        ],
        ['mclaren-official']
      ),
      component(
        'wheels-brakes',
        'Staggered wheels & brakes',
        'Wheels & brakes',
        'Chassis',
        { anchor: [1.04, 0.39, 1.3] },
        'Forged alloy wheels are staggered 19 inches front and 20 inches rear. Standard cars used steel brake discs, with carbon-ceramic discs offered as an option.',
        [
          ['Front wheels', '19-inch forged alloy'],
          ['Rear wheels', '20-inch forged alloy'],
          ['Brakes', 'Steel discs standard; carbon-ceramic optional (market-dependent)'],
        ],
        ['mclaren-official']
      ),
      component(
        'exhaust',
        'Rear deck & exhaust',
        'Exhaust',
        'Powertrain',
        { anchor: [0.3, 0.54, -2.26] },
        'Heat from the twin-turbo V8 is extracted through the rear deck, with exhaust gases leaving low in the rear diffuser area. The recording on this page features a catless FiExhaust system — see the audio disclosure.',
        [
          ['System', 'Twin-turbo V8 exhaust'],
          ['Recording fitment', 'Catless FiExhaust system with tuning (source title)'],
        ],
        ['mclaren-official']
      ),
    ],
    modelAsset: {
      glb: 'mclaren-570s.glb',
      title: '2016 McLaren 570S Coupe',
      creator: 'Ddiaz Design',
      creatorUrl: 'https://sketchfab.com/Ddiaz',
      sourcePlatform: 'Sketchfab — distributed via supercar3d/supercar_3D_asssets',
      sourcePage: 'https://sketchfab.com/models/2396ca2aa3ec4f99bf29baba3d7a43cf',
      shortUrl: 'https://skfb.ly/prYpp',
      repoUrl: REPO,
      downloadUrl: `${RAW}basic/mclaren/570s-2016/570S-2016.glb`,
      licenseEvidence:
        'Repository license.txt: “2016 McLaren 570S Coupe” (https://skfb.ly/prYpp) by Ddiaz Design is licensed under Creative Commons Attribution 4.0. Sketchfab API metadata for UID 2396ca2aa3ec4f99bf29baba3d7a43cf confirms creator and CC Attribution license.',
      modifications:
        'No modification is noted in the repository license file. APEX GARAGE renders the GLB as downloaded.',
      attributionLine: '“2016 McLaren 570S Coupe” (https://skfb.ly/prYpp) by Ddiaz Design, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.',
      ...CC_BY_4,
    },
    viewer: {
      rotation: [0, 0, 0],
      interiorAvailable: false,
      finishNote: 'Papaya orange finish as authored in the verified model.',
    },
    audioKey: 'mclaren-570s',
  },

  /* ------------------------------------------------------------------ */
  /*  McLaren Artura (2023)                                              */
  /* ------------------------------------------------------------------ */
  {
    id: 'mclaren-artura',
    slug: 'mclaren-artura',
    brandId: 'mclaren',
    name: 'Artura',
    fullName: 'McLaren Artura (2023)',
    year: 2023,
    modelYears: '2022–present (2023 model year shown)',
    productionStatus: 'In production',
    category: 'Sports car',
    bodyStyle: 'Coupé (2-door, dihedral doors)',
    engineSummary: '3.0 L twin-turbo V6 plug-in hybrid',
    drivetrainSummary: 'Mid-engine, rear-wheel drive',
    tagline: 'A compact V6 hybrid built on McLaren’s carbon Lightweight Architecture.',
    summary:
      'The Artura is McLaren’s first series-production hybrid and its first V6. A 120° twin-turbo V6, an axial-flux e-motor and a 7.4 kWh battery combine for 680 PS in a new carbon-fibre chassis.',
    overview: [
      'Artura is short for “art” and “future”: McLaren’s replacement for the 570S introduced the McLaren Carbon Lightweight Architecture (MCLA), a new carbon tub designed for hybrid powertrains, and a 2,993 cc 120° V6 called the M630.',
      'The engine produces 585 PS and 585 Nm on its own, while a compact axial-flux electric motor adds 95 PS for a combined 680 PS and 720 Nm. The 7.4 kWh battery sits behind the cabin and can be charged externally; an eight-speed dual-clutch gearbox handles drive, using the e-motor for reversing.',
    ],
    highlights: [
      'First series-production hybrid and first V6 from McLaren',
      '680 PS and 720 Nm combined; 585 PS from the 3.0-litre V6 alone',
      '7.4 kWh battery with around 31 km of WLTP electric range',
      'MCLA carbon-fibre architecture; 0–100 km/h in 3.0 s',
    ],
    finish: { name: 'Volt green (baked finish)', hex: '#7ec43a' },
    accent: '#7ec43a',
    price: { amount: null, currency: 'GBP', note: '2023 model year coupé; pricing varied by market. Contact a franchised dealer for current Artura pricing.' },
    metrics: {
      powerPs: 680,
      powerKw: 500,
      torqueNm: 720,
      zeroTo100: 3.0,
      zeroTo200: 8.3,
      topSpeedKph: 330,
      topSpeedNote: null,
      weightKg: 1395,
      weightBasis: 'Lightest dry weight',
      displacementCc: 2993,
      cylinders: 6,
      seats: 2,
      doors: 2,
      modelYear: 2023,
    },
    specifications: [
      section('engine', 'Powertrain', [
        spec('Engine type', '3.0 L twin-turbocharged 120° V6 (McLaren M630) + axial-flux e-motor', { sourceId: 'mclaren-wiki' }),
        spec('Displacement', '2,993 cc', { sourceId: 'mclaren-wiki' }),
        spec('V6 max power', '585 PS (430 kW) @ 7,500 rpm', { sourceId: 'mclaren-official' }),
        spec('V6 max torque', '585 Nm', { sourceId: 'mclaren-official' }),
        spec('E-motor output', '95 PS (70 kW)', { sourceId: 'mclaren-wiki' }),
        spec('System max power', '680 PS (500 kW)', { sourceId: 'mclaren-wiki' }),
        spec('System max torque', '720 Nm', { sourceId: 'mclaren-official' }),
        spec('Battery', '7.4 kWh lithium-ion', { sourceId: 'mclaren-wiki' }),
        spec('Electric-only range', '≈31 km (WLTP, manufacturer figure)'),
      ]),
      section('performance', 'Performance', [
        spec('0–100 km/h', '3.0 s', { sourceId: 'mclaren-official' }),
        spec('0–200 km/h', '8.3 s', { sourceId: 'mclaren-official' }),
        spec('Top speed', '330 km/h', { sourceId: 'mclaren-official' }),
        spec('Power-to-weight', '487 PS/t (lightest dry; system output)'),
      ]),
      section('chassis', 'Chassis & drivetrain', [
        spec('Layout', 'Mid-engine, rear-wheel drive', { sourceId: 'mclaren-wiki' }),
        spec('Gearbox', '8-speed SSG dual-clutch automatic with E-Reverse', { sourceId: 'mclaren-wiki' }),
        spec('Structure', 'McLaren Carbon Lightweight Architecture (MCLA)'),
        spec('Suspension', 'Double wishbones with adaptive dampers'),
        spec('Brakes', 'Carbon-ceramic discs available (market-dependent)'),
        spec('Weight distribution', null),
      ]),
      section('dimensions', 'Dimensions & weight', [
        spec('Length', '4,539 mm', { sourceId: 'mclaren-wiki' }),
        spec('Width', '1,913 mm', { sourceId: 'mclaren-wiki' }),
        spec('Height', '1,193 mm', { sourceId: 'mclaren-wiki' }),
        spec('Wheelbase', '2,640 mm', { sourceId: 'mclaren-wiki' }),
        spec('Lightest dry weight', '1,395 kg', { sourceId: 'mclaren-official' }),
        spec('Kerb weight (DIN)', '1,498 kg', { sourceId: 'mclaren-official' }),
        spec('Seats', '2'),
        spec('Doors', '2 (dihedral)'),
      ]),
      section('ownership', 'Production & ownership', [
        spec('Production years', '2022–present', { sourceId: 'mclaren-wiki' }),
        spec('Units built', null),
        spec('Combined fuel consumption', null),
        spec('CO₂ emissions', null),
        spec('Price when new', null, 'Market-specific; varies by model year and options.'),
      ]),
    ],
    sources: [
      S.official('mclaren-official', 'McLaren Artura — official model page', 'https://cars.mclaren.com/en/artura'),
      S.wiki('mclaren-wiki', 'McLaren Artura — Wikipedia', 'https://en.wikipedia.org/wiki/McLaren_Artura'),
      S.vpic(2023),
    ],
    components: [
      component(
        'engine',
        '3.0-litre twin-turbo V6 (M630)',
        'Twin-turbo V6',
        'Powertrain',
        { anchor: [0, 0.86, -1.1] },
        'The M630 is a 120° V6 with a “hot-vee” layout that keeps the exhaust path short. Alone it produces 585 PS at 7,500 rpm and 585 Nm; the e-motor raises combined output to 680 PS and 720 Nm.',
        [
          ['Configuration', '120° V6, twin-turbo, hot-vee'],
          ['Displacement', '2,993 cc'],
          ['V6 max power', '585 PS (430 kW) @ 7,500 rpm'],
          ['V6 max torque', '585 Nm'],
          ['Combined output', '680 PS / 720 Nm'],
        ],
        ['mclaren-official', 'mclaren-wiki']
      ),
      component(
        'emotor',
        'Axial-flux e-motor & 7.4 kWh battery',
        'E-motor & battery',
        'Powertrain',
        { anchor: [0.24, 0.58, -1.56] },
        'A compact axial-flux electric motor adds 95 PS and is integrated with the gearbox; a 7.4 kWh lithium-ion battery mounted behind the cabin provides plug-in charging and short electric-only running.',
        [
          ['E-motor output', '95 PS (70 kW)'],
          ['Battery', '7.4 kWh lithium-ion'],
          ['Electric-only range', '≈31 km (WLTP, manufacturer figure)'],
        ],
        ['mclaren-official', 'mclaren-wiki']
      ),
      component(
        'monocell',
        'MCLA carbon architecture',
        'Carbon architecture',
        'Chassis',
        { anchor: [0.26, 0.92, 0.0] },
        'The McLaren Carbon Lightweight Architecture is a new carbon-fibre tub engineered from the outset to house a hybrid powertrain while keeping weight low.',
        [
          ['Structure', 'McLaren Carbon Lightweight Architecture (MCLA)'],
          ['Lightest dry weight', '1,395 kg'],
          ['Kerb weight (DIN)', '1,498 kg'],
        ],
        ['mclaren-official']
      ),
      component(
        'doors',
        'Dihedral doors & aero',
        'Dihedral doors',
        'Body',
        { anchor: [1.0, 0.74, 0.22] },
        'Roof-hinged dihedral doors are carried over from the larger McLarens, and sculpted side intakes feed the engine and cooling system.',
        [
          ['Doors', 'Dihedral (butterfly), roof-hinged'],
          ['Aerodynamics', 'Sculpted side intakes and rear diffuser'],
        ],
        ['mclaren-official']
      ),
      component(
        'wheels-brakes',
        'Staggered wheels & brakes',
        'Wheels & brakes',
        'Chassis',
        { anchor: [1.03, 0.4, 1.3] },
        'The Artura runs 19-inch front and 20-inch rear wheels, with carbon-ceramic brake discs available depending on market.',
        [
          ['Front wheels', '19-inch'],
          ['Rear wheels', '20-inch'],
          ['Brakes', 'Carbon-ceramic discs available (market-dependent)'],
        ],
        ['mclaren-official']
      ),
      component(
        'exhaust',
        'Top-exit exhaust',
        'Exhaust',
        'Powertrain',
        { anchor: [0.12, 0.9, -1.82] },
        'The Artura’s twin exhaust pipes exit high through the rear deck — a distinctive solution that shortens the exhaust path and shapes the V6’s sound.',
        [
          ['Outlet layout', 'Twin top-exit pipes through the rear deck'],
          ['System', 'Twin-turbo V6 hybrid exhaust'],
        ],
        ['mclaren-official']
      ),
    ],
    modelAsset: {
      glb: 'mclaren-artura.glb',
      title: '2023 McLaren Artura',
      creator: 'Ddiaz Design',
      creatorUrl: 'https://sketchfab.com/Ddiaz',
      sourcePlatform: 'Sketchfab — distributed via supercar3d/supercar_3D_asssets',
      sourcePage: 'https://sketchfab.com/models/d393abd807f04d62b96b1bd82119b5d4',
      shortUrl: 'https://skfb.ly/pqQZX',
      repoUrl: REPO,
      downloadUrl: `${RAW}basic/mclaren/artura-2023/artura-2023.glb`,
      licenseEvidence:
        'Repository license.txt: “2023 McLaren Artura” (https://skfb.ly/pqQZX) by Ddiaz Design is licensed under Creative Commons Attribution 4.0. Sketchfab API metadata for UID d393abd807f04d62b96b1bd82119b5d4 confirms creator and CC Attribution license.',
      modifications:
        'No modification is noted in the repository license file. APEX GARAGE renders the GLB as downloaded.',
      attributionLine: '“2023 McLaren Artura” (https://skfb.ly/pqQZX) by Ddiaz Design, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.',
      ...CC_BY_4,
    },
    viewer: {
      rotation: [0, 0, 0],
      interiorAvailable: false,
      finishNote: 'Green finish as authored in the verified model.',
    },
    audioKey: 'mclaren-artura',
  },
];
