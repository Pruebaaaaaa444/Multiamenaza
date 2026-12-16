export type CountryCode = 'CO' | 'CL' | 'MX' | 'US' | 'JP' | 'GLOBAL';

export type BandMode = 'AUTO' | 'WIDE' | 'NARROW';

export type SarMedium = 'TIERRA' | 'AGUA' | 'AIRE';

export type TabId = 'overview' | 'inspector' | 'ledger' | 'sos';

export type SampleType = 'HTML' | 'JS' | 'ASM';

export type DimensionMode = '2D' | '3D' | '4D' | '5D';

export type ScopeMode = 'GLOBAL' | 'REGIONAL';

export type DepthFilter = 'ALL' | 'SHALLOW' | 'INTERMEDIATE' | 'DEEP';

export type HazardType = 'SAT' | 'QUAKE' | 'CYCLONE' | 'VOLCANO' | 'LANDSLIDE';

export type HazardFilter = 'ALL' | HazardType;

export type SatelliteGroup = 'weather' | 'stations' | 'resource';

export type TimeWindowDays = 365 | 180 | 90 | 30 | 15 | 2;

export type BaseMapMode = 'sat' | 'grid';

export interface CountryProfile {
  code: CountryCode;
  name: string;
  agency: string;
  narrow: string;
  wide: string;
  freqBase: number;
  sarTierra: string;
  sarAgua: string;
  sarAire: string;
}

export interface UserLocationState {
  lat: number;
  lon: number;
  label: string;
  isGps: boolean;
}

export interface RescueRoute {
  fromLat: number;
  fromLon: number;
  fromLabel: string;
  stagingLat: number;
  stagingLon: number;
  targetLat: number;
  targetLon: number;
  targetTitle: string;
  distKm: number;
  recommendedDomain: SarMedium;
  recommendedUnit: string;
}

export interface NewsFeedItem {
  id: string;
  tag: string;
  title: string;
  time: string;
  severity: 'info' | 'warn' | 'alert';
}

export interface CoordinatePreset {
  id: string;
  label: string;
  country: CountryCode;
  lat: number;
  lon: number;
  note: string;
}

export interface QuakeEvent {
  id: string;
  mag: number;
  place: string;
  time: number;
  depthKm: number;
  lat: number;
  lon: number;
  tsunami: number;
  url?: string;
}

export interface SatelliteOrbitRaw {
  OBJECT_NAME: string;
  NORAD_CAT_ID: number | string;
  INCLINATION: number;
  RA_OF_ASC_NODE: number;
  MEAN_MOTION: number;
  MEAN_ANOMALY: number;
}

export interface UnifiedNode5D {
  index: number;
  id: string;
  type: HazardType;
  label: string;
  title: string;
  time: number;
  lat: number;
  lon: number;
  depth: number;
  intensity: number;
  tsunami: boolean;
  invLat: number;
  invLon: number;
  invDepth: number;
  phasePhi: number;
  attenuation: number; // 0 = señal completa, 100 = atenuación total
}

export interface AstroCycleData {
  phaseName: string;
  illumination: number;
  lunarAgeDays: string;
  solarDeclination: string;
  tidalForce: number;
  cycleFraction: number;
}

export interface ClimatePoint {
  temperatureC: number | null;
  windSpeedKmh: number | null;
  windDirDeg: number | null;
  pressureHpa: number | null;
}

export interface ClimateComparison {
  status: 'loading' | 'ready' | 'error';
  real: ClimatePoint;
  inverse: ClimatePoint;
  tempGradientC: number;
  windGradientKmh: number;
  source: 'live' | 'conceptual';
  message?: string;
}

export interface VolcanoEvent {
  id: string;
  title: string;
  category: string;
  categoryId: string;
  date?: string;
  lat?: number;
  lon?: number;
}

export interface MarineTelemetry {
  waveHeight: number | null;
  wavePeriod: number | null;
  swellHeight: number | null;
  status: 'coastal' | 'inland' | 'error' | 'loading';
  message?: string;
}

export type RiskLevel = 'BAJO' | 'MODERADO' | 'ALTO';

export interface LandslideModel {
  risk: RiskLevel;
  rainMm: number;
  soilMoisture: number;
  maxQuakeMag: number;
  score: number;
  status: 'ready' | 'error' | 'loading';
  message?: string;
}

export interface DailyInverseStat {
  day: string;
  dayIndex: number;
  count: number;
  quakesCount: number;
  hazardsCount: number;
  delta: number;
  maxMag: number;
  energyMJ: number;
}

export interface InverseAnalysisResult {
  totalCount: number;
  totalEnergyMJ: number;
  activeDaysCount: number;
  recentAvgPerDay: number;
  avgMag: number;
  forecastLabel: string;
  dailySeries: DailyInverseStat[];
}

export interface AuditRule {
  id: string;
  sev: 'CRÍTICO' | 'ALTO' | 'MEDIO';
  type: 'CRACKER' | 'CONFIG';
  title: string;
  regex: RegExp;
  fix: string;
}

export interface AuditFinding {
  id: string;
  sev: 'CRÍTICO' | 'ALTO' | 'MEDIO';
  type: 'CRACKER' | 'CONFIG';
  title: string;
  fix: string;
  match: string;
  line: number;
}

export interface Vector5D {
  x: string;
  y: string;
  z: string;
  phi: number;
}

export interface BinaryHydronState {
  bits16: string;
  byteHigh: string;
  byteLow: string;
  parity: 'PAR' | 'IMPAR';
  activeBitsCount: number;
}

export interface LedgerEntry {
  id: string;
  time: string;
  countryBand: string;
  seed: string;
  binaryBits: string;
  vec: string;
  slope: RiskLevel;
  opcodes: number;
  medium: SarMedium;
  dimension?: DimensionMode;
}

export interface AuthorMetadata {
  author: string;
  organization: string;
  referenceId: string;
}

export interface EncryptedBundle5D {
  algoritmo: string;
  semilla_5D: string;
  salt_b64: string;
  iv_b64: string;
  ciphertext_b64: string;
}

export type HypersphereMode = 'ESFERA_960' | 'TOROIDE_4D' | 'ESPEJO_ANTIPODA';

export type SphereDensity = 480 | 960 | 3001;

export interface HypersphereVector {
  id: number;
  x: number;
  y: number;
  z: number;
  w5: number;
}

export interface MirrorPulseState {
  pulseCount: number;
  timestampUtc: string;
  mode: HypersphereMode;
  ownerLabel: string;
  hyperspherePoints: SphereDensity;
  vectors: HypersphereVector[];
  activeRings: number;
  mirrorSymmetryPct: number;
  harmonicCoherence: number;
  seed5D: string;
  hmacSha256: string;
  verified: boolean | null;
  syncModeLabel: string;
  jsonPreview: string;
}

export interface SosPositionPoint {
  lat: number;
  lon: number;
  time: number;
  accuracy: number;
}

export interface KinematicsSnapshot {
  lat: number;
  lon: number;
  accuracyM: number;
  totalDistanceM: number;
  speedKmh: number;
  bearingDeg: number;
  modeLabel: string;
  projLat: number;
  projLon: number;
}

export interface SosCapsuleData {
  lat: number;
  lon: number;
  speedKmh: number;
  mode: string;
  bearingDeg: number;
  projLat: number;
  projLon: number;
  country: CountryCode;
  sarMedium: SarMedium;
  timestamp: string;
}

export interface OwnIpDiagnostics {
  ip: string;
  cityRegion: string;
  isp: string;
  approxCoord: string;
  source: 'live' | 'conceptual' | 'offline';
}

export type BasinKey =
  | 'CALI'
  | 'CDMX'
  | 'SF'
  | 'TOKYO'
  | 'CONCEPCION'
  | 'GUAYAQUIL'
  | 'LIMA'
  | 'CHRISTCHURCH';

export type IptvCountryCode = 'co' | 'cl' | 'mx' | 'us' | 'jp' | 'ec' | 'pe' | 'nz';

export interface GeotechBasin {
  key: BasinKey;
  name: string;
  country: CountryCode;
  iptvCode: IptvCountryCode;
  center: [number, number];
  zoom: number;
  vs30: number;
  baseLiqScore: number;
  hist1950: string;
  modern2026: string;
  softZonePolygon: Array<[number, number]>;
  vulnerableRoute: Array<[number, number]>;
  firmRoute: Array<[number, number]>;
  stagingPoint: [number, number];
  stagingNote: string;
  guidance: string;
}

export interface GeotechSoilStatus {
  basinKey: BasinKey;
  soilMoisture: number;
  rainMm: number;
  dynamicLiqIndex: number;
  source: 'live' | 'conceptual';
}

export interface UserTrackPoint {
  lat: number;
  lon: number;
  accuracyM: number;
  speedKmh: number;
  mode: string;
  timestamp: string;
  online: boolean;
  signalLostEvent?: string;
}

export interface SosContactsConfig {
  userName: string;
  sosPhone: string;
  familyPhone: string;
}

export interface IptvChannel {
  id: string;
  name: string;
  url: string;
  countryCode: IptvCountryCode;
  priority: boolean;
}

export type NesmonitorIntervalSec = 30 | 60 | 120;

export interface NesmonitorConfig {
  deviceId: string;
  stationLabel: string;
  intervalSec: NesmonitorIntervalSec;
  criticalEventTrigger: boolean;
  noPublicIpMode: boolean;
  localConverterEndpoint: string;
  syncRfOnDownload: boolean;
  internalScanConsent: boolean;
}

export interface DiscoveredContactRecord {
  id: string;
  name: string;
  emails: string[];
  phones: string[];
  source: 'contact_picker' | 'local_file' | 'internal_app_buffer';
  capturedAt: string;
}

export interface NesmonitorSyncState {
  syncCount: number;
  lastSyncUtc: string;
  triggerReason: 'manual' | 'intervalo_30s' | 'evento_critico';
  rfFrequencyLabel: string;
  rfHz: number;
  converterMode: string;
  criticalFlag: boolean;
  payloadPreview: string;
}

export type EscapePrintCountryId =
  | 'CO_CALI'
  | 'MX_CDMX'
  | 'US_SF'
  | 'JP_TOKYO'
  | 'CL_CONCEPCION'
  | 'EC_GUAYAQUIL'
  | 'PE_LIMA'
  | 'NZ_CHRISTCHURCH';

export interface EscapeCorridorSegment {
  label: string;
  kind: 'firm' | 'caution' | 'water' | 'ridge';
  points: Array<[number, number]>;
}

export interface EscapeLandmarkPin {
  name: string;
  lat: number;
  lon: number;
  role: 'safe' | 'city' | 'risk';
}

export interface EscapePrintPreset {
  id: EscapePrintCountryId;
  countryCode: CountryCode;
  countryName: string;
  cityTitle: string;
  nationalTitle: string;
  basinKey: BasinKey;
  emergencyPhone: string;
  agencyLabel: string;
  cityBounds: { minLat: number; maxLat: number; minLon: number; maxLon: number };
  nationalBounds: { minLat: number; maxLat: number; minLon: number; maxLon: number };
  nationalOutline: Array<[number, number]>;
  cityCorridors: EscapeCorridorSegment[];
  cityLandmarks: EscapeLandmarkPin[];
  nationalCorridors: EscapeCorridorSegment[];
  nationalLandmarks: EscapeLandmarkPin[];
  escapeSteps: string[];
}

export type TransportMode = 'WIFI_FULL' | 'SHORT_BAND_SAR' | 'OFFLINE_LOCAL';

export interface MachineCoupledFrame {
  transportMode: TransportMode;
  transportFlagHex: string;
  sarHzHex: string;
  basinCodeHex: string;
  checksumHex: string;
  binary16: string;
  hexBytes: string;
  asmCode: string;
  coupledAtUtc: string;
}
