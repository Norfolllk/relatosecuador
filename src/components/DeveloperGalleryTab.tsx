import React from 'react';
import { ExternalLink, Images } from 'lucide-react';

export const GALLERY_EMBED_URL = '/assets/aistudio/galeria/index.html?v=galeria-eess-1';

export const DeveloperGalleryTab: React.FC = () => {
  return (
    <div className="space-y-3">
      <div className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-stone-900 inline-flex items-center gap-2">
            <Images className="w-4 h-4 text-amber-700" />
            <span>Galería editorial 16:9 · Archivo Origen</span>
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Vista incrustada de la galería con las colecciones ilustradas, encuadres, collages y
            exportación.
          </p>
        </div>
        <a
          href={GALLERY_EMBED_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700 hover:text-amber-800 transition-colors whitespace-nowrap"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Abrir en pestaña nueva</span>
        </a>
      </div>
      <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden">
        <iframe
          src={GALLERY_EMBED_URL}
          title="Galería editorial 16:9 — Archivo Origen"
          className="w-full h-[calc(100vh-230px)] min-h-[640px] border-0 block"
          allow="clipboard-write; fullscreen"
        />
      </div>
    </div>
  );
};
