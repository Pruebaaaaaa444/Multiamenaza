import type { BasinKey, GeotechBasin } from '../types/hydron';

export const GLOBAL_BASINS: Record<BasinKey, GeotechBasin> = {
  CALI: {
    key: 'CALI',
    name: 'Cali, Colombia (Comuna 17 / Río Cauca 1950)',
    country: 'CO',
    iptvCode: 'co',
    center: [3.418, -76.512],
    zoom: 12,
    vs30: 165,
    baseLiqScore: 84,
    hist1950:
      'Cartografía 1950: Antiguos madreviejas, lagunas de El Pondaje y Charco Azul, humedales y llanura de inundación del río Cauca antes de la expansión urbana oriental.',
    modern2026:
      'Microzonificación Actual: Depósitos finos saturados (arenas limosas y arcillas blandas) con nivel freático superficial (1–3 m). Alto potencial de licuación y amplificación sísmica.',
    softZonePolygon: [
      [3.485, -76.495],
      [3.475, -76.475],
      [3.39, -76.47],
      [3.35, -76.495],
      [3.385, -76.518],
      [3.445, -76.512],
    ],
    vulnerableRoute: [
      [3.455, -76.485],
      [3.42, -76.488],
      [3.38, -76.49],
    ],
    firmRoute: [
      [3.4129, -76.5271],
      [3.425, -76.542],
      [3.395, -76.538],
      [3.37, -76.525],
    ],
    stagingPoint: [3.425, -76.542],
    stagingNote:
      'Corredor Oeste (Piedemonte Calle 5ª / Av. Roosevelt — Vs30 > 380 m/s): Evita asentamientos en el oriente.',
    guidance:
      'Desplazarse hacia el corredor occidental (Piedemonte / Calle 5ª / Av. Roosevelt / Sector Siloé-Cerro Cristales en suelo consolidado Vs30 > 380 m/s). Evitar puentes y vías paralelas al río Cauca o antiguos meandros de Comuna 17 y Agua Blanca.',
  },
  CDMX: {
    key: 'CDMX',
    name: 'Ciudad de México (Antiguo Lago de Texcoco)',
    country: 'MX',
    iptvCode: 'mx',
    center: [19.4326, -99.1332],
    zoom: 11,
    vs30: 110,
    baseLiqScore: 92,
    hist1950:
      'Cartografía 1950: Lecho del antiguo lago de Texcoco y Xochimilco con arcillas altamente compresibles y alto contenido de agua.',
    modern2026:
      'Zonificación Sísmica: Zona III (Lago) con subsidencia continua y elevada amplificación espectral.',
    softZonePolygon: [
      [19.49, -99.15],
      [19.48, -99.04],
      [19.36, -99.05],
      [19.37, -99.16],
    ],
    vulnerableRoute: [
      [19.47, -99.1],
      [19.42, -99.09],
      [19.38, -99.1],
    ],
    firmRoute: [
      [19.47, -99.2],
      [19.42, -99.21],
      [19.37, -99.19],
    ],
    stagingPoint: [19.42, -99.21],
    stagingNote:
      'Corredor Lomas / Poniente (Zona I Lomas — Suelo firme volcánico).',
    guidance:
      'Dirigirse hacia Zona I Lomas (Poniente: Chapultepec / Santa Fe) sobre suelo firme volcánico y basáltico, evitando la Zona III de arcillas lacustres.',
  },
  SF: {
    key: 'SF',
    name: 'San Francisco, EE. UU. (Marina District & Embarcadero)',
    country: 'US',
    iptvCode: 'us',
    center: [37.795, -122.42],
    zoom: 12,
    vs30: 155,
    baseLiqScore: 86,
    hist1950:
      'Cartografía 1906–1950: Rellenos hidráulicos de arena suelta sobre bahía y marismas (Marina District, South of Market).',
    modern2026:
      'Referencia USGS Licuación: Zonas de licuación severa observadas en Loma Prieta (1989) y vigentes en modelos actuales.',
    softZonePolygon: [
      [37.806, -122.448],
      [37.808, -122.4],
      [37.775, -122.388],
      [37.785, -122.435],
    ],
    vulnerableRoute: [
      [37.804, -122.435],
      [37.795, -122.405],
    ],
    firmRoute: [
      [37.8, -122.445],
      [37.785, -122.44],
      [37.775, -122.42],
    ],
    stagingPoint: [37.785, -122.44],
    stagingNote:
      'Corredor Pacific Heights / Presidio (Roca madre franciscana firme).',
    guidance:
      'Evacuar hacia terreno elevado en Pacific Heights / Presidio sobre basamento rocoso consolidado.',
  },
  TOKYO: {
    key: 'TOKYO',
    name: 'Tokio, Japón (Bahía de Tokio / Koto-ku)',
    country: 'JP',
    iptvCode: 'jp',
    center: [35.665, 139.8],
    zoom: 11,
    vs30: 140,
    baseLiqScore: 89,
    hist1950:
      'Cartografía 1950: Canales del delta Sumida-Arakawa y tierras ganadas a la bahía de Tokio.',
    modern2026:
      'Referencia JMA/MLIT: Susceptibilidad alta a licuación en rellenos costeros (evidenciado en 2011).',
    softZonePolygon: [
      [35.71, 139.79],
      [35.7, 139.88],
      [35.61, 139.85],
      [35.62, 139.76],
    ],
    vulnerableRoute: [
      [35.69, 139.82],
      [35.63, 139.81],
    ],
    firmRoute: [
      [35.7, 139.74],
      [35.66, 139.73],
      [35.63, 139.74],
    ],
    stagingPoint: [35.66, 139.73],
    stagingNote:
      'Meseta de Musashino (Terraza diluvial firme al oeste).',
    guidance:
      'Desplazamiento hacia la meseta diluvial de Musashino al oeste, alejándose de islas artificiales y muelles.',
  },
  CONCEPCION: {
    key: 'CONCEPCION',
    name: 'Concepción, Chile (Cuenca Río Biobío)',
    country: 'CL',
    iptvCode: 'cl',
    center: [-36.827, -73.0503],
    zoom: 12,
    vs30: 170,
    baseLiqScore: 83,
    hist1950:
      'Cartografía 1950: Humedales Rocuant-Andalién y arenas fluviales saturadas del río Biobío.',
    modern2026:
      'Microzonificación Sernageomin: Licuación recurrente en terrazas fluviales y costeras (1960 y 2010).',
    softZonePolygon: [
      [-36.77, -73.11],
      [-36.78, -73.03],
      [-36.85, -73.04],
      [-36.84, -73.12],
    ],
    vulnerableRoute: [
      [-36.79, -73.09],
      [-36.83, -73.07],
    ],
    firmRoute: [
      [-36.79, -73.02],
      [-36.82, -73.01],
      [-36.84, -73.02],
    ],
    stagingPoint: [-36.82, -73.01],
    stagingNote:
      'Cerro Caracol / Batolito Costero (Basamento granítico firme).',
    guidance:
      'Evacuar hacia cotas altas del Cerro Caracol y basamento granítico, evitando terrazas bajas ante posible tsunami.',
  },
  GUAYAQUIL: {
    key: 'GUAYAQUIL',
    name: 'Guayaquil, Ecuador (Estero Salado & Río Guayas)',
    country: 'GLOBAL',
    iptvCode: 'ec',
    center: [-2.1894, -79.8891],
    zoom: 12,
    vs30: 145,
    baseLiqScore: 87,
    hist1950:
      'Cartografía 1950: Ramales del Estero Salado y manglares rellenados en el sur y oeste.',
    modern2026:
      'Mapa Geotécnico: Arcillas blandas marinas y estuarinas con alto potencial de licuación.',
    softZonePolygon: [
      [-2.17, -79.93],
      [-2.18, -79.88],
      [-2.24, -79.88],
      [-2.23, -79.94],
    ],
    vulnerableRoute: [
      [-2.18, -79.91],
      [-2.22, -79.9],
    ],
    firmRoute: [
      [-2.16, -79.92],
      [-2.15, -79.89],
      [-2.17, -79.88],
    ],
    stagingPoint: [-2.15, -79.89],
    stagingNote:
      'Cerro del Carmen / Cordillera Chongón-Colonche (Roca firme).',
    guidance:
      'Dirigirse hacia Cerro del Carmen / Cordillera Chongón-Colonche fuera de los rellenos estuarinos.',
  },
  LIMA: {
    key: 'LIMA',
    name: 'Lima / Callao, Perú (Zona Costera & Rímac)',
    country: 'GLOBAL',
    iptvCode: 'pe',
    center: [-12.056, -77.118],
    zoom: 12,
    vs30: 185,
    baseLiqScore: 78,
    hist1950:
      'Cartografía 1950: Humedales de Ventanilla, La Punta y depósitos arenosos saturados del Callao.',
    modern2026:
      'Zonificación CISMID: Arenas sueltas saturadas con nivel freático alto en el litoral.',
    softZonePolygon: [
      [-12.02, -77.15],
      [-12.03, -77.1],
      [-12.08, -77.11],
      [-12.07, -77.16],
    ],
    vulnerableRoute: [
      [-12.03, -77.14],
      [-12.07, -77.13],
    ],
    firmRoute: [
      [-12.03, -77.08],
      [-12.06, -77.07],
      [-12.09, -77.08],
    ],
    stagingPoint: [-12.06, -77.07],
    stagingNote:
      'Conglomerado de Lima (Grava aluvial densa — Vs30 > 500 m/s).',
    guidance:
      'Desplazarse hacia el interior sobre el conglomerado denso de Lima alejándose del borde litoral de La Punta y Callao.',
  },
  CHRISTCHURCH: {
    key: 'CHRISTCHURCH',
    name: 'Christchurch, Nueva Zelanda (Cuenca Río Avon)',
    country: 'GLOBAL',
    iptvCode: 'nz',
    center: [-43.5321, 172.6362],
    zoom: 12,
    vs30: 150,
    baseLiqScore: 90,
    hist1950:
      'Cartografía 1950: Pantanos drenados y meandros históricos del río Avon / Heathcote.',
    modern2026:
      'GNS Science: Cuenca de referencia global en licuación severa (sismos 2010–2011).',
    softZonePolygon: [
      [-43.5, 172.64],
      [-43.51, 172.72],
      [-43.56, 172.7],
      [-43.55, 172.63],
    ],
    vulnerableRoute: [
      [-43.51, 172.66],
      [-43.55, 172.68],
    ],
    firmRoute: [
      [-43.51, 172.58],
      [-43.54, 172.59],
      [-43.56, 172.61],
    ],
    stagingPoint: [-43.54, 172.59],
    stagingNote:
      'Corredor Oeste (Gravas glaciofluviales consolidadas).',
    guidance:
      'Trasladarse hacia las terrazas occidentales de gravas consolidadas o cotas de Port Hills evitando los meandros del Avon.',
  },
};
