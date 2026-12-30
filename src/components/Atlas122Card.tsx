import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Compass,
  ExternalLink,
  Flag,
  Globe2,
  Image as ImageIcon,
  Landmark,
  List,
  MapPin,
  Mountain,
  Search,
  Star,
  Trash2,
  Trees,
  Users,
} from 'lucide-react';
import {
  BASE_ATLAS_ENTRIES,
  BASE_ATLAS_ERAS,
  BASE_ATLAS_KIND_COLORS,
  BASE_ATLAS_KIND_LABELS,
  BASE_ATLAS_STORIES,
  BASE_ATLAS_UNITS,
  BaseAtlasEntry,
  BaseAtlasKind,
} from '../data/timelineAtlasBaseData';
import { TopicStory, UnitId } from '../types/curriculum';
import {
  CustomMap3DImage,
  CustomMap3DImageStore,
  getEntryCustomImagesWithSource,
  getTotalCustomImagesCount,
  loadCustomMap3DImages,
  removeCustomImageByKey,
  subscribeMap3DImagesUpdates,
} from '../utils/atlasCustomImages';
import { AtlasScene3DStore } from '../utils/atlasScene3DStore';
import { extractSceneBlueprint } from '../utils/atlasSceneBlueprint';
import { EntryCustomImagesPanel } from './EntryCustomImagesPanel';
import { TimelineAtlasSvgMap } from './TimelineAtlasSvgMap';

interface Atlas122CardProps {
  stories: TopicStory[];
  onOpenStoryPreview: (story: TopicStory) => void;
  onOpenInSatellite: (entry: BaseAtlasEntry) => void;
  onImagesSynced?: () => void;
  onFocusInMap3D?: (entry: BaseAtlasEntry) => void;
  scene3DStore?: AtlasScene3DStore;
  onOpenScene3D?: (entry: BaseAtlasEntry) => void;
  onGenerateSceneFromImages?: (
    entry: BaseAtlasEntry,
    images: CustomMap3DImage[]
  ) => Promise<void> | void;
  onOpenGlobalGallery?: () => void;
}

type AtlasTab = 'cronologia' | 'catalogo' | 'mundo';

const KIND_ORDER: BaseAtlasKind[] = [
  'principal',
  'cultura',
  'pueblo',
  'lugar',
  'area-protegida',
  'hito',
];

const KIND_ICONS: Record<BaseAtlasKind, React.FC<{ className?: string }>> = {
  principal: Star,
  cultura: Landmark,
  pueblo: Users,
  lugar: MapPin,
  'area-protegida': Trees,
  hito: Flag,
};

const SCENE_LABELS = [
  '1 · Mapa, vista superior',
  '2 · Vista isométrica',
  '3 · Nivel del suelo',
];

const LIMIT_LABELS = ['Norte', 'Sur', 'Este', 'Oeste'];

export const Atlas122Card: React.FC<Atlas122CardProps> = ({
  stories,
  onOpenStoryPreview,
  onOpenInSatellite,
  onImagesSynced,
  onFocusInMap3D,
  scene3DStore,
  onOpenScene3D,
  onGenerateSceneFromImages,
  onOpenGlobalGallery,
}) => {
  const [activeTab, setActiveTab] = useState<AtlasTab>('cronologia');
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<BaseAtlasKind | 'all'>('all');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'ecuador' | 'mundo'>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>('u3-t-03');
  const [customImagesStore, setCustomImagesStore] = useState<CustomMap3DImageStore>(() =>
    loadCustomMap3DImages()
  );

  useEffect(() => {
    const refreshFromStorage = () => {
      setCustomImagesStore(loadCustomMap3DImages());
    };
    return subscribeMap3DImagesUpdates(refreshFromStorage);
  }, []);

  const totalImagesCount = useMemo(
    () => getTotalCustomImagesCount(customImagesStore),
    [customImagesStore]
  );

  const storyMetaMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of BASE_ATLAS_STORIES) {
      map[s.id] = s.title;
    }
    return map;
  }, []);

  const sortedEntries = useMemo(
    () =>
      [...BASE_ATLAS_ENTRIES].sort(
        (a, b) => a.geo.sortYear - b.geo.sortYear || a.name.localeCompare(b.name)
      ),
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedEntries.filter((entry) => {
      const units = entry.units && entry.units.length > 0 ? entry.units : [entry.unitId];
      if (unitFilter !== 'all' && !units.includes(unitFilter)) return false;
      if (kindFilter !== 'all' && entry.kind !== kindFilter) return false;
      if (scopeFilter !== 'all' && entry.geo.scope !== scopeFilter) return false;
      if (!q) return true;
      const storyTitle = storyMetaMap[entry.storyId] ?? '';
      return [
        entry.name,
        entry.location,
        entry.period,
        entry.summary,
        entry.sceneId,
        entry.geo.regionLabel,
        storyTitle,
        BASE_ATLAS_KIND_LABELS[entry.kind],
        entry.tags.join(' '),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [sortedEntries, unitFilter, kindFilter, scopeFilter, search, storyMetaMap]);

  const activeEntry = useMemo(
    () => filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  );

  const activeStory = activeEntry
    ? stories.find((s) => s.id === activeEntry.storyId) ?? null
    : null;

  const totals = useMemo(() => {
    const cultures = BASE_ATLAS_ENTRIES.filter(
      (e) => e.kind === 'cultura' || e.kind === 'pueblo'
    ).length;
    const places = BASE_ATLAS_ENTRIES.filter(
      (e) => e.kind === 'lugar' || e.kind === 'area-protegida'
    ).length;
    const milestones = BASE_ATLAS_ENTRIES.filter((e) => e.kind === 'hito').length;
    const principals = BASE_ATLAS_ENTRIES.filter((e) => e.kind === 'principal').length;
    const ecuador = BASE_ATLAS_ENTRIES.filter((e) => e.geo.scope === 'ecuador').length;
    const mundo = BASE_ATLAS_ENTRIES.length - ecuador;
    return { total: BASE_ATLAS_ENTRIES.length, cultures, places, milestones, principals, ecuador, mundo };
  }, []);

  const mundoEntries = useMemo(
    () => filtered.filter((e) => e.geo.scope === 'mundo'),
    [filtered]
  );

  return (
    <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 bg-[#FAF9F6] border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
            Atlas Histórico y Geográfico · Unidades 3–6
          </div>
          <h4 className="text-lg font-bold text-stone-900 leading-tight mt-0.5">
            Atlas ({totals.total} registros) — Línea de tiempo, catálogo y Andes/mundo
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenGlobalGallery && (
            <button
              type="button"
              onClick={onOpenGlobalGallery}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Galería ({totalImagesCount})</span>
            </button>
          )}
          <div className="inline-flex flex-wrap p-0.5 bg-[#EFECE6] rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => setActiveTab('cronologia')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                activeTab === 'cronologia'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Línea de tiempo</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('catalogo')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                activeTab === 'catalogo'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Catálogo ({filtered.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mundo')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                activeTab === 'mundo'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>Andes y mundo ({totals.mundo})</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Badges */}
      <div className="px-5 py-3 border-b border-stone-200 flex flex-wrap items-center gap-2 bg-white text-[11px] font-semibold">
        <span className="px-2.5 py-1 rounded-lg border border-amber-300 bg-amber-50 text-amber-950 font-mono">
          Mostrando: {filtered.length} / {totals.total}
        </span>
        <span className="px-2.5 py-1 rounded-lg border border-stone-200 bg-stone-50 text-stone-700">
          Culturas y pueblos: <strong>{totals.cultures}</strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg border border-sky-200 bg-sky-50 text-sky-900">
          Lugares y áreas: <strong>{totals.places}</strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg border border-stone-300 bg-stone-100 text-stone-800">
          Hitos históricos: <strong>{totals.milestones}</strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-900">
          Lugares principales: <strong>{totals.principals}</strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900">
          Ecuador/Galápagos: <strong>{totals.ecuador}</strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg border border-purple-200 bg-purple-50 text-purple-900">
          Andes y mundo: <strong>{totals.mundo}</strong>
        </span>
      </div>

      {/* Filters */}
      <div className="px-5 py-3.5 border-b border-stone-200 bg-[#FAF9F6] space-y-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cultura, sitio, lugar principal, época o etiqueta..."
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-stone-200 rounded-lg bg-white"
            />
          </div>

          <div className="inline-flex flex-wrap gap-1 p-0.5 bg-[#EFECE6] rounded-xl border border-stone-200">
            {(['all', 'u3', 'u4', 'u5', 'u6'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                  unitFilter === u
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {u === 'all' ? 'Todas' : `U${u.slice(1)}`}
              </button>
            ))}
          </div>

          <div className="inline-flex gap-1 p-0.5 bg-[#EFECE6] rounded-xl border border-stone-200">
            {(['all', 'ecuador', 'mundo'] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setScopeFilter(sc)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                  scopeFilter === sc
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {sc === 'all' ? 'Todos' : sc === 'ecuador' ? 'Ecuador' : 'Andes/Mundo'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setKindFilter('all')}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border cursor-pointer transition-colors ${
              kindFilter === 'all'
                ? 'bg-stone-900 border-stone-900 text-white'
                : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
            }`}
          >
            Todos los tipos
          </button>
          {KIND_ORDER.map((kind) => {
            const Icon = KIND_ICONS[kind];
            const active = kindFilter === kind;
            const kc = BASE_ATLAS_KIND_COLORS[kind];
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setKindFilter(kind)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg border cursor-pointer transition-colors ${
                  active
                    ? kc.chip
                    : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: kc.hex }}
                />
                <Icon className="w-3 h-3" />
                <span>{BASE_ATLAS_KIND_LABELS[kind]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content + Inspector */}
      <div className="grid lg:grid-cols-12 gap-4 p-5 items-start">
        <div className="lg:col-span-8 min-w-0">
          {activeTab === 'cronologia' && (
            <div className="overflow-x-auto pb-2">
              {filtered.length === 0 ? (
                <p className="text-xs text-stone-500 py-8 text-center">
                  No hay elementos que coincidan con el filtro seleccionado.
                </p>
              ) : (
                <div className="flex gap-3.5 min-w-max items-stretch">
                  {BASE_ATLAS_ERAS.map((era) => {
                    const items = filtered.filter((e) => e.eras.includes(era.id));
                    if (items.length === 0) return null;
                    return (
                      <div
                        key={era.id}
                        className="flex flex-col rounded-2xl border border-stone-200 bg-[#FAF9F6] p-3 w-[258px]"
                      >
                        <div
                          className="rounded-xl px-3 py-2 mb-3 border flex items-center justify-between gap-2"
                          style={{
                            backgroundColor: era.bg,
                            borderColor: era.border,
                            color: era.accent,
                          }}
                        >
                          <div>
                            <div className="text-xs font-bold leading-tight">{era.label}</div>
                            <div className="text-[10px] opacity-85 font-medium">{era.range}</div>
                          </div>
                          <span className="text-[11px] font-mono font-bold bg-white/85 rounded-lg px-2 py-0.5 shrink-0">
                            {items.length}
                          </span>
                        </div>

                        <div className="relative pl-3.5 space-y-2 border-l-2 border-stone-300/80 ml-1 max-h-[340px] overflow-y-auto pr-1">
                          {items.map((item) => {
                            const isSelected = activeEntry?.id === item.id;
                            const color = BASE_ATLAS_KIND_COLORS[item.kind].hex;
                            const itemPhotos = getEntryCustomImagesWithSource(
                              customImagesStore,
                              item
                            );
                            return (
                              <button
                                key={`${era.id}-${item.id}`}
                                type="button"
                                onClick={() => setSelectedId(item.id)}
                                className={`relative w-full text-left rounded-xl border p-2.5 transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-white border-amber-700 ring-2 ring-amber-200 shadow-sm'
                                    : 'bg-white border-stone-200 hover:border-amber-500'
                                }`}
                              >
                                <span
                                  className="absolute -left-[21px] top-3.5 w-3 h-3 rounded-full border-2 border-white shadow-sm"
                                  style={{ backgroundColor: color }}
                                />
                                <div className="flex items-center justify-between gap-1.5 text-[10px] text-stone-500 mb-0.5">
                                  <span className="font-mono font-semibold text-stone-700 truncate">
                                    {item.unitId.toUpperCase()} · {item.period}
                                  </span>
                                  <span className="truncate font-semibold text-sky-800 max-w-[96px]">
                                    {item.geo.regionLabel}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                  <div className="text-xs font-bold text-stone-900 leading-snug">
                                    {item.name}
                                  </div>
                                  {itemPhotos.length > 0 && (
                                    <div className="inline-flex items-center gap-1 shrink-0">
                                      <img
                                        src={itemPhotos[0].src}
                                        alt={itemPhotos[0].caption}
                                        className="w-6 h-6 rounded object-cover border border-amber-300"
                                      />
                                      <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded px-1">
                                        {itemPhotos.length}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'catalogo' && (
            <div className="max-h-[470px] overflow-y-auto pr-1 space-y-3">
              {BASE_ATLAS_UNITS.map((unit) => {
                const unitItems = filtered.filter((e) => {
                  const units = e.units && e.units.length > 0 ? e.units : [e.unitId];
                  return units.includes(unit.id);
                });
                if (unitItems.length === 0) return null;
                return (
                  <div
                    key={unit.id}
                    className="border border-stone-200 rounded-xl overflow-hidden"
                  >
                    <div className="px-3 py-2 bg-[#FAF9F6] border-b border-stone-200 flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-900">
                        Unidad {unit.number}: {unit.title}
                      </span>
                      <span className="text-[11px] font-mono font-semibold text-stone-600">
                        {unitItems.length} registros
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="text-[10px] uppercase tracking-wider text-stone-500 bg-stone-50">
                            <th className="py-1.5 px-2.5 font-bold">Tipo</th>
                            <th className="py-1.5 px-2.5 font-bold">Nombre</th>
                            <th className="py-1.5 px-2.5 font-bold">Ubicación</th>
                            <th className="py-1.5 px-2.5 font-bold">Época</th>
                            <th className="py-1.5 px-2.5 font-bold">Imágenes</th>
                          </tr>
                        </thead>
                        <tbody>
                          {unitItems.map((row) => {
                            const kc = BASE_ATLAS_KIND_COLORS[row.kind];
                            const isSelected = activeEntry?.id === row.id;
                            const rowPhotos = getEntryCustomImagesWithSource(
                              customImagesStore,
                              row
                            );
                            return (
                              <tr
                                key={`${unit.id}-${row.id}`}
                                onClick={() => setSelectedId(row.id)}
                                className={`border-t border-stone-100 cursor-pointer transition-colors ${
                                  isSelected ? 'bg-amber-50' : 'hover:bg-stone-50'
                                }`}
                              >
                                <td className="py-2 px-2.5 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-md border ${kc.chip}`}
                                  >
                                    <span
                                      className="w-1.5 h-1.5 rounded-full"
                                      style={{ backgroundColor: kc.hex }}
                                    />
                                    <span>{BASE_ATLAS_KIND_LABELS[row.kind]}</span>
                                  </span>
                                </td>
                                <td className="py-2 px-2.5 font-bold text-stone-900">{row.name}</td>
                                <td className="py-2 px-2.5 text-stone-600">{row.location}</td>
                                <td className="py-2 px-2.5 text-stone-600 whitespace-nowrap">
                                  {row.period}
                                </td>
                                <td
                                  className="py-2 px-2.5"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {rowPhotos.length > 0 ? (
                                    <div className="flex flex-wrap items-center gap-1">
                                      {rowPhotos.map((img) => (
                                        <div
                                          key={`${img.storageKey}-${img.id}`}
                                          className="relative group w-7 h-7 rounded overflow-hidden border border-stone-200 bg-stone-100"
                                        >
                                          <img
                                            src={img.src}
                                            alt={img.caption}
                                            className="w-full h-full object-cover"
                                          />
                                          <button
                                            type="button"
                                            title="Eliminar imagen"
                                            onClick={() => {
                                              const next = removeCustomImageByKey(
                                                img.storageKey,
                                                img.id
                                              );
                                              setCustomImagesStore(next);
                                              onImagesSynced?.();
                                            }}
                                            className="absolute inset-0 flex items-center justify-center bg-red-900/70 text-white opacity-0 group-hover:opacity-100 cursor-pointer"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="text-[10px] text-stone-400">—</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <p className="text-xs text-stone-500 py-8 text-center">
                  No hay registros con ese filtro.
                </p>
              )}
            </div>
          )}

          {activeTab === 'mundo' && (
            <div className="space-y-3">
              <div className="rounded-xl overflow-hidden border border-stone-200">
                <TimelineAtlasSvgMap
                  scope="mundo"
                  entries={mundoEntries.length > 0 ? mundoEntries : sortedEntries.filter((e) => e.geo.scope === 'mundo')}
                  activeEntry={activeEntry}
                  onSelectEntry={(entry) => setSelectedId(entry.id)}
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {(mundoEntries.length > 0
                  ? mundoEntries
                  : sortedEntries.filter((e) => e.geo.scope === 'mundo')
                ).map((entry) => {
                  const isSelected = activeEntry?.id === entry.id;
                  const kc = BASE_ATLAS_KIND_COLORS[entry.kind];
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setSelectedId(entry.id)}
                      className={`text-left rounded-xl border p-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-amber-50/70 border-amber-700 ring-1 ring-amber-200'
                          : 'bg-white border-stone-200 hover:border-amber-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] text-stone-500">
                        <span className="inline-flex items-center gap-1 font-semibold text-sky-800 truncate">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: kc.hex }}
                          />
                          <span className="truncate">{entry.geo.regionLabel}</span>
                        </span>
                        <span className="font-mono shrink-0">{entry.period}</span>
                      </div>
                      <div className="text-xs font-bold text-stone-900 mt-0.5 leading-snug">
                        {entry.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Selected Entry Ficha Inspector */}
        <div className="lg:col-span-4 bg-[#FAF9F6] border border-stone-200 rounded-2xl p-4 space-y-3">
          {activeEntry ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10.5px] font-semibold rounded-md border ${
                    BASE_ATLAS_KIND_COLORS[activeEntry.kind].chip
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: BASE_ATLAS_KIND_COLORS[activeEntry.kind].hex }}
                  />
                  <span>{BASE_ATLAS_KIND_LABELS[activeEntry.kind]}</span>
                </span>
                <span className="text-[10.5px] font-mono text-stone-500">
                  {activeEntry.unitId.toUpperCase()} · {activeEntry.sceneId}
                </span>
              </div>

              <h5 className="text-base font-bold text-stone-900 leading-snug">
                {activeEntry.name}
              </h5>

              <div className="space-y-1 text-xs text-stone-700 bg-white border border-stone-200 rounded-xl p-2.5">
                <div>
                  <strong className="text-stone-900">Ubicación:</strong> {activeEntry.location}
                </div>
                <div>
                  <strong className="text-stone-900">Época:</strong> {activeEntry.period}
                </div>
                <div>
                  <strong className="text-stone-900">Región:</strong> {activeEntry.geo.regionLabel}
                </div>
                {(activeStory || storyMetaMap[activeEntry.storyId]) && (
                  <div>
                    <strong className="text-stone-900">Capítulo:</strong>{' '}
                    {activeStory?.title ?? storyMetaMap[activeEntry.storyId]}
                  </div>
                )}
              </div>

              <p className="text-xs text-stone-600 leading-relaxed">{activeEntry.summary}</p>

              {activeEntry.ficha && (
                <div className="space-y-1.5 text-[11px] leading-snug text-stone-700 bg-white border border-stone-200 rounded-xl p-2.5 max-h-[210px] overflow-y-auto">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    Sitio de referencia
                  </div>
                  <div>
                    <strong>Lugar:</strong> {activeEntry.ficha[0]}
                  </div>
                  <div>
                    <strong>Provincia / Dpto.:</strong> {activeEntry.ficha[1]}
                  </div>
                  <div>
                    <strong>Coordenadas:</strong>{' '}
                    <span className="font-mono">
                      {activeEntry.ficha[3]}, {activeEntry.ficha[4]}
                    </span>{' '}
                    ({activeEntry.ficha[5]})
                  </div>
                  <a
                    href={`https://www.google.com/maps?q=${activeEntry.ficha[3]},${activeEntry.ficha[4]}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
                  >
                    <span>Ver en Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {activeEntry.ficha[6]?.length > 0 && (
                    <>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 pt-1.5">
                        Escenas
                      </div>
                      {activeEntry.ficha[6].map((txt, idx) => (
                        <div key={idx}>
                          <strong>{SCENE_LABELS[idx] ?? `Escena ${idx + 1}`}:</strong> {txt}
                        </div>
                      ))}
                    </>
                  )}
                  {activeEntry.ficha[7]?.length > 0 && (
                    <>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 pt-1.5">
                        Área geográfica
                      </div>
                      {activeEntry.ficha[7].map((txt, idx) => (
                        <div key={idx}>
                          <strong>{LIMIT_LABELS[idx] ?? `Límite ${idx + 1}`}:</strong> {txt}
                        </div>
                      ))}
                    </>
                  )}
                  {activeEntry.ficha[8] && (
                    <div className="pt-1">
                      <strong>Fidelidad:</strong> {activeEntry.ficha[8]}
                    </div>
                  )}
                  <div className="pt-1.5 mt-1 border-t border-stone-200/80">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 mb-1">
                      Elementos recreados en la escena 3D
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {extractSceneBlueprint(activeEntry).reconstructedTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 text-[10px] font-semibold"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <EntryCustomImagesPanel
                entry={activeEntry}
                customImagesStore={customImagesStore}
                onStoreChange={setCustomImagesStore}
                onImagesSynced={onImagesSynced}
                surfaceClassName="bg-white"
                hasGeneratedScene3D={Boolean(scene3DStore?.[activeEntry.id]?.generatedFromImages)}
                hasSavedScene3D={Boolean(scene3DStore?.[activeEntry.id])}
                onGenerateSceneFromImages={onGenerateSceneFromImages}
                onOpenScene3D={onOpenScene3D}
                onOpenGlobalGallery={onOpenGlobalGallery}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {onOpenScene3D && (
                  <button
                    type="button"
                    onClick={() => onOpenScene3D(activeEntry)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 cursor-pointer sm:col-span-2"
                  >
                    <Mountain className="w-3.5 h-3.5" />
                    <span>Ver lugar en 3D</span>
                  </button>
                )}
                {onFocusInMap3D && (
                  <button
                    type="button"
                    onClick={() => onFocusInMap3D(activeEntry)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 cursor-pointer sm:col-span-2"
                  >
                    <Globe2 className="w-3.5 h-3.5" />
                    <span>Ver en mapa 3D</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenInSatellite(activeEntry)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Satélite 3D</span>
                </button>
                {activeStory && (
                  <button
                    type="button"
                    onClick={() => onOpenStoryPreview(activeStory)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Abrir capítulo</span>
                  </button>
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-stone-500">
              Selecciona un elemento para ver su ficha completa.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
