import { useEffect, useState } from 'react';

export type QuadIndex = 0 | 1 | 2 | 3;

const quadSliceCache = new Map<string, [string, string, string, string]>();
const quadSliceInflight = new Map<string, Promise<[string, string, string, string]>>();

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function isBrightRow(
  data: Uint8ClampedArray,
  width: number,
  y: number,
  xStart: number,
  xEnd: number
): boolean {
  let darkCount = 0;
  const span = Math.max(1, xEnd - xStart);
  const step = Math.max(1, Math.floor(span / 120));
  let total = 0;
  for (let x = xStart; x < xEnd; x += step) {
    const idx = (y * width + x) * 4;
    const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    if (lum < 236) darkCount++;
    total++;
  }
  return darkCount / Math.max(1, total) < 0.04;
}

function isBrightCol(
  data: Uint8ClampedArray,
  width: number,
  x: number,
  yStart: number,
  yEnd: number
): boolean {
  let darkCount = 0;
  const span = Math.max(1, yEnd - yStart);
  const step = Math.max(1, Math.floor(span / 90));
  let total = 0;
  for (let y = yStart; y < yEnd; y += step) {
    const idx = (y * width + x) * 4;
    const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    if (lum < 236) darkCount++;
    total++;
  }
  return darkCount / Math.max(1, total) < 0.04;
}

function trimPanelRect(
  data: Uint8ClampedArray,
  imgW: number,
  rawX: number,
  rawY: number,
  rawW: number,
  rawH: number
): Rect {
  let left = rawX;
  let right = rawX + rawW - 1;
  let top = rawY;
  let bottom = rawY + rawH - 1;

  const maxTrimX = Math.floor(rawW * 0.12);
  const maxTrimY = Math.floor(rawH * 0.12);

  while (left < rawX + maxTrimX && isBrightCol(data, imgW, left, top, bottom)) left++;
  while (right > rawX + rawW - 1 - maxTrimX && isBrightCol(data, imgW, right, top, bottom)) right--;
  while (top < rawY + maxTrimY && isBrightRow(data, imgW, top, left, right)) top++;
  while (bottom > rawY + rawH - 1 - maxTrimY && isBrightRow(data, imgW, bottom, left, right)) bottom--;

  // Slight inset so crisp outer border ink lines or anti-aliased edge halos don't show
  const padX = Math.max(2, Math.round((right - left) * 0.008));
  const padY = Math.max(2, Math.round((bottom - top) * 0.008));

  return {
    x: left + padX,
    y: top + padY,
    w: Math.max(32, right - left + 1 - padX * 2),
    h: Math.max(32, bottom - top + 1 - padY * 2),
  };
}

function findCenterSplit(
  scores: number[],
  start: number,
  end: number
): number {
  let bestIdx = Math.floor((start + end) / 2);
  let bestScore = -1;
  for (let i = start; i <= end; i++) {
    if (scores[i] > bestScore) {
      bestScore = scores[i];
      bestIdx = i;
    }
  }
  return bestIdx;
}

function detectQuadPanels(canvas: HTMLCanvasElement): [Rect, Rect, Rect, Rect] {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const w = canvas.width;
  const h = canvas.height;
  if (!ctx) {
    const hw = Math.floor(w / 2);
    const hh = Math.floor(h / 2);
    return [
      { x: 0, y: 0, w: hw, h: hh },
      { x: hw, y: 0, w: w - hw, h: hh },
      { x: 0, y: hh, w: hw, h: h - hh },
      { x: hw, y: hh, w: w - hw, h: h - hh },
    ];
  }

  const { data } = ctx.getImageData(0, 0, w, h);

  // Measure column whiteness in central 42%-58% band to locate vertical cross-gutter
  const colScores = new Array<number>(w).fill(0);
  const vxMin = Math.floor(w * 0.42);
  const vxMax = Math.floor(w * 0.58);
  for (let x = vxMin; x <= vxMax; x++) {
    let sum = 0;
    let cnt = 0;
    for (let y = Math.floor(h * 0.05); y < Math.floor(h * 0.95); y += 3) {
      const idx = (y * w + x) * 4;
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      sum += lum > 240 ? 1 : 0;
      cnt++;
    }
    colScores[x] = sum / Math.max(1, cnt);
  }
  const splitX = findCenterSplit(colScores, vxMin, vxMax);

  // Measure row whiteness in central 42%-58% band to locate horizontal cross-gutter
  const rowScores = new Array<number>(h).fill(0);
  const hyMin = Math.floor(h * 0.42);
  const hyMax = Math.floor(h * 0.58);
  for (let y = hyMin; y <= hyMax; y++) {
    let sum = 0;
    let cnt = 0;
    for (let x = Math.floor(w * 0.05); x < Math.floor(w * 0.95); x += 3) {
      const idx = (y * w + x) * 4;
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      sum += lum > 240 ? 1 : 0;
      cnt++;
    }
    rowScores[y] = sum / Math.max(1, cnt);
  }
  const splitY = findCenterSplit(rowScores, hyMin, hyMax);

  return [
    trimPanelRect(data, w, 0, 0, splitX, splitY),
    trimPanelRect(data, w, splitX, 0, w - splitX, splitY),
    trimPanelRect(data, w, 0, splitY, splitX, h - splitY),
    trimPanelRect(data, w, splitX, splitY, w - splitX, h - splitY),
  ];
}

export function sliceQuadImage(src: string): Promise<[string, string, string, string]> {
  const cached = quadSliceCache.get(src);
  if (cached) return Promise.resolve(cached);

  const existing = quadSliceInflight.get(src);
  if (existing) return existing;

  const promise = new Promise<[string, string, string, string]>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = img.naturalWidth || img.width;
        srcCanvas.height = img.naturalHeight || img.height;
        const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
        if (!srcCtx) throw new Error('Canvas 2D no disponible');
        srcCtx.drawImage(img, 0, 0);

        const rects = detectQuadPanels(srcCanvas);
        const panels = rects.map((r) => {
          const out = document.createElement('canvas');
          out.width = r.w;
          out.height = r.h;
          const outCtx = out.getContext('2d');
          if (outCtx) {
            outCtx.drawImage(srcCanvas, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
          }
          return out.toDataURL('image/jpeg', 0.92);
        }) as [string, string, string, string];

        quadSliceCache.set(src, panels);
        quadSliceInflight.delete(src);
        resolve(panels);
      } catch (err) {
        quadSliceInflight.delete(src);
        reject(err);
      }
    };
    img.onerror = () => {
      quadSliceInflight.delete(src);
      reject(new Error(`No se pudo cargar la lámina ${src}`));
    };
    img.src = src;
  });

  quadSliceInflight.set(src, promise);
  return promise;
}

export function useQuadGallerySlices(quadSources: string[]) {
  const [slicesBySrc, setSlicesBySrc] = useState<
    Record<string, [string, string, string, string]>
  >(() => {
    const initial: Record<string, [string, string, string, string]> = {};
    for (const s of quadSources) {
      const hit = quadSliceCache.get(s);
      if (hit) initial[s] = hit;
    }
    return initial;
  });

  const [errorBySrc, setErrorBySrc] = useState<Record<string, boolean>>({});
  const key = quadSources.join('|');

  useEffect(() => {
    let active = true;
    const unique = Array.from(new Set(quadSources.filter(Boolean)));
    unique.forEach((src) => {
      if (quadSliceCache.has(src)) {
        const cached = quadSliceCache.get(src)!;
        if (active) {
          setSlicesBySrc((prev) => (prev[src] ? prev : { ...prev, [src]: cached }));
        }
        return;
      }
      sliceQuadImage(src)
        .then((panels) => {
          if (!active) return;
          setSlicesBySrc((prev) => ({ ...prev, [src]: panels }));
        })
        .catch(() => {
          if (!active) return;
          setErrorBySrc((prev) => ({ ...prev, [src]: true }));
        });
    });
    return () => {
      active = false;
    };
  }, [key]);

  return { slicesBySrc, errorBySrc };
}
