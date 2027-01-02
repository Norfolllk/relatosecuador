export type ReferenceDocKind = 'html' | 'app' | 'pdf' | 'md' | 'txt';

export type ReferenceDocGroup = 'map3d' | 'apps' | 'portal' | 'research' | 'teaching';

export interface ReferenceDoc {
  id: string;
  group: ReferenceDocGroup;
  kind: ReferenceDocKind;
  title: string;
  fileName: string;
  url: string;
  sizeBytes?: number;
  description: string;
  notes?: string;
  badges?: string[];
}

export interface ReferenceDocGroupMeta {
  id: ReferenceDocGroup;
  title: string;
  description: string;
}

const AISTUDIO_BASE = '/assets/aistudio/';

const fromAistudio = (path: string): string => `${AISTUDIO_BASE}${path}`;

export const REFERENCE_DOC_GROUPS: ReferenceDocGroupMeta[] = [
  {
    id: 'map3d',
    title: 'Mapa 3D, atlas y línea de tiempo',
    description:
      'Versiones autónomas del mapa 3D, documentos base del atlas y la aplicación 3D que se incrusta en la pestaña Mapa.',
  },
  {
    id: 'apps',
    title: 'Aplicaciones integradas',
    description:
      'Aplicaciones que la app incrusta o abre directamente desde /assets/aistudio.',
  },
  {
    id: 'portal',
    title: 'Portales',
    description: 'Versiones autónomas de portales completos para estudiantes.',
  },
  {
    id: 'research',
    title: 'Investigación, guiones y fuentes',
    description:
      'Documentos de trabajo (Markdown y texto) usados para construir el atlas, la línea de tiempo y las narraciones.',
  },
  {
    id: 'teaching',
    title: 'Currículo y anexos',
    description: 'Documento curricular y anexos de la propuesta de integración.',
  },
];

export const REFERENCE_DOCS: ReferenceDoc[] = [
  {
    id: 'historia-ecuador-3d-app',
    group: 'map3d',
    kind: 'html',
    title: 'Historia del Ecuador en 3D — versión completa de la app',
    fileName: 'historia-ecuador-3d__10__60d06ce5.html',
    url: fromAistudio('historia-ecuador-3d__10__60d06ce5.html'),
    sizeBytes: 21293431,
    description:
      'HTML autónomo con los 122 registros (97 del Atlas + 25 lugares principales) y sus escenas 3D. Es la versión de la app: añade el fix de Galápagos y el puente postMessage con el entorno (sincronización de imágenes y foco de fichas).',
    notes:
      'El original del módulo (21.286.674 B) no se sobrescribe; la copia de la app conserva el nombre con hash pero añade los parches de integración.',
    badges: ['Versión de la app', 'Integración postMessage'],
  },
  {
    id: 'historia-ecuador-3d-e23b',
    group: 'map3d',
    kind: 'html',
    title: 'Historia del Ecuador en 3D — versión previa (e23b1fc3)',
    fileName: 'historia-ecuador-3d_e23b1fc3.html',
    url: fromAistudio('historia-ecuador-3d_e23b1fc3.html'),
    sizeBytes: 20429283,
    description:
      'Copia anterior del mapa 3D autónomo que ya vivía en la app; se conserva como referencia histórica.',
  },
  {
    id: 'historia-ecuador-3d-v5',
    group: 'map3d',
    kind: 'html',
    title: 'Historia del Ecuador en 3D — versión 5 (módulo)',
    fileName: 'historia-ecuador-3d__5__cd4d7658.html',
    url: fromAistudio('historia-ecuador-3d__5__cd4d7658.html'),
    sizeBytes: 21088562,
    description:
      'Versión previa del mapa 3D autónomo procedente del módulo. En el módulo también existía como .txt con contenido idéntico; no se duplicó.',
    badges: ['Del módulo'],
  },
  {
    id: 'historia-ecuador-3d-u6',
    group: 'map3d',
    kind: 'html',
    title: 'Historia del Ecuador en 3D — Unidad 6: Las Conquistas',
    fileName: 'historia-ecuador-3d-u6-las-conquistas_c4620156.html',
    url: fromAistudio('historia-ecuador-3d-u6-las-conquistas_c4620156.html'),
    sizeBytes: 12222362,
    description:
      'Mapa 3D autónomo centrado en la Unidad 6 (llegada europea y conquista española).',
    badges: ['Del módulo'],
  },
  {
    id: 'atlas-base-app',
    group: 'map3d',
    kind: 'html',
    title: 'Atlas base — culturas, lugares, línea de tiempo y mapa (app)',
    fileName: 'culturas-lugares-linea-tiempo-mapa_base_94f8adac.html',
    url: fromAistudio('culturas-lugares-linea-tiempo-mapa_base_94f8adac.html'),
    sizeBytes: 228124,
    description:
      'Documento base del atlas con el fix de Galápagos aplicado en la app (pines con isGalapagos a nivel de entrada).',
    badges: ['Versión de la app', 'Fix Galápagos'],
  },
  {
    id: 'atlas-base-module',
    group: 'map3d',
    kind: 'html',
    title: 'Atlas base — exportación del módulo',
    fileName: 'culturas-lugares-linea-tiempo-mapa_base_c0c4de03.html',
    url: fromAistudio('culturas-lugares-linea-tiempo-mapa_base_c0c4de03.html'),
    sizeBytes: 77544,
    description:
      'Exportación base procedente del módulo, sin el fix de Galápagos; se conserva como referencia.',
    badges: ['Del módulo'],
  },
  {
    id: 'atlas-culturas-lugares',
    group: 'map3d',
    kind: 'html',
    title: 'Atlas de culturas y lugares (vista base embebida)',
    fileName: 'atlas-culturas-lugares_61a999cd.html',
    url: fromAistudio('atlas-culturas-lugares_61a999cd.html'),
    sizeBytes: 243129,
    description:
      'Vista de culturas y lugares desde la que la app toma BASE_ATLAS_HTML_URL; es la fuente de la línea de tiempo y del mapa.',
  },
  {
    id: 'app-mapa-3d',
    group: 'apps',
    kind: 'app',
    title: 'Mapa 3D interactivo integrado (aplicación)',
    fileName: 'mapa-3d/index.html',
    url: '/assets/mapa-3d/index.html?v=mapa-interactivo-eess-3',
    description:
      'Aplicación 3D independiente al mismo nivel que mediateca/. Se sirve desde public/assets/mapa-3d/ con su propio manifest.json y usa /api/scene3d/analyze para generar escenas.',
    notes: 'Carpeta: public/assets/mapa-3d/',
  },
  {
    id: 'app-galeria',
    group: 'apps',
    kind: 'app',
    title: 'Galería editorial 16:9 — Archivo Origen (aplicación)',
    fileName: 'galeria/index.html',
    url: '/assets/galeria/index.html?v=galeria-eess-1',
    description:
      'Galería editorial independiente al mismo nivel que mediateca/, con su propio manifest.json, colecciones ilustradas, encuadres, collages y exportación.',
    notes: 'Carpeta: public/assets/galeria/',
  },
  {
    id: 'portal-estudiante',
    group: 'portal',
    kind: 'html',
    title: 'Portal del Estudiante — versión autónoma',
    fileName: 'portal-estudiante_c224de1c.html',
    url: fromAistudio('portal-estudiante_c224de1c.html'),
    sizeBytes: 48981343,
    description:
      'Portal completo del estudiante en un único HTML (49 MB). Hasta ahora no estaba enlazado desde ninguna pantalla.',
    badges: ['Sin enlace previo'],
  },
  {
    id: 'narracion-escenas',
    group: 'research',
    kind: 'md',
    title: 'Narración completa de escenas (5.º EGB)',
    fileName: 'narracion-escenas-relatos-ecuador.md',
    url: '/downloads/narracion-escenas-relatos-ecuador.md',
    sizeBytes: 94105,
    description:
      'Compendio de 18 temas y 90 escenas con diálogos de Amaru, Sisa, Inti y Killa. La app también genera una versión actualizada al pulsar «Descargar narraciones (.md)».',
    notes: 'Carpeta: public/downloads/',
  },
  {
    id: 'linea-tiempo-titulos',
    group: 'research',
    kind: 'md',
    title: 'Línea de tiempo visual — títulos por época',
    fileName: 'linea-de-tiempo-titulos__1__f90558c9.md',
    url: fromAistudio('linea-de-tiempo-titulos__1__f90558c9.md'),
    sizeBytes: 103198,
    description:
      '97 registros del Atlas y 25 lugares principales agrupados por época.',
    badges: ['Del módulo'],
  },
  {
    id: 'linea-cronologica-1',
    group: 'research',
    kind: 'md',
    title: 'Línea de Tiempo Cronológica — versión 1',
    fileName: 'l_nea_de_tiempo_cronol_gica_23bdcc41.md',
    url: fromAistudio('l_nea_de_tiempo_cronol_gica_23bdcc41.md'),
    sizeBytes: 19785,
    description:
      'Tabla de hitos con periodo, lugar, cultura, evento principal y aportes.',
    badges: ['Del módulo'],
  },
  {
    id: 'linea-cronologica-2',
    group: 'research',
    kind: 'md',
    title: 'Línea de Tiempo Cronológica del Ecuador — versión 2',
    fileName: 'l_nea_de_tiempo_cronol_gica_del_ecuador_92b7efd0.md',
    url: fromAistudio('l_nea_de_tiempo_cronol_gica_del_ecuador_92b7efd0.md'),
    sizeBytes: 12989,
    description:
      'Segunda iteración de la tabla cronológica, con columnas de lugar y cultura separadas.',
    badges: ['Del módulo'],
  },
  {
    id: 'linea-cronologica-vf',
    group: 'research',
    kind: 'md',
    title: 'Línea de Tiempo Cronológica del Ecuador — versión final',
    fileName: 'l_nea_de_tiempo_cronol_gica_del_ecuador_vf_b90c689e.md',
    url: fromAistudio('l_nea_de_tiempo_cronol_gica_del_ecuador_vf_b90c689e.md'),
    sizeBytes: 20774,
    description:
      'Versión final con la columna de Unidad para ubicar cada hito en el currículo.',
    badges: ['Del módulo'],
  },
  {
    id: 'vistas-lugares',
    group: 'research',
    kind: 'md',
    title: 'Escenas de los lugares: tres vistas por ficha',
    fileName: 'vistas-de-lugares_1a2dcd1b.md',
    url: fromAistudio('vistas-de-lugares_1a2dcd1b.md'),
    sizeBytes: 42391,
    description:
      'Pautas de composición y descripción de las vistas superior, isométrica y de suelo de cada lugar.',
    badges: ['Del módulo'],
  },
  {
    id: 'descripcion-escenas',
    group: 'research',
    kind: 'txt',
    title: 'Atlas Natural — descripción de escenas (Vol. 07)',
    fileName: 'descripcion-escenas_153ef4d5.txt',
    url: fromAistudio('descripcion-escenas_153ef4d5.txt'),
    sizeBytes: 11032,
    description:
      'Fichas de las 25 láminas del Atlas Natural con sus tres vistas (superior, isométrica, suelo).',
    badges: ['Del módulo'],
  },
  {
    id: 'faltantes-portal',
    group: 'research',
    kind: 'md',
    title: 'Contenido faltante del portal',
    fileName: 'faltantes-portal_cc57366c.md',
    url: fromAistudio('faltantes-portal_cc57366c.md'),
    sizeBytes: 7991,
    description:
      'Textos redactados desde el libro de Estudios Sociales 5.º EGB para cubrir vacíos del portal.',
  },
  {
    id: 'die-8d8-anexos',
    group: 'teaching',
    kind: 'md',
    title: 'Anexos del proyecto de integración curricular (DIE 8D8)',
    fileName: 'DIE_8D8_Anexos_cc73db8a.md',
    url: fromAistudio('DIE_8D8_Anexos_cc73db8a.md'),
    sizeBytes: 28943,
    description:
      'Anexos de la investigación sobre juegos interactivos web y rendimiento académico en Ciencias Sociales.',
  },
  {
    id: 'curriculo-5egb-eess-f2',
    group: 'teaching',
    kind: 'pdf',
    title: 'Estudios Sociales 5.º EGB — fuente F2',
    fileName: '5egb-eess-f2_4115c033.pdf',
    url: fromAistudio('5egb-eess-f2_4115c033.pdf'),
    sizeBytes: 46808136,
    description: 'Documento curricular de referencia en PDF (47 MB).',
  },
];

export function formatDocSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
  }
  if (bytes >= 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${bytes} B`;
}
