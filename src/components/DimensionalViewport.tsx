import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Download, Layers, MapPin, Pause, Play } from 'lucide-react';
import { GLOBAL_BASINS } from '../data/basins';
import {
  buildDxfExport,
  buildKmlExport,
  buildMeshGeoJson,
  downloadTextFile,
} from '../services/telemetry';
import type {
  AstroCycleData,
  BaseMapMode,
  BasinKey,
  BinaryHydronState,
  DimensionMode,
  GeotechBasin,
  GeotechSoilStatus,
  HypersphereVector,
  RescueRoute,
  SarMedium,
  ScopeMode,
  SphereDensity,
  UnifiedNode5D,
  UserLocationState,
  Vector5D,
} from '../types/hydron';

interface DimensionalViewportProps {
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
  scope: ScopeMode;
  onActivateGlobalMesh4D: () => void;
  centerLat: number;
  centerLon: number;
  radiusKm: number;
  windowLabel: string;
  allNodes: UnifiedNode5D[];
  selectedIndex: number;
  onSelectNode: (idx: number) => void;
  astro: AstroCycleData;
  seed5D: string;
  vector: Vector5D;
  binary: BinaryHydronState;
  sarMedium: SarMedium;
  sarHz: number;
  resonanceHz: number;
  hypersphereVectors: HypersphereVector[];
  hmacShort: string;
  userLocation: UserLocationState;
  rescueRoute: RescueRoute | null;
  onDownload5DPackage: () => void;
  activeBasin: GeotechBasin;
  soilStatus: GeotechSoilStatus;
  showLiquefaction: boolean;
  onToggleLiquefaction: () => void;
  showSafeRoutes: boolean;
  onToggleSafeRoutes: () => void;
  onSelectBasin: (key: BasinKey) => void;
}

interface ProjectedSphereNode {
  node: UnifiedNode5D;
  sx: number;
  sy: number;
  ix: number;
  iy: number;
  zDepth: number;
}

function project3D(
  x: number,
  y: number,
  z: number,
  radius: number,
  cx: number,
  cy: number,
  angleY: number,
  angleX: number,
): { sx: number; sy: number; zDepth: number } {
  const cosY = Math.cos(angleY);
  const sinY = Math.sin(angleY);
  const x1 = x * cosY - z * sinY;
  const z1 = z * cosY + x * sinY;

  const cosX = Math.cos(angleX);
  const sinX = Math.sin(angleX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = z1 * cosX + y * sinX;

  const scale = 600 / (600 + z2 * radius);
  return {
    sx: cx + x1 * radius * scale,
    sy: cy + y2 * radius * scale,
    zDepth: z2,
  };
}

function latLonToXYZ(
  lat: number,
  lon: number,
  lift = 1.0,
): { x: number; y: number; z: number } {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return {
    x: -lift * Math.sin(phi) * Math.cos(theta),
    y: lift * Math.cos(phi),
    z: lift * Math.sin(phi) * Math.sin(theta),
  };
}

export const DimensionalViewport: React.FC<DimensionalViewportProps> = ({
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
  scope,
  centerLat,
  centerLon,
  radiusKm,
  allNodes,
  selectedIndex,
  onSelectNode,
  astro,
  seed5D,
  binary,
  sarMedium,
  resonanceHz,
  hypersphereVectors,
  hmacShort,
  userLocation,
  rescueRoute,
  onDownload5DPackage,
  activeBasin,
  soilStatus,
  showLiquefaction,
  onToggleLiquefaction,
  showSafeRoutes,
  onToggleSafeRoutes,
  onSelectBasin,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const roadsLayerRef = useRef<L.TileLayer | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const meshGroupRef = useRef<L.LayerGroup | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const projectedNodesRef = useRef<ProjectedSphereNode[]>([]);

  const [baseMapMode, setBaseMapMode] = useState<BaseMapMode>('sat');
  const [autoRotate, setAutoRotate] = useState(true);
  const angleYRef = useRef(0.45);
  const angleXRef = useRef(0.28);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: true,
    }).setView(
      scope === 'GLOBAL' ? [10.0, -30.0] : [centerLat, centerLon],
      scope === 'GLOBAL' ? 2 : 12,
    );

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Esri World Imagery',
        maxZoom: 18,
      },
    ).addTo(map);

    const roadsLayer = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: 'OpenStreetMap',
        opacity: 0.42,
        className: 'blue-tint-layer',
        maxZoom: 18,
      },
    );

    const meshGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    roadsLayerRef.current = roadsLayer;
    meshGroupRef.current = meshGroup;
    markersGroupRef.current = markersGroup;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Invalidate map size and center when toggling 2D / scope / coordinates / activeBasin
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (dimension === '2D') {
      window.setTimeout(() => map.invalidateSize(), 60);
    }
    if (scope === 'GLOBAL') {
      map.setView([15.0, -35.0], 2, { animate: true });
    } else {
      const distToBasin = Math.hypot(
        centerLat - activeBasin.center[0],
        centerLon - activeBasin.center[1],
      );
      if (distToBasin < 0.35) {
        map.setView(activeBasin.center, activeBasin.zoom, { animate: true });
      } else {
        const zoomLevel =
          Math.hypot(centerLat - userLocation.lat, centerLon - userLocation.lon) < 0.25 ? 11 : 6;
        map.setView([centerLat, centerLon], zoomLevel, { animate: true });
      }
    }
  }, [dimension, scope, centerLat, centerLon, userLocation.lat, userLocation.lon, activeBasin]);

  // Toggle base map mode (Satellite vs Blue Grid Overlay)
  useEffect(() => {
    const map = mapRef.current;
    const roads = roadsLayerRef.current;
    if (!map || !roads) return;

    if (baseMapMode === 'grid') {
      if (!map.hasLayer(roads)) roads.addTo(map);
    } else {
      if (map.hasLayer(roads)) map.removeLayer(roads);
    }
  }, [baseMapMode]);

  // Redraw 2D Leaflet markers + Malla 1 / Malla 2
  useEffect(() => {
    const markersGroup = markersGroupRef.current;
    const meshGroup = meshGroupRef.current;
    if (!markersGroup || !meshGroup) return;

    markersGroup.clearLayers();
    meshGroup.clearLayers();

    if (scope === 'REGIONAL') {
      L.circle([centerLat, centerLon], {
        radius: Math.max(50, radiusKm) * 1000,
        color: '#22d3ee',
        weight: 1,
        opacity: 0.35,
        fillColor: '#22d3ee',
        fillOpacity: 0.03,
        dashArray: '4 4',
      }).addTo(meshGroup);

      L.circleMarker([userLocation.lat, userLocation.lon], {
        radius: 7,
        color: '#ffffff',
        fillColor: '#10b981',
        fillOpacity: 1,
        weight: 2,
      })
        .bindPopup(
          `<strong>${userLocation.label}</strong><br/>Lat: ${userLocation.lat.toFixed(5)}<br/>Lon: ${userLocation.lon.toFixed(5)}`,
        )
        .addTo(markersGroup);
    } else {
      L.circleMarker([userLocation.lat, userLocation.lon], {
        radius: 6,
        color: '#ffffff',
        fillColor: '#10b981',
        fillOpacity: 0.95,
        weight: 1.5,
      })
        .bindPopup(
          `<strong>${userLocation.label}</strong><br/>Lat: ${userLocation.lat.toFixed(4)}<br/>Lon: ${userLocation.lon.toFixed(4)}`,
        )
        .addTo(markersGroup);
    }

    if (rescueRoute) {
      L.polyline(
        [
          [rescueRoute.fromLat, rescueRoute.fromLon],
          [rescueRoute.stagingLat, rescueRoute.stagingLon],
          [rescueRoute.targetLat, rescueRoute.targetLon],
        ],
        {
          color: '#f59e0b',
          weight: 2.5,
          dashArray: '6 6',
          opacity: 0.9,
        },
      ).addTo(meshGroup);

      L.circleMarker([rescueRoute.stagingLat, rescueRoute.stagingLon], {
        radius: 6,
        color: '#ffffff',
        fillColor: '#f59e0b',
        fillOpacity: 0.95,
        weight: 1.5,
      })
        .bindPopup(
          `<strong>Punto de Espera Seguro (85%)</strong><br/>Distancia: ${rescueRoute.distKm} km<br/>${rescueRoute.recommendedUnit}`,
        )
        .addTo(markersGroup);
    }

    const coords: Array<[number, number]> = [];
    allNodes.forEach((n) => {
      coords.push([n.lat, n.lon]);
      const isSel = n.index === selectedIndex;

      let color = '#22d3ee';
      if (n.type === 'SAT') color = '#10b981';
      else if (n.type === 'VOLCANO') color = '#ef4444';
      else if (n.type === 'CYCLONE') color = '#a78bfa';
      else if (n.type === 'LANDSLIDE') color = '#f59e0b';
      else if (n.intensity >= 5.5) color = '#ef4444';

      const baseRadius =
        n.type === 'SAT'
          ? 5.5
          : n.type === 'QUAKE'
            ? Math.max(4, n.intensity * 1.6)
            : 6;
      const marker = L.circleMarker([n.lat, n.lon], {
        radius: isSel ? baseRadius + 2.5 : baseRadius,
        color: isSel ? '#ffffff' : color,
        fillColor: color,
        fillOpacity: 0.78,
        weight: isSel ? 2 : 1,
      }).bindPopup(
        `<strong>#${n.index + 1} · ${n.label}</strong><br/>${n.title}<br/>${n.type === 'SAT' ? 'Altitud' : 'Prof'}: ${n.depth.toFixed(1)} km`,
      );
      marker.on('click', () => onSelectNode(n.index));
      marker.addTo(markersGroup);

      if (showMesh2 && isSel) {
        L.polyline(
          [
            [n.lat, n.lon],
            [n.invLat, n.invLon],
          ],
          { color: '#a78bfa', weight: 1.5, dashArray: '4 4', opacity: 0.75 },
        ).addTo(meshGroup);
      }
    });

    // Global 1950 vs 2026 Geotechnical Liquefaction Zones & Firm Anti-Liquefaction Routes
    Object.values(GLOBAL_BASINS).forEach((b) => {
      const isAct = b.key === activeBasin.key;
      if (showLiquefaction) {
        const poly = L.polygon(b.softZonePolygon as [number, number][], {
          color: isAct ? '#ef4444' : '#f59e0b',
          fillColor: isAct ? '#ef4444' : '#f59e0b',
          fillOpacity: isAct ? 0.34 : 0.2,
          weight: isAct ? 2.2 : 1.4,
        }).bindPopup(
          `<strong>Zona de Licuación Histórica (1950 vs 2026)</strong><br/><b>${b.name}</b> · Vs30: ${b.vs30} m/s<br/><span style="color:#b91c1c"><b>1950:</b></span> ${b.hist1950}<br/><span style="color:#0369a1"><b>2026:</b></span> ${b.modern2026}`,
        );
        poly.on('click', () => onSelectBasin(b.key));
        poly.addTo(meshGroup);
      }

      if (showSafeRoutes) {
        L.polyline(b.vulnerableRoute as [number, number][], {
          color: '#ef4444',
          weight: isAct ? 2.4 : 1.5,
          dashArray: '5, 6',
          opacity: isAct ? 0.92 : 0.45,
        })
          .bindPopup(
            `<strong>Ruta Directa Descartada (Suelo Blando)</strong><br/>${b.name} · Cruza relleno aluvial susceptible a licuación.`,
          )
          .addTo(meshGroup);

        L.polyline(b.firmRoute as [number, number][], {
          color: '#10b981',
          weight: isAct ? 4.2 : 2.5,
          opacity: isAct ? 0.96 : 0.55,
        })
          .bindPopup(
            `<strong>Corredor Seguro Suelo Firme (${b.name})</strong><br/>${b.stagingNote}`,
          )
          .addTo(meshGroup);

        const stMarker = L.circleMarker(b.stagingPoint as [number, number], {
          radius: isAct ? 6.5 : 4.5,
          color: '#ffffff',
          fillColor: '#10b981',
          fillOpacity: 0.96,
          weight: 2,
        }).bindPopup(
          `<strong>Punto de Espera Suelo Firme · ${b.name}</strong><br/>${b.stagingNote}`,
        );
        stMarker.on('click', () => onSelectBasin(b.key));
        stMarker.addTo(markersGroup);
      }
    });

    if (showMesh1 && coords.length > 1) {
      for (let i = 0; i < coords.length; i++) {
        for (let j = i + 1; j < Math.min(coords.length, i + 4); j++) {
          const dist = Math.hypot(coords[i][0] - coords[j][0], coords[i][1] - coords[j][1]);
          if (scope === 'REGIONAL' || dist < 45) {
            L.polyline([coords[i], coords[j]], {
              color: '#0ea5e9',
              weight: 1,
              opacity: 0.35,
            }).addTo(meshGroup);
          }
        }
      }
    }
  }, [
    scope,
    centerLat,
    centerLon,
    radiusKm,
    allNodes,
    showMesh1,
    showMesh2,
    selectedIndex,
    userLocation,
    rescueRoute,
    onSelectNode,
    activeBasin,
    showLiquefaction,
    showSafeRoutes,
    onSelectBasin,
  ]);

  // 3D / 4D / 5D Spherical Engine (Esferas 480 · 960 · 3001 + Doble Malla)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (dimension === '2D') {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const renderFrame = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(320, Math.round(rect.height));

      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = '#04070e';
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2 - 14;
      const radius = Math.min(w, h) * 0.35;

      if (autoRotate && !dragRef.current.active && !prefersReducedMotion) {
        angleYRef.current += 0.0045;
      }

      const angY = angleYRef.current;
      const angX = angleXRef.current;

      // 1. MALLA 1: RETÍCULA GEODÉSICA DEM (Paralelos y Meridianos)
      if (showMesh1) {
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
        ctx.lineWidth = 1;
        for (let lat = -75; lat <= 75; lat += 15) {
          ctx.beginPath();
          for (let lon = -180; lon <= 180; lon += 12) {
            const p3 = latLonToXYZ(lat, lon, 1.0);
            const p2 = project3D(p3.x, p3.y, p3.z, radius, cx, cy, angY, angX);
            if (lon === -180) ctx.moveTo(p2.sx, p2.sy);
            else ctx.lineTo(p2.sx, p2.sy);
          }
          ctx.stroke();
        }
        for (let lon = -180; lon < 180; lon += 20) {
          ctx.beginPath();
          for (let lat = -90; lat <= 90; lat += 12) {
            const p3 = latLonToXYZ(lat, lon, 1.0);
            const p2 = project3D(p3.x, p3.y, p3.z, radius, cx, cy, angY, angX);
            if (lat === -90) ctx.moveTo(p2.sx, p2.sy);
            else ctx.lineTo(p2.sx, p2.sy);
          }
          ctx.stroke();
        }
      }

      // 2. PUNTOS DE LA ESFERA ACTIVA (480 en 3D, 960 en 4D, 3001 en 5D)
      const baseRgb =
        sphereDensity === 3001
          ? '139, 92, 246'
          : sphereDensity === 960
            ? '16, 185, 129'
            : '56, 189, 248';
      const dotSize = sphereDensity === 3001 ? 1.5 : 2;

      for (let i = 0; i < hypersphereVectors.length; i++) {
        const v = hypersphereVectors[i];
        const p2 = project3D(v.x, v.y, v.z, radius, cx, cy, angY, angX);
        const frontAlpha = p2.zDepth < 0 ? 0.56 : 0.12;
        const wBoost = 0.75 + Math.abs(v.w5) * 0.25;
        ctx.fillStyle = `rgba(${baseRgb}, ${(frontAlpha * wBoost).toFixed(3)})`;
        ctx.fillRect(p2.sx, p2.sy, dotSize, dotSize);
      }

      // 2.5. CORREDOR DE SOCORRO EN LA ESFERA (Usuario -> Punto Espera 85% -> Foco Activo)
      if (rescueRoute) {
        const u3 = latLonToXYZ(rescueRoute.fromLat, rescueRoute.fromLon, 1.04);
        const s3 = latLonToXYZ(rescueRoute.stagingLat, rescueRoute.stagingLon, 1.05);
        const t3 = latLonToXYZ(rescueRoute.targetLat, rescueRoute.targetLon, 1.06);
        const u2 = project3D(u3.x, u3.y, u3.z, radius, cx, cy, angY, angX);
        const s2 = project3D(s3.x, s3.y, s3.z, radius, cx, cy, angY, angX);
        const t2 = project3D(t3.x, t3.y, t3.z, radius, cx, cy, angY, angX);

        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(u2.sx, u2.sy);
        ctx.lineTo(s2.sx, s2.sy);
        ctx.lineTo(t2.sx, t2.sy);
        ctx.stroke();

        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(u2.sx, u2.sy, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(s2.sx, s2.sy, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2.6. PROYECCIÓN DE CUENCAS DE LICUACIÓN 1950 vs 2026 EN LA ESFERA
      Object.values(GLOBAL_BASINS).forEach((b) => {
        const isAct = b.key === activeBasin.key;
        const b3 = latLonToXYZ(b.center[0], b.center[1], isAct ? 1.05 : 1.02);
        const b2 = project3D(b3.x, b3.y, b3.z, radius, cx, cy, angY, angX);
        if (b2.zDepth < 0.25 || isAct) {
          ctx.fillStyle = isAct ? '#10b981' : 'rgba(245, 158, 11, 0.78)';
          ctx.beginPath();
          ctx.arc(b2.sx, b2.sy, isAct ? 5.2 : 3.0, 0, Math.PI * 2);
          ctx.fill();
          if (isAct) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.fillStyle = '#a7f3d0';
            ctx.font = '600 10px "IBM Plex Mono", monospace';
            ctx.fillText(`${b.key} · Vs30 ${b.vs30}`, b2.sx + 7, b2.sy - 5);
          }
        }
      });

      // 3. PROYECTAR NODOS REALES + MALLA 2 (SIMETRÍA INVERSA 180°)
      const projectedList: ProjectedSphereNode[] = [];
      allNodes.forEach((n) => {
        const gain = dimension === '5D' ? Math.max(0.06, (100 - n.attenuation) / 100) : 1;
        const lift = 1.0 + Math.min(8, n.intensity) * 0.03 * reliefZ;
        const pReal3 = latLonToXYZ(n.lat, n.lon, lift);
        const pReal2 = project3D(pReal3.x, pReal3.y, pReal3.z, radius, cx, cy, angY, angX);

        const pInv3 = latLonToXYZ(n.invLat, n.invLon, 1.02);
        const pInv2 = project3D(pInv3.x, pInv3.y, pInv3.z, radius, cx, cy, angY, angX);

        projectedList.push({
          node: n,
          sx: pReal2.sx,
          sy: pReal2.sy,
          ix: pInv2.sx,
          iy: pInv2.sy,
          zDepth: pReal2.zDepth,
        });

        const isSel = n.index === selectedIndex;

        if (showMesh2) {
          ctx.strokeStyle = isSel
            ? `rgba(245, 158, 11, ${0.85 * gain})`
            : `rgba(139, 92, 246, ${0.22 * gain})`;
          ctx.lineWidth = isSel ? 1.5 : 0.8;
          ctx.beginPath();
          ctx.moveTo(pReal2.sx, pReal2.sy);
          ctx.lineTo(pInv2.sx, pInv2.sy);
          ctx.stroke();

          ctx.fillStyle = `rgba(16, 185, 129, ${0.78 * gain})`;
          ctx.beginPath();
          ctx.arc(pInv2.sx, pInv2.sy, isSel ? 4 * gain : 2.3 * gain, 0, Math.PI * 2);
          ctx.fill();
        }

        // Relief stem from sphere surface to lifted node
        const pBase3 = latLonToXYZ(n.lat, n.lon, 1.0);
        const pBase2 = project3D(pBase3.x, pBase3.y, pBase3.z, radius, cx, cy, angY, angX);
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pBase2.sx, pBase2.sy);
        ctx.lineTo(pReal2.sx, pReal2.sy);
        ctx.stroke();

        let nodeColor = `rgba(34, 211, 238, ${gain})`;
        if (n.type === 'SAT') nodeColor = `rgba(16, 185, 129, ${gain})`;
        else if (n.type === 'VOLCANO') nodeColor = `rgba(239, 68, 68, ${gain})`;
        else if (n.type === 'CYCLONE') nodeColor = `rgba(167, 139, 250, ${gain})`;
        else if (n.type === 'LANDSLIDE') nodeColor = `rgba(245, 158, 11, ${gain})`;
        else if (n.intensity >= 5.5) nodeColor = `rgba(239, 68, 68, ${gain})`;

        const nodeR = isSel ? 6.5 : n.type === 'SAT' ? 4.2 : Math.max(3, n.intensity * 0.85);
        ctx.fillStyle = isSel ? '#f59e0b' : nodeColor;
        ctx.beginPath();
        ctx.arc(pReal2.sx, pReal2.sy, nodeR, 0, Math.PI * 2);
        ctx.fill();

        if (isSel) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.fillStyle = '#f8fafc';
          ctx.font = '600 10px "IBM Plex Mono", monospace';
          ctx.fillText(`#${n.index + 1} ${n.label}`, pReal2.sx + 8, pReal2.sy + 3);
        }
      });

      projectedNodesRef.current = projectedList;

      // Connect sequential nodes in Malla 2 during 4D / 5D modes
      if (showMesh2 && (dimension === '4D' || dimension === '5D') && projectedList.length > 1) {
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
        ctx.lineWidth = 1;
        const limit = Math.min(projectedList.length - 1, 60);
        for (let i = 0; i < limit; i++) {
          ctx.beginPath();
          ctx.moveTo(projectedList[i].sx, projectedList[i].sy);
          ctx.lineTo(projectedList[i + 1].sx, projectedList[i + 1].sy);
          ctx.stroke();
        }
      }

      // Binary 16-bit HYDRON strip inside canvas
      const bitW = 10;
      const gap = 2;
      const startX = Math.max(16, w - 215);
      const bitY = h - 76;
      for (let i = 0; i < 16; i++) {
        const isOne = binary.bits16[i] === '1';
        const bx = startX + i * (bitW + gap);
        ctx.fillStyle = isOne ? 'rgba(56, 189, 248, 0.25)' : 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = isOne ? '#38bdf8' : '#1e293b';
        ctx.fillRect(bx, bitY, bitW, 12);
        ctx.strokeRect(bx, bitY, bitW, 12);
        ctx.fillStyle = isOne ? '#e0f2fe' : '#64748b';
        ctx.font = '9px "IBM Plex Mono", monospace';
        ctx.fillText(binary.bits16[i], bx + 2, bitY + 9);
      }

      const satTotal = projectedList.filter((p) => p.node.type === 'SAT').length;
      ctx.fillStyle = '#22d3ee';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(
        `ESFERA ${dimension} (${sphereDensity} VECT) · CUENCA ${activeBasin.key} (${soilStatus.dynamicLiqIndex}%) · Z:${reliefZ.toFixed(1)}x · SAT:${satTotal}`,
        16,
        h - 66,
      );

      ctx.restore();

      if (autoRotate && !prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [
    dimension,
    sphereDensity,
    showMesh1,
    showMesh2,
    reliefZ,
    allNodes,
    selectedIndex,
    hypersphereVectors,
    binary,
    resonanceHz,
    autoRotate,
    rescueRoute,
    activeBasin,
    soilStatus.dynamicLiqIndex,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    angleYRef.current += dx * 0.008;
    angleXRef.current = Math.max(-1.2, Math.min(1.2, angleXRef.current + dy * 0.006));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    let closestIdx = -1;
    let minDist = 18;

    projectedNodesRef.current.forEach((p) => {
      const d1 = Math.hypot(mx - p.sx, my - p.sy);
      const d2 = showMesh2 ? Math.hypot(mx - p.ix, my - p.iy) : Infinity;
      const d = Math.min(d1, d2);
      if (d < minDist) {
        minDist = d;
        closestIdx = p.node.index;
      }
    });

    if (closestIdx >= 0) {
      onSelectNode(closestIdx);
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0F141E] p-3.5">
      {/* Top Bar: Esferas 3D(480) / 4D(960) / 5D(3001) + 2D Map Jumps + CAD Exports */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#05080f] p-1">
          <button
            type="button"
            onClick={() => onSelectSphereMode(480, '3D')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              dimension === '3D' && sphereDensity === 480
                ? 'bg-cyan-400 text-slate-950'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Esfera 3D (480)
          </button>
          <button
            type="button"
            onClick={() => onSelectSphereMode(960, '4D')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              dimension === '4D' && sphereDensity === 960
                ? 'bg-emerald-400 text-slate-950'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Esfera 4D (960)
          </button>
          <button
            type="button"
            onClick={() => onSelectSphereMode(3001, '5D')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              dimension === '5D' && sphereDensity === 3001
                ? 'bg-violet-500 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Esfera 5D (3001)
          </button>
          <button
            type="button"
            onClick={() => onQuickMapJump('user')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              dimension === '2D' && scope === 'REGIONAL'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Mapa Geotécnico (2D)
          </button>
          <button
            type="button"
            onClick={() => onQuickMapJump('world')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              dimension === '2D' && scope === 'GLOBAL'
                ? 'bg-cyan-400 text-slate-950'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Cuencas Globales (2D)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {dimension !== '2D' && (
            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 whitespace-nowrap shrink-0"
            >
              {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{autoRotate ? 'Rotando' : 'Rotar'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                `hydron_esfera_${sphereDensity}.dxf`,
                buildDxfExport(allNodes, dimension, showMesh1, showMesh2),
                'application/dxf',
              )
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>AutoCAD DXF</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                `hydron_esfera_${sphereDensity}.kml`,
                buildKmlExport(allNodes, dimension, showMesh2),
                'application/vnd.google-earth.kml+xml',
              )
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>KML 3D</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                `malla_multiamenaza_4d_${seed5D.toLowerCase()}.geojson`,
                buildMeshGeoJson(allNodes, centerLat, centerLon, seed5D),
                'application/geo+json',
              )
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>GeoJSON</span>
          </button>
          <button
            type="button"
            onClick={onDownload5DPackage}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-2.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-300 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Paquete 5D (.json)</span>
          </button>
        </div>
      </div>

      {/* Interactive Map + Draggable 3D/4D/5D Spherical Viewport */}
      <div className="relative h-[530px] w-full overflow-hidden rounded-lg border border-slate-800 bg-[#04070e]">
        <div
          ref={mapContainerRef}
          className={`h-full w-full z-0 ${dimension === '2D' ? 'block' : 'hidden'}`}
        />
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onClick={handleCanvasClick}
          className={`absolute inset-0 z-[500] h-full w-full ${
            dimension === '2D' ? 'hidden pointer-events-none' : 'block cursor-grab active:cursor-grabbing'
          }`}
        />

        {/* HUD Overlay */}
        <div className="pointer-events-none absolute left-12 top-3 z-[600] flex flex-wrap items-center gap-3 rounded-lg border border-slate-700/80 bg-[#060a12]/90 px-3 py-1.5 font-mono text-[11px] text-slate-200 tabular-nums">
          <span>
            ESFERA: {dimension} ({sphereDensity}) · SAR: {sarMedium} · {activeBasin.key}
          </span>
          <span className="text-amber-300">
            Licuación {soilStatus.dynamicLiqIndex}% · Vs30 {activeBasin.vs30} m/s
          </span>
          <span className="text-cyan-300">
            Luna {astro.illumination}% · HMAC {hmacShort || '--'}
          </span>
        </div>

        {/* Bottom Viewport Toolbar: Dual Mesh + Geotechnical Layers + Relief Z + 2D Layers */}
        <div className="absolute bottom-3 left-3 right-3 z-[600] flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700/80 bg-[#060a12]/92 p-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-1 text-[11px] font-medium text-slate-400">
              <Layers className="h-3.5 w-3.5 text-cyan-400" />
              <span>Capas</span>
            </span>
            <button
              type="button"
              onClick={onToggleMesh1}
              className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showMesh1
                  ? 'border border-cyan-500/60 bg-cyan-500/15 text-cyan-300'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Malla 1 ({showMesh1 ? 'ON' : 'OFF'})
            </button>
            <button
              type="button"
              onClick={onToggleMesh2}
              className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showMesh2
                  ? 'border border-violet-500/60 bg-violet-500/15 text-violet-300'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Malla 2 ({showMesh2 ? 'ON' : 'OFF'})
            </button>
            <button
              type="button"
              onClick={onToggleLiquefaction}
              className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showLiquefaction
                  ? 'border border-rose-500/60 bg-rose-500/15 text-rose-300'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Licuación 1950 ({showLiquefaction ? 'ON' : 'OFF'})
            </button>
            <button
              type="button"
              onClick={onToggleSafeRoutes}
              className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showSafeRoutes
                  ? 'border border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Ruta Firme ({showSafeRoutes ? 'ON' : 'OFF'})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded bg-slate-900 px-2 py-1 text-[11px]">
              <span className="text-slate-400">Relieve Z</span>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.1}
                value={reliefZ}
                onChange={(e) => onReliefZChange(Number(e.target.value))}
                aria-label="Relieve Hipsométrico Z"
                className="h-1 w-20 cursor-pointer accent-cyan-400"
              />
              <span className="font-mono text-cyan-300 tabular-nums">{reliefZ.toFixed(1)}x</span>
            </div>

            <button
              type="button"
              onClick={() => {
                onDimensionChange('2D');
                setBaseMapMode(baseMapMode === 'sat' ? 'grid' : 'sat');
              }}
              className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-cyan-500/60 whitespace-nowrap shrink-0"
            >
              <MapPin className="h-3 w-3 text-amber-400" />
              <span>{baseMapMode === 'sat' ? '2D Satélite' : '2D Malla Azul'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
