import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Compass,
  Download,
  FileCode2,
  Flag,
  Landmark,
  MapPin,
  Search,
  Trees,
  Users,
} from 'lucide-react';
import { UNITS } from '../data/curriculum';
import {
  ATLAS_KIND_LABELS,
  AtlasEntryKind,
  DEVELOPER_ATLAS_ENTRIES,
} from '../data/developerAtlasData';
import { TopicStory, UnitId } from '../types/curriculum';
import { downloadAtlasStandaloneHtml } from '../utils/exportAtlasHtml';

interface DeveloperAtlasTabProps {
  stories: TopicStory[];
  onOpenStoryPreview: (story: TopicStory) => void;
}

const KIND_BADGE_STYLES: Record<AtlasEntryKind, string> = {
  cultura: 'bg-amber-100 text-amber-900 border-amber-200',
  pueblo: 'bg-purple-100 text-purple-900 border-purple-200',
  lugar: 'bg-sky-100 text-sky-900 border-sky-200',
  'area-protegida': 'bg-emerald-100 text-emerald-900 border-emerald-200',
  hito: 'bg-stone-100 text-stone-800 border-stone-200',
};

const KIND_ICONS: Record<AtlasEntryKind, React.FC<{ className?: string }>> = {
  cultura: Landmark,
  pueblo: Users,
  lugar: MapPin,
  'area-protegida': Trees,
  hito: Flag,
};

function exportAtlasCsv(rows: typeof DEVELOPER_ATLAS_ENTRIES, stories: TopicStory[]) {
  const storyTitle = (id: string) => stories.find((s) => s.id === id)?.title ?? id;
  const header = [
    'Unidad',
    'Capítulo / Historia',
    'Escena',
    'Tipo',
    'Nombre',
    'Ubicación actual',
    'Época / Año',
    'Resumen',
    'Etiquetas',
  ];
  const csvRows = [
    header,
    ...rows.map((entry) => [
      entry.unitId.toUpperCase(),
      storyTitle(entry.storyId),
      entry.sceneId,
      ATLAS_KIND_LABELS[entry.kind],
      entry.name,
      entry.location,
      entry.period,
      entry.summary,
      entry.tags.join(', '),
    ]),
  ];
  const text = csvRows
    .map((r) =>
      r
        .map((cell) => {
          const safe = /^[=+\-@]/.test(cell) ? `'${cell}` : cell;
          return `"${safe.replace(/"/g, '""')}"`;
        })
        .join(';')
    )
    .join('\n');
  const blob = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'culturas-lugares-hitos-ecuador.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export const DeveloperAtlasTab: React.FC<DeveloperAtlasTabProps> = ({
  stories,
  onOpenStoryPreview,
}) => {
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<AtlasEntryKind | 'all'>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEVELOPER_ATLAS_ENTRIES.filter((entry) => {
      if (unitFilter !== 'all' && entry.unitId !== unitFilter) return false;
      if (kindFilter !== 'all' && entry.kind !== kindFilter) return false;
      if (!q) return true;
      const storyTitle = stories.find((s) => s.id === entry.storyId)?.title ?? '';
      return [
        entry.name,
        entry.location,
        entry.period,
        entry.summary,
        entry.sceneId,
        storyTitle,
        ATLAS_KIND_LABELS[entry.kind],
        entry.tags.join(' '),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [unitFilter, kindFilter, search, stories]);

  const counts = useMemo(() => {
    const cultures = DEVELOPER_ATLAS_ENTRIES.filter(
      (e) => e.kind === 'cultura' || e.kind === 'pueblo'
    ).length;
    const places = DEVELOPER_ATLAS_ENTRIES.filter(
      (e) => e.kind === 'lugar' || e.kind === 'area-protegida'
    ).length;
    const milestones = DEVELOPER_ATLAS_ENTRIES.filter((e) => e.kind === 'hito').length;
    return { total: DEVELOPER_ATLAS_ENTRIES.length, cultures, places, milestones };
  }, []);

  const unitsToShow = useMemo(
    () => (unitFilter === 'all' ? UNITS : UNITS.filter((u) => u.id === unitFilter)),
    [unitFilter]
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Entradas totales</span>
            <Compass className="w-4 h-4 text-amber-800" />
          </div>
          <div className="text-2xl font-bold text-stone-900 font-mono mt-1">{counts.total}</div>
          <div className="text-[11px] text-stone-500">Unidades 3, 4, 5 y 6</div>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Culturas y pueblos</span>
            <Landmark className="w-4 h-4 text-amber-700" />
          </div>
          <div className="text-2xl font-bold text-stone-900 font-mono mt-1">
            {counts.cultures}
          </div>
          <div className="text-[11px] text-stone-500">Precolombinas y actuales</div>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Lugares y áreas</span>
            <MapPin className="w-4 h-4 text-sky-700" />
          </div>
          <div className="text-2xl font-bold text-stone-900 font-mono mt-1">{counts.places}</div>
          <div className="text-[11px] text-stone-500">Sitios, ríos y reservas</div>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Hitos históricos</span>
            <Flag className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-2xl font-bold text-stone-900 font-mono mt-1">
            {counts.milestones}
          </div>
          <div className="text-[11px] text-stone-500">Hechos, leyes y procesos</div>
        </div>
      </div>

      <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cultura, lugar, provincia, valle o hito (ej. Chanduy, Santa Elena, Cuenca, Cajamarca)..."
              className="w-full pl-8 pr-3 py-2 text-xs border border-stone-200 rounded-lg bg-white"
            />
          </div>
          <button
            type="button"
            onClick={() => exportAtlasCsv(filtered, stories)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV ({filtered.length})</span>
          </button>
          <button
            type="button"
            onClick={() => downloadAtlasStandaloneHtml(stories)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 cursor-pointer whitespace-nowrap"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Descargar HTML</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            {(['all', 'u3', 'u4', 'u5', 'u6'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  unitFilter === u
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {u === 'all' ? 'Todas' : `Unidad ${u.slice(1)}`}
              </button>
            ))}
          </div>

          <div className="inline-flex flex-wrap gap-1">
            {(['all', 'cultura', 'pueblo', 'lugar', 'area-protegida', 'hito'] as const).map(
              (kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setKindFilter(kind)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
                    kindFilter === kind
                      ? 'bg-amber-700 border-amber-700 text-white'
                      : 'bg-white border-stone-200 text-stone-600 hover:border-amber-600'
                  }`}
                >
                  {kind === 'all' ? 'Todos los tipos' : ATLAS_KIND_LABELS[kind]}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-sm text-stone-500">
          No se encontraron culturas, lugares ni hitos con ese filtro.
        </div>
      ) : (
        <div className="space-y-4">
          {unitsToShow.map((unit) => {
            const unitEntries = filtered.filter((e) => e.unitId === unit.id);
            if (unitEntries.length === 0) return null;
            const unitStories = stories.filter((s) => s.unitId === unit.id);

            return (
              <details
                key={unit.id}
                open
                className="bg-white border border-stone-200 rounded-2xl overflow-hidden"
              >
                <summary className="px-5 py-4 cursor-pointer select-none flex flex-wrap items-center justify-between gap-2 bg-[#FAF9F6] border-b border-stone-200">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-amber-800">
                      Unidad {unit.number} · {unit.pages}
                    </div>
                    <h3 className="text-base font-bold text-stone-900">{unit.title}</h3>
                  </div>
                  <span className="text-xs font-mono font-semibold text-stone-600">
                    {unitEntries.length} {unitEntries.length === 1 ? 'registro' : 'registros'}
                  </span>
                </summary>

                <div className="p-4 sm:p-5 space-y-5">
                  {unitStories.map((story) => {
                    const storyEntries = unitEntries.filter((e) => e.storyId === story.id);
                    if (storyEntries.length === 0) return null;

                    return (
                      <div
                        key={story.id}
                        className="border border-stone-200 rounded-xl overflow-hidden"
                      >
                        <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-stone-900">{story.title}</div>
                            <div className="text-[11px] text-stone-500">
                              {storyEntries.length}{' '}
                              {storyEntries.length === 1 ? 'elemento' : 'elementos'} ·{' '}
                              {story.scenes.length} escenas
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenStoryPreview(story)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg border border-stone-200 bg-white text-stone-800 hover:border-amber-700 hover:text-amber-800 cursor-pointer whitespace-nowrap"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>Abrir capítulo</span>
                          </button>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left">
                            <thead>
                              <tr className="border-b border-stone-100 text-stone-500 bg-white">
                                <th className="py-2 px-3 font-semibold whitespace-nowrap">
                                  Cultura / Lugar / Hito
                                </th>
                                <th className="py-2 px-3 font-semibold whitespace-nowrap">Tipo</th>
                                <th className="py-2 px-3 font-semibold whitespace-nowrap">
                                  Ubicación actual
                                </th>
                                <th className="py-2 px-3 font-semibold whitespace-nowrap">
                                  Época / Año
                                </th>
                                <th className="py-2 px-3 font-semibold">Desarrollo en el capítulo</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                              {storyEntries.map((entry) => {
                                const Icon = KIND_ICONS[entry.kind];
                                return (
                                  <tr key={entry.id} className="align-top hover:bg-amber-50/30">
                                    <td className="py-2.5 px-3 font-semibold text-stone-900 min-w-[200px]">
                                      <div>{entry.name}</div>
                                      <div className="text-[10px] font-mono font-normal text-stone-400 mt-0.5">
                                        {entry.sceneId}
                                      </div>
                                    </td>
                                    <td className="py-2.5 px-3 whitespace-nowrap">
                                      <span
                                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-md border ${KIND_BADGE_STYLES[entry.kind]}`}
                                      >
                                        <Icon className="w-3 h-3" />
                                        <span>{ATLAS_KIND_LABELS[entry.kind]}</span>
                                      </span>
                                    </td>
                                    <td className="py-2.5 px-3 text-stone-700 min-w-[180px]">
                                      <div className="flex items-start gap-1">
                                        <MapPin className="w-3 h-3 text-sky-700 shrink-0 mt-0.5" />
                                        <span>{entry.location}</span>
                                      </div>
                                    </td>
                                    <td className="py-2.5 px-3 text-stone-700 whitespace-nowrap">
                                      <div className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3 text-stone-400 shrink-0" />
                                        <span>{entry.period}</span>
                                      </div>
                                    </td>
                                    <td className="py-2.5 px-3 text-stone-600 min-w-[240px]">
                                      <p className="leading-relaxed">{entry.summary}</p>
                                      {entry.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-1 mt-1.5">
                                          {entry.tags.map((tag) => (
                                            <span
                                              key={tag}
                                              className="text-[10px] px-1.5 py-0.5 rounded bg-stone-100 text-stone-600"
                                            >
                                              {tag}
                                            </span>
                                          ))}
                                        </div>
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
                </div>
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
};
