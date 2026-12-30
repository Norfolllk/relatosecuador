import React, { useMemo, useState } from 'react';
import {
  ANDES_SPINE,
  BASE_ATLAS_KIND_COLORS,
  BASE_ATLAS_KIND_LABELS,
  BaseAtlasEntry,
  ECUADOR_OUTLINE,
  ECUADOR_RIVERS,
  GALAPAGOS_ISLANDS,
  SECONDARY_SITE_PINS,
  SOUTH_AMERICA_POLYS,
} from '../data/timelineAtlasBaseData';

interface TimelineAtlasSvgMapProps {
  scope: 'ecuador' | 'mundo';
  entries: BaseAtlasEntry[];
  activeEntry: BaseAtlasEntry | null;
  onSelectEntry: (entry: BaseAtlasEntry) => void;
}

interface PlacedPin {
  entry: BaseAtlasEntry;
  x: number;
  y: number;
  bx: number;
  by: number;
}

function projEc(lon: number, lat: number, isGal?: boolean): [number, number] {
  if (isGal) {
    return [28 + ((lon + 91.85) / 2.75) * 184, 118 + ((0.55 - lat) / 2.1) * 172];
  }
  return [252 + ((lon + 81.35) / 6.5) * 535, 34 + ((1.75 - lat) / 6.95) * 492];
}

function projSa(lon: number, lat: number): [number, number] {
  return [81 + (lon + 83.5) * 6.9, 20 + (13.5 - lat) * 6.9];
}

function toPath(pts: [number, number][], closed = true): string {
  return (
    pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
      .join(' ') + (closed ? ' Z' : '')
  );
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function isGalEntry(e: BaseAtlasEntry): boolean {
  return Boolean(e.geo.isGalapagos || e.isGalapagos);
}

function layoutEcPins(list: BaseAtlasEntry[]): PlacedPin[] {
  const placed: PlacedPin[] = [];
  for (const entry of list) {
    const gal = isGalEntry(entry);
    const [bx, by] = projEc(entry.geo.lon, entry.geo.lat, gal);
    const minX = gal ? 34 : 230;
    const maxX = gal ? 208 : 804;
    const minY = gal ? 128 : 22;
    const maxY = gal ? 288 : 542;

    let x = clamp(bx, minX, maxX);
    let y = clamp(by, minY, maxY);
    let tries = 0;

    while (
      tries < 600 &&
      placed.some((p) => Math.hypot(p.x - x, p.y - y) < (gal ? 12 : 12.5))
    ) {
      tries++;
      const a = tries * 2.4;
      const r = (gal ? 7.5 : 8.8) * Math.sqrt(tries);
      x = clamp(bx + Math.cos(a) * r, minX, maxX);
      y = clamp(by + Math.sin(a) * r, minY, maxY);
    }

    placed.push({ entry, x, y, bx, by });
  }
  return placed;
}

function layoutSaPins(list: BaseAtlasEntry[]): PlacedPin[] {
  const placed: PlacedPin[] = [];
  for (const entry of list) {
    const [bx, by] = projSa(entry.geo.lon, entry.geo.lat);
    let x = clamp(bx, 18, 492);
    let y = clamp(by, 18, 502);
    let tries = 0;

    while (tries < 120 && placed.some((p) => Math.hypot(p.x - x, p.y - y) < 9.5)) {
      tries++;
      const a = tries * 2.4;
      const r = 4.8 * Math.sqrt(tries);
      x = clamp(bx + Math.cos(a) * r, 18, 492);
      y = clamp(by + Math.sin(a) * r, 18, 502);
    }

    placed.push({ entry, x, y, bx, by });
  }
  return placed;
}

function buildSaLabels(list: BaseAtlasEntry[]) {
  const seen = new Map<string, { entry: BaseAtlasEntry; label: string }>();
  for (const e of list) {
    const key = `${e.geo.lon.toFixed(0)},${e.geo.lat.toFixed(0)}`;
    if (!seen.has(key)) {
      seen.set(key, {
        entry: e,
        label: e.geo.regionLabel.split('(')[0].trim(),
      });
    }
  }

  let lastWestY = 0;
  return Array.from(seen.values())
    .sort((a, b) => b.entry.geo.lat - a.entry.geo.lat)
    .map(({ entry, label }) => {
      const [x, y] = projSa(entry.geo.lon, entry.geo.lat);
      const west = entry.geo.lon < -66;
      const tx = west ? 215 : Math.min(x + 14, 385);
      const ty = west ? Math.max(y - 8, lastWestY + 15) : y + 3;
      if (west) lastWestY = ty;
      return { key: entry.id, x, y, tx, ty, west, label };
    });
}

const AMAZON_POLY: [number, number][] = [
  [-78, 1.2],
  [-75.2, -0.4],
  [-76.9, -2.5],
  [-78.4, -4],
  [-78.8, -4.9],
  [-78.9, -2.6],
  [-78.5, -0.8],
];

const SIERRA_POLY: [number, number][] = [
  [-78.55, 1],
  [-77.85, 0.9],
  [-78.15, -1.6],
  [-78.55, -4.3],
  [-79.35, -4.6],
  [-79.25, -2.2],
  [-78.95, 0],
];

export const TimelineAtlasSvgMap: React.FC<TimelineAtlasSvgMapProps> = ({
  scope,
  entries,
  activeEntry,
  onSelectEntry,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const ecPins = useMemo(
    () => entries.filter((e) => e.geo.scope === 'ecuador'),
    [entries]
  );
  const saPins = useMemo(
    () => entries.filter((e) => e.geo.scope === 'mundo' && e.geo.lon <= -30 && e.geo.lat <= 15),
    [entries]
  );
  const glPins = useMemo(
    () => entries.filter((e) => e.geo.scope === 'mundo' && (e.geo.lon > -30 || e.geo.lat > 15)),
    [entries]
  );

  const laidEc = useMemo(() => layoutEcPins(ecPins), [ecPins]);
  const laidSa = useMemo(() => layoutSaPins(saPins), [saPins]);
  const saLabels = useMemo(() => buildSaLabels(saPins), [saPins]);

  const eqY = projEc(-78, 0)[1];

  const tooltipPin = useMemo(() => {
    const list = scope === 'ecuador' ? laidEc : laidSa;
    if (hoveredId) {
      return list.find((p) => p.entry.id === hoveredId) ?? null;
    }
    if (activeEntry && activeEntry.geo.scope === scope) {
      return list.find((p) => p.entry.id === activeEntry.id) ?? null;
    }
    return null;
  }, [scope, laidEc, laidSa, hoveredId, activeEntry]);

  const activeSecondarySites = useMemo(() => {
    if (!activeEntry || scope !== 'ecuador' || activeEntry.geo.scope !== 'ecuador') {
      return [];
    }
    const secondary = SECONDARY_SITE_PINS[activeEntry.id];
    if (!secondary || secondary.length === 0) return [];
    const origin = laidEc.find((p) => p.entry.id === activeEntry.id);
    if (!origin) return [];
    return secondary.map((s) => {
      const [sx, sy] = projEc(s.lon, s.lat, s.isGalapagos);
      return { ...s, sx, sy, ox: origin.x, oy: origin.y };
    });
  }, [activeEntry, scope, laidEc]);

  const activeEcPlaced = useMemo(() => {
    if (!activeEntry || scope !== 'ecuador' || activeEntry.geo.scope !== 'ecuador') {
      return null;
    }
    return laidEc.find((p) => p.entry.id === activeEntry.id) ?? null;
  }, [activeEntry, scope, laidEc]);

  if (scope === 'ecuador') {
    const maxW = 820;
    const tooltipLabel = tooltipPin
      ? `${tooltipPin.entry.name} · ${tooltipPin.entry.geo.regionLabel}`
      : '';
    const bw = tooltipPin ? Math.min(Math.max(120, tooltipLabel.length * 5.8 + 20), 420) : 0;
    const tx = tooltipPin ? clamp(tooltipPin.x - bw / 2, 10, maxW - 10 - bw) : 0;
    const ty = tooltipPin ? (tooltipPin.y > 58 ? tooltipPin.y - 34 : tooltipPin.y + 18) : 0;

    return (
      <div className="w-full p-2 sm:p-3 bg-[#F4F8FB]">
        <svg
          className="w-full h-auto block rounded-xl border border-sky-200/70 bg-gradient-to-b from-[#EAF4FA] to-[#DDEEF6]"
          viewBox="0 0 820 560"
          role="img"
          aria-label="Mapa interactivo del Ecuador y Galápagos"
        >
          {/* Equatorial line */}
          <line
            x1="0"
            y1={eqY}
            x2="820"
            y2={eqY}
            stroke="#0284C7"
            strokeOpacity="0.28"
            strokeDasharray="5 5"
          />
          <text
            x="804"
            y={eqY - 6}
            fontSize="9.5"
            fill="#0369A1"
            opacity="0.78"
            textAnchor="end"
            fontWeight="600"
          >
            Línea ecuatorial 0°
          </text>

          {/* Ecuador mainland */}
          <path
            d={toPath(ECUADOR_OUTLINE.map((p) => projEc(p[0], p[1])))}
            fill="#FBF6E9"
            stroke="#8D7B63"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d={toPath(AMAZON_POLY.map((p) => projEc(p[0], p[1])))}
            fill="#D6EAD4"
            opacity="0.58"
          />
          <path
            d={toPath(SIERRA_POLY.map((p) => projEc(p[0], p[1])))}
            fill="#EDE0C9"
            opacity="0.68"
          />
          <path
            d={toPath(ANDES_SPINE.map((p) => projEc(p[0], p[1])), false)}
            fill="none"
            stroke="#B69E81"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="2 7"
          />
          {ECUADOR_RIVERS.map((r, i) => (
            <path
              key={i}
              d={toPath(r.map((p) => projEc(p[0], p[1])), false)}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.72"
            />
          ))}

          {/* Region labels */}
          <text x="292" y="218" fontSize="11" fill="#78716C" fontWeight="700" opacity="0.65">
            COSTA
          </text>
          <text x="456" y="230" fontSize="11" fill="#78350F" fontWeight="700" opacity="0.55">
            SIERRA
          </text>
          <text x="615" y="242" fontSize="11" fill="#065F46" fontWeight="700" opacity="0.6">
            AMAZONÍA
          </text>
          <text x="468" y="32" fontSize="11" fill="#78716C" fontWeight="600" opacity="0.7">
            COLOMBIA
          </text>
          <text x="625" y="455" fontSize="11" fill="#78716C" fontWeight="600" opacity="0.7">
            PERÚ
          </text>

          {/* Galápagos inset */}
          <rect
            x="22"
            y="98"
            width="198"
            height="202"
            rx="14"
            fill="#DDEEF6"
            stroke="#0284C7"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <text x="34" y="116" fontSize="10" fill="#075985" fontWeight="700">
            Islas Galápagos
          </text>
          <text x="208" y="116" fontSize="9" fill="#0369A1" textAnchor="end" fontWeight="600">
            {laidEc.filter((p) => isGalEntry(p.entry)).length} puntos
          </text>
          {GALAPAGOS_ISLANDS.map((g, i) => (
            <path
              key={i}
              d={toPath(g.map((p) => projEc(p[0], p[1], true)))}
              fill="#F0E7D2"
              stroke="#8D7B63"
              strokeWidth="1.2"
            />
          ))}

          {/* Offset anchor line when selected pin was displaced from a crowded cluster */}
          {activeEcPlaced &&
            Math.hypot(activeEcPlaced.x - activeEcPlaced.bx, activeEcPlaced.y - activeEcPlaced.by) >
              10 && (
              <g pointerEvents="none">
                <line
                  x1={activeEcPlaced.bx}
                  y1={activeEcPlaced.by}
                  x2={activeEcPlaced.x}
                  y2={activeEcPlaced.y}
                  stroke={BASE_ATLAS_KIND_COLORS[activeEcPlaced.entry.kind].hex}
                  strokeWidth="1.3"
                  strokeDasharray="3 3"
                  opacity="0.75"
                />
                <circle
                  cx={activeEcPlaced.bx}
                  cy={activeEcPlaced.by}
                  r="3.2"
                  fill="#ffffff"
                  stroke={BASE_ATLAS_KIND_COLORS[activeEcPlaced.entry.kind].hex}
                  strokeWidth="1.6"
                />
              </g>
            )}

          {/* Secondary site connectors for dual-location entries */}
          {activeSecondarySites.map((s) => (
            <g key={s.label} pointerEvents="none">
              <line
                x1={s.ox}
                y1={s.oy}
                x2={s.sx}
                y2={s.sy}
                stroke="#0369A1"
                strokeWidth="1.6"
                strokeDasharray="4 3"
                opacity="0.85"
              />
              <circle cx={s.sx} cy={s.sy} r="5.5" fill="#ffffff" stroke="#0369A1" strokeWidth="2" />
              <text
                x={s.sx + 9}
                y={s.sy + 3}
                fontSize="9.5"
                fill="#0C4A6E"
                fontWeight="700"
                stroke="#ffffff"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {s.label}
              </text>
            </g>
          ))}

          {/* Pins (render selected last so it sits cleanly on top) */}
          {laidEc
            .slice()
            .sort((a, b) => {
              const sa = activeEntry?.id === a.entry.id ? 2 : hoveredId === a.entry.id ? 1 : 0;
              const sb = activeEntry?.id === b.entry.id ? 2 : hoveredId === b.entry.id ? 1 : 0;
              return sa - sb;
            })
            .map((p) => {
              const isSelected = activeEntry?.id === p.entry.id;
              const isHovered = hoveredId === p.entry.id;
              const c = BASE_ATLAS_KIND_COLORS[p.entry.kind].hex;
              return (
                <g
                  key={p.entry.id}
                  transform={`translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`}
                  onClick={() => onSelectEntry(p.entry)}
                  onMouseEnter={() => setHoveredId(p.entry.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === p.entry.id ? null : prev))}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${p.entry.name} (${BASE_ATLAS_KIND_LABELS[p.entry.kind]})`}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      onSelectEntry(p.entry);
                    }
                  }}
                >
                  {isSelected && <circle r="15" fill={c} opacity="0.24" />}
                  {isHovered && !isSelected && <circle r="11" fill={c} opacity="0.2" />}
                  <circle
                    r={isSelected ? 8.5 : isHovered ? 7.2 : 6}
                    fill={c}
                    stroke="#ffffff"
                    strokeWidth={isSelected ? 2.6 : 1.7}
                  />
                </g>
              );
            })}

          {/* Active or hovered tooltip */}
          {tooltipPin && (
            <g pointerEvents="none">
              <rect
                x={tx}
                y={ty}
                width={bw}
                height="24"
                rx="6"
                fill="#1C1917"
                opacity="0.93"
              />
              <text
                x={tx + bw / 2}
                y={ty + 15.5}
                fontSize="10"
                fill="#ffffff"
                textAnchor="middle"
                fontWeight="600"
              >
                {tooltipLabel.length > 62 ? `${tooltipLabel.slice(0, 61)}…` : tooltipLabel}
              </text>
            </g>
          )}
        </svg>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-12 gap-3 p-3 bg-[#F4F8FB]">
      <div className="md:col-span-7">
        <svg
          className="w-full h-auto block rounded-xl border border-sky-200/70 bg-gradient-to-b from-[#EAF4FA] to-[#DDEEF6]"
          viewBox="0 0 510 520"
          role="img"
          aria-label="Mapa de Sudamérica"
        >
          {SOUTH_AMERICA_POLYS.map((c, idx) => (
            <path
              key={`${c.n}-${idx}`}
              d={toPath(c.r.map((p) => projSa(p[0], p[1])))}
              fill={c.n === 'Ecuador' ? '#FDE68A' : '#FBF6E9'}
              stroke="#8D7B63"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
          ))}
          <text x="92" y="128" fontSize="9.5" fill="#92400E" fontWeight="700">
            Ecuador
          </text>

          {saLabels.map((lbl) => (
            <g key={lbl.key} pointerEvents="none">
              {lbl.west && (
                <line
                  x1={lbl.x}
                  y1={lbl.y}
                  x2={lbl.tx - 3}
                  y2={lbl.ty - 3}
                  stroke="#57534E"
                  strokeWidth="0.7"
                />
              )}
              <text
                x={lbl.tx}
                y={lbl.ty}
                fontSize="10"
                fill="#1C1917"
                fontWeight="700"
                stroke="#ffffff"
                strokeWidth="2.6"
                paintOrder="stroke"
              >
                {lbl.label}
              </text>
            </g>
          ))}

          {laidSa.map((p) => {
            const isSelected = activeEntry?.id === p.entry.id;
            const isHovered = hoveredId === p.entry.id;
            const c = BASE_ATLAS_KIND_COLORS[p.entry.kind].hex;
            return (
              <g
                key={p.entry.id}
                transform={`translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`}
                onClick={() => onSelectEntry(p.entry)}
                onMouseEnter={() => setHoveredId(p.entry.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === p.entry.id ? null : prev))}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${p.entry.name} (${p.entry.geo.regionLabel})`}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    onSelectEntry(p.entry);
                  }
                }}
              >
                {isSelected && <circle r="15" fill={c} opacity="0.24" />}
                {isHovered && !isSelected && <circle r="11" fill={c} opacity="0.2" />}
                <circle
                  r={isSelected ? 7.5 : isHovered ? 6.5 : 5.4}
                  fill={c}
                  stroke="#ffffff"
                  strokeWidth="1.7"
                />
              </g>
            );
          })}

          {tooltipPin && (
            <g pointerEvents="none">
              <rect
                x={clamp(tooltipPin.x - 105, 10, 290)}
                y={tooltipPin.y > 48 ? tooltipPin.y - 30 : tooltipPin.y + 14}
                width="210"
                height="22"
                rx="6"
                fill="#1C1917"
                opacity="0.93"
              />
              <text
                x={clamp(tooltipPin.x - 105, 10, 290) + 105}
                y={(tooltipPin.y > 48 ? tooltipPin.y - 30 : tooltipPin.y + 14) + 14.5}
                fontSize="9.5"
                fill="#ffffff"
                textAnchor="middle"
                fontWeight="600"
              >
                {tooltipPin.entry.name}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="md:col-span-5 flex flex-col gap-2">
        <div className="text-[11px] font-bold uppercase tracking-wide text-stone-600 px-1">
          Referencias fuera de Sudamérica ({glPins.length})
        </div>
        {glPins.length === 0 ? (
          <p className="text-xs text-stone-500 px-1">Sin hitos globales con este filtro.</p>
        ) : (
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {glPins.map((e) => {
              const isSelected = activeEntry?.id === e.id;
              const c = BASE_ATLAS_KIND_COLORS[e.kind].hex;
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => onSelectEntry(e)}
                  className={`w-full text-left rounded-xl border p-2.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-amber-700 ring-2 ring-amber-200 shadow-sm'
                      : 'bg-white border-stone-200 hover:border-amber-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] text-stone-500 mb-0.5">
                    <span className="inline-flex items-center gap-1.5 font-medium text-sky-800 truncate">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: c }}
                      />
                      <span className="truncate">{e.geo.regionLabel}</span>
                    </span>
                    <span className="font-mono shrink-0">{e.period}</span>
                  </div>
                  <div className="text-xs font-bold text-stone-900 leading-snug">{e.name}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
