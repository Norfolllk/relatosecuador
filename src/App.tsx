import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Globe2,
  Image as ImageIcon,
  Layers,
  Search,
  X,
} from 'lucide-react';

type TabId = 'atlas' | 'mapa3d' | 'galeria' | 'mediateca' | 'contenidos';

interface MediatecaItem {
  filename: string;
  url: string;
  series: string;
  section: string;
  index: string;
  title: string;
}

interface NavItem {
  id: TabId;
  label: string;
  shortLabel: string;
  icon: typeof Compass;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'mapa3d', label: 'Mapa 3D', shortLabel: 'Mapa 3D', icon: Globe2 },
  {
    id: 'atlas',
    label: 'Atlas y línea de tiempo',
    shortLabel: 'Atlas',
    icon: Compass,
  },
  { id: 'galeria', label: 'Galería 16:9', shortLabel: 'Galería', icon: Layers },
  { id: 'mediateca', label: 'Mediateca', shortLabel: 'Mediateca', icon: ImageIcon },
  {
    id: 'contenidos',
    label: 'Contenidos 5.º EGB',
    shortLabel: 'Contenidos',
    icon: BookOpen,
  },
];

const SERIES_LABELS: Record<string, string> = {
  '1': 'Serie 1 · Primeros pobladores y agricultura',
  '2': 'Serie 2 · Las Vegas, Valdivia y Chorrera',
  '3': 'Serie 3 · Amazonía y biodiversidad',
  '5': 'Serie 5 · Áreas protegidas del Ecuador',
  '6': 'Serie 6 · Aldeas, cuencas y Real Alto',
  '7': 'Serie 7 · Sitios y vistas arqueológicas',
  '10': 'Serie 10 · Láminas Estudios Sociales',
  '11': 'Serie 11 · Vistas en mapa e isométrica',
  '12': 'Serie 12 · Diversidad y pueblos',
  '13': 'Serie 13 · Atlas en vistas',
};

interface MarkdownBlock {
  type: 'h1' | 'h2' | 'h3' | 'h4' | 'em' | 'p';
  text: string;
}

function parseSimpleMarkdown(markdown: string): MarkdownBlock[] {
  const lines = markdown.split(/\r?\n/);
  const blocks: MarkdownBlock[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#### ')) {
      blocks.push({ type: 'h4', text: line.slice(5) });
    } else if (line.startsWith('### ')) {
      blocks.push({ type: 'h3', text: line.slice(4) });
    } else if (line.startsWith('## ')) {
      blocks.push({ type: 'h2', text: line.slice(3) });
    } else if (line.startsWith('# ')) {
      blocks.push({ type: 'h1', text: line.slice(2) });
    } else if (line.startsWith('*') && line.endsWith('*') && line.length > 2) {
      blocks.push({ type: 'em', text: line.slice(1, -1) });
    } else {
      blocks.push({ type: 'p', text: line });
    }
  }
  return blocks;
}

const PAGE_SIZE = 48;

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('mapa3d');
  const [mediateca, setMediateca] = useState<MediatecaItem[]>([]);
  const [loadingMediateca, setLoadingMediateca] = useState(false);
  const [selectedSeries, setSelectedSeries] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lightboxItem, setLightboxItem] = useState<MediatecaItem | null>(null);
  const [markdown, setMarkdown] = useState<string>('');
  const [loadingMarkdown, setLoadingMarkdown] = useState(false);

  useEffect(() => {
    if (activeTab === 'mediateca' && mediateca.length === 0 && !loadingMediateca) {
      setLoadingMediateca(true);
      fetch('/api/mediateca')
        .then((res) => res.json())
        .then((data: { items?: MediatecaItem[] }) => {
          setMediateca(Array.isArray(data.items) ? data.items : []);
        })
        .catch(() => setMediateca([]))
        .finally(() => setLoadingMediateca(false));
    }
  }, [activeTab, mediateca.length, loadingMediateca]);

  useEffect(() => {
    if (activeTab === 'contenidos' && !markdown && !loadingMarkdown) {
      setLoadingMarkdown(true);
      fetch('/api/faltantes')
        .then((res) => res.json())
        .then((data: { markdown?: string }) => {
          setMarkdown(typeof data.markdown === 'string' ? data.markdown : '');
        })
        .catch(() => setMarkdown(''))
        .finally(() => setLoadingMarkdown(false));
    }
  }, [activeTab, markdown, loadingMarkdown]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedSeries, query]);

  const seriesOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of mediateca) {
      counts.set(item.series, (counts.get(item.series) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], 'es', { numeric: true }),
    );
  }, [mediateca]);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return mediateca.filter((item) => {
      if (selectedSeries !== 'all' && item.series !== selectedSeries) {
        return false;
      }
      if (!normalized) return true;
      return (
        item.title.toLowerCase().includes(normalized) ||
        item.filename.toLowerCase().includes(normalized)
      );
    });
  }, [mediateca, selectedSeries, query]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );

  const markdownBlocks = useMemo(() => parseSimpleMarkdown(markdown), [markdown]);

  const isIframeTab =
    activeTab === 'mapa3d' || activeTab === 'atlas' || activeTab === 'galeria';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-[#FAF9F6]/95 backdrop-blur">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-stone-900 truncate">
              Relatos del Ecuador
            </h1>
            <p className="text-xs text-stone-500 truncate">
              Estudios Sociales 5.º EGB · Módulos y archivo visual importados
            </p>
          </div>

          <nav className="flex items-center gap-1 overflow-x-auto" aria-label="Secciones">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-700 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-stone-200/70'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="hidden md:inline">{item.label}</span>
                  <span className="md:hidden">{item.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className={`flex-1 flex flex-col ${isIframeTab ? 'min-h-0' : ''}`}>
        {activeTab === 'mapa3d' && (
          <iframe
            title="Historia del Ecuador en 3D"
            src="/assets/aistudio/mapa-3d/index.html"
            className="w-full flex-1 border-0 min-h-[calc(100vh-4rem)]"
          />
        )}

        {activeTab === 'atlas' && (
          <iframe
            title="Culturas, lugares, línea de tiempo y mapa"
            src="/assets/aistudio/atlas-culturas-lugares_61a999cd.html"
            className="w-full flex-1 border-0 min-h-[calc(100vh-4rem)]"
          />
        )}

        {activeTab === 'galeria' && (
          <iframe
            title="Archivo Origen — Galería Editorial 16:9"
            src="/assets/aistudio/galeria/index.html"
            className="w-full flex-1 border-0 min-h-[calc(100vh-4rem)]"
          />
        )}

        {activeTab === 'mediateca' && (
          <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
                  Mediateca importada
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  {filteredItems.length} ilustraciones disponibles en{' '}
                  <span className="font-mono text-xs">/public/assets/mediateca</span>.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar lámina..."
                    className="w-full sm:w-64 rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <select
                  value={selectedSeries}
                  onChange={(e) => setSelectedSeries(e.target.value)}
                  className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-600 focus:outline-none"
                >
                  <option value="all">Todas las series ({mediateca.length})</option>
                  {seriesOptions.map(([series, count]) => (
                    <option key={series} value={series}>
                      {SERIES_LABELS[series] ?? `Serie ${series}`} ({count})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loadingMediateca ? (
              <p className="text-sm text-stone-500 py-12 text-center">
                Cargando catálogo de imágenes…
              </p>
            ) : filteredItems.length === 0 ? (
              <p className="text-sm text-stone-500 py-12 text-center">
                No se encontraron láminas para este filtro.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {visibleItems.map((item) => (
                    <button
                      key={item.filename}
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      className="group text-left rounded-xl overflow-hidden border border-stone-200 bg-white hover:border-amber-500 transition-colors shadow-xs cursor-pointer"
                    >
                      <div className="aspect-video bg-stone-100 overflow-hidden">
                        <img
                          src={item.url}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-semibold text-stone-900 line-clamp-1">
                          {item.title}
                        </p>
                        <p className="font-mono text-[11px] text-stone-500 mt-0.5 truncate">
                          {item.series}.{item.section}.{item.index} · {item.filename}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                {visibleCount < filteredItems.length && (
                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                      className="rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                      Mostrar más ({filteredItems.length - visibleCount} restantes)
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {activeTab === 'contenidos' && (
          <article className="mx-auto w-full max-w-4xl px-4 sm:px-6 py-8">
            {loadingMarkdown ? (
              <p className="text-sm text-stone-500 py-12 text-center">
                Cargando notas de contenido…
              </p>
            ) : markdownBlocks.length === 0 ? (
              <p className="text-sm text-stone-500 py-12 text-center">
                No se pudo cargar el archivo de contenidos.
              </p>
            ) : (
              <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6 sm:p-10 shadow-xs">
                {markdownBlocks.map((block, idx) => {
                  if (block.type === 'h1') {
                    return (
                      <h2
                        key={idx}
                        className="font-display text-3xl font-bold text-stone-900 border-b border-stone-200 pb-3"
                      >
                        {block.text}
                      </h2>
                    );
                  }
                  if (block.type === 'h2') {
                    return (
                      <h3
                        key={idx}
                        className="font-display text-xl font-bold text-amber-800 pt-6 border-t border-stone-100"
                      >
                        {block.text}
                      </h3>
                    );
                  }
                  if (block.type === 'h3') {
                    return (
                      <h4 key={idx} className="text-base font-bold text-stone-900 pt-3">
                        {block.text}
                      </h4>
                    );
                  }
                  if (block.type === 'h4') {
                    return (
                      <h5
                        key={idx}
                        className="text-sm font-semibold uppercase tracking-wide text-stone-600 pt-2"
                      >
                        {block.text}
                      </h5>
                    );
                  }
                  if (block.type === 'em') {
                    return (
                      <p key={idx} className="text-xs italic text-stone-500">
                        {block.text}
                      </p>
                    );
                  }
                  return (
                    <p key={idx} className="text-sm sm:text-base leading-relaxed text-stone-700">
                      {block.text}
                    </p>
                  );
                })}
              </div>
            )}
          </article>
        )}
      </main>

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative w-full max-w-5xl rounded-2xl overflow-hidden bg-stone-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Cerrar vista previa"
              className="absolute right-3 top-3 z-10 rounded-full bg-stone-900/80 p-2 text-white hover:bg-stone-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxItem.url}
              alt={lightboxItem.title}
              className="w-full max-h-[78vh] object-contain bg-stone-950"
            />
            <div className="px-5 py-3.5 bg-stone-900 text-stone-100 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold">{lightboxItem.title}</p>
              <p className="font-mono text-xs text-stone-400">{lightboxItem.filename}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
