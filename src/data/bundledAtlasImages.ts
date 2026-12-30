export type Scene3DViewRole = 'superior' | 'isometrica' | 'suelo';

export interface BundledAtlasImage {
  id: string;
  storageKey: string;
  src: string;
  caption: string;
  credit: string;
  role: Scene3DViewRole;
  addedAt: number;
}

/**
 * Bundled 3-view reference illustrations (Mapa superior, Vista isométrica, Nivel del suelo)
 * attached by the user so they appear immediately in Atlas, Catálogo, Satélite 3D, Galería,
 * and drive the authentic 3D scene reconstruction without bloating localStorage.
 */
export const BUNDLED_ATLAS_IMAGES: BundledAtlasImage[] = [
  // Cultura Cerro Narrío (u4-c-04)
  {
    id: 'builtin_cerro_narrio_superior',
    storageKey: 'atlas:u4-c-04',
    src: '/assets/aistudio/11_12_273_cerro-narrio-mapa-superior_ac07cfea.jpg',
    caption: 'Cerro Narrío — 1 · Mapa superior (terrazas, ríos y cultivos)',
    credit: 'Ilustración de referencia del usuario',
    role: 'superior',
    addedAt: 1735460001000,
  },
  {
    id: 'builtin_cerro_narrio_iso',
    storageKey: 'atlas:u4-c-04',
    src: '/assets/aistudio/11_12_274_cerro-narrio-isometrica_331ad2b4.jpg',
    caption: 'Cerro Narrío — 2 · Vista isométrica (corte estratigráfico y aldeas)',
    credit: 'Ilustración de referencia del usuario',
    role: 'isometrica',
    addedAt: 1735460002000,
  },
  {
    id: 'builtin_cerro_narrio_suelo',
    storageKey: 'atlas:u4-c-04',
    src: '/assets/aistudio/11_12_275_cerro-narrio-nivel-suelo_10aa5762.jpg',
    caption: 'Cerro Narrío — 3 · Nivel del suelo (intercambio de Spondylus y cerámica)',
    credit: 'Ilustración de referencia del usuario',
    role: 'suelo',
    addedAt: 1735460003000,
  },
  // Lugar principal Cerro Narrío (lp-cultura_cerro_narrio -> site:cultura_cerro_narrio)
  {
    id: 'builtin_lp_cerro_narrio_superior',
    storageKey: 'site:cultura_cerro_narrio',
    src: '/assets/aistudio/11_12_273_cerro-narrio-mapa-superior_ac07cfea.jpg',
    caption: 'Cerro Narrío — 1 · Mapa superior',
    credit: 'Ilustración de referencia del usuario',
    role: 'superior',
    addedAt: 1735460001000,
  },
  {
    id: 'builtin_lp_cerro_narrio_iso',
    storageKey: 'site:cultura_cerro_narrio',
    src: '/assets/aistudio/11_12_274_cerro-narrio-isometrica_331ad2b4.jpg',
    caption: 'Cerro Narrío — 2 · Vista isométrica',
    credit: 'Ilustración de referencia del usuario',
    role: 'isometrica',
    addedAt: 1735460002000,
  },
  {
    id: 'builtin_lp_cerro_narrio_suelo',
    storageKey: 'site:cultura_cerro_narrio',
    src: '/assets/aistudio/11_12_275_cerro-narrio-nivel-suelo_10aa5762.jpg',
    caption: 'Cerro Narrío — 3 · Nivel del suelo',
    credit: 'Ilustración de referencia del usuario',
    role: 'suelo',
    addedAt: 1735460003000,
  },
  // Volcán Wolf y laguna de agua dulce El Junco (u3-ga-02)
  {
    id: 'builtin_wolf_junco_superior',
    storageKey: 'atlas:u3-ga-02',
    src: '/assets/aistudio/11_40_357_wolf-el-junco-mapa-superior_7e0a7cea.jpg',
    caption: 'Volcán Wolf y El Junco — 1 · Mapa superior doble',
    credit: 'Ilustración de referencia del usuario',
    role: 'superior',
    addedAt: 1735460004000,
  },
  {
    id: 'builtin_wolf_junco_iso',
    storageKey: 'atlas:u3-ga-02',
    src: '/assets/aistudio/11_40_358_wolf-el-junco-isometrica_49996db8.jpg',
    caption: 'Volcán Wolf y El Junco — 2 · Vista isométrica (caldera y cráter húmedo)',
    credit: 'Ilustración de referencia del usuario',
    role: 'isometrica',
    addedAt: 1735460005000,
  },
  {
    id: 'builtin_wolf_junco_suelo',
    storageKey: 'atlas:u3-ga-02',
    src: '/assets/aistudio/11_40_359_wolf-el-junco-nivel-suelo_cd453f98.jpg',
    caption: 'Laguna El Junco — 3 · Nivel del suelo (helechos, neblina y fragatas)',
    credit: 'Ilustración de referencia del usuario',
    role: 'suelo',
    addedAt: 1735460006000,
  },
];

export const BUNDLED_SCENE_ARCHETYPES: Record<
  string,
  'cerro-narrio' | 'wolf-el-junco' | 'quijos-cofanes'
> = {
  'u4-c-04': 'cerro-narrio',
  'lp-cultura_cerro_narrio': 'cerro-narrio',
  'u3-ga-02': 'wolf-el-junco',
  'lp-cuenca_amazonica': 'quijos-cofanes',
  'add-36': 'quijos-cofanes',
};
