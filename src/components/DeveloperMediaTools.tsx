import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FlipHorizontal2,
  RefreshCw,
  RotateCw,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import { ALL_IMAGE_ASSETS } from '../data/allImageAssets';
import {
  IMAGES_BASE_PATH,
  ImageTransform,
  StoredImageOverride,
  deleteImageOverride,
  listImageOverrides,
  resolveImageSrc,
  saveImageOverride,
  transformImageToWebp,
} from '../utils/imageOverrides';

export type DeveloperMediaTab = 'images' | 'changes' | 'check' | 'backup';

const DEFAULT_TRANSFORM: ImageTransform = { rotate: 0, flip: false, bright: 100 };
const PAGE_SIZE = 24;

function getRelatosStorageKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key && key.startsWith('relatos')) keys.push(key);
  }
  return keys;
}

interface DeveloperMediaToolsProps {
  tab: DeveloperMediaTab;
  onNotify?: (title: string, detail: string, tone?: 'success' | 'info' | 'warning') => void;
}

export const DeveloperMediaTools: React.FC<DeveloperMediaToolsProps> = ({ tab, onNotify }) => {
  const [overrides, setOverrides] = useState<StoredImageOverride[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [replacementFile, setReplacementFile] = useState<File | null>(null);
  const [transform, setTransform] = useState<ImageTransform>(DEFAULT_TRANSFORM);
  const [showAdjust, setShowAdjust] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [checking, setChecking] = useState(false);
  const [brokenImages, setBrokenImages] = useState<string[] | null>(null);
  const [confirmDeleteName, setConfirmDeleteName] = useState<string | null>(null);

  const notify = (title: string, detail: string, tone: 'success' | 'info' | 'warning' = 'info') => {
    if (onNotify) onNotify(title, detail, tone);
  };

  const refreshOverrides = async () => {
    const rows = await listImageOverrides();
    setOverrides(rows);
  };

  useEffect(() => {
    refreshOverrides();
  }, [tab]);

  const allNames = [
    ...overrides.filter((o) => o.added).map((o) => o.name),
    ...ALL_IMAGE_ASSETS.map((p) => p.slice(IMAGES_BASE_PATH.length)),
  ].filter((name) => name.toLowerCase().includes(search.trim().toLowerCase()));

  const totalPages = Math.max(1, Math.ceil(allNames.length / PAGE_SIZE));
  const selectedOverride = overrides.find((o) => o.name === selectedName);
  const isDirty =
    Boolean(replacementFile) ||
    transform.rotate !== 0 ||
    transform.flip ||
    transform.bright !== 100;

  const resetEditor = () => {
    setReplacementFile(null);
    setTransform(DEFAULT_TRANSFORM);
    setShowAdjust(false);
    setPreviewUrl('');
    setConfirmDeleteName(null);
  };

  useEffect(() => {
    if (!selectedName || !isDirty) {
      setPreviewUrl('');
      return;
    }
    let active = true;
    let url = '';
    const source = replacementFile ?? resolveImageSrc(IMAGES_BASE_PATH + selectedName);
    transformImageToWebp(source, transform)
      .then((blob) => {
        url = URL.createObjectURL(blob);
        if (active) setPreviewUrl(url);
      })
      .catch(() => notify('Error de imagen', 'No se pudo procesar ese archivo.', 'warning'));
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [replacementFile, transform, selectedName]);

  const handleSaveEdit = async () => {
    if (!selectedName) return;
    try {
      const source = replacementFile ?? resolveImageSrc(IMAGES_BASE_PATH + selectedName);
      const blob = await transformImageToWebp(source, transform);
      await saveImageOverride(selectedName, blob, Boolean(selectedOverride?.added));
      await refreshOverrides();
      resetEditor();
      notify('Imagen guardada', selectedName, 'success');
    } catch {
      notify('Error', 'El navegador no permitió guardar la imagen.', 'warning');
    }
  };

  const handleAddImage = async (file?: File) => {
    if (!file) return;
    const cleanName = `mia_${Date.now()}_${file.name
      .replace(/\.\w+$/, '')
      .replace(/[^\w-]+/g, '-')}.jpg`;
    try {
      const blob = await transformImageToWebp(file);
      await saveImageOverride(cleanName, blob, true);
      await refreshOverrides();
      resetEditor();
      setSelectedName(cleanName);
      setSearch('');
      setPage(0);
      notify('Imagen añadida', `${cleanName} agregada a la biblioteca.`, 'success');
    } catch {
      notify('Error', 'No se pudo añadir la imagen.', 'warning');
    }
  };

  const handleRemoveOverride = async (name: string, added?: boolean) => {
    try {
      await deleteImageOverride(name);
      await refreshOverrides();
      if (selectedName === name) {
        resetEditor();
        if (added) setSelectedName(null);
      }
      setConfirmDeleteName(null);
      notify(
        added ? 'Imagen eliminada' : 'Original restaurada',
        name,
        'info'
      );
    } catch {
      notify('Error', 'No se pudo revertir la imagen.', 'warning');
    }
  };

  const handleCheckAllImages = async () => {
    setChecking(true);
    const failed: string[] = [];
    for (const path of ALL_IMAGE_ASSETS) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => {
          failed.push(path.slice(IMAGES_BASE_PATH.length));
          resolve();
        };
        img.src = resolveImageSrc(path);
      });
    }
    setBrokenImages(failed);
    setChecking(false);
    notify(
      'Diagnóstico finalizado',
      failed.length === 0
        ? `Las ${ALL_IMAGE_ASSETS.length} imágenes cargan correctamente.`
        : `${failed.length} imágenes con error.`,
      failed.length === 0 ? 'success' : 'warning'
    );
  };

  const handleDownloadFullBackup = async () => {
    const stored = await listImageOverrides();
    const imagesPayload = await Promise.all(
      stored.map(async (item) => {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result ?? ''));
          reader.readAsDataURL(item.blob);
        });
        return {
          name: item.name,
          added: Boolean(item.added),
          updatedAt: item.updatedAt,
          blob: dataUrl,
        };
      })
    );
    const dataPayload = Object.fromEntries(
      getRelatosStorageKeys().map((key) => [key, localStorage.getItem(key)])
    );
    const blob = new Blob([JSON.stringify({ data: dataPayload, images: imagesPayload })], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'respaldo-relatos.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    notify('Respaldo descargado', 'Incluye textos, juegos e imágenes modificadas.', 'success');
  };

  const handleRestoreFullBackup = async (file?: File) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed?.data || !Array.isArray(parsed.images)) throw new Error('invalid');
      for (const item of parsed.images) {
        if (typeof item.blob !== 'string' || !/^data:image\//.test(item.blob)) {
          throw new Error('invalid');
        }
        const blob = await (await fetch(item.blob)).blob();
        await saveImageOverride(item.name, blob, Boolean(item.added));
      }
      Object.entries(parsed.data as Record<string, string>).forEach(([key, val]) => {
        if (key.startsWith('relatos') && typeof val === 'string') {
          localStorage.setItem(key, val);
        }
      });
      await refreshOverrides();
      notify('Respaldo restaurado', 'Recarga la app para ver todos los cambios.', 'success');
    } catch {
      notify('Error al restaurar', 'El archivo no es un respaldo válido.', 'warning');
    }
  };

  if (tab === 'changes') {
    const sorted = [...overrides].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return (
      <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
        <div>
          <h3 className="font-bold text-stone-900">Historial de imágenes cambiadas</h3>
          <p className="text-xs text-stone-500 mt-0.5">
            {sorted.length} imágenes personalizadas guardadas en este navegador.
          </p>
        </div>
        {sorted.length === 0 ? (
          <p className="text-sm text-stone-500">Todavía no has cambiado imágenes.</p>
        ) : (
          <div className="divide-y divide-stone-100">
            {sorted.map((item) => (
              <div key={item.name} className="flex flex-wrap items-center gap-3 py-3 text-xs">
                <img
                  src={resolveImageSrc(IMAGES_BASE_PATH + item.name)}
                  alt={item.name}
                  className="w-24 aspect-video object-cover rounded-lg border border-stone-200"
                />
                <div className="flex-1 min-w-[200px] break-all">
                  <div className="font-mono font-semibold text-stone-900">{item.name}</div>
                  <div className="text-stone-500">
                    {item.added ? 'Añadida' : 'Cambiada'} ·{' '}
                    {new Date(item.updatedAt).toLocaleString('es-EC')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveOverride(item.name, item.added)}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white font-semibold text-stone-700 hover:border-red-400 hover:text-red-700 cursor-pointer"
                >
                  {item.added ? 'Eliminar' : 'Restaurar'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (tab === 'check') {
    return (
      <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 max-w-2xl">
        <div>
          <h3 className="font-bold text-stone-900">Diagnóstico de imágenes</h3>
          <p className="text-xs text-stone-600 mt-1">
            Comprueba que las {ALL_IMAGE_ASSETS.length} ilustraciones registradas en el proyecto
            cargan correctamente.
          </p>
        </div>
        <button
          type="button"
          disabled={checking}
          onClick={handleCheckAllImages}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
          <span>{checking ? 'Revisando…' : 'Revisar todas las imágenes'}</span>
        </button>
        {brokenImages && (
          <div
            className={`rounded-xl border p-3.5 text-xs ${
              brokenImages.length === 0
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {brokenImages.length === 0 ? (
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Las {ALL_IMAGE_ASSETS.length} imágenes cargan correctamente.</span>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="font-semibold">
                  No cargan ({brokenImages.length}):
                </div>
                <div className="font-mono break-all">{brokenImages.join(', ')}</div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (tab === 'backup') {
    return (
      <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 max-w-2xl">
        <div>
          <h3 className="font-bold text-stone-900">Respaldo completo del navegador</h3>
          <p className="text-xs text-stone-600 mt-1">
            Incluye todas las imágenes cambiadas o añadidas, guiones editados, juegos propios,
            registros docentes y progreso almacenados en este navegador.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleDownloadFullBackup}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar respaldo completo</span>
          </button>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Restaurar respaldo</span>
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                handleRestoreFullBackup(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          <span>Añadir imagen</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleAddImage(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder="Buscar (ej. stage_, u4, galapagos, char)"
            className="w-full pl-8 pr-3 py-2 text-xs border border-stone-200 rounded-lg bg-white"
          />
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white hover:border-amber-700 cursor-pointer"
        >
          Recargar app
        </button>
        <span className="text-xs text-stone-500">
          {allNames.length} imágenes · {overrides.length} modificadas o añadidas
        </span>
      </div>

      {selectedName && (
        <div className="bg-white border-2 border-amber-600 rounded-2xl p-4 grid md:grid-cols-2 gap-4">
          <div className="bg-[#F3F1EC] rounded-xl overflow-hidden flex items-center justify-center min-h-[200px]">
            <img
              key={selectedName + (selectedOverride?.updatedAt ?? '')}
              src={previewUrl || resolveImageSrc(IMAGES_BASE_PATH + selectedName)}
              alt={selectedName}
              className="max-h-72 w-full object-contain"
            />
          </div>
          <div className="space-y-3">
            <div className="text-xs font-mono break-all text-stone-800">{selectedName}</div>
            <p className="text-xs font-semibold text-amber-800">
              {isDirty
                ? 'Cambios sin guardar'
                : selectedOverride
                ? 'Versión personalizada'
                : 'Versión original'}
            </p>
            <div className="flex flex-wrap gap-2">
              <label className="px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white hover:border-amber-700 cursor-pointer">
                <span>Cambiar</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    setReplacementFile(e.target.files?.[0] ?? null);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => setShowAdjust((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white hover:border-amber-700 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Modificar</span>
              </button>
              <button
                type="button"
                disabled={!isDirty}
                onClick={handleSaveEdit}
                className="px-3 py-2 text-xs font-semibold rounded-lg bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-40 cursor-pointer"
              >
                Guardar
              </button>
              <button
                type="button"
                disabled={!isDirty}
                onClick={() => {
                  resetEditor();
                  notify('Cambios descartados', selectedName, 'info');
                }}
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white hover:border-stone-400 disabled:opacity-40 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch(resolveImageSrc(IMAGES_BASE_PATH + selectedName));
                  const blob = await res.blob();
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = selectedName;
                  a.click();
                  notify('Descarga iniciada', selectedName, 'info');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white hover:border-amber-700 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar</span>
              </button>
              {selectedOverride && (
                confirmDeleteName === selectedName ? (
                  <button
                    type="button"
                    onClick={() => handleRemoveOverride(selectedName, selectedOverride.added)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-red-700 text-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirmar</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteName(selectedName)}
                    className="px-3 py-2 text-xs font-semibold rounded-lg border border-red-200 bg-white text-red-700 hover:border-red-400 cursor-pointer"
                  >
                    {selectedOverride.added ? 'Eliminar' : 'Restaurar original'}
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => {
                  resetEditor();
                  setSelectedName(null);
                }}
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white hover:border-stone-400 cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            {showAdjust && (
              <div className="flex flex-wrap items-center gap-3 p-3 bg-[#FAF9F6] rounded-xl border border-stone-200">
                <button
                  type="button"
                  onClick={() =>
                    setTransform((prev) => ({ ...prev, rotate: (prev.rotate + 90) % 360 }))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Girar 90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTransform((prev) => ({ ...prev, flip: !prev.flip }))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white cursor-pointer"
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                  <span>Voltear</span>
                </button>
                <label className="text-xs flex items-center gap-2 text-stone-700">
                  <span>Brillo {transform.bright}%</span>
                  <input
                    type="range"
                    min={60}
                    max={140}
                    value={transform.bright}
                    onChange={(e) =>
                      setTransform((prev) => ({ ...prev, bright: Number(e.target.value) }))
                    }
                  />
                </label>
              </div>
            )}
            <p className="text-[11px] text-stone-500">
              Para escenarios y hojas de personajes, usa una imagen con la misma proporción 16:9.
              Las animaciones aplican el cambio al recargar la app.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {allNames.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((name) => {
          const isModified = overrides.some((o) => o.name === name);
          return (
            <button
              key={name}
              type="button"
              onClick={() => {
                resetEditor();
                setSelectedName(name);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`text-left bg-white border rounded-xl overflow-hidden cursor-pointer transition-colors ${
                selectedName === name
                  ? 'border-amber-700 ring-2 ring-amber-300'
                  : 'border-stone-200 hover:border-amber-500'
              }`}
            >
              <img
                src={resolveImageSrc(IMAGES_BASE_PATH + name)}
                alt={name}
                loading="lazy"
                className="w-full aspect-video object-cover bg-[#F3F1EC]"
              />
              <div className="p-1.5 text-[10px] font-mono truncate text-stone-700">
                {isModified ? '● ' : ''}
                {name}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-3 text-xs">
        <button
          type="button"
          disabled={page === 0}
          onClick={() => setPage((p) => p - 1)}
          className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white disabled:opacity-40 cursor-pointer"
        >
          Anterior
        </button>
        <span className="text-stone-600">
          Página {page + 1} de {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages - 1}
          onClick={() => setPage((p) => p + 1)}
          className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white disabled:opacity-40 cursor-pointer"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
};
