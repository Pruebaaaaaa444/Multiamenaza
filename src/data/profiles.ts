import type {
  AuditRule,
  CoordinatePreset,
  CountryCode,
  CountryProfile,
  QuakeEvent,
  SampleType,
  SatelliteGroup,
  SatelliteOrbitRaw,
  ScopeMode,
  TimeWindowDays,
  VolcanoEvent,
} from '../types/hydron';

export const COUNTRY_PROFILES: Record<CountryCode, CountryProfile> = {
  CO: {
    code: 'CO',
    name: 'Colombia (ANE · UNGRD · SGC)',
    agency: 'UNGRD / Servicio Geológico Colombiano / Defensa Civil / Armada / FAC',
    narrow: 'Banda Corta: 406.025 MHz SAR · VHF 156.8 MHz · HF 7.060 MHz',
    wide: 'Banda Ancha: 700 MHz · 2.4 GHz · 3.5 GHz (5G) · 6 GHz (Wi-Fi 6E)',
    freqBase: 3500,
    sarTierra: 'UNGRD / Defensa Civil / Bomberos · VHF 156.8 MHz · HF 7.060 MHz · Ref. 45 Hz',
    sarAgua: 'Armada / DIMAR · EPIRB 406.025 MHz · Canal 16 Marino (156.8 MHz) · Ref. 12 kHz',
    sarAire: 'Fuerza Aeroespacial / Patrulla Aérea · SARSAT 406.025 MHz · Emergencia 121.5 MHz',
  },
  CL: {
    code: 'CL',
    name: 'Chile (SUBTEL · SENAPRED · SHOA)',
    agency: 'SENAPRED / SHOA (Tsunamis) / Centro Sismológico Nacional',
    narrow: 'Banda Corta: 406 MHz EPIRB · VHF Canal 16 · HF Emergencia',
    wide: 'Banda Ancha: SAE 700 MHz · 3.5 GHz · 26 GHz',
    freqBase: 3600,
    sarTierra: 'SENAPRED / Bomberos de Chile · VHF Emergencia · HF Red Nacional',
    sarAgua: 'SHOA / Armada de Chile · Alerta Tsunami · EPIRB 406 MHz / Canal 16',
    sarAire: 'FACH SAR · Balizas 406 MHz / 121.5 MHz',
  },
  MX: {
    code: 'MX',
    name: 'México (IFT · CNPC · SSN)',
    agency: 'Coordinación Nacional de Protección Civil / CENAPRED / SEMAR',
    narrow: 'Banda Corta: 406 MHz · VHF 156.8 MHz · Banda Ciudadana Canal 9',
    wide: 'Banda Ancha: Red Compartida 700 MHz · 2.4 / 5 / 6 GHz',
    freqBase: 3400,
    sarTierra: 'Protección Civil / Cruz Roja · Banda Ciudadana Canal 9 / VHF',
    sarAgua: 'SEMAR / Capitanías de Puerto · 406 MHz / VHF Marino',
    sarAire: 'SAR Aeronáutico · 121.5 / 406 MHz',
  },
  US: {
    code: 'US',
    name: 'Estados Unidos (FCC · FEMA · USCG)',
    agency: 'FEMA / NOAA Tsunami Warning Center / USGS',
    narrow: 'Banda Corta: 121.5 / 406 MHz SARSAT · NOAA 162.550 MHz',
    wide: 'Banda Ancha: FirstNet Band 14 · CBRS 3.55 GHz · Wi-Fi 6E',
    freqBase: 5800,
    sarTierra: 'FEMA USAR · FirstNet Band 14 (700 MHz) · VHF',
    sarAgua: 'USCG / NOAA Tsunami Center · 406 MHz / 162.550 MHz',
    sarAire: 'Civil Air Patrol / AFRCC · 121.5 / 406 MHz',
  },
  JP: {
    code: 'JP',
    name: 'Japón (MIC · JMA · Guardia Costera)',
    agency: 'Agencia Meteorológica de Japón (JMA) / FDMA',
    narrow: 'Banda Corta: 406 MHz · Radio Desastres 60/260 MHz',
    wide: 'Banda Ancha: J-Alert · 4.7 GHz (5G) · 6 GHz',
    freqBase: 4700,
    sarTierra: 'FDMA / Equipos USAR · Radio Desastres 60/260 MHz',
    sarAgua: 'Guardia Costera de Japón · J-Alert Tsunami · 406 MHz',
    sarAire: 'JASDF Rescue · SARSAT 406 MHz',
  },
  GLOBAL: {
    code: 'GLOBAL',
    name: 'Global (UIT / Cospas-Sarsat 406 MHz)',
    agency: 'Organismos Internacionales de Socorro / OCHA',
    narrow: 'Banda Corta: 406 MHz Cospas-Sarsat · HF/VHF Universal',
    wide: 'Banda Ancha: 2.4 GHz / 5 GHz / 6 GHz Multibanda',
    freqBase: 5200,
    sarTierra: 'INSARAG / Cruz Roja Internacional · HF/VHF Universal',
    sarAgua: 'Cospas-Sarsat 406.025 MHz · GMDSS Canal 16',
    sarAire: 'OACI / SAR Aéreo Internacional · 121.5 / 406 MHz',
  },
};

export const EMERGENCY_PHONES: Record<CountryCode, { number: string; label: string }> = {
  CO: { number: '123', label: 'Colombia · Línea Única de Emergencias (123)' },
  CL: { number: '131', label: 'Chile · SAMU / Emergencias (131)' },
  MX: { number: '911', label: 'México · Emergencias Nacional (911)' },
  US: { number: '911', label: 'EE. UU. · Emergency Services (911)' },
  JP: { number: '119', label: 'Japón · Bomberos / Ambulancia (119)' },
  GLOBAL: { number: '112', label: 'Global · Emergencias Internacional (112)' },
};

export const COORDINATE_PRESETS: CoordinatePreset[] = [
  {
    id: 'cali',
    label: 'Cali (Valle)',
    country: 'CO',
    lat: 3.412917,
    lon: -76.527135,
    note: 'Nodo central andino',
  },
  {
    id: 'buenaventura',
    label: 'Buenaventura (Costa)',
    country: 'CO',
    lat: 3.8801,
    lon: -77.0312,
    note: 'Pacífico · mareas',
  },
  {
    id: 'valparaiso',
    label: 'Valparaíso',
    country: 'CL',
    lat: -33.0472,
    lon: -71.6127,
    note: 'Subducción costera',
  },
  {
    id: 'cdmx',
    label: 'Ciudad de México',
    country: 'MX',
    lat: 19.4326,
    lon: -99.1332,
    note: 'Eje neovolcánico',
  },
  {
    id: 'tokyo',
    label: 'Tokio (Bahía)',
    country: 'JP',
    lat: 35.6762,
    lon: 139.6503,
    note: 'Cinturón del Pacífico',
  },
];

export const SATELLITE_GROUPS: Array<{ id: SatelliteGroup; label: string }> = [
  { id: 'weather', label: 'Meteorológicos (NOAA / GOES)' },
  { id: 'stations', label: 'Estaciones Espaciales (ISS / CSS)' },
  { id: 'resource', label: 'Observación Terrestre (Landsat / Sentinel)' },
];

export const CONCEPTUAL_SATELLITES: Record<SatelliteGroup, SatelliteOrbitRaw[]> = {
  weather: [
    { OBJECT_NAME: 'NOAA 19', NORAD_CAT_ID: 33591, INCLINATION: 99.1, RA_OF_ASC_NODE: 45, MEAN_MOTION: 14.12, MEAN_ANOMALY: 20 },
    { OBJECT_NAME: 'NOAA 20 (JPSS-1)', NORAD_CAT_ID: 43013, INCLINATION: 98.7, RA_OF_ASC_NODE: 112, MEAN_MOTION: 14.19, MEAN_ANOMALY: 85 },
    { OBJECT_NAME: 'GOES 16', NORAD_CAT_ID: 41866, INCLINATION: 0.04, RA_OF_ASC_NODE: 285, MEAN_MOTION: 1.002, MEAN_ANOMALY: 140 },
    { OBJECT_NAME: 'METOP-B', NORAD_CAT_ID: 38771, INCLINATION: 98.7, RA_OF_ASC_NODE: 195, MEAN_MOTION: 14.21, MEAN_ANOMALY: 210 },
    { OBJECT_NAME: 'METEOSAT-11', NORAD_CAT_ID: 40732, INCLINATION: 0.4, RA_OF_ASC_NODE: 0, MEAN_MOTION: 1.002, MEAN_ANOMALY: 300 },
    { OBJECT_NAME: 'SUOMI NPP', NORAD_CAT_ID: 37849, INCLINATION: 98.8, RA_OF_ASC_NODE: 260, MEAN_MOTION: 14.19, MEAN_ANOMALY: 55 },
  ],
  stations: [
    { OBJECT_NAME: 'ISS (ZARYA)', NORAD_CAT_ID: 25544, INCLINATION: 51.64, RA_OF_ASC_NODE: 120, MEAN_MOTION: 15.49, MEAN_ANOMALY: 40 },
    { OBJECT_NAME: 'CSS (TIANHE)', NORAD_CAT_ID: 48274, INCLINATION: 41.47, RA_OF_ASC_NODE: 210, MEAN_MOTION: 15.61, MEAN_ANOMALY: 155 },
  ],
  resource: [
    { OBJECT_NAME: 'LANDSAT 9', NORAD_CAT_ID: 49260, INCLINATION: 98.2, RA_OF_ASC_NODE: 75, MEAN_MOTION: 14.57, MEAN_ANOMALY: 10 },
    { OBJECT_NAME: 'SENTINEL-2A', NORAD_CAT_ID: 40697, INCLINATION: 98.5, RA_OF_ASC_NODE: 165, MEAN_MOTION: 14.3, MEAN_ANOMALY: 130 },
    { OBJECT_NAME: 'TERRA', NORAD_CAT_ID: 25994, INCLINATION: 98.2, RA_OF_ASC_NODE: 245, MEAN_MOTION: 14.57, MEAN_ANOMALY: 220 },
    { OBJECT_NAME: 'AQUA', NORAD_CAT_ID: 27424, INCLINATION: 98.2, RA_OF_ASC_NODE: 310, MEAN_MOTION: 14.57, MEAN_ANOMALY: 295 },
  ],
};

export const TIME_WINDOWS: Array<{ days: TimeWindowDays; label: string }> = [
  { days: 365, label: '1 Año' },
  { days: 180, label: '6 Meses' },
  { days: 90, label: '3 Meses' },
  { days: 30, label: '1 Mes' },
  { days: 15, label: '15 Días' },
  { days: 2, label: 'Actual (48h)' },
];

export const CODE_SAMPLES: Record<SampleType, string> = {
  HTML: `<html>
<head>
  <script src="http://ejemplo.com/telemetria.js"></script>
</head>
<body>
  <form action="http://ejemplo.com/registro">
    <input type="text" name="nodo" id="n1" />
    <button onclick="enviar()">Reportar</button>
  </form>
</body>
</html>`,
  JS: `const payload = location.hash.slice(1);
document.getElementById("visor").innerHTML = payload;
// Patrón inseguro aislado en simulación local:
eval("console.log(" + payload + ")");
// Opcodes y arreglos tipados preservados (Bucle Positivo):
const trama5D = new Uint16Array([0xC018, 0x9090, 0xA016]);
const hydronSync = new Uint8Array([0x01, 0x45, 0xC3]);`,
  ASM: `; Núcleo de máquina legítimo (Bucle Positivo - HYDRON)
SECTION .text
global _start
_start:
  MOV EAX, 0xC018   ; Portadora simbólica 5D
  XOR EBX, EBX      ; Reinicio de registro
  ADD EAX, 0x002D   ; +45 Hz referencia TIERRA
  NOP               ; 0x90 válido
  RET               ; 0xC3 válido`,
};

export const VALID_MACHINE_REGEX =
  /\b(MOV|ADD|SUB|XOR|AND|OR|NOP|RET|JMP|CALL|PUSH|POP|0x90|0xC3|0xC018|0xA016|Uint8Array|Uint16Array|bytes\.fromhex)\b/gi;

export const AUDIT_RULES: AuditRule[] = [
  {
    id: 'CRK-01',
    sev: 'CRÍTICO',
    type: 'CRACKER',
    title: 'Ejecución dinámica arbitraria (eval / Function / SQL)',
    regex: /\b(eval\s*\(|new\s+Function\b|shell\s*=\s*True|DROP\s+TABLE\b)/gi,
    fix: 'Aislado por bucle positivo; reemplazar por JSON.parse() o consultas parametrizadas.',
  },
  {
    id: 'CFG-02',
    sev: 'ALTO',
    type: 'CONFIG',
    title: 'Transporte HTTP sin cifrar o inyección DOM (.innerHTML)',
    regex: /(http:\/\/|\.innerHTML\s*=)/gi,
    fix: 'Migrar enlaces a HTTPS y sustituir .innerHTML por .textContent.',
  },
];

export function buildConceptualQuakes(
  scope: ScopeMode,
  centerLat: number,
  centerLon: number,
  days: TimeWindowDays,
  minMag: number,
): QuakeEvent[] {
  const now = Date.now();
  const maxHours = days * 24;

  if (scope === 'GLOBAL') {
    const globalSeeds = [
      { h: 3, lat: 36.2, lon: 141.1, mag: 5.4, depth: 42.0, place: 'Fosa de Japón · Simulación Global' },
      { h: 8, lat: -22.4, lon: -68.9, mag: 4.9, depth: 118.5, place: 'Andes de Chile / Bolivia · Simulación Global' },
      { h: 15, lat: -6.3, lon: 130.4, mag: 5.7, depth: 148.2, place: 'Mar de Banda, Indonesia · Simulación Global' },
      { h: 22, lat: 17.8, lon: -101.6, mag: 4.5, depth: 24.0, place: 'Costa de Guerrero, México · Simulación Global' },
      { h: 31, lat: 52.1, lon: -174.3, mag: 5.1, depth: 35.4, place: 'Islas Aleutianas, Alaska · Simulación Global' },
      { h: 42, lat: 4.1, lon: -76.2, mag: 4.4, depth: 132.0, place: 'Andes Occidentales, Colombia · Simulación Global' },
      { h: 58, lat: 38.4, lon: 22.1, mag: 4.3, depth: 14.5, place: 'Arco Helénico, Grecia · Simulación Global' },
      { h: 74, lat: -17.9, lon: -178.1, mag: 5.2, depth: 540.0, place: 'Región Fiyi (Foco Profundo) · Simulación Global' },
      { h: 96, lat: 61.3, lon: -149.8, mag: 4.6, depth: 48.0, place: 'Sur de Alaska · Simulación Global' },
      { h: 120, lat: -36.5, lon: -73.2, mag: 5.0, depth: 28.0, place: 'Bio-Bio, Chile · Simulación Global' },
      { h: 165, lat: 24.1, lon: 122.4, mag: 4.8, depth: 32.0, place: 'Costa de Taiwán · Simulación Global' },
      { h: 210, lat: -41.2, lon: 174.1, mag: 4.2, depth: 56.0, place: 'Estrecho de Cook, Nueva Zelanda · Simulación Global' },
    ];

    return globalSeeds
      .filter((o) => o.h <= maxHours && o.mag >= minMag)
      .map((o, idx) => ({
        id: `hydron-global-${idx + 1}`,
        mag: o.mag,
        place: o.place,
        time: now - o.h * 3600 * 1000,
        depthKm: o.depth,
        lat: o.lat,
        lon: o.lon,
        tsunami: o.mag >= 5.5 && o.depth < 50 ? 1 : 0,
      }));
  }

  const regionalOffsets = [
    { h: 5, dLat: 0.42, dLon: 0.18, mag: 4.3, depth: 118.4, place: 'Sector Cordillera Central · Simulación Local' },
    { h: 14, dLat: -0.28, dLon: -0.54, mag: 3.6, depth: 36.2, place: 'Cuenca Pacífica Cercana · Simulación Local' },
    { h: 29, dLat: 0.78, dLon: -0.31, mag: 3.1, depth: 82.0, place: 'Falla Occidental Norte · Simulación Local' },
    { h: 52, dLat: -0.65, dLon: 0.44, mag: 4.8, depth: 320.0, place: 'Nido Sísmico Profundo · Simulación Local' },
    { h: 78, dLat: 0.19, dLon: -0.88, mag: 2.9, depth: 22.5, place: 'Plataforma Costera · Simulación Local' },
    { h: 120, dLat: 1.12, dLon: 0.62, mag: 3.9, depth: 95.3, place: 'Valle Interandino · Simulación Local' },
  ];

  return regionalOffsets
    .filter((o) => o.h <= maxHours && o.mag >= minMag)
    .map((o, idx) => ({
      id: `hydron-reg-${idx + 1}`,
      mag: o.mag,
      place: o.place,
      time: now - o.h * 3600 * 1000,
      depthKm: o.depth,
      lat: Number((centerLat + o.dLat).toFixed(4)),
      lon: Number((centerLon + o.dLon).toFixed(4)),
      tsunami: o.mag >= 5.0 && o.depth < 40 ? 1 : 0,
    }));
}

export const CONCEPTUAL_EONET_FALLBACK: VolcanoEvent[] = [
  {
    id: 'hydron-volc-1',
    title: 'Simulación Local · Volcán Nevado del Ruiz',
    category: 'Volcanoes',
    categoryId: 'volcanoes',
    date: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
    lat: 4.892,
    lon: -75.324,
  },
  {
    id: 'hydron-volc-2',
    title: 'Simulación Local · Volcán Sakurajima',
    category: 'Volcanoes',
    categoryId: 'volcanoes',
    date: new Date(Date.now() - 3600 * 1000 * 28).toISOString(),
    lat: 31.585,
    lon: 130.657,
  },
  {
    id: 'hydron-cycl-1',
    title: 'Simulación Local · Ciclón Tropical Pacífico Occidental',
    category: 'Severe Storms',
    categoryId: 'severeStorms',
    date: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
    lat: 16.4,
    lon: 134.8,
  },
  {
    id: 'hydron-land-1',
    title: 'Simulación Local · Desplazamiento de Ladera Andina',
    category: 'Landslides',
    categoryId: 'landslides',
    date: new Date(Date.now() - 3600 * 1000 * 19).toISOString(),
    lat: 5.12,
    lon: -75.54,
  },
];
