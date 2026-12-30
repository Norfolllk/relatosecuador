import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Save, X } from 'lucide-react';
import { BaseAtlasEntry } from '../data/timelineAtlasBaseData';
import {
  CustomMap3DImage,
  CustomMap3DImageStore,
  MAX_BATCH_UPLOAD_IMAGES,
  prepareCustomImagesFromFiles,
  savePreparedCustomImages,
} from '../utils/atlasCustomImages';

interface StagedImagesUploadModalProps {
  entry: BaseAtlasEntry;
  initialItems?: CustomMap3DImage[];
  initialWarning?: string | null;
  onSaved: (store: CustomMap3DImageStore, addedCount: number) => void;
  onClose: () => void;
}

export const StagedImagesUploadModal: React.FC<StagedImagesUploadModalProps> = ({
  entry,
  initialItems = [],
  initialWarning = null,
  onSaved,
  onClose,
}) => {
  const [stagedItems, setStagedItems] = useState<CustomMap3DImage[]>(initialItems);
  const [isPreparing, setIsPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(initialWarning);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const inputId = React.useId();

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const remainingSlots = Math.max(0, MAX_BATCH_UPLOAD_IMAGES - stagedItems.length);
  const addDisabled = isPreparing || remainingSlots === 0;

  const handleAddFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = '';
    if (files.length === 0) return;

    if (remainingSlots <= 0) {
      setError(`Solo puedes subir hasta ${MAX_BATCH_UPLOAD_IMAGES} imágenes por vez.`);
      return;
    }

    setError(null);
    setWarning(null);
    setIsPreparing(true);
    try {
      const { items, truncated } = await prepareCustomImagesFromFiles(
        entry,
        files,
        remainingSlots
      );
      setStagedItems((prev) => [...prev, ...items]);
      if (truncated) {
        setWarning(
          `El máximo es ${MAX_BATCH_UPLOAD_IMAGES} imágenes por vez; se añadieron las primeras ${items.length}.`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron procesar las imágenes.');
    } finally {
      setIsPreparing(false);
    }
  };

  const handleSave = () => {
    if (stagedItems.length === 0) {
      setError('Selecciona al menos 1 imagen antes de guardar.');
      return;
    }
    setError(null);
    const cleaned = stagedItems.map((it) => ({
      ...it,
      caption: it.caption.trim() || entry.name,
    }));
    const result = savePreparedCustomImages(entry, cleaned);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onSaved(result.store, result.addedCount);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Añadir imágenes para ${entry.name}`}
      onClick={onClose}
      className="fixed inset-0 z-[80] bg-stone-950/80 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-2xl overflow-hidden shadow-2xl border border-stone-200"
      >
        <div className="px-4 py-3 bg-[#FAF9F6] border-b border-stone-200 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
              Añadir a la colección (1 a {MAX_BATCH_UPLOAD_IMAGES} imágenes)
            </div>
            <div className="text-sm font-bold text-stone-900 truncate">{entry.name}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-1.5 rounded-lg bg-stone-200/80 text-stone-700 hover:bg-stone-300 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <input
            id={inputId}
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            disabled={addDisabled}
            onChange={handleAddFiles}
            className="sr-only"
          />

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-stone-700">
              Vista previa: {stagedItems.length} / {MAX_BATCH_UPLOAD_IMAGES}
            </span>
            <label
              htmlFor={inputId}
              aria-disabled={addDisabled}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-amber-300 bg-amber-50 text-amber-950 select-none ${
                addDisabled
                  ? 'opacity-50 pointer-events-none'
                  : 'hover:bg-amber-100 cursor-pointer'
              }`}
            >
              {isPreparing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImagePlus className="w-3.5 h-3.5" />
              )}
              <span>
                {stagedItems.length === 0 ? 'Seleccionar 1–3 imágenes' : 'Añadir otra imagen'}
              </span>
            </label>
          </div>

          {warning && (
            <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
              {warning}
            </p>
          )}

          {error && (
            <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
              {error}
            </p>
          )}

          {stagedItems.length > 0 ? (
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {stagedItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-2 rounded-xl border border-stone-200 bg-[#FAF9F6]"
                >
                  <img
                    src={item.src}
                    alt={item.caption || `Vista previa ${idx + 1}`}
                    className="w-16 h-16 rounded-lg object-cover border border-stone-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[10.5px] font-bold text-stone-600">
                      Imagen {idx + 1} de {MAX_BATCH_UPLOAD_IMAGES}
                    </div>
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) =>
                        setStagedItems((prev) =>
                          prev.map((it) =>
                            it.id === item.id ? { ...it, caption: e.target.value } : it
                          )
                        )
                      }
                      placeholder="Título o descripción"
                      className="w-full px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg bg-white focus:border-amber-600 outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setStagedItems((prev) => prev.filter((it) => it.id !== item.id))}
                    aria-label={`Quitar imagen ${idx + 1}`}
                    className="p-1.5 rounded-lg text-stone-500 hover:bg-red-50 hover:text-red-700 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-stone-500 border border-dashed border-stone-300 rounded-xl bg-[#FAF9F6]">
              Elige 1, 2 o 3 imágenes para revisar sus miniaturas antes de guardarlas en la colección.
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={stagedItems.length === 0 || isPreparing}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {stagedItems.length <= 1
                  ? 'Añadir a la colección y guardar'
                  : `Añadir ${stagedItems.length} imágenes y guardar`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
