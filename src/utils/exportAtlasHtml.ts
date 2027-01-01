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
    .tlx { background: #1F2547; border-radius: 16px; padding: 18px 0 10px; color: #fff; overflow: hidden; margin-bottom: 16px; }
    .tlx-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; padding: 0 18px; }
    .tlx-head h2 { margin: 0; font-size: 18px; }
    .tlx-head p { margin: 2px 0 0; font-size: 12px; color: #B8BEDD; }
    .tlx-nav { display: flex; gap: 8px; align-items: center; font-size: 12px; color: #B8BEDD; }
    .tlx-nav button { width: 34px; height: 34px; border-radius: 999px; border: 2px solid #4A5390; background: transparent; color: #fff; font-size: 16px; cursor: pointer; }
    .tlx-nav button:hover:not(:disabled) { background: #3D4A8F; }
    .tlx-nav button:disabled { opacity: .3; cursor: default; }
    .tlx-modes { display: inline-flex; gap: 4px; padding: 4px; border-radius: 999px; background: #2B3364; }
    .tlx-modes button { border: 0; border-radius: 999px; padding: 7px 16px; background: transparent; color: #B8BEDD; font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }
    .tlx-modes button[aria-pressed="true"] { background: #fff; color: #1F2547; }
    .tlx-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; padding: 4px 14px 12px; }
    .tlx-legend button { display: inline-flex; align-items: center; gap: 6px; border: 1px solid #4A5390; border-radius: 999px; background: transparent; color: #fff; padding: 4px 11px; font: inherit; font-size: 11px; font-weight: 600; cursor: pointer; }
    .tlx-legend button i { width: 11px; height: 11px; border-radius: 999px; background: var(--c); display: inline-block; }
    .tlx-legend button[aria-pressed="true"] { background: var(--c); border-color: var(--c); color: #1F2547; }
    .tlx-legend button[aria-pressed="true"] i { background: #1F2547; }
    .tlx-all { border: 2px solid #fff; border-radius: 999px; padding: 7px 18px; background: transparent; color: #fff; font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }
    .tlx-all:hover, .tlx-all[aria-pressed="true"] { background: #fff; color: #1F2547; }
    .tlx-nav[hidden] { display: none; }
    .tlx-scroll.all { cursor: default; overflow: visible; }
    .all-title { margin: 14px 18px 8px; font-size: 14px; }
    .all-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); row-gap: 14px; padding: 0 12px; }
    .all-item { position: relative; padding: 30px 5px 0; display: flex; }
    .all-item::before { content: ''; position: absolute; left: 0; right: 0; top: 10px; height: 4px; background: #3D4A8F; }
    .all-item::after { content: ''; position: absolute; left: 18px; top: 2px; width: 10px; height: 10px; border-radius: 999px; border: 5px solid var(--c); background: #1F2547; }
    .all-item .ev-card { position: static; width: 100%; height: auto; min-height: 150px; transform: none; }
    .all-item.sel .ev-card { border-color: var(--c); background: color-mix(in srgb, var(--c) 24%, transparent); }
    .eras { display: flex; overflow-x: auto; padding: 16px 12px 8px; }
    .era-node { flex: 1 0 128px; position: relative; background: none; border: 0; color: #B8BEDD; cursor: pointer; padding: 0 4px; display: flex; flex-direction: column; align-items: center; gap: 5px; font: inherit; }
    .era-node::before { content: ''; position: absolute; top: 15px; left: 0; right: 0; height: 4px; background: #3D4A8F; }
    .era-ring { position: relative; width: 34px; height: 34px; border-radius: 999px; background: #1F2547; border: 4px solid var(--c); display: grid; place-items: center; font-size: 10px; font-weight: 800; color: #fff; transition: transform .2s; }
    .era-node:hover .era-ring { transform: scale(1.15); }
    .era-node.on .era-ring { background: var(--c); color: #1F2547; box-shadow: 0 0 0 5px rgba(255,255,255,.18); }
    .era-name { font-size: 11px; font-weight: 700; line-height: 1.25; text-align: center; }
    .era-node.on .era-name { color: var(--c); }
    .era-info { font-size: 10px; text-align: center; }
    .tlx-scroll { overflow-x: auto; cursor: grab; scrollbar-color: #4A5390 transparent; }
    .tlx-scroll.drag { cursor: grabbing; user-select: none; }
    .tlx-track { position: relative; height: 755px; min-width: 100%; }
    .tlx-axis { position: absolute; left: 10px; right: 10px; top: 368px; height: 14px; border-radius: 999px; background: #3D4A8F; }
    .tlx-axis::after { content: ''; position: absolute; left: 8px; right: 8px; top: 5px; border-top: 4px dotted #7C89D6; }
    .ev { position: absolute; top: 0; width: 0; height: 755px; }
    .ev-ring { position: absolute; left: -18px; top: 357px; width: 36px; height: 36px; border-radius: 999px; border: 5px solid var(--c); background: #1F2547; cursor: pointer; padding: 0; transition: transform .2s; }
    .ev-ring::after { content: ''; position: absolute; inset: 6px; border-radius: 999px; background: #4F63C9; }
    .ev-stem { position: absolute; left: -2px; width: 4px; background: var(--c); border-radius: 4px; }
    .ev-tip { position: absolute; left: -8px; border-left: 8px solid transparent; border-right: 8px solid transparent; }
    .ev-num { position: absolute; left: -16px; width: 32px; height: 32px; border-radius: 999px; background: var(--c); color: #1F2547; border: 3px solid #fff; display: grid; place-items: center; font-size: 11px; font-weight: 800; }
    .ev.up .ev-stem { top: 40px; height: 317px; } .ev.up .ev-tip { top: 28px; border-bottom: 13px solid var(--c); } .ev.up .ev-num { top: 0; }
    .ev.down .ev-stem { top: 393px; height: 317px; } .ev.down .ev-tip { top: 709px; border-top: 13px solid var(--c); } .ev.down .ev-num { top: 720px; }
    .ev-card { position: absolute; left: 16px; width: 214px; height: 310px; text-align: left; background: color-mix(in srgb, var(--c) 9%, transparent); border: 2px solid transparent; border-radius: 14px; padding: 8px; color: #fff; cursor: pointer; font: inherit; display: flex; flex-direction: column; gap: 6px; overflow: hidden; transition: background .2s, transform .2s; }
    .ev.up .ev-card { top: 38px; } .ev.down .ev-card { top: 398px; }
    .ev-card:hover { background: color-mix(in srgb, var(--c) 18%, transparent); }
    .ev.up .ev-card:hover { transform: translateY(-4px); } .ev.down .ev-card:hover { transform: translateY(4px); }
    .ev.sel .ev-card { background: color-mix(in srgb, var(--c) 24%, transparent); border-color: var(--c); }
    .ev.sel .ev-ring { transform: scale(1.25); box-shadow: 0 0 0 6px rgba(255,255,255,.2); }
    .ev-pill { align-self: flex-start; max-width: 100%; background: var(--c); color: #1F2547; border-radius: 999px; padding: 4px 12px; font-size: 12px; font-weight: 800; line-height: 1.25; }
    .ev-name { font-size: 13px; font-weight: 700; line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; flex-shrink: 0; }
    .ev-place { font-size: 11px; color: #B8BEDD; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; flex-shrink: 0; }
    .ev-ux { align-self: flex-start; border: 1px solid var(--c); border-radius: 6px; padding: 1px 7px; font-size: 10px; font-weight: 800; color: #fff; white-space: nowrap; flex-shrink: 0; }
    .ev-desc { font-size: 11px; color: #E3E6F7; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 6; -webkit-box-orient: vertical; overflow: hidden; flex-shrink: 0; }
    .ev-pill, .ev-kind { flex-shrink: 0; }
    .ev-kind { margin-top: auto; display: flex; align-items: center; gap: 6px; font-size: 10px; font-weight: 700; color: var(--c); text-transform: uppercase; }
    .ev-kind svg { width: 22px; height: 22px; flex-shrink: 0; }
    .tlx button:focus-visible, .tlx-scroll:focus-visible { outline: 3px solid #fff; outline-offset: -3px; }
    .tlx-empty { padding: 24px 18px; font-size: 13px; color: #B8BEDD; text-align: center; }
    @media (max-width: 600px) {
      .tlx-scroll { overflow: visible; cursor: default; }
      .tlx-track { height: auto; width: auto !important; padding: 8px 12px; }
      .tlx-axis, .ev-stem, .ev-tip, .ev-num { display: none; }
      .ev { position: relative; left: auto !important; width: auto; height: auto; border-left: 4px solid var(--c); margin-left: 12px; padding: 4px 0 4px 8px; }
      .ev-ring { left: -20px; top: 14px; width: 36px; height: 36px; }
      .ev .ev-card { position: static; width: 100%; height: auto; padding-left: 18px; transform: none !important; }
    }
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

    <section class="tlx" aria-label="Línea de tiempo visual por época">
      <div class="tlx-head">
        <div>
          <h2 id="tl-title">Línea de tiempo por unidad</h2>
          <p id="tl-help"></p>
        </div>
        <div class="tlx-modes no-print" role="group" aria-label="Organización de la línea de tiempo">
          <button type="button" data-mode="unidad">Por unidad</button>
          <button type="button" data-mode="fecha">Por fecha</button>
        </div>
        <button type="button" class="tlx-all no-print" id="tl-all" aria-pressed="false">Ver todo</button>
        <div class="tlx-nav no-print" id="tl-nav">
          <button type="button" id="tl-prev" aria-label="Hecho anterior">←</button>
          <span id="tl-pos" aria-live="polite"></span>
          <button type="button" id="tl-next" aria-label="Hecho siguiente">→</button>
        </div>
      </div>
      <div class="eras no-print" id="tl-eras"></div>
      <div class="tlx-legend" id="tl-legend" aria-label="Colores por tipo. Toca uno para filtrar."></div>
      <div class="tlx-scroll" id="timeline" tabindex="0" aria-label="Hechos de la línea de tiempo. Usa las flechas del teclado."></div>
    </section>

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
    const state = { unit: 'all', kind: 'all', search: '', selectedId: 'u4-s-02', style: 'satellite', is3D: true, mode: 'unidad', group: 'u3', all: false };
    const storyMap = Object.fromEntries(DATA.stories.map(s => [s.id, s]));
    const sortedEntries = [...DATA.entries].sort((a, b) => a.geo.sortYear - b.geo.sortYear || a.name.localeCompare(b.name));
    const esc = v => String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    const TL_COLORS = ['#FFC907', '#06C7E8', '#FF4F93', '#C987FF', '#FF9A1F', '#13D6A3', '#E44BF0', '#8FE04A'];
    const TL_KIND = { principal: '#FF5C7A', cultura: '#FF9A3D', pueblo: '#C58CFF', lugar: '#29C5F6', 'area-protegida': '#2FD98B', hito: '#FFD84D' };
    const TL_YEARS = {
      'lp-puyango_geologico': -100000000, 'lp-cordillera_andes': -65000000, 'u4-v-01': -65000000,
      'lp-galapagos_origen': -5000000, 'u3-ga-01': -5000000, 'lp-las_vegas_sumpa': -9000,
      'lp-cuenca_guayas': -4000, 'lp-valdivia_chanduy': -3500, 'lp-cultura_cerro_narrio': -2000,
      'lp-cultura_pastaza': -2000, 'lp-machalilla_chorrera': -1800, 'lp-cultura_cotocollao': -1500,
      'lp-corrientes_humboldt_nino': -1000, 'lp-cuenca_amazonica': -500, 'lp-senorios_etnicos': -500,
      'lp-cultura_vicus': 100, 'lp-cultura_manteno': 800, 'lp-tomebamba_acllahuasi': 1470,
      'lp-caranqui_imbabura': 1480, 'lp-ingapirca_canar': 1485, 'lp-san_agustin_callo': 1490,
      'lp-huayna_capac_guerra_civil': 1525, 'lp-cajamarca_pizarro': 1532, 'lp-esmeraldas_1553': 1553,
      'lp-ferrocarril_1860': 1860, 'lp-ecuador_1998_2050': 1960, 'lp-galapagos_actualidad': 1998
    };
    const yearOf = e => TL_YEARS[e.id] ?? e.geo.sortYear;
    const eraIndex = id => { const i = DATA.eras.findIndex(x => x.id === id); return i < 0 ? DATA.eras.length : i; };
    const storyIndex = e => { const i = DATA.stories.findIndex(s => s.id === e.storyId); return i < 0 ? DATA.stories.length : i; };
    const byDate = (a, b) => eraIndex(a.geo.era) - eraIndex(b.geo.era) || yearOf(a) - yearOf(b) || a.name.localeCompare(b.name);
    const byBook = (a, b) => storyIndex(a) - storyIndex(b) || a.sceneId.localeCompare(b.sceneId, 'es', { numeric: true }) || a.id.localeCompare(b.id);
    const uxLabel = e => {
      const unitStories = DATA.stories.filter(s => s.unitId === e.unitId);
      const i = unitStories.findIndex(s => s.id === e.storyId);
      return i < 0 ? 'U' + e.unitId.slice(1) : 'U' + e.unitId.slice(1) + ' · Tema ' + String(i + 1).padStart(2, '0');
    };
    const iconSvg = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
    const TL_ICONS = {
      principal: iconSvg('<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6-4.5-4.2 6.1-.8z"/>'),
      cultura: iconSvg('<path d="M8 3h8M9 3v3c-3 2-5 4-5 8 0 4 3 7 5 7h6c2 0 5-3 5-7 0-4-2-6-5-8V3M5 12h14"/>'),
      pueblo: iconSvg('<circle cx="8" cy="7" r="3"/><circle cx="17" cy="8" r="2.5"/><path d="M2 20c0-4 3-7 6-7s6 3 6 7M15 13c4 0 7 2 7 6"/>'),
      lugar: iconSvg('<path d="M12 21s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
      'area-protegida': iconSvg('<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l9-9"/>'),
      hito: iconSvg('<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>')
    };
    let tlItems = [], tlShown = '';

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

      renderTimeline(filtered, active);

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

    function renderTimeline(filtered, active) {
      const tlEl = document.getElementById('timeline');
      const porFecha = state.mode === 'fecha';
      const groups = (porFecha
        ? DATA.eras.map((x, i) => ({ id: x.id, label: x.label, info: x.range, color: TL_COLORS[i % TL_COLORS.length], mark: String(i + 1).padStart(2, '0'), items: filtered.filter(e => e.geo.era === x.id).sort(byDate) }))
        : DATA.units.map((u, i) => ({ id: u.id, label: 'Unidad ' + u.number + ': ' + u.title, info: u.pages, color: TL_COLORS[i % TL_COLORS.length], mark: 'U' + u.number, items: filtered.filter(e => e.unitId === u.id).sort(byBook) }))
      ).filter(g => g.items.length);
      const group = groups.find(g => g.id === (porFecha ? active && active.geo.era : state.group)) || groups[0];
      tlItems = porFecha ? [...filtered].sort(byDate) : group ? group.items : [];
      if (!porFecha && group) state.group = group.id;
      const idx = tlItems.findIndex(e => active && e.id === active.id);
      document.getElementById('tl-pos').textContent = group ? (idx < 0 ? '–' : idx + 1) + ' de ' + tlItems.length : '';
      document.getElementById('tl-prev').disabled = !group || idx <= 0;
      document.getElementById('tl-next').disabled = !group || idx === tlItems.length - 1;
      document.getElementById('tl-title').textContent = state.all
        ? (porFecha ? 'Todos los hechos por fecha' : 'Todos los hechos por unidad')
        : (porFecha ? 'Línea de tiempo por fecha' : 'Línea de tiempo por unidad');
      document.getElementById('tl-help').textContent = state.all
        ? (filtered.length + ' elementos. Toca uno para verlo en el mapa.')
        : (porFecha ? 'Del hecho más antiguo al más reciente. Toca una época para saltar a ella.' : 'Elige una unidad. Los hechos siguen el orden de los capítulos.');
      document.querySelectorAll('[data-mode]').forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.mode === state.mode);
        btn.onclick = () => {
          state.mode = btn.dataset.mode;
          const cur = sortedEntries.find(e => e.id === state.selectedId);
          if (cur && cur.unitId !== state.group) state.group = cur.unitId;
          render();
        };
      });
      const legend = document.getElementById('tl-legend');
      legend.innerHTML = Object.keys(TL_KIND).filter(k => DATA.kindLabels[k]).map(k =>
        '<button type="button" style="--c:' + TL_KIND[k] + '" aria-pressed="' + (state.kind === k) + '" data-legend="' + k + '"><i></i>' + esc(DATA.kindLabels[k]) + '</button>'
      ).join('');
      legend.querySelectorAll('[data-legend]').forEach(btn => {
        btn.onclick = () => { state.kind = state.kind === btn.dataset.legend ? 'all' : btn.dataset.legend; render(); };
      });
      const erasEl = document.getElementById('tl-eras');
      const erasLeft = erasEl.scrollLeft;
      erasEl.innerHTML = groups.map(g =>
        '<button type="button" class="era-node ' + (g === group ? 'on' : '') + '" aria-pressed="' + (g === group) + '" style="--c:' + g.color + '" data-group="' + esc(g.id) + '">' +
        '<span class="era-ring">' + g.mark + '</span><span class="era-name">' + esc(g.label) + '</span>' +
        '<span class="era-info">' + esc(g.info) + ' · ' + g.items.length + '</span></button>'
      ).join('');
      erasEl.scrollLeft = erasLeft;
      erasEl.querySelectorAll('[data-group]').forEach(btn => {
        btn.onclick = () => {
          const target = groups.find(g => g.id === btn.dataset.group);
          if (!porFecha) state.group = target.id;
          state.selectedId = target.items[0].id;
          flyToEntry(target.items[0]);
          render();
        };
      });
      if (!group) { tlEl.innerHTML = '<p class="tlx-empty">No hay elementos con ese filtro.</p>'; tlShown = ''; return; }
      const allBtn = document.getElementById('tl-all');
      allBtn.textContent = state.all ? 'Volver a la línea' : 'Ver todo';
      allBtn.setAttribute('aria-pressed', state.all);
      allBtn.onclick = () => {
        state.all = !state.all;
        if (state.all) { state.unit = 'all'; state.kind = 'all'; state.search = ''; document.getElementById('search-input').value = ''; }
        render();
      };
      document.getElementById('tl-nav').hidden = state.all;
      erasEl.style.display = state.all ? 'none' : '';
      tlEl.classList.toggle('all', state.all);
      const selectFromTl = (id, scrollMap) => {
        state.selectedId = id;
        const entry = sortedEntries.find(e => e.id === id);
        flyToEntry(entry);
        if (scrollMap) document.getElementById('map-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        render();
      };
      if (state.all) {
        tlEl.innerHTML = groups.map(g => '<h3 class="all-title" style="color:' + g.color + '">' + esc(g.label) + ' · ' + g.items.length + '</h3><div class="all-grid">' +
          g.items.map(item => {
            const sel = active && active.id === item.id;
            return '<div class="all-item' + (sel ? ' sel' : '') + '" style="--c:' + (TL_KIND[item.kind] || '#FFD84D') + '">' +
              '<button type="button" class="ev-card" aria-pressed="' + !!sel + '" data-select-tl="' + esc(item.id) + '">' +
              '<span class="ev-ux">' + esc(uxLabel(item)) + '</span><span class="ev-pill">' + esc(item.period.split('(')[0].trim()) + '</span><span class="ev-name">' + esc(item.name) + '</span>' +
              '<span class="ev-desc">' + esc(item.summary) + '</span>' +
              '<span class="ev-place">' + esc(item.geo.regionLabel) + '</span>' +
              '<span class="ev-kind">' + (TL_ICONS[item.kind] || '') + esc(DATA.kindLabels[item.kind]) + '</span>' +
              '</button></div>';
          }).join('') + '</div>').join('');
        tlEl.querySelectorAll('[data-select-tl]').forEach(btn => { btn.onclick = () => selectFromTl(btn.dataset.selectTl, true); });
        tlShown = '';
        return;
      }
      const left = tlEl.scrollLeft;
      tlEl.innerHTML = '<div class="tlx-track" style="width:' + (tlItems.length * 125 + 170) + 'px"><div class="tlx-axis"></div>' +
        tlItems.map((item, i) => {
          const sel = active && active.id === item.id;
          const color = TL_KIND[item.kind] || '#FFD84D';
          const eraObj = DATA.eras[eraIndex(item.geo.era)];
          const extra = porFecha ? '' : (eraObj ? eraObj.label : '');
          return '<div class="ev ' + (i % 2 ? 'down' : 'up') + (sel ? ' sel' : '') + '" style="left:' + (45 + i * 125) + 'px;--c:' + color + '">' +
            '<span class="ev-stem"></span><span class="ev-tip"></span><span class="ev-num">' + String(i + 1).padStart(2, '0') + '</span>' +
            '<button type="button" class="ev-ring" tabindex="-1" aria-hidden="true" data-select-tl="' + esc(item.id) + '"></button>' +
            '<button type="button" class="ev-card" aria-pressed="' + !!sel + '" data-select-tl="' + esc(item.id) + '">' +
            '<span class="ev-ux">' + esc(uxLabel(item)) + '</span><span class="ev-pill">' + esc(item.period.split('(')[0].trim()) + '</span><span class="ev-name">' + esc(item.name) + '</span>' +
            '<span class="ev-desc">' + esc(item.summary) + '</span>' +
            '<span class="ev-place">' + esc(item.geo.regionLabel) + (extra ? ' · ' + esc(extra) : '') + '</span>' +
            '<span class="ev-kind">' + (TL_ICONS[item.kind] || '') + esc(DATA.kindLabels[item.kind]) + '</span>' +
            '</button></div>';
        }).join('') + '</div>';
      tlEl.querySelectorAll('[data-select-tl]').forEach(btn => { btn.onclick = () => selectFromTl(btn.dataset.selectTl, true); });
      const key = (porFecha ? 'fecha' : group.id) + ':' + tlItems.length;
      tlEl.scrollLeft = key === tlShown ? left : 0;
      tlShown = key;
      if (idx >= 0) {
        const x = 45 + idx * 125;
        if (x - 30 < tlEl.scrollLeft || x + 240 > tlEl.scrollLeft + tlEl.clientWidth) tlEl.scrollLeft = Math.max(0, x - tlEl.clientWidth / 2 + 110);
      }
    }
    function stepTimeline(dir) {
      const i = tlItems.findIndex(e => e.id === state.selectedId);
      const next = tlItems[i + dir];
      if (next) { state.selectedId = next.id; flyToEntry(next); render(); }
    }
    function initTimeline() {
      const el = document.getElementById('timeline');
      document.getElementById('tl-prev').onclick = () => stepTimeline(-1);
      document.getElementById('tl-next').onclick = () => stepTimeline(1);
      el.addEventListener('keydown', ev => {
        if (!state.all && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) {
          ev.preventDefault();
          stepTimeline(ev.key === 'ArrowRight' ? 1 : -1);
          el.focus({ preventScroll: true });
        }
      });
      let start = null, moved = false;
      el.addEventListener('pointerdown', ev => { if (!state.all && ev.pointerType === 'mouse' && ev.button === 0) { start = { x: ev.clientX, s: el.scrollLeft }; moved = false; } });
      window.addEventListener('pointermove', ev => {
        if (!start) return;
        const d = ev.clientX - start.x;
        if (Math.abs(d) > 5) { moved = true; el.classList.add('drag'); }
        if (moved) el.scrollLeft = start.s - d;
      });
      window.addEventListener('pointerup', () => { start = null; el.classList.remove('drag'); });
      el.addEventListener('click', ev => { if (moved) { ev.stopPropagation(); ev.preventDefault(); moved = false; } }, true);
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
    initTimeline();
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
