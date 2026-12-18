import { spec, section, source, component } from './helpers.mjs';

const S = {
  official: (id, title, url) => source(id, title, 'BMW Group PressClub', url, 'manufacturer'),
  usa: (id, title, url) => source(id, title, 'BMW Group PressClub USA', url, 'manufacturer'),
  wiki: (id, title, url) => source(id, title, 'Wikipedia', url, 'reference'),
  vpic: (year) =>
    source(
      `nhtsa-vpic-${year}`,
      `NHTSA vPIC — BMW passenger cars, model year ${year}`,
      'NHTSA (U.S. Department of Transportation)',
      `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/bmw/modelyear/${year}/vehicletype/passenger%20car?format=json`,
      'government'
    ),
};

const CC_BY_4 = { license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' };
const REPO = 'https://github.com/supercar3d/supercar_3D_asssets';
const RAW = 'https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/';

export const BMW_CARS = [
  /* ------------------------------------------------------------------ */
  /*  BMW M4 Competition (G82, 2021)                                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'bmw-m4-competition',
    slug: 'bmw-m4-competition-g82',
    brandId: 'bmw',
    name: 'M4 Competition',
    fullName: 'BMW M4 Competition (G82, 2021)',
    year: 2021,
    modelYears: '2021–present (G82; 2021 model year shown)',
    productionStatus: 'In production',
    category: 'Performance coupé',
    bodyStyle: 'Coupé (2-door, 2+2)',
    engineSummary: '3.0 L twin-turbo inline-six',
    drivetrainSummary: 'Front-engine, rear-wheel drive',
    tagline: 'The S58 inline-six, rear drive and that grille: the G82 M4 Competition in its purest form.',
    summary:
      'The G82-generation M4 Competition pairs BMW M’s 510 PS S58 twin-turbo straight-six with an eight-speed M Steptronic automatic and rear-wheel drive, wrapped in a body defined by its tall vertical kidney grille.',
    overview: [
      'Introduced in 2020 for the 2021 model year, the G82 M4 Competition shares its S58 twin-turbo 3.0-litre inline-six with the G80 M3. In Competition specification it produces 510 PS at 6,250 rpm and 650 Nm between 2,750 and 5,500 rpm.',
      'This rear-wheel-drive coupé uses an eight-speed M Steptronic automatic with a torque converter, an Active M Differential and adaptive M suspension. An M xDrive all-wheel-drive version joined the range later; the model shown here is specified as the 2021 rear-driven Competition coupé.',
    ],
    highlights: [
      '510 PS and 650 Nm from the S58 twin-turbo inline-six',
      '8-speed M Steptronic automatic; rear-wheel drive',
      '0–100 km/h in 3.9 s; 250 km/h limited (290 km/h with M Driver’s Package)',
      'Active M Differential and adaptive M suspension',
    ],
    finish: { name: 'Sao Paulo yellow (baked finish)', hex: '#e5c51e' },
    accent: '#e0c21c',
    price: { amount: 74795, currency: 'USD', note: 'US MSRP for the 2021 M4 Competition coupé, excluding destination and options.' },
    metrics: {
      powerPs: 510,
      powerKw: 375,
      torqueNm: 650,
      zeroTo100: 3.9,
      zeroTo200: null,
      topSpeedKph: 250,
      topSpeedNote: 'Electronically limited to 250 km/h; 290 km/h with the M Driver’s Package',
      weightKg: 1800,
      weightBasis: 'DIN kerb weight',
      displacementCc: 2993,
      cylinders: 6,
      seats: 4,
      doors: 2,
      modelYear: 2021,
    },
    specifications: [
      section('engine', 'Engine', [
        spec('Engine type', '3.0 L twin-turbocharged inline-six (BMW S58)', { sourceId: 'bmw-wiki' }),
        spec('Displacement', '2,993 cc', { sourceId: 'bmw-wiki' }),
        spec('Max power', '510 PS (375 kW) @ 6,250 rpm', { sourceId: 'bmw-wiki' }),
        spec('Max torque', '650 Nm @ 2,750–5,500 rpm', { sourceId: 'bmw-wiki' }),
        spec('Specific output', '170 PS/L'),
        spec('Redline', '7,200 rpm'),
        spec('Compression ratio', '9.3:1'),
        spec('Hybrid assistance', 'None'),
      ]),
      section('performance', 'Performance', [
        spec('0–100 km/h', '3.9 s (manufacturer figure, RWD)', { sourceId: 'bmw-wiki' }),
        spec('0–200 km/h', null),
        spec('Top speed', '250 km/h (limited); 290 km/h with M Driver’s Package', { sourceId: 'bmw-wiki' }),
        spec('Power-to-weight', '283 PS/t (DIN kerb)'),
      ]),
      section('chassis', 'Chassis & drivetrain', [
        spec('Layout', 'Front engine, rear-wheel drive', { sourceId: 'bmw-wiki' }),
        spec('Gearbox', '8-speed M Steptronic automatic with Drivelogic', { sourceId: 'bmw-wiki' }),
        spec('Differential', 'Active M Differential (electronically controlled limited-slip)'),
        spec('Suspension', 'Adaptive M suspension with electronically controlled dampers'),
        spec('Brakes', 'M Compound brakes; M Carbon ceramic brakes optional'),
        spec('Weight distribution', null),
      ]),
      section('dimensions', 'Dimensions & weight', [
        spec('Length', '4,794 mm', { sourceId: 'bmw-wiki' }),
        spec('Width', '1,887 mm', { sourceId: 'bmw-wiki' }),
        spec('Height', '1,393 mm', { sourceId: 'bmw-wiki' }),
        spec('Wheelbase', '2,857 mm', { sourceId: 'bmw-wiki' }),
        spec('Kerb weight (DIN)', '1,800 kg', { sourceId: 'bmw-wiki' }),
        spec('Seats', '4 (2+2)'),
        spec('Doors', '2'),
        spec('Boot capacity', '440 L'),
      ]),
      section('ownership', 'Production & ownership', [
        spec('Production years', '2021–present (G82)', { sourceId: 'bmw-wiki' }),
        spec('Units built', null),
        spec('Combined fuel consumption', null, 'WLTP/EPA figures vary by market, wheel and option specification.'),
        spec('CO₂ emissions', null),
        spec('Price when new', '$74,795 (US MSRP, 2021)', { sourceId: 'bmw-official' }),
      ]),
    ],
    sources: [
      S.official('bmw-official', 'BMW Group PressClub — official technical data and press releases', 'https://www.press.bmwgroup.com/global'),
      S.wiki('bmw-wiki', 'BMW M4 — Wikipedia', 'https://en.wikipedia.org/wiki/BMW_M4'),
      S.vpic(2021),
    ],
    components: [
      component(
        'engine',
        '3.0-litre twin-turbo inline-six (S58)',
        'S58 inline-six',
        'Powertrain',
        { anchor: [0, 0.88, 1.16] },
        'The S58 is BMW M’s 3.0-litre twin-turbo straight-six. In Competition trim it delivers 510 PS at 6,250 rpm and 650 Nm from 2,750 to 5,500 rpm, breathing through a dual-branch exhaust.',
        [
          ['Configuration', 'Inline-six, twin-turbo'],
          ['Displacement', '2,993 cc'],
          ['Max power', '510 PS (375 kW) @ 6,250 rpm'],
          ['Max torque', '650 Nm @ 2,750–5,500 rpm'],
          ['Compression ratio', '9.3:1'],
        ],
        ['bmw-official', 'bmw-wiki']
      ),
      component(
        'grille',
        'Vertical kidney grille',
        'Kidney grille',
        'Design',
        { anchor: [0.3, 0.62, 2.24] },
        'The G82 M4’s tall, frameless twin-kidney grille is the boldest interpretation of BMW’s signature design — here with horizontal double bars and a large lower intake feeding the cooling pack.',
        [
          ['Design', 'Vertical twin-kidney grille with horizontal bars'],
          ['Function', 'Engine, brake and charge-air cooling'],
        ],
        ['bmw-official']
      ),
      component(
        'transmission',
        '8-speed M Steptronic & Active M Differential',
        'Drivetrain',
        'Powertrain',
        { anchor: [0.26, 0.5, -0.92] },
        'The eight-speed M Steptronic automatic sends drive to the rear wheels through an Active M Differential that varies locking between 0 and 100% for traction and stability.',
        [
          ['Gears', '8 + reverse'],
          ['Type', 'Torque-converter automatic with Drivelogic'],
          ['Differential', 'Active M Differential (0–100% lock)'],
          ['Drive', 'Rear-wheel drive (xDrive available in later markets)'],
        ],
        ['bmw-official', 'bmw-wiki']
      ),
      component(
        'chassis',
        'M chassis, wheels & brakes',
        'Chassis & brakes',
        'Chassis',
        { anchor: [0.97, 0.4, 1.42] },
        'Adaptive M dampers, M-specific elastokinematics and compound brakes underpin the coupé. Wheels are staggered 19 inches front and 20 inches rear.',
        [
          ['Front wheels', '19-inch M light alloy'],
          ['Rear wheels', '20-inch M light alloy'],
          ['Brakes', 'M Compound; M Carbon ceramic optional'],
          ['Suspension', 'Adaptive M suspension'],
        ],
        ['bmw-official']
      ),
      component(
        'cockpit',
        'M cockpit',
        'Cockpit',
        'Interior',
        { anchor: [0.3, 0.92, -0.28] },
        'A 2+2 cabin with M-specific sports seats; M Carbon bucket seats were offered as an option. The verified 3D model contains interior geometry, but no interior camera view has been calibrated for it.',
        [
          ['Seating', '4 (2+2)'],
          ['Front seats', 'M sports seats; M Carbon buckets optional'],
          ['Interior 3D view', 'Not calibrated for this model'],
        ],
        ['bmw-official']
      ),
      component(
        'exhaust',
        'Quad exhaust & M Sport system',
        'Exhaust',
        'Powertrain',
        { anchor: [0.47, 0.3, -2.27] },
        'Twin exhaust pipes exit on each side of the rear diffuser. Flap control in the M Sport exhaust varies the inline-six’s note with the selected driving mode.',
        [
          ['Outlets', 'Quad, two per side'],
          ['System', 'M Sport exhaust with flap control (market-dependent)'],
        ],
        ['bmw-official']
      ),
    ],
    modelAsset: {
      glb: 'bmw-m4-competition.glb',
      title: 'Bmw m4 competition',
      creator: 'RES1N',
      sourcePlatform: 'Sketchfab — distributed via supercar3d/supercar_3D_asssets',
      sourcePage: 'https://sketchfab.com/models/6b4d1393bd7c437eb6fc37bf937d96b2',
      shortUrl: 'https://skfb.ly/pANyt',
      repoUrl: REPO,
      downloadUrl: `${RAW}basic/bmw/m4/m4.glb`,
      licenseEvidence:
        'Repository license.txt: “Bmw m4 competition” (https://skfb.ly/pANyt) by RES1N is licensed under Creative Commons Attribution 4.0. Sketchfab API metadata for UID 6b4d1393bd7c437eb6fc37bf937d96b2 confirms creator and CC Attribution license.',
      modifications:
        'The repository’s license file notes that the model has been modified for use in the supercar3d project (format/packaging). APEX GARAGE renders the GLB as downloaded.',
      attributionLine: '“Bmw m4 competition” (https://skfb.ly/pANyt) by RES1N, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.',
      ...CC_BY_4,
    },
    viewer: {
      rotation: [0, 0, 0],
      interiorAvailable: false,
      finishNote: 'Sao Paulo yellow finish as authored in the verified model.',
    },
    audioKey: 'bmw-m4-competition',
  },

  /* ------------------------------------------------------------------ */
  /*  BMW M3 Competition (G80, 2025)                                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'bmw-m3-g80',
    slug: 'bmw-m3-competition-g80',
    brandId: 'bmw',
    name: 'M3 Competition (G80)',
    fullName: 'BMW M3 Competition (G80, 2025)',
    year: 2025,
    modelYears: '2021–present (G80; 2025 model year shown)',
    productionStatus: 'In production',
    category: 'Performance saloon',
    bodyStyle: 'Saloon (4-door, 5 seats)',
    engineSummary: '3.0 L twin-turbo inline-six',
    drivetrainSummary: 'Front-engine, M xDrive all-wheel drive',
    tagline: 'Four doors, five seats and 530 PS: the everyday M3 with M xDrive traction.',
    summary:
      'The G80 M3 Competition adds two rear doors and M xDrive all-wheel drive to the S58 twin-turbo inline-six formula. Upgraded for 2025 to 530 PS and a 0–100 km/h time of 3.5 seconds, it is a supercar-quick saloon that still seats five.',
    overview: [
      'The sixth-generation M3 (G80) arrived in 2020 with the same S58 3.0-litre twin-turbo inline-six as the M4. In 2025 Competition form with M xDrive, the upgraded engine produces 530 PS (390 kW) at 6,250 rpm and 650 Nm from 2,750 to 5,730 rpm, sending power through an eight-speed M Steptronic automatic.',
      'M xDrive can decouple the front axle entirely in 2WD mode with DSC switched off, while the Active M Differential manages the rear axle. The 2025 model year also brought redesigned headlights, new forged alloy wheels and the BMW Curved Display with Operating System 8.5; the more powerful M xDrive sedan reaches 200 km/h from rest in 11.8 seconds.',
    ],
    highlights: [
      '530 PS (390 kW) and 650 Nm from the S58 twin-turbo inline-six',
      'M xDrive all-wheel drive with a selectable 2WD mode',
      '0–100 km/h in 3.5 s and 0–200 km/h in 11.8 s; 250 km/h limited (290 km/h with M Driver’s Package)',
      'Four doors and five seats — supercar pace with saloon practicality',
    ],
    finish: { name: 'Dark grey with M stripes (baked finish)', hex: '#40454c' },
    accent: '#9aa6b5',
    price: { amount: 85300, currency: 'USD', note: 'US MSRP for the 2025 M3 Competition with M xDrive sedan, excluding $1,175 destination and handling and options.' },
    metrics: {
      powerPs: 530,
      powerKw: 390,
      torqueNm: 650,
      zeroTo100: 3.5,
      zeroTo200: 11.8,
      topSpeedKph: 250,
      topSpeedNote: 'Electronically limited to 250 km/h; 290 km/h with the M Driver’s Package',
      weightKg: 1780,
      weightBasis: 'DIN kerb weight',
      displacementCc: 2993,
      cylinders: 6,
      seats: 5,
      doors: 4,
      modelYear: 2025,
    },
    specifications: [
      section('engine', 'Engine', [
        spec('Engine type', '3.0 L twin-turbocharged inline-six (BMW S58)', { sourceId: 'bmw-official' }),
        spec('Displacement', '2,993 cc', { sourceId: 'bmw-wiki' }),
        spec('Max power', '530 PS (390 kW) @ 6,250 rpm', { sourceId: 'bmw-official' }),
        spec('Max torque', '650 Nm @ 2,750–5,730 rpm', { sourceId: 'bmw-official' }),
        spec('Specific output', '177 PS/L'),
        spec('Redline', '7,200 rpm'),
        spec('Compression ratio', '9.3:1'),
        spec('Hybrid assistance', 'None'),
      ]),
      section('performance', 'Performance', [
        spec('0–100 km/h', '3.5 s (manufacturer figure, M xDrive)', { sourceId: 'bmw-official' }),
        spec('0–200 km/h', '11.8 s', { sourceId: 'bmw-official' }),
        spec('Top speed', '250 km/h (limited); 290 km/h with M Driver’s Package', { sourceId: 'bmw-official' }),
        spec('Power-to-weight', '298 PS/t (DIN kerb)'),
      ]),
      section('chassis', 'Chassis & drivetrain', [
        spec('Layout', 'Front engine, M xDrive all-wheel drive', { sourceId: 'bmw-official' }),
        spec('Gearbox', '8-speed M Steptronic automatic with Drivelogic', { sourceId: 'bmw-wiki' }),
        spec('Drive modes', '4WD, 4WD Sport and 2WD (with DSC off)'),
        spec('Differential', 'Active M Differential on the rear axle'),
        spec('Suspension', 'Adaptive M suspension with electronically controlled dampers'),
        spec('Brakes', 'M Compound brakes; M Carbon ceramic brakes optional'),
      ]),
      section('dimensions', 'Dimensions & weight', [
        spec('Length', '4,794 mm', { sourceId: 'bmw-official' }),
        spec('Width', '1,903 mm', { sourceId: 'bmw-official' }),
        spec('Height', '1,437 mm', { sourceId: 'bmw-official' }),
        spec('Wheelbase', '2,857 mm', { sourceId: 'bmw-official' }),
        spec('Kerb weight (DIN)', '1,780 kg', { sourceId: 'bmw-wiki' }),
        spec('Seats', '5'),
        spec('Doors', '4'),
        spec('Boot capacity', '480 L', { sourceId: 'bmw-official' }),
      ]),
      section('ownership', 'Production & ownership', [
        spec('Production years', '2021–present (G80)', { sourceId: 'bmw-wiki' }),
        spec('Units built', null),
        spec('Combined fuel consumption', null, 'WLTP/EPA figures vary by market, wheel and option specification.'),
        spec('CO₂ emissions', null),
        spec('Price when new', '$85,300 (US MSRP for the 2025 M3 Competition with M xDrive, excluding $1,175 destination and handling)', { sourceId: 'bmw-usa' }),
      ]),
    ],
    sources: [
      S.official('bmw-official', 'BMW Group PressClub — “The new BMW M3 Sedan, the new BMW M3 Touring” (28 May 2024)', 'https://newsroom.bmwgroup.com/global/the-new-bmw-m3-sedan-the-new-bmw-m3-touring'),
      S.usa('bmw-usa', 'BMW Group PressClub USA — “The New 2025 BMW M3” (US pricing and specifications)', 'https://www.press.bmwgroup.com/usa/article/detail/T0442408EN_US/the-new-2025-bmw-m3'),
      S.wiki('bmw-wiki', 'BMW M3 — Wikipedia', 'https://en.wikipedia.org/wiki/BMW_M3'),
      S.vpic(2025),
    ],
    components: [
      component(
        'engine',
        '3.0-litre twin-turbo inline-six (S58)',
        'S58 inline-six',
        'Powertrain',
        { anchor: [0, 0.9, 1.16] },
        'The upgraded S58 twin-turbo inline-six delivers 530 PS at 6,250 rpm and 650 Nm from 2,750 to 5,730 rpm, with M-specific cooling and oil supply for sustained track use.',
        [
          ['Configuration', 'Inline-six, twin-turbo'],
          ['Displacement', '2,993 cc'],
          ['Max power', '530 PS (390 kW) @ 6,250 rpm'],
          ['Max torque', '650 Nm @ 2,750–5,730 rpm'],
          ['Compression ratio', '9.3:1'],
        ],
        ['bmw-official', 'bmw-wiki']
      ),
      component(
        'grille',
        'Vertical kidney grille',
        'Kidney grille',
        'Design',
        { anchor: [0.3, 0.64, 2.24] },
        'The G80 M3’s large vertical kidney grille feeds the cooling pack and is framed by slim headlights; the bonnet carries M-specific power domes.',
        [
          ['Design', 'Vertical twin-kidney grille with horizontal bars'],
          ['Function', 'Engine, brake and charge-air cooling'],
        ],
        ['bmw-official']
      ),
      component(
        'xdrive',
        'M xDrive & 8-speed M Steptronic',
        'M xDrive',
        'Powertrain',
        { anchor: [0.3, 0.52, -1.4] },
        'M xDrive distributes torque between both axles through a transfer case with an electronically controlled multi-plate clutch, while the Active M Differential manages the rear axle. With DSC off, 2WD mode disconnects the front axle entirely.',
        [
          ['Gears', '8 + reverse (M Steptronic with Drivelogic)'],
          ['Drive', 'M xDrive all-wheel drive; 2WD mode available'],
          ['Rear differential', 'Active M Differential'],
        ],
        ['bmw-official', 'bmw-wiki']
      ),
      component(
        'chassis',
        'M chassis, wheels & brakes',
        'Chassis & brakes',
        'Chassis',
        { anchor: [0.97, 0.4, 1.42] },
        'Stiffened body mounts, adaptive M dampers and compound brakes make the M3 Competition as capable on a circuit as it is comfortable on a motorway. Wheels are staggered 19 inches front and 20 inches rear.',
        [
          ['Front wheels', '19-inch M light alloy'],
          ['Rear wheels', '20-inch M light alloy'],
          ['Brakes', 'M Compound; M Carbon ceramic optional'],
          ['Suspension', 'Adaptive M suspension'],
        ],
        ['bmw-official']
      ),
      component(
        'cockpit',
        'Four-door M cockpit',
        'Cockpit',
        'Interior',
        { anchor: [0.3, 0.94, -0.22] },
        'Five seats and four doors make this the practical M3, with M sport seats up front and a driver-focused BMW Curved Display running Operating System 8.5. The verified 3D model contains interior geometry, but no interior camera view has been calibrated for it.',
        [
          ['Seating', '5'],
          ['Doors', '4'],
          ['Interior 3D view', 'Not calibrated for this model'],
        ],
        ['bmw-official']
      ),
      component(
        'exhaust',
        'Quad exhaust & M Sport system',
        'Exhaust',
        'Powertrain',
        { anchor: [0.47, 0.3, -2.27] },
        'Two exhaust outlets exit on each side of the rear diffuser, with flap control shaping the inline-six soundtrack. The recording on this page features a FiExhaust cat-back system — see the audio disclosure.',
        [
          ['Outlets', 'Quad, two per side'],
          ['Recording fitment', 'FiExhaust cat-back system (source title)'],
        ],
        ['bmw-official']
      ),
    ],
    modelAsset: {
      glb: 'bmw-m3-g80.glb',
      title: 'BMW M3 G80 2025',
      creator: 'Drifter Models',
      sourcePlatform: 'Sketchfab — distributed via supercar3d/supercar_3D_asssets',
      sourcePage: 'https://sketchfab.com/models/bb30c32dc0624ca89bd865aed5214ca3',
      shortUrl: 'https://skfb.ly/pDFVX',
      repoUrl: REPO,
      downloadUrl: `${RAW}basic/bmw/m3/m3.glb`,
      licenseEvidence:
        'Repository license.txt: “BMW M3 G80 2025” (https://skfb.ly/pDFVX) by Drifter Models is licensed under Creative Commons Attribution 4.0. Sketchfab API metadata for UID bb30c32dc0624ca89bd865aed5214ca3 confirms creator and CC Attribution license.',
      modifications:
        'The repository’s license file notes that the model has been modified for use in the supercar3d project (format/packaging). APEX GARAGE renders the GLB as downloaded.',
      attributionLine: '“BMW M3 G80 2025” (https://skfb.ly/pDFVX) by Drifter Models, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.',
      ...CC_BY_4,
    },
    viewer: {
      rotation: [0, 0, 0],
      interiorAvailable: false,
      finishNote: 'Dark grey finish with M stripes as authored in the verified model.',
    },
    audioKey: 'bmw-m3-g80',
  },
];
