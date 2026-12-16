import type { EscapePrintCountryId, EscapePrintPreset } from '../types/hydron';

export const ESCAPE_PRINT_PRESETS: Record<EscapePrintCountryId, EscapePrintPreset> = {
  CO_CALI: {
    id: 'CO_CALI',
    countryCode: 'CO',
    countryName: 'Colombia',
    cityTitle: 'Cali (Comuna 17 · Piedemonte Oeste · Río Cauca)',
    nationalTitle: 'Colombia (Pacífico · Cordillera Occidental/Central · Cali · Andes)',
    basinKey: 'CALI',
    emergencyPhone: '123',
    agencyLabel: 'UNGRD · SGC · Defensa Civil · Bomberos Cali · Armada/FAC',
    cityBounds: {
      minLat: 3.335,
      maxLat: 3.505,
      minLon: -76.575,
      maxLon: -76.45,
    },
    nationalBounds: {
      minLat: -1.5,
      maxLat: 11.8,
      minLon: -79.5,
      maxLon: -67.5,
    },
    nationalOutline: [
      [11.4, -72.8],
      [10.9, -74.8],
      [8.6, -77.3],
      [6.2, -77.5],
      [3.8, -77.2],
      [1.6, -78.9],
      [-0.4, -77.6],
      [-1.1, -74.0],
      [1.2, -70.0],
      [4.5, -67.8],
      [7.0, -70.8],
      [8.8, -72.6],
      [11.4, -72.8],
    ],
    cityCorridors: [
      {
        label: 'Río Cauca (Margen Oriental)',
        kind: 'water',
        points: [
          [3.50, -76.472],
          [3.46, -76.468],
          [3.415, -76.469],
          [3.37, -76.476],
          [3.34, -76.485],
        ],
      },
      {
        label: 'Piedemonte Farallones (Suelo Firme)',
        kind: 'ridge',
        points: [
          [3.49, -76.56],
          [3.445, -76.555],
          [3.41, -76.556],
          [3.365, -76.545],
        ],
      },
      {
        label: 'Vía Escape Firme: Calle 5ª / Av. Roosevelt / Cristo Rey',
        kind: 'firm',
        points: [
          [3.4129, -76.5271],
          [3.421, -76.536],
          [3.425, -76.542],
          [3.438, -76.551],
        ],
      },
      {
        label: 'Corredor Sur Firme: Av. Cañasgordas Oeste / Pance Alto',
        kind: 'firm',
        points: [
          [3.395, -76.538],
          [3.372, -76.533],
          [3.352, -76.546],
        ],
      },
      {
        label: 'Evitar: Charco Azul / El Pondaje / Autopista Simón Bolívar Oriente',
        kind: 'caution',
        points: [
          [3.455, -76.485],
          [3.42, -76.488],
          [3.38, -76.49],
        ],
      },
    ],
    cityLandmarks: [
      { name: 'Espera Segura Piedemonte Oeste', lat: 3.425, lon: -76.542, role: 'safe' },
      { name: 'Cristo Rey / Alto Los Cristales', lat: 3.438, lon: -76.556, role: 'safe' },
      { name: 'Pance Alto (Roca Firme)', lat: 3.352, lon: -76.548, role: 'safe' },
      { name: 'Comuna 17 / Base', lat: 3.4129, lon: -76.5271, role: 'city' },
      { name: 'El Pondaje / Charco Azul (1950)', lat: 3.428, lon: -76.485, role: 'risk' },
    ],
    nationalCorridors: [
      {
        label: 'Cordillera Occidental y Central (Eje Firme Andino)',
        kind: 'ridge',
        points: [
          [1.2, -77.3],
          [3.4, -76.55],
          [4.8, -75.6],
          [6.25, -75.56],
          [7.9, -72.5],
        ],
      },
      {
        label: 'Corredor Escape Pacífico -> Valle -> Piedemonte (Buenaventura - Cali)',
        kind: 'firm',
        points: [
          [3.88, -77.03],
          [3.65, -76.78],
          [3.425, -76.542],
          [4.6, -74.08],
        ],
      },
      {
        label: 'Zona Subducción Pacífica / Litoral',
        kind: 'caution',
        points: [
          [6.5, -77.5],
          [3.88, -77.03],
          [1.8, -78.75],
        ],
      },
    ],
    nationalLandmarks: [
      { name: 'Cali (Piedemonte Firme)', lat: 3.4129, lon: -76.5271, role: 'safe' },
      { name: 'Bogotá (Altiplano)', lat: 4.711, lon: -74.072, role: 'safe' },
      { name: 'Medellín (Aburrá)', lat: 6.244, lon: -75.581, role: 'city' },
      { name: 'Buenaventura (Costa/Tsunami)', lat: 3.88, lon: -77.03, role: 'risk' },
      { name: 'Nevado del Ruiz', lat: 4.892, lon: -75.324, role: 'risk' },
    ],
    escapeSteps: [
      'Cali Local: Desplázate hacia el Oeste (Piedemonte Calle 5ª / Av. Roosevelt / Cristo Rey / Pance Alto en suelo consolidado Vs30 > 380 m/s).',
      'Evita zonas orientales sobre antiguos meandros y lagunas de 1950 (El Pondaje, Charco Azul, margen del río Cauca y puentes bajos).',
      'Pacífico Colombiano (Buenaventura / Tumaco): Ante sismo fuerte o alerta de tsunami, asciende de inmediato hacia cota +30 m o corredor vía al mar hacia la Cordillera Occidental.',
      'Comunicaciones de Socorro: Línea 123 (Colombia) · SAR VHF 156.8 MHz / EPIRB 406.025 MHz / HF 7.060 MHz.',
    ],
  },

  MX_CDMX: {
    id: 'MX_CDMX',
    countryCode: 'MX',
    countryName: 'México',
    cityTitle: 'Ciudad de México (Lago Texcoco 1950 -> Zona I Lomas)',
    nationalTitle: 'México (Costa Pacífico · Eje Neovolcánico · Valle de México)',
    basinKey: 'CDMX',
    emergencyPhone: '911',
    agencyLabel: 'CNPC · CENAPRED · Protección Civil · SEMAR',
    cityBounds: { minLat: 19.33, maxLat: 19.53, minLon: -99.26, maxLon: -99.01 },
    nationalBounds: { minLat: 14.5, maxLat: 26.5, minLon: -107.0, maxLon: -88.0 },
    nationalOutline: [
      [25.8, -106.0],
      [21.0, -105.4],
      [17.9, -102.2],
      [16.0, -96.5],
      [15.0, -92.2],
      [21.2, -86.8],
      [21.0, -90.5],
      [18.8, -95.6],
      [25.5, -97.4],
      [25.8, -106.0],
    ],
    cityCorridors: [
      {
        label: 'Lomas de Chapultepec / Santa Fe (Suelo Basáltico)',
        kind: 'ridge',
        points: [
          [19.48, -99.23],
          [19.42, -99.235],
          [19.36, -99.225],
        ],
      },
      {
        label: 'Vía Escape Firme: Reforma Poniente -> Lomas / Constituyentes',
        kind: 'firm',
        points: [
          [19.4326, -99.1332],
          [19.425, -99.175],
          [19.42, -99.21],
        ],
      },
      {
        label: 'Evitar: Zona III Arcillas del Lago (Oriente / Centro)',
        kind: 'caution',
        points: [
          [19.47, -99.1],
          [19.42, -99.09],
          [19.38, -99.1],
        ],
      },
    ],
    cityLandmarks: [
      { name: 'Zona I Lomas (Espera Segura)', lat: 19.42, lon: -99.21, role: 'safe' },
      { name: 'Zócalo / Zona III Lago', lat: 19.4326, lon: -99.1332, role: 'risk' },
      { name: 'Santa Fe Alto', lat: 19.365, lon: -99.255, role: 'safe' },
    ],
    nationalCorridors: [
      {
        label: 'Eje Neovolcánico y Altiplano Central',
        kind: 'ridge',
        points: [
          [20.6, -103.3],
          [19.43, -99.13],
          [19.04, -98.2],
        ],
      },
      {
        label: 'Corredor de Evacuación Pacífico -> Altiplano',
        kind: 'firm',
        points: [
          [16.85, -99.82],
          [18.92, -99.22],
          [19.42, -99.21],
        ],
      },
      {
        label: 'Brecha de Guerrero / Subducción Pacífico',
        kind: 'caution',
        points: [
          [19.0, -104.3],
          [16.85, -99.82],
          [15.8, -96.1],
        ],
      },
    ],
    nationalLandmarks: [
      { name: 'CDMX (Lomas Poniente)', lat: 19.43, lon: -99.13, role: 'safe' },
      { name: 'Guadalajara', lat: 20.66, lon: -103.35, role: 'city' },
      { name: 'Acapulco / Costa Guerrero', lat: 16.85, lon: -99.82, role: 'risk' },
    ],
    escapeSteps: [
      'CDMX Local: Aléjate de edificios altos en Zona III (Centro / Roma / Iztapalapa) hacia corredores amplios rumbo a Zona I Lomas (Poniente).',
      'En costas del Pacífico (Guerrero / Oaxaca / Jalisco), tras sismo perceptible evacúa hacia zonas altas lejos de la línea costera.',
      'Emergencias México: 911 · Protección Civil · Banda Ciudadana Canal 9 / VHF 156.8 MHz.',
    ],
  },

  US_SF: {
    id: 'US_SF',
    countryCode: 'US',
    countryName: 'Estados Unidos',
    cityTitle: 'San Francisco (Marina 1906 -> Pacific Heights / Presidio)',
    nationalTitle: 'EE. UU. Costa Oeste (Falla San Andrés · Área de la Bahía)',
    basinKey: 'SF',
    emergencyPhone: '911',
    agencyLabel: 'FEMA · USGS · USCG · Cal OES',
    cityBounds: { minLat: 37.755, maxLat: 37.82, minLon: -122.48, maxLon: -122.375 },
    nationalBounds: { minLat: 32.5, maxLat: 42.5, minLon: -125.0, maxLon: -114.0 },
    nationalOutline: [
      [42.0, -124.2],
      [39.0, -123.7],
      [37.8, -122.5],
      [34.4, -120.5],
      [32.6, -117.1],
      [32.7, -114.6],
      [35.0, -114.6],
      [39.0, -120.0],
      [42.0, -120.0],
      [42.0, -124.2],
    ],
    cityCorridors: [
      {
        label: 'Bahía de San Francisco / Golden Gate',
        kind: 'water',
        points: [
          [37.815, -122.475],
          [37.812, -122.42],
          [37.808, -122.385],
        ],
      },
      {
        label: 'Vía Escape Firme: Marina -> Presidio / Pacific Heights',
        kind: 'firm',
        points: [
          [37.804, -122.435],
          [37.795, -122.442],
          [37.785, -122.44],
        ],
      },
      {
        label: 'Evitar: Rellenos Marina District y Embarcadero',
        kind: 'caution',
        points: [
          [37.805, -122.44],
          [37.798, -122.405],
        ],
      },
    ],
    cityLandmarks: [
      { name: 'Pacific Heights / Presidio (Roca Firme)', lat: 37.785, lon: -122.44, role: 'safe' },
      { name: 'Twin Peaks Alto', lat: 37.76, lon: -122.447, role: 'safe' },
      { name: 'Marina District (Licuación)', lat: 37.803, lon: -122.436, role: 'risk' },
    ],
    nationalCorridors: [
      {
        label: 'Sierra Nevada (Basamento Granítico Firme)',
        kind: 'ridge',
        points: [
          [40.5, -121.5],
          [37.8, -119.5],
          [35.8, -118.4],
        ],
      },
      {
        label: 'Corredor Escape Costa -> Valle Central / Sierra',
        kind: 'firm',
        points: [
          [37.78, -122.42],
          [38.58, -121.49],
          [39.1, -120.1],
        ],
      },
      {
        label: 'Sistema Falla San Andrés / Hayward',
        kind: 'caution',
        points: [
          [39.0, -123.6],
          [37.78, -122.48],
          [34.1, -117.3],
        ],
      },
    ],
    nationalLandmarks: [
      { name: 'Sacramento (Interior)', lat: 38.58, lon: -121.49, role: 'safe' },
      { name: 'San Francisco', lat: 37.78, lon: -122.42, role: 'city' },
      { name: 'Los Ángeles', lat: 34.05, lon: -118.24, role: 'risk' },
    ],
    escapeSteps: [
      'San Francisco: Evacúa Marina District y Embarcadero hacia cotas elevadas de Pacific Heights, Presidio o Twin Peaks.',
      'Mantente alejado de líneas costeras y muelles ante alerta de tsunami NOAA 162.550 MHz.',
      'Emergencias EE. UU.: 911 · FirstNet Band 14 (700 MHz) · SARSAT 406 MHz.',
    ],
  },

  JP_TOKYO: {
    id: 'JP_TOKYO',
    countryCode: 'JP',
    countryName: 'Japón',
    cityTitle: 'Tokio (Bahía Koto-ku -> Meseta de Musashino)',
    nationalTitle: 'Japón (Honshu · Fosa del Pacífico · Corredores Interiores)',
    basinKey: 'TOKYO',
    emergencyPhone: '119',
    agencyLabel: 'JMA · FDMA · Guardia Costera de Japón · J-Alert',
    cityBounds: { minLat: 35.58, maxLat: 35.74, minLon: 139.68, maxLon: 139.91 },
    nationalBounds: { minLat: 31.0, maxLat: 41.5, minLon: 130.0, maxLon: 142.5 },
    nationalOutline: [
      [41.2, 140.4],
      [38.3, 141.5],
      [35.6, 140.8],
      [34.5, 136.8],
      [33.5, 133.5],
      [31.5, 130.6],
      [33.8, 130.9],
      [36.5, 136.6],
      [40.8, 140.0],
      [41.2, 140.4],
    ],
    cityCorridors: [
      {
        label: 'Bahía de Tokio / Río Sumida',
        kind: 'water',
        points: [
          [35.71, 139.81],
          [35.66, 139.82],
          [35.61, 139.84],
        ],
      },
      {
        label: 'Vía Escape Firme: Koto-ku -> Meseta Musashino (Oeste)',
        kind: 'firm',
        points: [
          [35.67, 139.82],
          [35.67, 139.77],
          [35.66, 139.73],
        ],
      },
      {
        label: 'Evitar: Tierras Ganadas a la Bahía (Odaiba / Koto)',
        kind: 'caution',
        points: [
          [35.69, 139.82],
          [35.63, 139.81],
        ],
      },
    ],
    cityLandmarks: [
      { name: 'Meseta Musashino (Terraza Firme)', lat: 35.66, lon: 139.73, role: 'safe' },
      { name: 'Shinjuku Alto', lat: 35.69, lon: 139.7, role: 'safe' },
      { name: 'Koto-ku / Delta Bahía', lat: 35.665, lon: 139.82, role: 'risk' },
    ],
    nationalCorridors: [
      {
        label: 'Alpes Japoneses (Eje Interior Firme)',
        kind: 'ridge',
        points: [
          [37.2, 138.2],
          [36.2, 137.9],
          [35.5, 137.5],
        ],
      },
      {
        label: 'Corredor Escape Costa Kanto -> Interior Nagano/Musashino',
        kind: 'firm',
        points: [
          [35.67, 139.82],
          [35.66, 139.73],
          [36.2, 138.0],
        ],
      },
      {
        label: 'Fosa de Japón / Nankai (Alerta Tsunami)',
        kind: 'caution',
        points: [
          [39.5, 142.2],
          [35.7, 141.0],
          [33.4, 136.0],
        ],
      },
    ],
    nationalLandmarks: [
      { name: 'Nagano (Interior Alto)', lat: 36.64, lon: 138.19, role: 'safe' },
      { name: 'Tokio (Musashino)', lat: 35.67, lon: 139.74, role: 'city' },
      { name: 'Sakurajima / Bahía', lat: 31.585, lon: 130.657, role: 'risk' },
    ],
    escapeSteps: [
      'Tokio Local: Aléjate de islas artificiales, muelles y canales Sumida/Arakawa hacia la meseta occidental de Musashino.',
      'Sigue las señales locales J-Alert y dirígete a torres de evacuación sísmica o terrenos altos (>30 m).',
      'Emergencias Japón: 119 (Bomberos/Médica) · 118 (Guardia Costera) · Radio Desastres 60/260 MHz.',
    ],
  },

  CL_CONCEPCION: {
    id: 'CL_CONCEPCION',
    countryCode: 'CL',
    countryName: 'Chile',
    cityTitle: 'Concepción (Río Biobío -> Cerro Caracol / Batolito)',
    nationalTitle: 'Chile (Subducción Costera · Depresión Intermedia · Cordillera)',
    basinKey: 'CONCEPCION',
    emergencyPhone: '131',
    agencyLabel: 'SENAPRED · SHOA · CSN · Bomberos de Chile',
    cityBounds: { minLat: -36.87, maxLat: -36.75, minLon: -73.15, maxLon: -72.98 },
    nationalBounds: { minLat: -42.5, maxLat: -18.0, minLon: -75.0, maxLon: -67.0 },
    nationalOutline: [
      [-18.3, -70.3],
      [-23.6, -70.4],
      [-33.0, -71.6],
      [-36.8, -73.1],
      [-41.5, -73.8],
      [-41.5, -71.8],
      [-36.8, -71.0],
      [-33.4, -70.0],
      [-23.0, -67.8],
      [-18.3, -69.5],
      [-18.3, -70.3],
    ],
    cityCorridors: [
      {
        label: 'Río Biobío / Costa Talcahuano',
        kind: 'water',
        points: [
          [-36.75, -73.13],
          [-36.80, -73.11],
          [-36.85, -73.09],
        ],
      },
      {
        label: 'Vía Escape Firme: Centro -> Cerro Caracol / Cota +30m',
        kind: 'firm',
        points: [
          [-36.827, -73.05],
          [-36.822, -73.025],
          [-36.82, -73.01],
        ],
      },
      {
        label: 'Evitar: Humedales Rocuant-Andalién y Terrazas Bajas',
        kind: 'caution',
        points: [
          [-36.79, -73.09],
          [-36.83, -73.07],
        ],
      },
    ],
    cityLandmarks: [
      { name: 'Cerro Caracol (Cota Segura)', lat: -36.82, lon: -73.01, role: 'safe' },
      { name: 'Concepción Centro', lat: -36.827, lon: -73.05, role: 'city' },
      { name: 'Humedal Rocuant / Biobío', lat: -36.78, lon: -73.09, role: 'risk' },
    ],
    nationalCorridors: [
      {
        label: 'Cordillera de los Andes (Cotas Altas)',
        kind: 'ridge',
        points: [
          [-22.0, -68.5],
          [-33.4, -70.2],
          [-36.8, -71.4],
          [-40.5, -72.0],
        ],
      },
      {
        label: 'Corredor Escape Costa Biobío/Valparaíso -> Precordillera',
        kind: 'firm',
        points: [
          [-36.82, -73.05],
          [-36.6, -72.1],
          [-33.45, -70.66],
        ],
      },
      {
        label: 'Línea Costa Tsunami SHOA',
        kind: 'caution',
        points: [
          [-20.2, -70.15],
          [-33.04, -71.62],
          [-36.82, -73.12],
        ],
      },
    ],
    nationalLandmarks: [
      { name: 'Santiago (Precordillera)', lat: -33.45, lon: -70.66, role: 'safe' },
      { name: 'Concepción (Cerro Caracol)', lat: -36.82, lon: -73.01, role: 'city' },
      { name: 'Valparaíso (Zona Tsunami)', lat: -33.04, lon: -71.62, role: 'risk' },
    ],
    escapeSteps: [
      'Concepción: Asciende hacia el Cerro Caracol y sectores graníticos altos alejándote del río Biobío y borde costero.',
      'En cualquier ciudad costera de Chile, si el sismo impide mantenerse en pie, evacúa a pie sobre cota +30 m antes de la alerta oficial SHOA.',
      'Emergencias Chile: 131 (SAMU) · 132 (Bomberos) · Sistema SAE y EPIRB 406 MHz.',
    ],
  },

  EC_GUAYAQUIL: {
    id: 'EC_GUAYAQUIL',
    countryCode: 'GLOBAL',
    countryName: 'Ecuador',
    cityTitle: 'Guayaquil (Estero Salado -> Cerro del Carmen / Chongón)',
    nationalTitle: 'Ecuador (Costa Pacífico · Cordillera de los Andes)',
    basinKey: 'GUAYAQUIL',
    emergencyPhone: '911',
    agencyLabel: 'SGR Ecuador · IGEPN · ECU 911 · Armada',
    cityBounds: { minLat: -2.26, maxLat: -2.12, minLon: -79.96, maxLon: -79.85 },
    nationalBounds: { minLat: -5.0, maxLat: 1.5, minLon: -81.2, maxLon: -75.2 },
    nationalOutline: [
      [1.4, -78.8],
      [-0.8, -80.6],
      [-2.3, -80.9],
      [-3.4, -80.2],
      [-4.9, -79.0],
      [-3.0, -76.5],
      [0.1, -75.6],
      [1.4, -78.8],
    ],
    cityCorridors: [
      {
        label: 'Río Guayas / Estero Salado',
        kind: 'water',
        points: [
          [-2.14, -79.87],
          [-2.20, -79.88],
          [-2.25, -79.89],
        ],
      },
      {
        label: 'Vía Escape Firme: Estero -> Cerro del Carmen / Chongón',
        kind: 'firm',
        points: [
          [-2.1894, -79.8891],
          [-2.165, -79.895],
          [-2.15, -79.89],
        ],
      },
      {
        label: 'Evitar: Rellenos Estuarinos del Sur y Oeste',
        kind: 'caution',
        points: [
          [-2.18, -79.91],
          [-2.22, -79.9],
        ],
      },
    ],
    cityLandmarks: [
      { name: 'Cerro del Carmen (Roca Firme)', lat: -2.15, lon: -79.89, role: 'safe' },
      { name: 'Guayaquil Centro', lat: -2.1894, lon: -79.8891, role: 'city' },
      { name: 'Sur / Estero Salado', lat: -2.225, lon: -79.91, role: 'risk' },
    ],
    nationalCorridors: [
      {
        label: 'Callejón Interandino / Cordillera Real',
        kind: 'ridge',
        points: [
          [0.8, -77.7],
          [-0.22, -78.51],
          [-2.9, -79.0],
        ],
      },
      {
        label: 'Corredor Escape Costa -> Sierra',
        kind: 'firm',
        points: [
          [-2.19, -79.89],
          [-1.67, -78.65],
          [-0.22, -78.51],
        ],
      },
      {
        label: 'Litoral Pacífico / Subducción',
        kind: 'caution',
        points: [
          [0.95, -79.65],
          [-0.95, -80.72],
          [-2.22, -80.9],
        ],
      },
    ],
    nationalLandmarks: [
      { name: 'Quito (Cordillera Firme)', lat: -0.22, lon: -78.51, role: 'safe' },
      { name: 'Guayaquil', lat: -2.19, lon: -79.89, role: 'city' },
      { name: 'Manta / Esmeraldas', lat: -0.95, lon: -80.72, role: 'risk' },
    ],
    escapeSteps: [
      'Guayaquil: Desplázate hacia Cerro del Carmen, Cerro Santa Ana o estribaciones de Chongón-Colonche fuera de los rellenos estuarinos.',
      'En costas de Manabí y Esmeraldas, evacúa hacia cotas altas ante sismo intenso.',
      'Emergencias Ecuador: ECU 911 · VHF Canal 16 / Cospas-Sarsat 406 MHz.',
    ],
  },

  PE_LIMA: {
    id: 'PE_LIMA',
    countryCode: 'GLOBAL',
    countryName: 'Perú',
    cityTitle: 'Lima / Callao (Litoral -> Conglomerado Denso Interior)',
    nationalTitle: 'Perú (Litoral Pacífico · Cordillera de los Andes)',
    basinKey: 'LIMA',
    emergencyPhone: '116',
    agencyLabel: 'INDECI · IGP · DHN (Tsunamis) · Bomberos 116',
    cityBounds: { minLat: -12.12, maxLat: -11.99, minLon: -77.18, maxLon: -77.04 },
    nationalBounds: { minLat: -18.5, maxLat: -3.0, minLon: -81.5, maxLon: -68.5 },
    nationalOutline: [
      [-3.5, -80.5],
      [-5.1, -81.2],
      [-12.1, -77.2],
      [-17.8, -71.0],
      [-17.0, -69.5],
      [-11.5, -69.0],
      [-4.2, -70.0],
      [-3.5, -80.5],
    ],
    cityCorridors: [
      {
        label: 'Borde Litoral Callao / La Punta',
        kind: 'water',
        points: [
          [-12.01, -77.16],
          [-12.065, -77.165],
          [-12.11, -77.11],
        ],
      },
      {
        label: 'Vía Escape Firme: Callao -> Conglomerado Lima Interior',
        kind: 'firm',
        points: [
          [-12.06, -77.14],
          [-12.06, -77.10],
          [-12.06, -77.07],
        ],
      },
      {
        label: 'Evitar: La Punta y Arenales Costeros Saturados',
        kind: 'caution',
        points: [
          [-12.03, -77.14],
          [-12.07, -77.13],
        ],
      },
    ],
    cityLandmarks: [
      { name: 'Conglomerado Lima (Vs30 > 500)', lat: -12.06, lon: -77.07, role: 'safe' },
      { name: 'Callao', lat: -12.056, lon: -77.118, role: 'city' },
      { name: 'La Punta (Zona Tsunami)', lat: -12.071, lon: -77.163, role: 'risk' },
    ],
    nationalCorridors: [
      {
        label: 'Cordillera Occidental de los Andes',
        kind: 'ridge',
        points: [
          [-7.16, -78.5],
          [-11.5, -76.2],
          [-16.4, -71.5],
        ],
      },
      {
        label: 'Corredor Escape Costa Callao -> Lima -> Chosica',
        kind: 'firm',
        points: [
          [-12.06, -77.16],
          [-12.06, -77.04],
          [-11.94, -76.69],
        ],
      },
      {
        label: 'Fosa Perú-Chile',
        kind: 'caution',
        points: [
          [-6.0, -81.1],
          [-12.1, -77.2],
          [-17.2, -71.8],
        ],
      },
    ],
    nationalLandmarks: [
      { name: 'Chosica / Sierra', lat: -11.94, lon: -76.69, role: 'safe' },
      { name: 'Lima Centro', lat: -12.05, lon: -77.04, role: 'city' },
      { name: 'Callao Litoral', lat: -12.07, lon: -77.16, role: 'risk' },
    ],
    escapeSteps: [
      'Lima / Callao: Evacúa hacia el este sobre el conglomerado aluvial denso alejándote de La Punta y Costa Verde.',
      'Ante sismo fuerte con dificultad para caminar, inicia evacuación vertical o hacia cotas >25 m sin esperar confirmación.',
      'Emergencias Perú: 116 (Bomberos) · 105 (Policía) · 115 (INDECI) · VHF Canal 16.',
    ],
  },

  NZ_CHRISTCHURCH: {
    id: 'NZ_CHRISTCHURCH',
    countryCode: 'GLOBAL',
    countryName: 'Nueva Zelanda',
    cityTitle: 'Christchurch (Río Avon -> Terrazas Oeste / Port Hills)',
    nationalTitle: 'Nueva Zelanda (Isla Sur · Alpes del Sur · Canterbury)',
    basinKey: 'CHRISTCHURCH',
    emergencyPhone: '111',
    agencyLabel: 'NEMA · GNS Science · Civil Defence Canterbury',
    cityBounds: { minLat: -43.59, maxLat: -43.47, minLon: 172.54, maxLon: 172.76 },
    nationalBounds: { minLat: -47.0, maxLat: -34.5, minLon: 166.0, maxLon: 179.0 },
    nationalOutline: [
      [-34.6, 173.0],
      [-38.5, 178.3],
      [-41.3, 174.8],
      [-43.5, 172.7],
      [-46.6, 168.4],
      [-44.0, 168.8],
      [-41.0, 172.1],
      [-37.5, 174.7],
      [-34.6, 173.0],
    ],
    cityCorridors: [
      {
        label: 'Río Avon / Estuario Heathcote',
        kind: 'water',
        points: [
          [-43.53, 172.63],
          [-43.535, 172.69],
          [-43.55, 172.73],
        ],
      },
      {
        label: 'Vía Escape Firme: Centro -> Terrazas Gravas Oeste',
        kind: 'firm',
        points: [
          [-43.532, 172.636],
          [-43.536, 172.605],
          [-43.54, 172.59],
        ],
      },
      {
        label: 'Evitar: Meandros del Avon y Zona Roja Este',
        kind: 'caution',
        points: [
          [-43.51, 172.66],
          [-43.55, 172.68],
        ],
      },
    ],
    cityLandmarks: [
      { name: 'Terrazas Oeste (Grava Firme)', lat: -43.54, lon: 172.59, role: 'safe' },
      { name: 'Port Hills Alto', lat: -43.58, lon: 172.66, role: 'safe' },
      { name: 'Estuario Avon-Heathcote', lat: -43.54, lon: 172.71, role: 'risk' },
    ],
    nationalCorridors: [
      {
        label: 'Alpes del Sur (Falla Alpina / Basamento)',
        kind: 'ridge',
        points: [
          [-41.5, 172.8],
          [-43.6, 170.1],
          [-45.0, 168.6],
        ],
      },
      {
        label: 'Corredor Escape Costa Canterbury -> Terrazas Occidentales',
        kind: 'firm',
        points: [
          [-43.53, 172.71],
          [-43.54, 172.59],
          [-43.5, 171.8],
        ],
      },
      {
        label: 'Fosa Hikurangi / Costa Este',
        kind: 'caution',
        points: [
          [-38.0, 178.5],
          [-41.3, 175.0],
          [-43.5, 173.1],
        ],
      },
    ],
    nationalLandmarks: [
      { name: 'Darfield / Terrazas Oeste', lat: -43.49, lon: 172.11, role: 'safe' },
      { name: 'Christchurch', lat: -43.53, lon: 172.64, role: 'city' },
      { name: 'Wellington Litoral', lat: -41.29, lon: 174.77, role: 'risk' },
    ],
    escapeSteps: [
      'Christchurch: Trasládate hacia las terrazas occidentales de gravas consolidadas o cotas altas de Port Hills evitando los meandros del Avon.',
      'Regla Civil Defence NZ: "Long or Strong, Get Gone" — sismo largo o fuerte en costa implica evacuación inmediata a terreno alto.',
      'Emergencias Nueva Zelanda: 111 · Cospas-Sarsat 406 MHz / VHF Canal 16.',
    ],
  },
};

export const ESCAPE_PRINT_COUNTRY_LIST: EscapePrintPreset[] = [
  ESCAPE_PRINT_PRESETS.CO_CALI,
  ESCAPE_PRINT_PRESETS.MX_CDMX,
  ESCAPE_PRINT_PRESETS.US_SF,
  ESCAPE_PRINT_PRESETS.JP_TOKYO,
  ESCAPE_PRINT_PRESETS.CL_CONCEPCION,
  ESCAPE_PRINT_PRESETS.EC_GUAYAQUIL,
  ESCAPE_PRINT_PRESETS.PE_LIMA,
  ESCAPE_PRINT_PRESETS.NZ_CHRISTCHURCH,
];
