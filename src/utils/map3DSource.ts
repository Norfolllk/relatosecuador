import { loadCustomMap3D } from './customMap3DStorage';

export const DEFAULT_MAP_3D_URL =
  '/assets/aistudio/mapa-3d/index.html?v=mapa-interactivo-eess-1';

export const MAP_3D_UPDATED_EVENT = 'ecuador-map3d-updated';
export const MAP_3D_IMAGES_UPDATED_EVENT = 'ecuador-map3d-images-updated';

export interface ActiveMap3DSource {
  url: string;
  name: string | null;
  isServerSaved: boolean;
  isBlob: boolean;
}

export async function resolveActiveMap3DSource(): Promise<ActiveMap3DSource> {
  // 1. Prefer the definitive HTML saved on the server.
  try {
    const res = await fetch('/api/map3d-saved', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as {
        saved?: boolean;
        name?: string | null;
        url?: string | null;
      };
      if (data.saved && data.url) {
        return {
          url: data.url,
          name: data.name ?? 'historia-ecuador-3d.html',
          isServerSaved: true,
          isBlob: false,
        };
      }
    }
  } catch {
    // Continue to browser-local fallback if server check fails.
  }

  // 2. Fallback to any unsynced browser-local HTML copy in IndexedDB.
  try {
    const localStored = await loadCustomMap3D();
    if (localStored) {
      const blob = new Blob([localStored.content], { type: 'text/html;charset=utf-8' });
      return {
        url: URL.createObjectURL(blob),
        name: localStored.name,
        isServerSaved: false,
        isBlob: true,
      };
    }
  } catch {
    // Ignore IndexedDB unavailability.
  }

  // 3. Built-in default 122-record 3D map.
  return {
    url: DEFAULT_MAP_3D_URL,
    name: null,
    isServerSaved: false,
    isBlob: false,
  };
}

export function notifyMap3DUpdated(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(MAP_3D_UPDATED_EVENT));
}

export function notifyMap3DImagesUpdated(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(MAP_3D_IMAGES_UPDATED_EVENT));
}
