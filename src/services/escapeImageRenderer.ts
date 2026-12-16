import { GLOBAL_BASINS } from '../data/basins';
import type {
  CountryProfile,
  DiscoveredContactRecord,
  EscapeCorridorSegment,
  EscapeLandmarkPin,
  EscapePrintPreset,
  GeotechSoilStatus,
  NesmonitorConfig,
  NesmonitorSyncState,
  SarMedium,
  SosContactsConfig,
  UnifiedNode5D,
  UserLocationState,
} from '../types/hydron';

interface ProjectBounds {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

function projectToCanvas(
  lat: number,
  lon: number,
  bounds: ProjectBounds,
  rect: { x: number; y: number; w: number; h: number },
): [number, number] {
  const xRatio = (lon - bounds.minLon) / Math.max(0.0001, bounds.maxLon - bounds.minLon);
  const yRatio = (bounds.maxLat - lat) / Math.max(0.0001, bounds.maxLat - bounds.minLat);
  return [rect.x + xRatio * rect.w, rect.y + yRatio * rect.h];
}

function drawArrowSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const headLen = 11;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - headLen * Math.cos(angle - Math.PI / 6),
    y2 - headLen * Math.sin(angle - Math.PI / 6),
  );
  ctx.lineTo(
    x2 - headLen * Math.cos(angle + Math.PI / 6),
    y2 - headLen * Math.sin(angle + Math.PI / 6),
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCorridors(
  ctx: CanvasRenderingContext2D,
  corridors: EscapeCorridorSegment[],
  bounds: ProjectBounds,
  rect: { x: number; y: number; w: number; h: number },
) {
  corridors.forEach((seg) => {
    if (seg.points.length < 2) return;
    ctx.save();
    if (seg.kind === 'water') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4.5;
      ctx.setLineDash([]);
    } else if (seg.kind === 'ridge') {
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 5]);
    } else if (seg.kind === 'caution') {
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3.2;
      ctx.setLineDash([6, 4]);
    } else {
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 5;
      ctx.setLineDash([]);
    }

    ctx.beginPath();
    seg.points.forEach(([la, lo], idx) => {
      const [px, py] = projectToCanvas(la, lo, bounds, rect);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    if (seg.kind === 'firm' && seg.points.length >= 2) {
      const n = seg.points.length;
      const [x1, y1] = projectToCanvas(seg.points[n - 2][0], seg.points[n - 2][1], bounds, rect);
      const [x2, y2] = projectToCanvas(seg.points[n - 1][0], seg.points[n - 1][1], bounds, rect);
      drawArrowSegment(ctx, x1, y1, x2, y2, '#34d399');
    }

    // Label near midpoint
    const mid = seg.points[Math.floor(seg.points.length / 2)];
    const [mx, my] = projectToCanvas(mid[0], mid[1], bounds, rect);
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillStyle =
      seg.kind === 'firm'
        ? '#6ee7b7'
        : seg.kind === 'caution'
          ? '#fda4af'
          : seg.kind === 'water'
            ? '#7dd3fc'
            : '#ddd6fe';
    ctx.fillText(seg.label, mx + 8, my - 8);
    ctx.restore();
  });
}

function drawLandmarks(
  ctx: CanvasRenderingContext2D,
  pins: EscapeLandmarkPin[],
  bounds: ProjectBounds,
  rect: { x: number; y: number; w: number; h: number },
) {
  pins.forEach((pin) => {
    const [px, py] = projectToCanvas(pin.lat, pin.lon, bounds, rect);
    if (px < rect.x - 10 || px > rect.x + rect.w + 10 || py < rect.y - 10 || py > rect.y + rect.h + 10) {
      return;
    }
    ctx.save();
    const fill =
      pin.role === 'safe' ? '#10b981' : pin.role === 'risk' ? '#f43f5e' : '#22d3ee';
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#05080f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(px, py, pin.role === 'safe' ? 8 : 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // High-contrast label pill for clear printing
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    const tw = ctx.measureText(pin.name).width;
    ctx.fillStyle = 'rgba(5, 8, 15, 0.88)';
    ctx.fillRect(px + 10, py - 11, tw + 10, 18);
    ctx.strokeStyle = fill;
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 10, py - 11, tw + 10, 18);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(pin.name, px + 15, py + 2);
    ctx.restore();
  });
}

function drawCompassRose(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = '#475569';
  ctx.fillStyle = '#0b111e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#22d3ee';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 18);
  ctx.lineTo(cx, cy + 18);
  ctx.moveTo(cx - 14, cy);
  ctx.lineTo(cx + 14, cy);
  ctx.stroke();

  ctx.fillStyle = '#22d3ee';
  ctx.font = '700 11px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - 27);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('S', cx, cy + 35);
  ctx.fillText('O', cx - 32, cy + 4);
  ctx.fillText('E', cx + 32, cy + 4);
  ctx.restore();
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  bounds: ProjectBounds,
  rect: { x: number; y: number; w: number; h: number },
) {
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1;
  ctx.font = '11px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#64748b';

  for (let i = 0; i <= 5; i++) {
    const x = rect.x + (i / 5) * rect.w;
    ctx.beginPath();
    ctx.moveTo(x, rect.y);
    ctx.lineTo(x, rect.y + rect.h);
    ctx.stroke();
    const lonVal = bounds.minLon + (i / 5) * (bounds.maxLon - bounds.minLon);
    ctx.fillText(`${lonVal.toFixed(2)}°`, x + 3, rect.y + rect.h - 6);

    const y = rect.y + (i / 5) * rect.h;
    ctx.beginPath();
    ctx.moveTo(rect.x, y);
    ctx.lineTo(rect.x + rect.w, y);
    ctx.stroke();
    const latVal = bounds.maxLat - (i / 5) * (bounds.maxLat - bounds.minLat);
    ctx.fillText(`${latVal.toFixed(2)}°`, rect.x + 6, y + 13);
  }
  ctx.restore();
}

export interface RenderEscapeSheetsInput {
  preset: EscapePrintPreset;
  soilStatus: GeotechSoilStatus;
  userLocation: UserLocationState;
  allNodes: UnifiedNode5D[];
  profile: CountryProfile;
  sarMedium: SarMedium;
  sarHz: number;
  resonanceHz: number;
  seed5D: string;
  contacts: SosContactsConfig;
  nesmonitorSync: NesmonitorSyncState | null;
}

export function renderEscapeSheetImages(input: RenderEscapeSheetsInput): {
  cityImageUrl: string;
  nationalImageUrl: string;
  renderedAtUtc: string;
} {
  const renderedAtUtc = new Date().toISOString();
  const basin = GLOBAL_BASINS[input.preset.basinKey];
  const width = 1280;
  const height = 840;
  const mapRect = { x: 42, y: 92, w: width - 84, h: height - 210 };

  const rfSummary = `${input.sarMedium} (${input.sarHz} Hz) · Portadora ${input.resonanceHz.toFixed(1)} Hz`;
  const nesSummary = input.nesmonitorSync
    ? `NESMONITOR Sync #${input.nesmonitorSync.syncCount} (${input.nesmonitorSync.triggerReason})`
    : 'NESMONITOR Local Activo';

  // --- PLATE 1: LOCAL CITY / BASIN ESCAPE SHEET ---
  const c1 = document.createElement('canvas');
  c1.width = width;
  c1.height = height;
  const ctx1 = c1.getContext('2d');
  let cityImageUrl = '';

  if (ctx1) {
    ctx1.fillStyle = '#060a12';
    ctx1.fillRect(0, 0, width, height);

    // Header strip
    ctx1.fillStyle = '#0f141e';
    ctx1.fillRect(0, 0, width, 76);
    ctx1.strokeStyle = '#1e293b';
    ctx1.strokeRect(0, 0, width, 76);

    ctx1.fillStyle = '#22d3ee';
    ctx1.font = '700 13px "IBM Plex Mono", monospace';
    ctx1.fillText(
      `LÁMINA 1 · MAPA DE VÍAS DE ESCAPE Y LICUACIÓN 1950 vs 2026 · ${input.preset.countryName.toUpperCase()}`,
      36,
      27,
    );
    ctx1.fillStyle = '#f8fafc';
    ctx1.font = '700 21px "Plus Jakarta Sans", sans-serif';
    ctx1.fillText(input.preset.cityTitle, 36, 56);

    ctx1.textAlign = 'right';
    ctx1.fillStyle = '#34d399';
    ctx1.font = '700 13px "IBM Plex Mono", monospace';
    ctx1.fillText(
      `EMERGENCIA ${input.preset.emergencyPhone} · Vs30 ${basin.vs30} m/s · LICUACIÓN ${input.soilStatus.dynamicLiqIndex}%`,
      width - 36,
      30,
    );
    ctx1.fillStyle = '#94a3b8';
    ctx1.font = '12px "IBM Plex Mono", monospace';
    ctx1.fillText(`UTC ${renderedAtUtc.slice(0, 19)}Z · ${nesSummary}`, width - 36, 54);
    ctx1.textAlign = 'left';

    // Map viewport
    ctx1.fillStyle = '#05080f';
    ctx1.fillRect(mapRect.x, mapRect.y, mapRect.w, mapRect.h);
    ctx1.strokeStyle = '#334155';
    ctx1.lineWidth = 1.5;
    ctx1.strokeRect(mapRect.x, mapRect.y, mapRect.w, mapRect.h);

    drawGrid(ctx1, input.preset.cityBounds, mapRect);

    // Soft 1950 liquefaction polygon
    if (basin.softZonePolygon.length >= 3) {
      ctx1.save();
      ctx1.fillStyle = 'rgba(244, 63, 94, 0.22)';
      ctx1.strokeStyle = '#fb7185';
      ctx1.lineWidth = 2.2;
      ctx1.setLineDash([7, 5]);
      ctx1.beginPath();
      basin.softZonePolygon.forEach(([la, lo], idx) => {
        const [px, py] = projectToCanvas(la, lo, input.preset.cityBounds, mapRect);
        if (idx === 0) ctx1.moveTo(px, py);
        else ctx1.lineTo(px, py);
      });
      ctx1.closePath();
      ctx1.fill();
      ctx1.stroke();
      ctx1.restore();
    }

    // Basin firm evacuation route + custom city corridors
    drawCorridors(ctx1, input.preset.cityCorridors, input.preset.cityBounds, mapRect);

    // Also plot basin.firmRoute explicitly
    if (basin.firmRoute.length >= 2) {
      ctx1.save();
      ctx1.strokeStyle = '#34d399';
      ctx1.lineWidth = 4;
      ctx1.beginPath();
      basin.firmRoute.forEach(([la, lo], idx) => {
        const [px, py] = projectToCanvas(la, lo, input.preset.cityBounds, mapRect);
        if (idx === 0) ctx1.moveTo(px, py);
        else ctx1.lineTo(px, py);
      });
      ctx1.stroke();
      ctx1.restore();
    }

    // Live nearby quakes inside city bounds
    input.allNodes
      .filter((n) => n.type === 'QUAKE')
      .forEach((n) => {
        const [px, py] = projectToCanvas(n.lat, n.lon, input.preset.cityBounds, mapRect);
        if (px >= mapRect.x && px <= mapRect.x + mapRect.w && py >= mapRect.y && py <= mapRect.y + mapRect.h) {
          ctx1.save();
          ctx1.fillStyle = 'rgba(245, 158, 11, 0.28)';
          ctx1.strokeStyle = '#fbbf24';
          ctx1.lineWidth = 2;
          ctx1.beginPath();
          ctx1.arc(px, py, 14, 0, Math.PI * 2);
          ctx1.fill();
          ctx1.stroke();
          ctx1.fillStyle = '#fde68a';
          ctx1.font = '700 11px "IBM Plex Mono", monospace';
          ctx1.fillText(`${n.label}`, px + 14, py + 4);
          ctx1.restore();
        }
      });

    // User live GPS pin if inside or nearby city bounds
    const [ux, uy] = projectToCanvas(
      input.userLocation.lat,
      input.userLocation.lon,
      input.preset.cityBounds,
      mapRect,
    );
    if (ux >= mapRect.x && ux <= mapRect.x + mapRect.w && uy >= mapRect.y && uy <= mapRect.y + mapRect.h) {
      ctx1.save();
      ctx1.fillStyle = '#22d3ee';
      ctx1.strokeStyle = '#ffffff';
      ctx1.lineWidth = 2.5;
      ctx1.beginPath();
      ctx1.arc(ux, uy, 8, 0, Math.PI * 2);
      ctx1.fill();
      ctx1.stroke();
      ctx1.fillStyle = '#cffafe';
      ctx1.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx1.fillText('TU POSICIÓN ACTUAL', ux + 12, uy + 14);
      ctx1.restore();
    }

    drawLandmarks(ctx1, input.preset.cityLandmarks, input.preset.cityBounds, mapRect);
    drawCompassRose(ctx1, width - 86, mapRect.y + 52);

    // Legend & Footer
    ctx1.fillStyle = '#0f141e';
    ctx1.fillRect(0, height - 104, width, 104);
    ctx1.strokeStyle = '#1e293b';
    ctx1.strokeRect(0, height - 104, width, 104);

    ctx1.font = '700 12px "IBM Plex Mono", monospace';
    ctx1.fillStyle = '#34d399';
    ctx1.fillText('━ RUTA DE ESCAPE TERRENO FIRME', 40, height - 76);
    ctx1.fillStyle = '#fb7185';
    ctx1.fillText('▧ ZONA LICUACIÓN 1950 / EVITAR', 330, height - 76);
    ctx1.fillStyle = '#38bdf8';
    ctx1.fillText('━ CAUCE / BORDE HÍDRICO', 620, height - 76);
    ctx1.fillStyle = '#a78bfa';
    ctx1.fillText('┅ PIEDEMONTE / BASE ROCOSA', 870, height - 76);

    ctx1.font = '12px "Plus Jakarta Sans", sans-serif';
    ctx1.fillStyle = '#e2e8f0';
    ctx1.fillText(
      `Guía: ${basin.guidance.slice(0, 128)}${basin.guidance.length > 128 ? '...' : ''}`,
      40,
      height - 46,
    );
    ctx1.font = '11px "IBM Plex Mono", monospace';
    ctx1.fillStyle = '#94a3b8';
    ctx1.fillText(
      `Radiofrecuencia SAR: ${rfSummary} · Semilla ${input.seed5D} · Socorro: ${input.contacts.sosPhone || input.preset.emergencyPhone} · Familiar: ${input.contacts.familyPhone || '--'}`,
      40,
      height - 20,
    );

    cityImageUrl = c1.toDataURL('image/png');
  }

  // --- PLATE 2: NATIONAL COUNTRY CORRIDORS SHEET ---
  const c2 = document.createElement('canvas');
  c2.width = width;
  c2.height = height;
  const ctx2 = c2.getContext('2d');
  let nationalImageUrl = '';

  if (ctx2) {
    ctx2.fillStyle = '#060a12';
    ctx2.fillRect(0, 0, width, height);

    ctx2.fillStyle = '#0f141e';
    ctx2.fillRect(0, 0, width, 76);
    ctx2.strokeStyle = '#1e293b';
    ctx2.strokeRect(0, 0, width, 76);

    ctx2.fillStyle = '#fbbf24';
    ctx2.font = '700 13px "IBM Plex Mono", monospace';
    ctx2.fillText(
      `LÁMINA 2 · CORREDORES NACIONALES DE SOCORRO Y EVACUACIÓN · ${input.preset.countryName.toUpperCase()}`,
      36,
      27,
    );
    ctx2.fillStyle = '#f8fafc';
    ctx2.font = '700 21px "Plus Jakarta Sans", sans-serif';
    ctx2.fillText(input.preset.nationalTitle, 36, 56);

    ctx2.textAlign = 'right';
    ctx2.fillStyle = '#38bdf8';
    ctx2.font = '700 13px "IBM Plex Mono", monospace';
    ctx2.fillText(`${input.preset.agencyLabel}`, width - 36, 30);
    ctx2.fillStyle = '#94a3b8';
    ctx2.font = '12px "IBM Plex Mono", monospace';
    ctx2.fillText(`SAR ${rfSummary}`, width - 36, 54);
    ctx2.textAlign = 'left';

    ctx2.fillStyle = '#05080f';
    ctx2.fillRect(mapRect.x, mapRect.y, mapRect.w, mapRect.h);
    ctx2.strokeStyle = '#334155';
    ctx2.lineWidth = 1.5;
    ctx2.strokeRect(mapRect.x, mapRect.y, mapRect.w, mapRect.h);

    drawGrid(ctx2, input.preset.nationalBounds, mapRect);

    // Country silhouette polygon
    if (input.preset.nationalOutline.length >= 3) {
      ctx2.save();
      ctx2.fillStyle = 'rgba(30, 41, 59, 0.45)';
      ctx2.strokeStyle = '#64748b';
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      input.preset.nationalOutline.forEach(([la, lo], idx) => {
        const [px, py] = projectToCanvas(la, lo, input.preset.nationalBounds, mapRect);
        if (idx === 0) ctx2.moveTo(px, py);
        else ctx2.lineTo(px, py);
      });
      ctx2.closePath();
      ctx2.fill();
      ctx2.stroke();
      ctx2.restore();
    }

    drawCorridors(ctx2, input.preset.nationalCorridors, input.preset.nationalBounds, mapRect);

    // Active quakes/volcanoes inside country bounds
    input.allNodes
      .filter((n) => n.type === 'QUAKE' || n.type === 'VOLCANO')
      .forEach((n) => {
        const [px, py] = projectToCanvas(n.lat, n.lon, input.preset.nationalBounds, mapRect);
        if (px >= mapRect.x && px <= mapRect.x + mapRect.w && py >= mapRect.y && py <= mapRect.y + mapRect.h) {
          ctx2.save();
          ctx2.fillStyle = n.type === 'VOLCANO' ? 'rgba(244,63,94,0.3)' : 'rgba(251,191,36,0.28)';
          ctx2.strokeStyle = n.type === 'VOLCANO' ? '#fb7185' : '#fbbf24';
          ctx2.lineWidth = 1.8;
          ctx2.beginPath();
          ctx2.arc(px, py, 10, 0, Math.PI * 2);
          ctx2.fill();
          ctx2.stroke();
          ctx2.fillStyle = '#fde68a';
          ctx2.font = '700 10px "IBM Plex Mono", monospace';
          ctx2.fillText(n.label, px + 11, py + 3);
          ctx2.restore();
        }
      });

    drawLandmarks(ctx2, input.preset.nationalLandmarks, input.preset.nationalBounds, mapRect);
    drawCompassRose(ctx2, width - 86, mapRect.y + 52);

    ctx2.fillStyle = '#0f141e';
    ctx2.fillRect(0, height - 104, width, 104);
    ctx2.strokeStyle = '#1e293b';
    ctx2.strokeRect(0, height - 104, width, 104);

    ctx2.font = '700 12px "IBM Plex Mono", monospace';
    ctx2.fillStyle = '#34d399';
    ctx2.fillText('━ CORREDOR NACIONAL HACIA TERRENO FIRME', 40, height - 76);
    ctx2.fillStyle = '#fb7185';
    ctx2.fillText('┅ ZONA SUBDUCCIÓN / TSUNAMI / AMENAZA', 380, height - 76);
    ctx2.fillStyle = '#a78bfa';
    ctx2.fillText('┅ CADENA MONTAÑOSA / EJE FIRME', 730, height - 76);

    ctx2.font = '12px "Plus Jakarta Sans", sans-serif';
    ctx2.fillStyle = '#e2e8f0';
    ctx2.fillText(
      `Protocolo ${input.preset.countryName}: ${input.preset.escapeSteps[0]}`,
      40,
      height - 46,
    );
    ctx2.font = '11px "IBM Plex Mono", monospace';
    ctx2.fillStyle = '#94a3b8';
    ctx2.fillText(
      `Perfil: ${input.profile.name} · Banda Corta: ${input.profile.narrow}`,
      40,
      height - 20,
    );

    nationalImageUrl = c2.toDataURL('image/png');
  }

  return { cityImageUrl, nationalImageUrl, renderedAtUtc };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildPrintableEscapeHtml(params: {
  preset: EscapePrintPreset;
  cityImageUrl: string;
  nationalImageUrl: string;
  renderedAtUtc: string;
  soilStatus: GeotechSoilStatus;
  profile: CountryProfile;
  sarMedium: SarMedium;
  sarHz: number;
  resonanceHz: number;
  seed5D: string;
  contacts: SosContactsConfig;
  discoveredContacts: DiscoveredContactRecord[];
  nesmonitorSync: NesmonitorSyncState | null;
}): string {
  const { preset } = params;
  const basin = GLOBAL_BASINS[preset.basinKey];
  const extraList = params.discoveredContacts
    .map(
      (c) =>
        `<li><strong>${escapeHtml(c.name)}</strong> — Tel: ${escapeHtml(
          c.phones.join(', ') || '--',
        )} · Email: ${escapeHtml(c.emails.join(', ') || '--')}</li>`,
    )
    .join('');

  const stepsHtml = preset.escapeSteps
    .map((s) => `<li>${escapeHtml(s)}</li>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Láminas Imprimibles de Escape — ${escapeHtml(preset.countryName)} (${escapeHtml(preset.cityTitle)})</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      color: #0f172a;
      background: #f8fafc;
      margin: 0;
      padding: 20px;
      line-height: 1.45;
    }
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #0f172a;
      color: #f8fafc;
      padding: 12px 18px;
      border-radius: 8px;
      margin-bottom: 18px;
    }
    .btn-print {
      background: #10b981;
      color: #022c22;
      border: none;
      padding: 9px 16px;
      font-weight: 700;
      border-radius: 6px;
      cursor: pointer;
    }
    .sheet {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 18px;
      margin-bottom: 20px;
      page-break-inside: avoid;
    }
    h1, h2 { margin: 0 0 6px 0; }
    .meta { font-family: monospace; font-size: 12px; color: #334155; margin-bottom: 12px; }
    img.plate {
      width: 100%;
      height: auto;
      border-radius: 8px;
      border: 1px solid #94a3b8;
      display: block;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-top: 12px;
    }
    .box {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 12px;
      font-size: 13px;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { border: none; padding: 0; margin-bottom: 16px; page-break-after: always; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div>
      <strong>Observatorio Hydron 5D + NESMONITOR · Láminas de Evacuación (${escapeHtml(preset.countryName)})</strong>
      <div style="font-size:12px;color:#cbd5e1;">Sincronizado UTC: ${escapeHtml(params.renderedAtUtc)}</div>
    </div>
    <button class="btn-print" onclick="window.print()">Imprimir / Guardar PDF</button>
  </div>

  <section class="sheet">
    <h1>${escapeHtml(preset.countryName)} — ${escapeHtml(preset.cityTitle)}</h1>
    <div class="meta">
      Vs30: ${basin.vs30} m/s · Licuación Dinámica: ${params.soilStatus.dynamicLiqIndex}% · Punto Espera: [${basin.stagingPoint[0].toFixed(4)}, ${basin.stagingPoint[1].toFixed(4)}] · Emergencia: ${escapeHtml(preset.emergencyPhone)}
    </div>
    <img class="plate" src="${params.cityImageUrl}" alt="Mapa Vías de Escape ${escapeHtml(preset.cityTitle)}" />
    <div class="grid">
      <div class="box">
        <strong>Instrucciones de Evacuación y Terreno Firme</strong>
        <ol style="margin:6px 0 0 18px;padding:0;">${stepsHtml}</ol>
      </div>
      <div class="box">
        <strong>Radiofrecuencias SAR, NESMONITOR y Contactos</strong>
        <div style="margin-top:6px;font-family:monospace;font-size:12px;">
          <div>SAR Activo: ${escapeHtml(params.sarMedium)} (${params.sarHz} Hz) · Portadora ${params.resonanceHz.toFixed(1)} Hz</div>
          <div>Banda Corta: ${escapeHtml(params.profile.narrow)}</div>
          <div>Semilla 5D: ${escapeHtml(params.seed5D)}</div>
          <div>NESMONITOR: ${params.nesmonitorSync ? `Ciclo #${params.nesmonitorSync.syncCount} (${params.nesmonitorSync.triggerReason})` : 'Maqueta Local'}</div>
          <div>Usuario: ${escapeHtml(params.contacts.userName)} · Socorro: ${escapeHtml(params.contacts.sosPhone)} · Familiar: ${escapeHtml(params.contacts.familyPhone)}</div>
        </div>
        ${extraList ? `<ul style="margin:8px 0 0 18px;padding:0;font-size:12px;">${extraList}</ul>` : ''}
      </div>
    </div>
  </section>

  <section class="sheet">
    <h2>Mapa Nacional de Corredores — ${escapeHtml(preset.nationalTitle)}</h2>
    <div class="meta">Agencias: ${escapeHtml(preset.agencyLabel)} · Actualizado ${escapeHtml(params.renderedAtUtc)}</div>
    <img class="plate" src="${params.nationalImageUrl}" alt="Mapa Nacional ${escapeHtml(preset.countryName)}" />
  </section>
</body>
</html>`;
}
