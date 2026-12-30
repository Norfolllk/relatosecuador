import { UNITS } from '../data/curriculum';
import {
  ATLAS_KIND_LABELS,
  DEVELOPER_ATLAS_ENTRIES,
} from '../data/developerAtlasData';
import {
  ATLAS_ERAS,
  DEVELOPER_ATLAS_GEO,
} from '../data/developerAtlasGeo';
import { TopicStory } from '../types/curriculum';

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildAtlasStandaloneHtml(stories: TopicStory[]): string {
  const payload = {
    generatedAt: new Date().toLocaleDateString('es-EC', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }),
    units: UNITS.map((u) => ({
      id: u.id,
      number: u.number,
      title: u.title,
      pages: u.pages,
    })),
    stories: stories.map((s) => ({
      id: s.id,
      unitId: s.unitId,
      title: s.title,
      sceneCount: s.scenes.length,
    })),
    kindLabels: ATLAS_KIND_LABELS,
    eras: ATLAS_ERAS,
    entries: DEVELOPER_ATLAS_ENTRIES.map((e) => ({
      ...e,
      geo: DEVELOPER_ATLAS_GEO[e.id] ?? {
        era: 'actualidad',
        sortYear: 2024,
        scope: 'ecuador',
        lon: -78.5,
        lat: -1.5,
        regionLabel: 'Ecuador',
      },
    })),
  };

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Culturas, lugares, línea de tiempo y mapa 3D · Relatos del Ecuador</title>
  <link href="https://unpkg.com/maplibre-gl@5.3.0/dist/maplibre-gl.css" rel="stylesheet" />
  <script src="https://unpkg.com/maplibre-gl@5.3.0/dist/maplibre-gl.js"></script>
  <style>
    :root {
      --bg: #FAF9F6; --surface: #FFFFFF; --surface-alt: #F3F1EC;
      --ink: #1C1917; --muted: #57534E; --border: #E7E5E4;
      --accent: #B45309; --accent-dark: #92400E;
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif; background: var(--bg); color: var(--ink); line-height: 1.45; }
    .wrap { max-width: 1280px; margin: 0 auto; padding: 24px 20px 60px; }
    header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px; border-bottom: 1px solid var(--border); padding-bottom: 18px; margin-bottom: 20px; }
    .eyebrow { font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--accent-dark); margin: 0 0 4px; }
    h1 { font-size: 26px; margin: 0; }
    .subtitle { font-size: 13px; color: var(--muted); margin: 6px 0 0; }
    .btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; font-size: 12px; font-weight: 600; border-radius: 10px; border: 1px solid var(--border); background: var(--surface); color: var(--ink); cursor: pointer; }
    .btn:hover { border-color: var(--accent); color: var(--accent-dark); }
    .btn.active { background: var(--accent); border-color: var(--accent); color: #fff; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 16px; }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 16px; }
    .kpi-label { font-size: 12px; color: var(--muted); }
    .kpi-value { font-size: 28px; font-weight: 800; font-family: ui-monospace, monospace; }
    .kpi-note { font-size: 11px; color: var(--muted); }
    .controls { display: flex; flex-direction: column; gap: 10px; margin-bottom: 18px; }
    .controls-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    input[type="search"] { flex: 1; min-width: 220px; padding: 9px 12px; font-size: 13px; border: 1px solid var(--border); border-radius: 10px; background: #fff; }
    .pill-group { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 4px; border-radius: 12px; background: var(--surface-alt); border: 1px solid var(--border); }
    .pill { padding: 5px 10px; font-size: 11px; font-weight: 600; border: 0; background: transparent; color: var(--muted); border-radius: 8px; cursor: pointer; }
    .pill.active { background: #fff; color: var(--ink); box-shadow: 0 1px 2px rgba(0,0,0,.08); }
    .kind-chip { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; font-size: 11px; font-weight: 600; border-radius: 8px; border: 1px solid var(--border); background: #fff; color: var(--muted); cursor: pointer; }
    .kind-dot { width: 9px; height: 9px; border-radius: 999px; display: inline-block; }
    .timeline-scroll { overflow-x: auto; padding-bottom: 10px; display: flex; gap: 14px; }
    .era-col { min-width: 265px; max-width: 310px; background: var(--bg); border: 1px solid var(--border); border-radius: 14px; padding: 10px; flex-shrink: 0; }
    .era-head { padding: 8px 10px; border-radius: 10px; border: 1px solid transparent; display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .era-items { border-left: 2px solid #D6D3D1; margin-left: 6px; padding-left: 14px; display: flex; flex-direction: column; gap: 8px; max-height: 280px; overflow-y: auto; }
    .tl-item { position: relative; text-align: left; width: 100%; background: #fff; border: 1px solid var(--border); border-radius: 10px; padding: 8px 10px; cursor: pointer; }
    .tl-item.selected { border-color: var(--accent); box-shadow: 0 0 0 2px #FDE68A; }
    .tl-dot { position: absolute; left: -21px; top: 12px; width: 11px; height: 11px; border-radius: 999px; border: 2px solid #fff; }
    .tl-meta { font-size: 10px; color: var(--muted); display: flex; justify-content: space-between; gap: 6px; }
    .tl-name { font-size: 12px; font-weight: 700; margin-top: 2px; }
    .map-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(260px, 1fr); gap: 16px; margin-top: 16px; align-items: start; }
    @media (max-width: 900px) { .map-grid { grid-template-columns: 1fr; } }
    .map-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; padding: 12px 16px; background: var(--bg); border-bottom: 1px solid var(--border); }
    #map-3d { width: 100%; height: 540px; }
    .badge { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; border: 1px solid transparent; }
    .detail-box { background: var(--bg); border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px; font-size: 12px; display: flex; flex-direction: column; gap: 6px; margin: 12px 0; }
    .tag { display: inline-block; font-size: 10px; padding: 2px 7px; border-radius: 5px; background: #F5F5F4; color: var(--muted); border: 1px solid var(--border); margin: 2px 3px 0 0; }
    .catalog { margin-top: 20px; display: flex; flex-direction: column; gap: 14px; }
    details.unit-block { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
    details.unit-block summary { padding: 14px 18px; cursor: pointer; background: var(--bg); border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; font-weight: 700; }
    .chapter-card { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin: 14px 16px; }
    .chapter-head { padding: 10px 14px; background: #F5F5F4; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; text-align: left; }
    th, td { padding: 9px 12px; border-bottom: 1px solid #F5F5F4; vertical-align: top; }
    th { font-size: 11px; color: var(--muted); background: #fff; font-weight: 700; white-space: nowrap; }
    tr.active-row { background: #FFFBEB; }
    .mono { font-family: ui-monospace, monospace; font-size: 10px; color: #78716C; }
    @media print { .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <p class="eyebrow">Relatos del Ecuador · Estudios Sociales 5.º EGB</p>
        <h1>Culturas, lugares, línea de tiempo y mapa real 3D</h1>
        <p class="subtitle">Coordenadas GPS reales WGS84 · Todos los sitios separados en pines individuales · Generado el <span id="gen-date"></span></p>
      </div>
      <div class="no-print"><button class="btn" id="btn-print" type="button">Imprimir / PDF</button></div>
    </header>

    <div class="kpis" id="kpis"></div>

    <div class="card controls no-print">
      <div class="controls-row">
        <input id="search-input" type="search" placeholder="Buscar cultura, sitio, provincia o año (ej. Cueva de los Tayos, Yasuní, Cajas, El Ángel, Chota)..." />
        <div class="pill-group" id="unit-pills"></div>
      </div>
      <div class="controls-row" id="kind-pills"></div>
    </div>

    <div class="card">
      <h2 style="font-size:16px;margin:0 0 4px;">Línea de tiempo visual por época</h2>
      <p style="font-size:12px;color:#57534E;margin:0 0 12px;">Haz clic en una tarjeta para volar en 3D hasta su ubicación real.</p>
      <div class="timeline-scroll" id="timeline"></div>
    </div>

    <div class="map-grid" id="map-section">
      <div class="card" style="padding:0;overflow:hidden;">
        <div class="map-head no-print">
          <div class="pill-group" id="camera-presets">
            <button type="button" class="pill active" data-cam="ecuador">Ecuador</button>
            <button type="button" class="pill" data-cam="galapagos">Galápagos</button>
            <button type="button" class="pill" data-cam="sudamerica">Sudamérica</button>
            <button type="button" class="pill" data-cam="mundo">Mundo</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <div class="pill-group">
              <button type="button" class="pill active" id="style-sat">Satélite</button>
              <button type="button" class="pill" id="style-topo">Topográfico</button>
            </div>
            <button type="button" class="btn active" id="toggle-3d">Relieve 3D</button>
          </div>
        </div>
        <div id="map-3d"></div>
      </div>
      <div class="card" id="detail-panel"></div>
    </div>

    <div class="catalog" id="catalog"></div>
  </div>

  <script>
    const DATA = ${safeJsonForScript(payload)};
    const KIND_COLORS = {
      cultura: { hex: '#B45309', bg: '#FEF3C7', text: '#78350F', border: '#FCD34D' },
      pueblo: { hex: '#7E22CE', bg: '#F3E8FF', text: '#581C87', border: '#D8B4FE' },
      lugar: { hex: '#0369A1', bg: '#E0F2FE', text: '#0C4A6E', border: '#7DD3FC' },
      'area-protegida': { hex: '#047857', bg: '#D1FAE5', text: '#064E3B', border: '#6EE7B7' },
      hito: { hex: '#57534E', bg: '#F5F5F4', text: '#292524', border: '#D6D3D1' }
    };
    const PRESETS = {
      ecuador: { center: [-78.45, -1.55], zoom: 6.1, pitch: 48, bearing: -8 },
      galapagos: { center: [-90.45, -0.52], zoom: 7.9, pitch: 46, bearing: 6 },
      sudamerica: { center: [-71.5, -11.5], zoom: 3.1, pitch: 30, bearing: 0 },
      mundo: { center: [10, 12], zoom: 1.45, pitch: 0, bearing: 0 }
    };
    const state = { unit: 'all', kind: 'all', search: '', selectedId: 'u4-s-02', style: 'satellite', is3D: true };
    const storyMap = Object.fromEntries(DATA.stories.map(s => [s.id, s]));
    const sortedEntries = [...DATA.entries].sort((a, b) => a.geo.sortYear - b.geo.sortYear || a.name.localeCompare(b.name));
    const esc = v => String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

    function styleSpec(mode, is3D) {
      const sat = mode === 'satellite';
      const sources = {
        basemap: {
          type: 'raster',
          tiles: [sat ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}' : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'],
          tileSize: 256, maxzoom: 17
        },
        dem: {
          type: 'raster-dem',
          tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
          tileSize: 256, encoding: 'terrarium', maxzoom: 15
        }
      };
      const layers = [{ id: 'base', type: 'raster', source: 'basemap' }];
      if (sat) {
        sources.lbl = { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 17 };
        layers.push({ id: 'lbl', type: 'raster', source: 'lbl' });
      }
      return { version: 8, sources, layers, terrain: is3D ? { source: 'dem', exaggeration: 1.8 } : undefined };
    }

    let map = null, markers = [];
    if (window.maplibregl) {
      map = new maplibregl.Map({
        container: 'map-3d', style: styleSpec('satellite', true),
        center: PRESETS.ecuador.center, zoom: PRESETS.ecuador.zoom, pitch: PRESETS.ecuador.pitch, bearing: PRESETS.ecuador.bearing, maxPitch: 78
      });
      map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
      map.addControl(new maplibregl.ScaleControl({ maxWidth: 100, unit: 'metric' }), 'bottom-left');
    } else {
      document.getElementById('map-3d').innerHTML = '<div style="padding:30px;text-align:center;font-size:13px;color:#57534E;">Conéctate a internet para cargar el mapa 3D satelital.</div>';
    }

    function getFiltered() {
      const q = state.search.trim().toLowerCase();
      return sortedEntries.filter(e => {
        if (state.unit !== 'all' && e.unitId !== state.unit) return false;
        if (state.kind !== 'all' && e.kind !== state.kind) return false;
        if (!q) return true;
        return [e.name, e.location, e.period, e.summary, e.sceneId, e.geo.regionLabel, storyMap[e.storyId]?.title || '', DATA.kindLabels[e.kind], e.tags.join(' ')].join(' ').toLowerCase().includes(q);
      });
    }

    function flyToEntry(entry) {
      if (!map || !entry) return;
      map.flyTo({ center: [entry.geo.lon, entry.geo.lat], zoom: entry.geo.scope === 'ecuador' ? 9.4 : 5.5, pitch: state.is3D ? 58 : 0, bearing: state.is3D ? -10 : 0, duration: 1100 });
    }

    function render() {
      document.getElementById('gen-date').textContent = DATA.generatedAt;
      const filtered = getFiltered();
      const active = filtered.find(e => e.id === state.selectedId) || filtered[0] || null;
      if (active) state.selectedId = active.id;

      document.getElementById('kpis').innerHTML = [
        ['Pines visibles / Total', filtered.length + ' / ' + DATA.entries.length, 'Sitios individuales GPS'],
        ['Culturas y pueblos', DATA.entries.filter(e => e.kind === 'cultura' || e.kind === 'pueblo').length, 'Precolombinas y actuales'],
        ['Lugares y áreas', DATA.entries.filter(e => e.kind === 'lugar' || e.kind === 'area-protegida').length, 'Parques, ríos y sitios'],
        ['Hitos históricos', DATA.entries.filter(e => e.kind === 'hito').length, 'Hechos, leyes y procesos']
      ].map(([l,v,n]) => '<div class="card"><div class="kpi-label">' + esc(l) + '</div><div class="kpi-value">' + esc(v) + '</div><div class="kpi-note">' + esc(n) + '</div></div>').join('');

      document.getElementById('unit-pills').innerHTML = ['all','u3','u4','u5','u6'].map(u =>
        '<button type="button" class="pill ' + (state.unit === u ? 'active' : '') + '" data-u="' + u + '">' + (u === 'all' ? 'Todas' : 'U' + u.slice(1)) + '</button>'
      ).join('');
      document.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { state.unit = b.getAttribute('data-u'); render(); });

      document.getElementById('kind-pills').innerHTML =
        '<button type="button" class="kind-chip" style="' + (state.kind === 'all' ? 'background:#1C1917;color:#fff;border-color:#1C1917;' : '') + '" data-k="all">Todos</button>' +
        ['cultura','pueblo','lugar','area-protegida','hito'].map(k => {
          const c = KIND_COLORS[k], act = state.kind === k;
          return '<button type="button" class="kind-chip" style="' + (act ? 'background:' + c.bg + ';color:' + c.text + ';border-color:' + c.border + ';' : '') + '" data-k="' + k + '"><span class="kind-dot" style="background:' + c.hex + '"></span>' + esc(DATA.kindLabels[k]) + '</button>';
        }).join('');
      document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { state.kind = b.getAttribute('data-k'); render(); });

      document.getElementById('timeline').innerHTML = DATA.eras.map(era => {
        const items = filtered.filter(e => e.geo.era === era.id);
        if (!items.length) return '';
        return '<div class="era-col"><div class="era-head" style="background:' + era.bg + ';border-color:' + era.border + ';color:' + era.accent + '"><div><div style="font-size:12px;font-weight:700;">' + esc(era.label) + '</div><div style="font-size:10px;">' + esc(era.range) + '</div></div><span class="mono">' + items.length + '</span></div><div class="era-items">' +
          items.map(it => '<button type="button" class="tl-item ' + (active && active.id === it.id ? 'selected' : '') + '" data-tl="' + esc(it.id) + '"><span class="tl-dot" style="background:' + KIND_COLORS[it.kind].hex + '"></span><div class="tl-meta"><span class="mono">' + esc(it.unitId.toUpperCase() + ' · ' + it.period) + '</span><span style="color:#0369A1;font-weight:600;">' + esc(it.geo.regionLabel) + '</span></div><div class="tl-name">' + esc(it.name) + '</div></button>').join('') +
        '</div></div>';
      }).join('');
      document.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => {
        const id = b.getAttribute('data-tl'); state.selectedId = id;
        const entry = sortedEntries.find(e => e.id === id);
        flyToEntry(entry);
        document.getElementById('map-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        render();
      });

      if (map) {
        markers.forEach(m => m.remove());
        markers = filtered.map(e => {
          const sel = active && active.id === e.id, c = KIND_COLORS[e.kind].hex;
          const el = document.createElement('button');
          el.type = 'button'; el.title = e.name + ' · ' + e.geo.regionLabel;
          el.style.cssText = 'width:' + (sel?22:15) + 'px;height:' + (sel?22:15) + 'px;border-radius:999px;background:' + c + ';border:' + (sel?3:2) + 'px solid #fff;box-shadow:' + (sel ? '0 0 0 5px ' + c + '55,0 4px 12px rgba(0,0,0,.45)' : '0 2px 6px rgba(0,0,0,.45)') + ';cursor:pointer;';
          el.onclick = ev => { ev.stopPropagation(); state.selectedId = e.id; flyToEntry(e); render(); };
          return new maplibregl.Marker({ element: el }).setLngLat([e.geo.lon, e.geo.lat]).addTo(map);
        });
      }

      const dp = document.getElementById('detail-panel');
      if (active) {
        const kc = KIND_COLORS[active.kind];
        dp.innerHTML =
          '<span class="badge" style="background:' + kc.bg + ';color:' + kc.text + ';border-color:' + kc.border + '"><span class="kind-dot" style="background:' + kc.hex + '"></span>' + esc(DATA.kindLabels[active.kind]) + '</span>' +
          '<h3 style="font-size:18px;margin:10px 0 4px;">' + esc(active.name) + '</h3>' +
          '<div class="detail-box"><div><strong>Ubicación:</strong> ' + esc(active.location) + '</div><div><strong>Coordenadas GPS:</strong> <span class="mono">' + active.geo.lat.toFixed(4) + '°, ' + active.geo.lon.toFixed(4) + '°</span></div><div><strong>Época / Año:</strong> ' + esc(active.period) + '</div><div><strong>Capítulo:</strong> ' + esc(storyMap[active.storyId]?.title || active.storyId) + '</div></div>' +
          '<p style="font-size:13px;color:#44403C;">' + esc(active.summary) + '</p>' +
          '<div>' + active.tags.map(t => '<span class="tag">' + esc(t) + '</span>').join('') + '</div>';
      }

      const units = state.unit === 'all' ? DATA.units : DATA.units.filter(u => u.id === state.unit);
      document.getElementById('catalog').innerHTML = units.map(unit => {
        const uEntries = filtered.filter(e => e.unitId === unit.id);
        if (!uEntries.length) return '';
        return '<details class="unit-block" open><summary><span>Unidad ' + unit.number + ': ' + esc(unit.title) + '</span><span class="mono">' + uEntries.length + ' registros</span></summary>' +
          DATA.stories.filter(s => s.unitId === unit.id).map(st => {
            const sEntries = uEntries.filter(e => e.storyId === st.id);
            if (!sEntries.length) return '';
            return '<div class="chapter-card"><div class="chapter-head"><span>' + esc(st.title) + '</span><span class="mono">' + sEntries.length + ' pines</span></div><div class="table-wrap"><table><thead><tr><th>Cultura / Lugar / Hito</th><th>Tipo</th><th>Ubicación exacta</th><th>GPS</th><th>Época</th><th>Desarrollo</th></tr></thead><tbody>' +
              sEntries.map(e => {
                const kc = KIND_COLORS[e.kind];
                return '<tr class="' + (active && active.id === e.id ? 'active-row' : '') + '" data-row="' + esc(e.id) + '" style="cursor:pointer;"><td><strong>' + esc(e.name) + '</strong><div class="mono">' + esc(e.sceneId) + '</div></td><td><span class="badge" style="background:' + kc.bg + ';color:' + kc.text + ';border-color:' + kc.border + '">' + esc(DATA.kindLabels[e.kind]) + '</span></td><td>' + esc(e.location) + '</td><td class="mono" style="white-space:nowrap;">' + e.geo.lat.toFixed(3) + '°, ' + e.geo.lon.toFixed(3) + '°</td><td style="white-space:nowrap;">' + esc(e.period) + '</td><td>' + esc(e.summary) + '</td></tr>';
              }).join('') + '</tbody></table></div></div>';
          }).join('') + '</details>';
      }).join('');
      document.querySelectorAll('[data-row]').forEach(r => r.onclick = () => {
        const id = r.getAttribute('data-row'); state.selectedId = id;
        flyToEntry(sortedEntries.find(e => e.id === id));
        document.getElementById('map-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        render();
      });
    }

    document.getElementById('search-input').addEventListener('input', e => { state.search = e.target.value; render(); });
    document.querySelectorAll('[data-cam]').forEach(b => b.onclick = () => {
      document.querySelectorAll('[data-cam]').forEach(x => x.classList.remove('active')); b.classList.add('active');
      const p = PRESETS[b.getAttribute('data-cam')];
      map?.flyTo({ center: p.center, zoom: p.zoom, pitch: state.is3D ? p.pitch : 0, bearing: state.is3D ? p.bearing : 0, duration: 1000 });
    });
    document.getElementById('style-sat').onclick = () => { state.style = 'satellite'; document.getElementById('style-sat').classList.add('active'); document.getElementById('style-topo').classList.remove('active'); map?.setStyle(styleSpec('satellite', state.is3D)); };
    document.getElementById('style-topo').onclick = () => { state.style = 'topo'; document.getElementById('style-topo').classList.add('active'); document.getElementById('style-sat').classList.remove('active'); map?.setStyle(styleSpec('topo', state.is3D)); };
    document.getElementById('toggle-3d').onclick = e => { state.is3D = !state.is3D; e.currentTarget.classList.toggle('active', state.is3D); e.currentTarget.textContent = state.is3D ? 'Relieve 3D' : 'Vista 2D'; map?.setStyle(styleSpec(state.style, state.is3D)); map?.easeTo({ pitch: state.is3D ? 52 : 0, duration: 500 }); };
    document.getElementById('btn-print').onclick = () => window.print();
    render();
  </script>
</body>
</html>`;
}

export function downloadAtlasStandaloneHtml(stories: TopicStory[]): void {
  const html = buildAtlasStandaloneHtml(stories);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'culturas-lugares-linea-tiempo-mapa-3d.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
