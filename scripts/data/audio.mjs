/**
 * Audio licensing metadata. Every recording is vehicle-specific and CC BY 3.0
 * (attribution required, commercial use permitted, no non-commercial clause).
 * Source pages were verified on Wikimedia Commons on 2026-12-16; the six
 * cues per car are excerpts generated with ffmpeg (see AUDIO_CREDITS.md).
 */

export const CUE_ORDER = [
  { id: 'start', label: 'Start engine', description: 'Start-up excerpt' },
  { id: 'idle', label: 'Idle', description: 'Low-load idle excerpt' },
  { id: 'rev', label: 'Rev engine', description: 'Stationary rev excerpt' },
  { id: 'acceleration', label: 'Acceleration', description: 'On-load acceleration excerpt' },
  { id: 'exhaust', label: 'Exhaust', description: 'Exhaust / overrun excerpt' },
  { id: 'racing', label: 'Racing sound', description: 'Sustained high-rpm excerpt' },
];

export const UNAVAILABLE_MESSAGE = 'Authentic recording currently unavailable.';

export const RECORDINGS = {
  'ferrari-458-italia': {
    key: 'ferrari458',
    title: 'Ferrari 458 Italia with Valvetronic exhaust - engine and exhaust sound',
    performer: 'FiExhaust (YouTube)',
    sourcePage:
      'https://commons.wikimedia.org/wiki/File:Ferrari_458_Italia_with_Valvetronic_exhaust_-_engine_and_exhaust_sound_(YouTube_Wp-jyaRhL4E).opus',
    originalUrl: 'https://www.youtube.com/watch?v=Wp-jyaRhL4E',
    sourceFile: 'Ferrari_458_Italia_with_Valvetronic_exhaust_-_engine_and_exhaust_sound_(YouTube_Wp-jyaRhL4E).opus',
    durationSeconds: 120.0,
    modificationNote:
      'Recorded on a 458 Italia fitted with an aftermarket FiExhaust Valvetronic exhaust. Six short excerpts were trimmed, faded and loudness-normalised (-16 LUFS); no pitch correction, synthesis or engine simulation was applied.',
  },
  'lamborghini-aventador': {
    key: 'aventador',
    title: 'Lamborghini Aventador - engine and exhaust sound',
    performer: 'Super Cars for you (YouTube)',
    sourcePage:
      'https://commons.wikimedia.org/wiki/File:Lamborghini_Aventador_-_engine_and_exhaust_sound_(YouTube_oMKxhIcSmZs).opus',
    originalUrl: 'https://www.youtube.com/watch?v=oMKxhIcSmZs',
    sourceFile: 'Lamborghini_Aventador_-_engine_and_exhaust_sound_(YouTube_oMKxhIcSmZs).opus',
    durationSeconds: 600.0,
    modificationNote:
      'Vehicle-specific Aventador recording (start-up, revving, acceleration). Six short excerpts were trimmed, faded and loudness-normalised (-16 LUFS); no pitch correction, synthesis or engine simulation was applied.',
  },
  'lamborghini-temerario': {
    key: 'temerario',
    title: 'Lamborghini Temerario - engine and exhaust sound',
    performer: 'NOVITEC (YouTube)',
    sourcePage:
      'https://commons.wikimedia.org/wiki/File:Lamborghini_Temerario_-_engine_and_exhaust_sound_(YouTube_qfVsWkJnOJg).opus',
    originalUrl: 'https://www.youtube.com/watch?v=qfVsWkJnOJg',
    sourceFile: 'Lamborghini_Temerario_-_engine_and_exhaust_sound_(YouTube_qfVsWkJnOJg).opus',
    durationSeconds: 301.8,
    modificationNote:
      'Recorded on a Lamborghini Temerario equipped with NOVITEC sport catalysts and exhaust system, as stated in the source video title. Six short excerpts were trimmed, faded and loudness-normalised (-16 LUFS); no pitch correction or synthesis was applied.',
  },
  'mclaren-570s': {
    key: 'mclaren570s',
    title: 'McLaren 570S - engine and exhaust sound',
    performer: 'FiExhaust (YouTube)',
    sourcePage:
      'https://commons.wikimedia.org/wiki/File:McLaren_570S_-_engine_and_exhaust_sound_(YouTube_OZhcN7hCVtw).opus',
    originalUrl: 'https://www.youtube.com/watch?v=OZhcN7hCVtw',
    sourceFile: 'McLaren_570S_-_engine_and_exhaust_sound_(YouTube_OZhcN7hCVtw).opus',
    durationSeconds: 49.0,
    modificationNote:
      'Recorded on a McLaren 570S with a full catless FiExhaust system and tuning, as stated in the source video title. Six short excerpts were trimmed, faded and loudness-normalised (-16 LUFS); no pitch correction or synthesis was applied.',
  },
  'bmw-m4-competition': {
    key: 'bmwm4',
    title: 'BMW M4 Competition - engine and exhaust sound',
    performer: 'LA VLOGS (YouTube)',
    sourcePage:
      'https://commons.wikimedia.org/wiki/File:BMW_M4_Competition_-_engine_and_exhaust_sound_(YouTube_cURoZmhp53c).opus',
    originalUrl: 'https://www.youtube.com/watch?v=cURoZmhp53c',
    sourceFile: 'BMW_M4_Competition_-_engine_and_exhaust_sound_(YouTube_cURoZmhp53c).opus',
    durationSeconds: 43.0,
    modificationNote:
      'Vehicle-specific M4 Competition recording. Six short excerpts were trimmed, faded and loudness-normalised (-16 LUFS); no pitch correction, synthesis or engine simulation was applied.',
  },
  'bmw-m3-g80': {
    key: 'bmwm3',
    title: 'BMW M3 (G80) Competition with Fi Exhaust - engine and exhaust sound',
    performer: 'FiExhaust (YouTube)',
    sourcePage:
      'https://commons.wikimedia.org/wiki/File:BMW_M3_(G80)_Competition_with_Fi_Exhaust_-_engine_and_exhaust_sound_(YouTube_qv_a5bJeFPg).opus',
    originalUrl: 'https://www.youtube.com/watch?v=qv_a5bJeFPg',
    sourceFile: 'BMW_M3_(G80)_Competition_with_Fi_Exhaust_-_engine_and_exhaust_sound_(YouTube_qv_a5bJeFPg).opus',
    durationSeconds: 80.7,
    modificationNote:
      'Recorded on a BMW M3 (G80) Competition with a FiExhaust cat-back system, as stated in the source video title. Six short excerpts were trimmed, faded and loudness-normalised (-16 LUFS); no pitch correction or synthesis was applied.',
  },
};

export const UNAVAILABLE_REASONS = {
  'ferrari-sf90-xx': 'No vehicle-specific SF90 XX Stradale recording with a verified, commercially compatible license was located as of 2026-12-16.',
  'ferrari-12cilindri': 'No vehicle-specific 12Cilindri recording with a verified, commercially compatible license was located as of 2026-12-16.',
  'mclaren-artura': 'No vehicle-specific Artura recording with a verified, commercially compatible license was located as of 2026-12-16.',
};
