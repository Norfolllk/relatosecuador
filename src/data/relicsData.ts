import { UnitId } from '../types/curriculum';

export type RelicIconKind =
  | 'corn'
  | 'venus'
  | 'canoe'
  | 'turtle'
  | 'condor'
  | 'spondylus'
  | 'vessel'
  | 'loom'
  | 'volcano'
  | 'shield'
  | 'axe'
  | 'mask'
  | 'globe'
  | 'quipu'
  | 'sun'
  | 'stone'
  | 'marimba'
  | 'leaf';

export interface RelicDefinition {
  storyId: string;
  unitId: UnitId;
  relicName: string;
  subtitle: string;
  accentHex: string;
  softBg: string;
  icon: RelicIconKind;
  fragmentLabels: [string, string, string, string, string];
}

export const CHAPTER_RELICS: RelicDefinition[] = [
  // UNIDAD 3
  {
    storyId: 'u3-agricultura',
    unitId: 'u3',
    relicName: 'Mazorca Dorada',
    subtitle: 'Símbolo del origen de la agricultura americana',
    accentHex: '#B45309',
    softBg: 'bg-amber-50',
    icon: 'corn',
    fragmentLabels: ['Hojas', 'Tallo', 'Granos', 'Corona', 'Semilla'],
  },
  {
    storyId: 'u3-transicion-ecuador',
    unitId: 'u3',
    relicName: 'Estela de Sumpa',
    subtitle: 'Memoria de Las Vegas y los primeros pueblos',
    accentHex: '#A16207',
    softBg: 'bg-amber-50',
    icon: 'venus',
    fragmentLabels: ['Base', 'Contorno', 'Piedra', 'Rostro', 'Huella'],
  },
  {
    storyId: 'u3-amazonia',
    unitId: 'u3',
    relicName: 'Canoa del Napo',
    subtitle: 'Emblema de los ríos y ocho pueblos amazónicos',
    accentHex: '#047857',
    softBg: 'bg-emerald-50',
    icon: 'canoe',
    fragmentLabels: ['Proa', 'Remo', 'Casco', 'Popa', 'Corriente'],
  },
  {
    storyId: 'u3-galapagos',
    unitId: 'u3',
    relicName: 'Caparazón Insular',
    subtitle: 'Guardián volcánico de las Islas Encantadas',
    accentHex: '#0369A1',
    softBg: 'bg-sky-50',
    icon: 'turtle',
    fragmentLabels: ['Placa N', 'Placa S', 'Centro', 'Aletas', 'Olas'],
  },
  {
    storyId: 'u3-areas-protegidas',
    unitId: 'u3',
    relicName: 'Pluma del Cóndor',
    subtitle: 'Sello de las reservas y parques del Ecuador',
    accentHex: '#0F766E',
    softBg: 'bg-teal-50',
    icon: 'condor',
    fragmentLabels: ['Base', 'Cálamo', 'Alas', 'Punta', 'Escudo'],
  },
  // UNIDAD 4
  {
    storyId: 'u4-nomadismo-valdivia',
    unitId: 'u4',
    relicName: 'Concha Spondylus',
    subtitle: 'Tesoro rojo del trueque de Real Alto',
    accentHex: '#BE123C',
    softBg: 'bg-rose-50',
    icon: 'spondylus',
    fragmentLabels: ['Eje', 'Espinas', 'Nácar', 'Borde', 'Brillo'],
  },
  {
    storyId: 'u4-ceramica',
    unitId: 'u4',
    relicName: 'Vasija Chorrera',
    subtitle: 'Arte en barro bruñido de seis culturas',
    accentHex: '#9A3412',
    softBg: 'bg-orange-50',
    icon: 'vessel',
    fragmentLabels: ['Pie', 'Cuerpo', 'Asa', 'Cuello', 'Bruñido'],
  },
  {
    storyId: 'u4-sociedades-textil',
    unitId: 'u4',
    relicName: 'Faja del Telar',
    subtitle: 'Hilos andinos de algodón, alpaca y cabuya',
    accentHex: '#6D28D9',
    softBg: 'bg-violet-50',
    icon: 'loom',
    fragmentLabels: ['Borde A', 'Franja', 'Centro', 'Rombo', 'Flecos'],
  },
  {
    storyId: 'u4-volcanes-climas',
    unitId: 'u4',
    relicName: 'Insignia del Cotopaxi',
    subtitle: 'Sabiduría de cordilleras, ríos y prevención',
    accentHex: '#475569',
    softBg: 'bg-slate-50',
    icon: 'volcano',
    fragmentLabels: ['Falda', 'Ladera', 'Cráter', 'Nieve', 'Estrella'],
  },
  {
    storyId: 'u4-cuidado-areas',
    unitId: 'u4',
    relicName: 'Escudo del Visitante',
    subtitle: 'Seis reglas para sanar ecosistemas frágiles',
    accentHex: '#15803D',
    softBg: 'bg-emerald-50',
    icon: 'shield',
    fragmentLabels: ['Marco', 'Costa', 'Sierra', 'Selva', 'Pacto'],
  },
  // UNIDAD 5
  {
    storyId: 'u5-senorios',
    unitId: 'u5',
    relicName: 'Hacha-Moneda Manteña',
    subtitle: 'Comercio y alianzas de los señoríos étnicos',
    accentHex: '#B45309',
    softBg: 'bg-amber-50',
    icon: 'axe',
    fragmentLabels: ['Mango', 'Cuello', 'Hoja', 'Filo', 'Sello'],
  },
  {
    storyId: 'u5-diversidad-censo',
    unitId: 'u5',
    relicName: 'Máscara de Fiesta',
    subtitle: 'Identidad diversa y tradiciones de provincias',
    accentHex: '#C2410C',
    softBg: 'bg-orange-50',
    icon: 'mask',
    fragmentLabels: ['Frente', 'Mirada', 'Mejilla', 'Colores', 'Corona'],
  },
  {
    storyId: 'u5-calentamiento',
    unitId: 'u5',
    relicName: 'Esfera de Kioto',
    subtitle: 'Compromiso global contra el calentamiento',
    accentHex: '#0284C7',
    softBg: 'bg-sky-50',
    icon: 'globe',
    fragmentLabels: ['Polo N', 'Trópico', 'Océano', 'Aire', 'Halo'],
  },
  // UNIDAD 6
  {
    storyId: 'u6-imperio-inca',
    unitId: 'u6',
    relicName: 'Quipu del Chasqui',
    subtitle: 'Cuerdas con nudos del Cápac Ñan',
    accentHex: '#92400E',
    softBg: 'bg-amber-50',
    icon: 'quipu',
    fragmentLabels: ['Cuerda 1', 'Cuerda 2', 'Cuerda 3', 'Cuerda 4', 'Broche'],
  },
  {
    storyId: 'u6-crisis-incario',
    unitId: 'u6',
    relicName: 'Sol de Tomebamba',
    subtitle: 'Memoria del encuentro de dos mundos (1525–1533)',
    accentHex: '#CA8A04',
    softBg: 'bg-yellow-50',
    icon: 'sun',
    fragmentLabels: ['Rayo N', 'Rayo E', 'Rayo S', 'Rayo O', 'Núcleo'],
  },
  {
    storyId: 'u6-huellas-incas',
    unitId: 'u6',
    relicName: 'Sillar de Ingapirca',
    subtitle: 'Piedras pulidas sin argamasa de Caranqui a Cañar',
    accentHex: '#57534E',
    softBg: 'bg-stone-100',
    icon: 'stone',
    fragmentLabels: ['Base', 'Esquina', 'Muro', 'Arco', 'Dintel'],
  },
  {
    storyId: 'u6-poblaciones-movilidad',
    unitId: 'u6',
    relicName: 'Marimba de Libertad',
    subtitle: 'Raíces interculturales, raíces afro y montubias',
    accentHex: '#7C2D12',
    softBg: 'bg-orange-50',
    icon: 'marimba',
    fragmentLabels: ['Tecla 1', 'Tecla 2', 'Tecla 3', 'Marco', 'Resonancia'],
  },
  {
    storyId: 'u6-cambio-climatico-ec',
    unitId: 'u6',
    relicName: 'Emblema Verde 5.º',
    subtitle: 'Guardianes frente al cambio climático en Ecuador',
    accentHex: '#15803D',
    softBg: 'bg-emerald-50',
    icon: 'leaf',
    fragmentLabels: ['Glaciar', 'Bosque', 'Lluvia', 'Salud', 'Reciclaje'],
  },
];

export const FRAGMENTS_PER_SUBTOPIC = 5;
export const FRAGMENTS_PER_RELIC = 25;
export const TOTAL_FRAGMENTS_ALL_CHAPTERS = CHAPTER_RELICS.length * FRAGMENTS_PER_RELIC; // 450

export function getRelicByStoryId(storyId: string): RelicDefinition | undefined {
  return CHAPTER_RELICS.find((r) => r.storyId === storyId);
}

/** Maps a subtopic index (0..4) and earned score (0..5) to unique fragment indices (0..24). */
export function buildSubtopicFragmentIndices(sceneIndex: number, earnedCount: number): number[] {
  const safeScene = Math.max(0, Math.min(4, sceneIndex));
  const safeCount = Math.max(0, Math.min(FRAGMENTS_PER_SUBTOPIC, Math.round(earnedCount)));
  return Array.from({ length: safeCount }, (_, k) => safeScene * FRAGMENTS_PER_SUBTOPIC + k);
}

/** Returns how many fragments (0..5) belong to a specific subtopic (0..4). */
export function getSubtopicFragmentCount(fragments: number[], sceneIndex: number): number {
  const start = sceneIndex * FRAGMENTS_PER_SUBTOPIC;
  const end = start + FRAGMENTS_PER_SUBTOPIC;
  return fragments.filter((idx) => idx >= start && idx < end).length;
}

/** Creates an array [0, 1, ..., 24] representing a fully assembled 25-fragment relic. */
export function allTwentyFiveFragments(): number[] {
  return Array.from({ length: FRAGMENTS_PER_RELIC }, (_, i) => i);
}
