import React, { useMemo, useState } from 'react';
import {
  AppWindow,
  BookOpen,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  FolderOpen,
  Library,
  Link2,
  Search,
} from 'lucide-react';
import {
  REFERENCE_DOCS,
  REFERENCE_DOC_GROUPS,
  ReferenceDoc,
  ReferenceDocGroup,
  ReferenceDocKind,
  formatDocSize,
} from '../data/referenceDocs';

const KIND_LABELS: Record<ReferenceDocKind, string> = {
  html: 'HTML autónomo',
  app: 'Aplicación',
  pdf: 'PDF',
  md: 'Markdown',
  txt: 'Texto',
};

const KIND_BADGE_STYLES: Record<ReferenceDocKind, string> = {
  html: 'bg-amber-50 text-amber-900 border-amber-200',
  app: 'bg-sky-50 text-sky-900 border-sky-200',
  pdf: 'bg-rose-50 text-rose-900 border-rose-200',
  md: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  txt: 'bg-stone-100 text-stone-800 border-stone-200',
};

const KIND_ICONS: Record<ReferenceDocKind, React.FC<{ className?: string }>> = {
  html: FileCode2,
  app: AppWindow,
  pdf: BookOpen,
  md: FileText,
  txt: FileText,
};

const GROUP_ICONS: Record<ReferenceDocGroup, React.FC<{ className?: string }>> = {
  map3d: FileCode2,
  apps: AppWindow,
  portal: Library,
  research: FileText,
  teaching: BookOpen,
};

const TOTAL_BYTES = REFERENCE_DOCS.reduce((sum, doc) => sum + (doc.sizeBytes ?? 0), 0);

function matchesQuery(doc: ReferenceDoc, query: string): boolean {
  if (!query) return true;
  const haystack = `${doc.title} ${doc.description} ${doc.fileName} ${doc.notes ?? ''} ${(doc.badges ?? []).join(' ')}`.toLowerCase();
  return haystack.includes(query);
}

export const DeveloperReferenceDocsTab: React.FC = () => {
  const [group, setGroup] = useState<ReferenceDocGroup | 'all'>('all');
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      REFERENCE_DOCS.filter(
        (doc) => (group === 'all' || doc.group === group) && matchesQuery(doc, normalizedQuery)
      ),
    [group, normalizedQuery]
  );

  const visibleGroups = REFERENCE_DOC_GROUPS.filter((meta) =>
    filtered.some((doc) => doc.group === meta.id)
  );

  const htmlCount = REFERENCE_DOCS.filter((doc) => doc.kind === 'html').length;
  const appCount = REFERENCE_DOCS.filter((doc) => doc.kind === 'app').length;

  return (
    <div className="space-y-4">
      <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
              Catálogo de archivos · /assets/aistudio y /downloads
            </div>
            <h3 className="text-xl font-bold text-stone-900 leading-tight inline-flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-amber-700" />
              <span>Documentos y versiones de referencia</span>
            </h3>
            <p className="text-xs text-stone-600 max-w-3xl">
              Todos los documentos que alimentan el atlas, el mapa 3D, la línea de tiempo, el portal
              del estudiante y los anexos del proyecto. Las versiones de la app conservan los parches
              de integración (Galápagos y postMessage); el resto se sincronizó desde el módulo
              MAPINTERACTIVO_EESS.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl border border-stone-200 bg-[#F3F1EC] text-stone-700">
              <Link2 className="w-3.5 h-3.5 text-amber-700" />
              <span>{REFERENCE_DOCS.length} documentos</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl border border-amber-200 bg-amber-50 text-amber-900">
              <FileCode2 className="w-3.5 h-3.5" />
              <span>{htmlCount} HTML autónomos</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl border border-sky-200 bg-sky-50 text-sky-900">
              <AppWindow className="w-3.5 h-3.5" />
              <span>{appCount} aplicaciones</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl border border-stone-200 bg-white text-stone-600">
              <span>{formatDocSize(TOTAL_BYTES)}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar documento (ej. 3D, Galápagos, cronológica, portal, anexos)..."
              className="w-full pl-8 pr-3 py-2 text-xs border border-stone-200 rounded-lg bg-white"
            />
          </div>
          <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => setGroup('all')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                group === 'all'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Todos ({REFERENCE_DOCS.length})
            </button>
            {REFERENCE_DOC_GROUPS.map((meta) => {
              const count = REFERENCE_DOCS.filter((doc) => doc.group === meta.id).length;
              return (
                <button
                  key={meta.id}
                  type="button"
                  onClick={() => setGroup(meta.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    group === meta.id
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {meta.title.split(',')[0]} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {visibleGroups.length === 0 && (
        <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-sm text-stone-500">
          No hay documentos que coincidan con la búsqueda.
        </div>
      )}

      {visibleGroups.map((meta) => {
        const docs = filtered.filter((doc) => doc.group === meta.id);
        const GroupIcon = GROUP_ICONS[meta.id];
        return (
          <div key={meta.id} className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
            <div className="px-4 py-3.5 border-b border-stone-200 bg-[#FAF9F6] flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-stone-900 inline-flex items-center gap-2">
                  <GroupIcon className="w-4 h-4 text-amber-700" />
                  <span>{meta.title}</span>
                </h4>
                <p className="text-[11px] text-stone-500 mt-0.5 max-w-3xl">{meta.description}</p>
              </div>
              <span className="text-[11px] font-semibold text-stone-500 bg-white border border-stone-200 rounded-lg px-2 py-1">
                {docs.length} {docs.length === 1 ? 'documento' : 'documentos'}
              </span>
            </div>

            <ul className="divide-y divide-stone-100">
              {docs.map((doc) => {
                const KindIcon = KIND_ICONS[doc.kind];
                const isApp = doc.kind === 'app';
                return (
                  <li key={doc.id} className="p-4 flex flex-wrap items-start gap-3">
                    <div className="w-9 h-9 rounded-xl border border-stone-200 bg-[#F3F1EC] flex items-center justify-center shrink-0">
                      <KindIcon className="w-4 h-4 text-amber-800" />
                    </div>

                    <div className="flex-1 min-w-[220px] space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h5 className="text-sm font-bold text-stone-900">{doc.title}</h5>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded-md border ${KIND_BADGE_STYLES[doc.kind]}`}
                        >
                          {KIND_LABELS[doc.kind]}
                        </span>
                        {(doc.badges ?? []).map((badge) => (
                          <span
                            key={badge}
                            className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded-md border border-stone-200 bg-white text-stone-600"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed max-w-4xl">
                        {doc.description}
                      </p>

                      {doc.notes && (
                        <p className="text-[11px] text-stone-500 leading-relaxed">{doc.notes}</p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 font-mono">
                        <span className="break-all">{doc.fileName}</span>
                        {typeof doc.sizeBytes === 'number' && (
                          <>
                            <span className="text-stone-300">·</span>
                            <span>{formatDocSize(doc.sizeBytes)}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700 hover:text-amber-800 transition-colors whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Abrir</span>
                      </a>
                      {!isApp && (
                        <a
                          href={doc.url}
                          download={doc.fileName}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 transition-colors whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Descargar</span>
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      <div className="bg-white border border-stone-200 rounded-2xl px-4 py-3 text-[11px] text-stone-500 leading-relaxed">
        <strong className="text-stone-700">Convención de nombres:</strong> el sufijo de 8 caracteres
        es el hash del archivo original del módulo. Las copias con parches de la app conservan el
        nombre, pero su contenido añade mejoras de integración. Los documentos HTML autónomos se
        pueden abrir sin servidor; las aplicaciones (mapa 3D y galería) necesitan sus carpetas de
        assets y, en el caso del mapa 3D, el endpoint <code>/api/scene3d/analyze</code>.
      </div>
    </div>
  );
};
