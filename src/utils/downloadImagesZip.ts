import JSZip from 'jszip';
import { ALL_IMAGE_ASSETS } from '../data/allImageAssets';

export interface ZipProgress {
  done: number;
  total: number;
  phase: 'fetching' | 'packaging';
}

const CONCURRENCY = 6;

export async function downloadAllImagesAsZip(
  onProgress?: (progress: ZipProgress) => void
): Promise<number> {
  const zip = new JSZip();
  const total = ALL_IMAGE_ASSETS.length;
  let done = 0;

  onProgress?.({ done: 0, total, phase: 'fetching' });

  for (let i = 0; i < total; i += CONCURRENCY) {
    const batch = ALL_IMAGE_ASSETS.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (assetUrl) => {
        const response = await fetch(assetUrl, { cache: 'force-cache' });
        if (!response.ok) {
          throw new Error(`No se pudo obtener ${assetUrl} (${response.status})`);
        }
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.startsWith('image/')) {
          throw new Error(`Respuesta inválida para ${assetUrl}`);
        }
        const buffer = await response.arrayBuffer();
        const fileName = assetUrl.split('/').pop() || `imagen_${done + 1}.jpg`;
        zip.file(fileName, buffer);
        done += 1;
        onProgress?.({ done, total, phase: 'fetching' });
      })
    );
  }

  onProgress?.({ done: total, total, phase: 'packaging' });

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'STORE',
  });

  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = 'relatos-del-ecuador-imagenes.zip';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 60_000);

  return total;
}
