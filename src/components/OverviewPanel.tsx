import React, { useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { TIME_WINDOWS } from '../data/profiles';
import { AstroClimatePanel } from './AstroClimatePanel';
import { CryptoVaultPanel } from './CryptoVaultPanel';
import { DimensionalViewport } from './DimensionalViewport';
import { GeotechBasinPanel } from './GeotechBasinPanel';
import { InverseAnalysisPanel } from './InverseAnalysisPanel';
import { InverseNodesPanel } from './InverseNodesPanel';
import { IptvTunerPanel } from './IptvTunerPanel';
import { K0KernelPanel } from './K0KernelPanel';
import { NesmonitorRfPanel } from './NesmonitorRfPanel';
import { PrintableEscapeSheetsPanel } from './PrintableEscapeSheetsPanel';
import { QuantumPrismCanvas } from './QuantumPrismCanvas';
import { RuntimeOfflineMachinePanel } from './RuntimeOfflineMachinePanel';
import { SatellitePanel } from './SatellitePanel';
import type {
  AstroCycleData,
  AuditFinding,
  BasinKey,
  BinaryHydronState,
  ClimateComparison,
  CountryProfile,
  DimensionMode,
  DiscoveredContactRecord,
  GeotechBasin,
  GeotechSoilStatus,
  HazardFilter,
  HypersphereMode,
  InverseAnalysisResult,
  IptvCountryCode,
  LandslideModel,
  MachineCoupledFrame,
  MarineTelemetry,
  MirrorPulseState,
  NesmonitorConfig,
  NesmonitorSyncState,
  NewsFeedItem,
  RescueRoute,
  SarMedium,
  SatelliteGroup,
  ScopeMode,
  SosContactsConfig,
  SphereDensity,
  TimeWindowDays,
  TransportMode,
  UnifiedNode5D,
  UserLocationState,
  Vector5D,
} from '../types/hydron';

type IntegrationTab = 'socorro' | 'noticias' | 'clima' | 'amenazas' | 'solluna' | 'kernel';

interface OverviewPanelProps {
  scope: ScopeMode;
  dimension: DimensionMode;
  onDimensionChange: (dim: DimensionMode) => void;
  sphereDensity: SphereDensity;
  onSelectSphereMode: (density: SphereDensity, dim: DimensionMode) => void;
  showMesh1: boolean;
  onToggleMesh1: () => void;
  showMesh2: boolean;
  onToggleMesh2: () => void;
  reliefZ: number;
  onReliefZChange: (val: number) => void;
  onQuickMapJump: (target: 'user' | 'world') => void;
  onActivateGlobalMesh4D: () => void;
  days: TimeWindowDays;
  windowLabel: string;
  onSelectTimeWindow: (days: TimeWindowDays, label: string) => void;
  onRealtimeRefresh: () => void;
  isSyncing: boolean;
  seed5D: string;
  vector: Vector5D;
  binary: BinaryHydronState;
  sha256: string;
  sarMedium: SarMedium;
  sarHz: number;
  resonanceHz: number;
  onResonanceChange: (hz: number) => void;
  centerLat: number;
  centerLon: number;
  radiusKm: number;
  allNodes: UnifiedNode5D[];
  filteredListNodes: UnifiedNode5D[];
  hazardFilter: HazardFilter;
  onHazardFilterChange: (f: HazardFilter) => void;
  quakesSource: 'live' | 'conceptual';
  quakesError?: string;
  selectedIndex: number;
  onSelectNode: (idx: number) => void;
  globalAttenuation: number;
  onGlobalAttenuationChange: (val: number) => void;
  onNodeAttenuationChange: (idx: number, val: number) => void;
  onResetAttenuation: () => void;
  onDownload5DPackage: () => void;
  astro: AstroCycleData;
  climateComparison: ClimateComparison;
  inverse: InverseAnalysisResult;
  marine: MarineTelemetry;
  landslide: LandslideModel;
  profile: CountryProfile;
  isWideBand: boolean;
  spectrumBars: number[];
  validOpcodesCount: number;
  findings: AuditFinding[];
  onSwitchToInspector: () => void;
  satGroup: SatelliteGroup;
  onSatGroupChange: (g: SatelliteGroup) => void;
  satSource: 'live' | 'conceptual';
  satError?: string;
  ephemeralSaltHex: string;
  passphrase: string;
  onPassphraseChange: (val: string) => void;
  onDownloadEncrypted5D: () => Promise<void>;
  onRotateSeed: () => void;
  onClearLocalSession: () => void;
  vaultStatus: string | null;
  hypersphereMode: HypersphereMode;
  onHypersphereModeChange: (mode: HypersphereMode) => void;
  ownerLabel: string;
  onOwnerLabelChange: (val: string) => void;
  localEndpoint: string;
  onLocalEndpointChange: (val: string) => void;
  mirrorPulse: MirrorPulseState | null;
  onExecuteMirrorPulse: () => void;
  onVerifyHmac: () => Promise<void>;
  isPulsing: boolean;
  userLocation: UserLocationState;
  rescueRoute: RescueRoute | null;
  newsItems: NewsFeedItem[];
  autoSync: boolean;
  onToggleAutoSync: () => void;
  newQuakeNotice: string | null;
  onDismissNewQuakeNotice: () => void;
  activeBasin: GeotechBasin;
  soilStatus: GeotechSoilStatus;
  showLiquefaction: boolean;
  onToggleLiquefaction: () => void;
  showSafeRoutes: boolean;
  onToggleSafeRoutes: () => void;
  onSelectBasin: (key: BasinKey) => void;
  onOpenGeotechMap2D: () => void;
  iptvCountry: IptvCountryCode;
  onIptvCountryChange: (code: IptvCountryCode) => void;
  conceptualOnly: boolean;
  onActivateUserGps: () => void;
  onTriggerVoiceSos: () => void;
  isListeningVoice: boolean;
  onDownloadRescueDossierJson: () => void;
  onDownloadRescueDossierTxt: () => void;
  nesmonitorConfig: NesmonitorConfig;
  onNesmonitorConfigChange: (next: NesmonitorConfig) => void;
  nesmonitorSync: NesmonitorSyncState | null;
  onSyncNesmonitorRf: (reason?: 'manual' | 'intervalo_30s' | 'evento_critico') => void;
  isSyncingNes: boolean;
  discoveredContacts: DiscoveredContactRecord[];
  scanFeedback: string | null;
  onPickDeviceContacts: () => void;
  onImportLocalContactFile: (file: File) => void;
  onScanInternalBuffers: () => void;
  onClearDiscoveredContacts: () => void;
  onAssignPhoneToSos: (phone: string, target: 'sos' | 'family') => void;
  onDownloadNesmonitorRfJson: () => void;
  onDownloadNesmonitorRfTxt: () => void;
  contacts: SosContactsConfig;
  onStatusMessage: (msg: string) => void;
  transportMode: TransportMode;
  onSelectTransportMode: (mode: TransportMode) => void;
  onCycleTransportMode: () => void;
  isOnline: boolean;
  swReady: boolean;
  machineFrame: MachineCoupledFrame;
  onCoupleMachineLanguage: () => void;
  onSaveOfflineSnapshot: () => void;
  onDownloadMachineBundle: () => void;
  offlineSnapshotSavedAt: string | null;
}

export const OverviewPanel: React.FC<OverviewPanelProps> = ({
  scope,
  dimension,
  onDimensionChange,
  sphereDensity,
  onSelectSphereMode,
  showMesh1,
  onToggleMesh1,
  showMesh2,
  onToggleMesh2,
  reliefZ,
  onReliefZChange,
  onQuickMapJump,
  onActivateGlobalMesh4D,
  days,
  windowLabel,
  onSelectTimeWindow,
  onRealtimeRefresh,
  isSyncing,
  seed5D,
  vector,
  binary,
  sha256,
  sarMedium,
  sarHz,
  resonanceHz,
  onResonanceChange,
  centerLat,
  centerLon,
  radiusKm,
  allNodes,
  filteredListNodes,
  hazardFilter,
  onHazardFilterChange,
  quakesSource,
  quakesError,
  selectedIndex,
  onSelectNode,
  globalAttenuation,
  onGlobalAttenuationChange,
  onNodeAttenuationChange,
  onResetAttenuation,
  onDownload5DPackage,
  astro,
  climateComparison,
  inverse,
  marine,
  landslide,
  profile,
  isWideBand,
  spectrumBars,
  validOpcodesCount,
  findings,
  onSwitchToInspector,
  satGroup,
  onSatGroupChange,
  satSource,
  satError,
  ephemeralSaltHex,
  passphrase,
  onPassphraseChange,
  onDownloadEncrypted5D,
  onRotateSeed,
  onClearLocalSession,
  vaultStatus,
  hypersphereMode,
  onHypersphereModeChange,
  ownerLabel,
  onOwnerLabelChange,
  localEndpoint,
  onLocalEndpointChange,
  mirrorPulse,
  onExecuteMirrorPulse,
  onVerifyHmac,
  isPulsing,
  userLocation,
  rescueRoute,
  newsItems,
  autoSync,
  onToggleAutoSync,
  newQuakeNotice,
  onDismissNewQuakeNotice,
  activeBasin,
  soilStatus,
  showLiquefaction,
  onToggleLiquefaction,
  showSafeRoutes,
  onToggleSafeRoutes,
  onSelectBasin,
  onOpenGeotechMap2D,
  iptvCountry,
  onIptvCountryChange,
  conceptualOnly,
  onActivateUserGps,
  onTriggerVoiceSos,
  isListeningVoice,
  onDownloadRescueDossierJson,
  onDownloadRescueDossierTxt,
  nesmonitorConfig,
  onNesmonitorConfigChange,
  nesmonitorSync,
  onSyncNesmonitorRf,
  isSyncingNes,
  discoveredContacts,
  scanFeedback,
  onPickDeviceContacts,
  onImportLocalContactFile,
  onScanInternalBuffers,
  onClearDiscoveredContacts,
  onAssignPhoneToSos,
  onDownloadNesmonitorRfJson,
  onDownloadNesmonitorRfTxt,
  contacts,
  onStatusMessage,
  transportMode,
  onSelectTransportMode,
  onCycleTransportMode,
  isOnline,
  swReady,
  machineFrame,
  onCoupleMachineLanguage,
  onSaveOfflineSnapshot,
  onDownloadMachineBundle,
  offlineSnapshotSavedAt,
}) => {
  const [activeIntegration, setActiveIntegration] = useState<IntegrationTab>('socorro');
  const satCount = allNodes.filter((n) => n.type === 'SAT').length;
  const quakesCount = allNodes.filter((n) => n.type === 'QUAKE').length;
  const tsunamiCount = allNodes.filter((n) => n.tsunami).length;
  const cycloneCount = allNodes.filter((n) => n.type === 'CYCLONE').length;
  const volcanoCount = allNodes.filter((n) => n.type === 'VOLCANO').length;
  const landslideCount = allNodes.filter((n) => n.type === 'LANDSLIDE').length;
  const selectedNode = allNodes.find((n) => n.index === selectedIndex) || allNodes[0] || null;
  const satNames = allNodes
    .filter((n) => n.type === 'SAT')
    .slice(0, 6)
    .map((s) => s.label.replace('SAT · ', ''))
    .join(', ');
  const hazardNames = allNodes
    .filter((n) => n.type === 'VOLCANO' || n.type === 'CYCLONE' || n.type === 'LANDSLIDE')
    .slice(0, 4)
    .map((h) => h.title)
    .join(' | ');

  const slopeStatus =
    landslide.risk === 'ALTO'
      ? { label: '✖ Alto', cls: 'text-rose-400' }
      : landslide.risk === 'MODERADO'
        ? { label: '▲ Moderado', cls: 'text-amber-400' }
        : { label: '● Bajo', cls: 'text-emerald-400' };

  return (
    <div className="space-y-4">
      <div className="space-y-4 no-print">
      {/* Active Epicenter Ticker & Quick Regional / Map Jumps */}
      <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0B101A] px-4 py-2 text-xs">
        <div className="font-mono text-[11px] text-slate-300 truncate">
          <span className="text-slate-400">Epicentro / Nodo Activo: </span>
          <span className="font-semibold text-cyan-300">
            {selectedNode
              ? `${selectedNode.title} · WGS84 ${selectedNode.lat.toFixed(4)}°, ${selectedNode.lon.toFixed(4)}°`
              : 'Sincronizando nodos...'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onActivateUserGps}
            className="rounded border border-emerald-500/60 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
          >
            Activar Mi GPS
          </button>
          <button
            type="button"
            onClick={onTriggerVoiceSos}
            className={`rounded border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
              isListeningVoice
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
            }`}
          >
            {isListeningVoice ? 'Escuchando SOS...' : 'Voz SOS'}
          </button>
          <button
            type="button"
            onClick={onDownloadRescueDossierJson}
            className="rounded border border-amber-500/50 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/20 whitespace-nowrap shrink-0"
          >
            Expediente (.json)
          </button>
          <button
            type="button"
            onClick={() => {
              onSyncNesmonitorRf('manual');
              document
                .getElementById('nesmonitor-rf-panel')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="rounded border border-cyan-400/60 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25 whitespace-nowrap shrink-0"
          >
            NESMONITOR + RF
          </button>
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('printable-escape-sheets')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="rounded border border-emerald-400/60 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
          >
            Láminas Imprimir
          </button>
          <button
            type="button"
            onClick={onCycleTransportMode}
            className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-amber-400/60 whitespace-nowrap shrink-0"
          >
            {transportMode === 'OFFLINE_LOCAL'
              ? 'Modo: Offline'
              : transportMode === 'SHORT_BAND_SAR'
                ? 'Modo: Banda Corta'
                : 'Modo: Wi-Fi'}
          </button>
          <button
            type="button"
            onClick={onOpenGeotechMap2D}
            className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-emerald-500/50 whitespace-nowrap shrink-0"
          >
            Mapa 1950 vs 2026 ({activeBasin.key})
          </button>
          <button
            type="button"
            onClick={() => onQuickMapJump('world')}
            className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-500/50 whitespace-nowrap shrink-0"
          >
            Vista Mundial (2D)
          </button>
          <button
            type="button"
            onClick={onToggleLiquefaction}
            className={`rounded border px-2 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
              showLiquefaction
                ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                : 'border-slate-700 bg-slate-900 text-slate-400'
            }`}
          >
            Licuación 1950 ({showLiquefaction ? 'ON' : 'OFF'})
          </button>
          <button
            type="button"
            onClick={onToggleSafeRoutes}
            className={`rounded border px-2 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
              showSafeRoutes
                ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-700 bg-slate-900 text-slate-400'
            }`}
          >
            Ruta Firme ({showSafeRoutes ? 'ON' : 'OFF'})
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] text-slate-300 whitespace-nowrap shrink-0">
            <input
              type="checkbox"
              checked={autoSync}
              onChange={onToggleAutoSync}
              className="h-3.5 w-3.5 accent-emerald-400"
            />
            <span>Auto-sync 60s</span>
          </label>
        </div>
      </section>

      {newQuakeNotice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/50 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
          <span className="font-mono text-[11px]">
            ▲ Actualización automática: {newQuakeNotice}
          </span>
          <button
            type="button"
            onClick={onDismissNewQuakeNotice}
            className="rounded border border-amber-500/40 px-2 py-0.5 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20 whitespace-nowrap shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Time Window Selector Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0F141E] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-slate-400">
            Ventana Global:
          </span>
          {TIME_WINDOWS.map((tw) => {
            const active = days === tw.days;
            return (
              <button
                key={tw.days}
                type="button"
                onClick={() => onSelectTimeWindow(tw.days, tw.label)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-cyan-400/70 bg-cyan-500/15 text-cyan-300'
                    : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600'
                }`}
              >
                {tw.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onRealtimeRefresh}
            disabled={isSyncing}
            className="inline-flex items-center gap-1 rounded-md border border-emerald-500/60 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Actualizar Todo</span>
          </button>
          <button
            type="button"
            onClick={onExecuteMirrorPulse}
            disabled={isPulsing}
            className="inline-flex items-center gap-1 rounded-md bg-violet-600 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3 w-3" />
            <span>Pulso de Espejo</span>
          </button>
        </div>

        <span className="font-mono text-[11px] text-emerald-400">
          {quakesSource === 'live'
            ? `● CelesTrak + USGS + EONET + Esfera ${sphereDensity} (${allNodes.length} nodos)`
            : `● Referencia Local + Esfera ${sphereDensity} (${allNodes.length} nodos)`}
        </span>
      </section>

      {/* 4-Column Esfera 480/960/3001 + Multi-Hazard + HMAC KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#0F141E] p-3.5">
          <div className="text-xs font-medium text-slate-400">Vectores Esfera Activa</div>
          <div className="mt-1 font-mono text-lg font-semibold text-violet-300 tabular-nums">
            {sphereDensity}
          </div>
          <div className="mt-1 text-xs text-emerald-400">
            Bucle Positivo · M1:{showMesh1 ? 'ON' : 'OFF'} · M2:{showMesh2 ? 'ON' : 'OFF'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0F141E] p-3.5">
          <div className="text-xs font-medium text-slate-400">Sismos y Tsunamis</div>
          <div className="mt-1 font-mono text-lg font-semibold text-slate-100 tabular-nums">
            {quakesCount}
          </div>
          <div
            className={`mt-1 text-xs font-medium ${
              tsunamiCount > 0 ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {tsunamiCount > 0
              ? `▲ Tsunami: ${tsunamiCount} alerta(s)`
              : '● Tsunami: 0 alertas'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0F141E] p-3.5">
          <div className="text-xs font-medium text-slate-400">Satélites y Amenazas</div>
          <div className="mt-1 font-mono text-base font-semibold text-emerald-400 tabular-nums">
            {satCount} sat · {cycloneCount + volcanoCount + landslideCount} amen.
          </div>
          <div className={`mt-1 text-xs font-medium ${slopeStatus.cls}`}>
            Ladera: {slopeStatus.label} ({landslide.score}%) · {satSource === 'live' ? 'CelesTrak' : 'Local'}
          </div>
        </div>

        <button
          type="button"
          onClick={onSwitchToInspector}
          className="rounded-xl border border-slate-800 bg-[#0F141E] p-3.5 text-left transition-colors hover:border-violet-500/50"
        >
          <div className="text-xs font-medium text-slate-400">Sello HMAC-5D y Máquina</div>
          <div className="mt-1 font-mono text-sm font-semibold text-cyan-300 tabular-nums truncate">
            {mirrorPulse?.hmacSha256 ? mirrorPulse.hmacSha256.slice(0, 16) : '--'}
          </div>
          <div className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
            {mirrorPulse?.verified ? 'Integridad verificada' : 'Sin firma'} · {validOpcodesCount} opcodes ({findings.length} aisl.)
          </div>
        </button>
      </div>

      {/* Main Dimensional Viewport: Esferas 3D(480) / 4D(960) / 5D(3001) + Cali/World 2D + Doble Malla */}
      <DimensionalViewport
        dimension={dimension}
        onDimensionChange={onDimensionChange}
        sphereDensity={sphereDensity}
        onSelectSphereMode={onSelectSphereMode}
        showMesh1={showMesh1}
        onToggleMesh1={onToggleMesh1}
        showMesh2={showMesh2}
        onToggleMesh2={onToggleMesh2}
        reliefZ={reliefZ}
        onReliefZChange={onReliefZChange}
        onQuickMapJump={onQuickMapJump}
        scope={scope}
        onActivateGlobalMesh4D={onActivateGlobalMesh4D}
        centerLat={centerLat}
        centerLon={centerLon}
        radiusKm={radiusKm}
        windowLabel={windowLabel}
        allNodes={allNodes}
        selectedIndex={selectedIndex}
        onSelectNode={onSelectNode}
        astro={astro}
        seed5D={seed5D}
        vector={vector}
        binary={binary}
        sarMedium={sarMedium}
        sarHz={sarHz}
        resonanceHz={resonanceHz}
        hypersphereVectors={mirrorPulse?.vectors || []}
        hmacShort={mirrorPulse?.hmacSha256 ? mirrorPulse.hmacSha256.slice(0, 14) : ''}
        userLocation={userLocation}
        rescueRoute={rescueRoute}
        onDownload5DPackage={onDownload5DPackage}
        activeBasin={activeBasin}
        soilStatus={soilStatus}
        showLiquefaction={showLiquefaction}
        onToggleLiquefaction={onToggleLiquefaction}
        showSafeRoutes={showSafeRoutes}
        onToggleSafeRoutes={onToggleSafeRoutes}
        onSelectBasin={onSelectBasin}
      />

      {/* Historical Liquefaction (1950 vs 2026), Evacuation & Firm Rescue Routes */}
      <GeotechBasinPanel
        activeBasin={activeBasin}
        soilStatus={soilStatus}
        showLiquefaction={showLiquefaction}
        showSafeRoutes={showSafeRoutes}
        onSelectBasin={onSelectBasin}
        onOpenGeotechMap2D={onOpenGeotechMap2D}
        onOpenGlobalBasins2D={() => onQuickMapJump('world')}
        onDownloadRescueDossierJson={onDownloadRescueDossierJson}
        onDownloadRescueDossierTxt={onDownloadRescueDossierTxt}
      />

      {/* Open Country IPTV News & Emergency Tuner */}
      <IptvTunerPanel
        countryCode={iptvCountry}
        onCountryChange={onIptvCountryChange}
        conceptualOnly={conceptualOnly}
      />

      {/* NESMONITOR Conceptual Converter + SAR RF Sync + Permission-Gated Contact Scanner */}
      <NesmonitorRfPanel
        config={nesmonitorConfig}
        onConfigChange={onNesmonitorConfigChange}
        syncState={nesmonitorSync}
        onSyncNow={onSyncNesmonitorRf}
        isSyncingNes={isSyncingNes}
        profile={profile}
        sarMedium={sarMedium}
        sarHz={sarHz}
        resonanceHz={resonanceHz}
        binary={binary}
        discoveredContacts={discoveredContacts}
        scanFeedback={scanFeedback}
        onPickDeviceContacts={onPickDeviceContacts}
        onImportLocalContactFile={onImportLocalContactFile}
        onScanInternalBuffers={onScanInternalBuffers}
        onClearDiscoveredContacts={onClearDiscoveredContacts}
        onAssignPhoneToSos={onAssignPhoneToSos}
        onDownloadNesmonitorRfJson={onDownloadNesmonitorRfJson}
        onDownloadNesmonitorRfTxt={onDownloadNesmonitorRfTxt}
      />
      </div>

      {/* Printable Country & City Escape Route Images (Cali/Colombia + All Countries) */}
      <PrintableEscapeSheetsPanel
        activeBasinKey={activeBasin.key}
        soilStatus={soilStatus}
        userLocation={userLocation}
        allNodes={allNodes}
        sarMedium={sarMedium}
        sarHz={sarHz}
        resonanceHz={resonanceHz}
        seed5D={seed5D}
        contacts={contacts}
        discoveredContacts={discoveredContacts}
        nesmonitorSync={nesmonitorSync}
        onSelectBasin={onSelectBasin}
        onStatusMessage={onStatusMessage}
      />

      <div className="space-y-4 no-print">
      {/* Multi-OS Local PWA Installer + Offline/Wi-Fi/Short-Band + Machine Language Coupling */}
      <RuntimeOfflineMachinePanel
        transportMode={transportMode}
        onSelectTransportMode={onSelectTransportMode}
        onCycleTransportMode={onCycleTransportMode}
        isOnline={isOnline}
        swReady={swReady}
        machineFrame={machineFrame}
        onCoupleMachineLanguage={onCoupleMachineLanguage}
        onSaveOfflineSnapshot={onSaveOfflineSnapshot}
        onDownloadMachineBundle={onDownloadMachineBundle}
        offlineSnapshotSavedAt={offlineSnapshotSavedAt}
      />

      {/* 6-Tab Synchronized Integration Quick Inspector */}
      <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-200">
            Corredor de Socorro y Sincronización con Noticias en Vivo
          </span>
          <span className="font-mono text-[11px] text-emerald-400">
            {isSyncing ? 'SINCRONIZANDO...' : `EN VIVO · SAR ${profile.code} (${sarMedium})`}
          </span>
        </div>

        <div className="mb-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
          {(
            [
              { id: 'socorro', label: '1. Ruta Socorro & Espera' },
              { id: 'noticias', label: '2. Noticias & Red' },
              { id: 'clima', label: '3. Clima vs. Antípoda' },
              { id: 'amenazas', label: '4. Satélites & Volcanes' },
              { id: 'solluna', label: '5. Ciclos Sol & Luna' },
              { id: 'kernel', label: '6. K0Kernel (Pulso)' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveIntegration(t.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors text-left whitespace-nowrap truncate ${
                activeIntegration === t.id
                  ? 'border-cyan-400/80 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-800 bg-[#05080f] text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#05080f] p-3 font-mono text-[11px] leading-relaxed text-slate-200">
          {activeIntegration === 'socorro' && (
            <div className="space-y-1">
              <div className="font-semibold text-cyan-300">
                [CORREDOR DE SOCORRO Y PUNTO DE ESPERA SEGURO]
              </div>
              {rescueRoute ? (
                <>
                  <div>
                    Origen ({rescueRoute.fromLabel}): [{rescueRoute.fromLat.toFixed(4)}°, {rescueRoute.fromLon.toFixed(4)}°] · Distancia al foco: <span className="text-slate-100 font-semibold tabular-nums">{rescueRoute.distKm} km</span>
                  </div>
                  <div>
                    Punto de Espera Seguro (85%):{' '}
                    <span className="text-emerald-400 font-semibold tabular-nums">
                      [{rescueRoute.stagingLat}°, {rescueRoute.stagingLon}°]
                    </span>{' '}
                    · Foco: {rescueRoute.targetTitle}
                  </div>
                  <div>
                    Despliegue sugerido:{' '}
                    <span className="text-amber-300 font-semibold">{rescueRoute.recommendedUnit}</span>
                  </div>
                </>
              ) : (
                <div>Calculando corredor conceptual de aproximación...</div>
              )}
            </div>
          )}
          {activeIntegration === 'noticias' && (
            <div className="space-y-1">
              <div className="font-semibold text-amber-300">[BOLETINES Y ALERTAS EN VIVO]</div>
              {newsItems.length === 0 ? (
                <div>Sincronizando boletines geológicos y orbitales...</div>
              ) : (
                newsItems.slice(0, 4).map((item) => (
                  <div key={item.id}>
                    <span className="text-cyan-300">[{item.tag}]</span> {item.title} · <span className="text-slate-400">{item.time}</span>
                  </div>
                ))
              )}
            </div>
          )}
          {activeIntegration === 'clima' && (
            <div>
              <span className="font-semibold text-cyan-300">[REAL VS. ANTÍPODA 180°]</span>{' '}
              Real: {climateComparison.real.temperatureC ?? '--'} °C / {climateComparison.real.windSpeedKmh ?? '--'} km/h ·{' '}
              Inverso: {climateComparison.inverse.temperatureC ?? '--'} °C / {climateComparison.inverse.windSpeedKmh ?? '--'} km/h ·{' '}
              Δ {climateComparison.tempGradientC} °C
            </div>
          )}
          {activeIntegration === 'amenazas' && (
            <div className="space-y-1">
              <div>
                <span className="font-semibold text-emerald-400">[SATÉLITES CELESTRAK ({satCount})]</span>{' '}
                {satNames || 'Cargando constelación...'}
              </div>
              <div>
                <span className="font-semibold text-amber-300">[NASA EONET MULTI-AMENAZA]</span>{' '}
                {cycloneCount} ciclones · {volcanoCount} volcanes · {landslideCount} laderas · {hazardNames || 'Sin alertas activas'}
              </div>
            </div>
          )}
          {activeIntegration === 'solluna' && (
            <div>
              <span className="font-semibold text-indigo-300">[EFEMÉRIDES SOL Y LUNA]</span>{' '}
              {astro.phaseName} ({astro.illumination}%) · Día sinódico {astro.lunarAgeDays}/29.5 · Decl. Solar {astro.solarDeclination}° · Marea Grav {astro.tidalForce}%
            </div>
          )}
          {activeIntegration === 'kernel' && (
            <pre className="max-h-36 overflow-auto text-cyan-300">
              {mirrorPulse?.jsonPreview || 'Ejecuta Pulso de Espejo para generar el bloque K0.'}
            </pre>
          )}
        </div>
      </section>

      {/* K0Kernel + Satellites + AES-256 Vault + Astro/Climate + Inverse Nodes + Unified List */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-5">
          <K0KernelPanel
            hypersphereMode={hypersphereMode}
            onHypersphereModeChange={onHypersphereModeChange}
            sphereDensity={sphereDensity}
            onSelectSphereMode={onSelectSphereMode}
            ownerLabel={ownerLabel}
            onOwnerLabelChange={onOwnerLabelChange}
            localEndpoint={localEndpoint}
            onLocalEndpointChange={onLocalEndpointChange}
            mirrorPulse={mirrorPulse}
            onExecuteMirrorPulse={onExecuteMirrorPulse}
            onVerifyHmac={onVerifyHmac}
            isPulsing={isPulsing}
          />
          <SatellitePanel
            satGroup={satGroup}
            onSatGroupChange={onSatGroupChange}
            satSource={satSource}
            satError={satError}
            allNodes={allNodes}
            selectedIndex={selectedIndex}
            onSelectNode={onSelectNode}
          />
          <CryptoVaultPanel
            seed5D={seed5D}
            ephemeralSaltHex={ephemeralSaltHex}
            passphrase={passphrase}
            onPassphraseChange={onPassphraseChange}
            onDownloadEncrypted5D={onDownloadEncrypted5D}
            onRotateSeed={onRotateSeed}
            onClearLocalSession={onClearLocalSession}
            vaultStatus={vaultStatus}
          />
          <AstroClimatePanel
            astro={astro}
            selectedNode={selectedNode}
            climateComparison={climateComparison}
          />
          <InverseNodesPanel
            allNodes={allNodes}
            selectedIndex={selectedIndex}
            onSelectNode={onSelectNode}
            globalAttenuation={globalAttenuation}
            onGlobalAttenuationChange={onGlobalAttenuationChange}
            onNodeAttenuationChange={onNodeAttenuationChange}
            onResetAttenuation={onResetAttenuation}
          />
        </div>

        {/* Unified Multi-Hazard Events List */}
        <section className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#0F141E] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Eventos y Satélites Globales ({filteredListNodes.length})
              </h3>
              <p className="text-xs text-slate-400">
                Haz clic en cualquier nodo u órbita para comparar su clima real vs. su antípoda inversa
              </p>
            </div>

            <select
              value={hazardFilter}
              onChange={(e) => onHazardFilterChange(e.target.value as HazardFilter)}
              aria-label="Filtrar categoría de evento"
              className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            >
              <option value="ALL">Todos (Satélites / Sismos / Amenazas)</option>
              <option value="SAT">Solo Satélites de Observación</option>
              <option value="QUAKE">Solo Sismos / Tsunamis</option>
              <option value="CYCLONE">Solo Ciclones / Tormentas</option>
              <option value="VOLCANO">Solo Volcanes</option>
              <option value="LANDSLIDE">Solo Desplazamiento Rocas</option>
            </select>
          </div>

          {quakesError && (
            <p className="mb-2 text-xs text-amber-400">
              Nota: {quakesError}. Mostrando referencia conceptual local.
            </p>
          )}

          <div className="telemetry-scroll max-h-[820px] divide-y divide-slate-800/80 overflow-y-auto pr-1">
            {filteredListNodes.length === 0 ? (
              <p className="py-6 text-xs text-slate-400">
                Sin eventos registrados en esta categoría.
              </p>
            ) : (
              filteredListNodes.map((n) => {
                const isSelected = n.index === selectedIndex;
                const typeColor =
                  n.type === 'SAT'
                    ? 'text-emerald-400'
                    : n.type === 'VOLCANO'
                      ? 'text-rose-400'
                      : n.type === 'CYCLONE'
                        ? 'text-purple-300'
                        : n.type === 'LANDSLIDE'
                          ? 'text-amber-300'
                          : 'text-cyan-300';
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => onSelectNode(n.index)}
                    className={`w-full px-3 py-2.5 text-left text-xs transition-colors ${
                      isSelected ? 'bg-cyan-500/15' : 'hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-100 truncate">
                        <span className="mr-1.5 font-mono text-slate-400">
                          #{n.index + 1}
                        </span>
                        {n.title}
                      </span>
                      <span className={`font-mono text-[11px] font-semibold shrink-0 ${typeColor}`}>
                        {n.label}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-400 tabular-nums">
                      <span>
                        [{n.lat.toFixed(2)}°, {n.lon.toFixed(2)}°]
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {n.type === 'SAT' ? 'Alt' : 'Prof'}: {n.depth.toFixed(1)} km
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{new Date(n.time).toLocaleString('es-ES')}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Inverse Daily Series + 5D Vector Prism */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <InverseAnalysisPanel inverse={inverse} astro={astro} seed5D={seed5D} />
        </div>
        <div className="xl:col-span-6">
          <QuantumPrismCanvas
            vector={vector}
            binary={binary}
            sarMedium={sarMedium}
            sarHz={sarHz}
            resonanceHz={resonanceHz}
            onResonanceChange={onResonanceChange}
            seed5D={seed5D}
          />
        </div>
      </div>

      {/* Regional SAR Spectrum & Live Geological/Network News Feed */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#0F141E] p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Espectro SAR por País ({profile.name}) y Telemetría Marina
              </h2>
              <p className="text-xs text-slate-400">
                Dominio:{' '}
                <span
                  className={
                    sarMedium === 'AGUA'
                      ? 'font-medium text-sky-400'
                      : sarMedium === 'AIRE'
                        ? 'font-medium text-emerald-400'
                        : 'font-medium text-amber-400'
                  }
                >
                  {sarMedium}
                </span>{' '}
                · Banda:{' '}
                <span
                  className={
                    isWideBand ? 'font-medium text-emerald-400' : 'font-medium text-amber-400'
                  }
                >
                  {isWideBand ? 'Banda Ancha' : 'Banda Corta (SAR)'}
                </span>{' '}
                · Oleaje:{' '}
                <span className="font-mono text-cyan-300 tabular-nums">
                  {marine.waveHeight !== null
                    ? `${marine.waveHeight} m (${marine.wavePeriod} s)`
                    : 'Zona continental'}
                </span>
              </p>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              Base {profile.freqBase} MHz · {binary.byteHigh} {binary.byteLow}
            </span>
          </div>

          <div className="flex h-12 items-end gap-1 rounded-lg border border-slate-800 bg-[#05080f] p-2">
            {spectrumBars.map((heightPct, idx) => (
              <div
                key={idx}
                style={{ height: `${heightPct}%` }}
                className={`flex-1 rounded-t-sm transition-all duration-200 ${
                  sarMedium === 'AGUA'
                    ? 'bg-sky-400/85'
                    : sarMedium === 'AIRE'
                      ? 'bg-emerald-400/85'
                      : 'bg-amber-400/85'
                }`}
                title={`Canal ${idx + 1}: ${heightPct}%`}
              />
            ))}
          </div>

          <div className="mt-2.5 space-y-1 text-xs text-slate-300">
            <div className="font-mono text-[11px] text-cyan-300">
              Canal SAR ({sarMedium}):{' '}
              {sarMedium === 'AGUA'
                ? profile.sarAgua
                : sarMedium === 'AIRE'
                  ? profile.sarAire
                  : profile.sarTierra}
            </div>
            <div className="grid grid-cols-1 gap-1.5 md:grid-cols-2">
              <div className="truncate">{profile.wide}</div>
              <div className="truncate">{profile.narrow}</div>
            </div>
          </div>
          <div className="mt-2 font-mono text-[11px] text-slate-400 break-all">
            SHA-256: {sha256 || 'Calculando huella local...'}
          </div>
        </section>

        <section className="xl:col-span-5 rounded-xl border border-slate-800 bg-[#0F141E] p-4">
          <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <h2 className="text-sm font-semibold text-slate-100">
              Boletín Noticias y Alertas de Red
            </h2>
            <span className="font-mono text-[11px] text-emerald-400">
              FEED EN VIVO ({newsItems.length})
            </span>
          </div>

          <div className="telemetry-scroll max-h-[168px] divide-y divide-slate-800/80 overflow-y-auto pr-1">
            {newsItems.length === 0 ? (
              <p className="py-4 text-xs text-slate-400">
                Cargando boletines geológicos y orbitales...
              </p>
            ) : (
              newsItems.map((item) => {
                const tagCls =
                  item.severity === 'alert'
                    ? 'text-rose-400'
                    : item.severity === 'warn'
                      ? 'text-amber-300'
                      : 'text-cyan-300';
                return (
                  <div key={item.id} className="py-2 text-xs">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                      <span className={`font-semibold ${tagCls}`}>{item.tag}</span>
                      <span className="text-slate-400 tabular-nums">{item.time}</span>
                    </div>
                    <p className="mt-0.5 text-slate-200 leading-snug">{item.title}</p>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
      </div>
    </div>
  );
};
