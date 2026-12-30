import { DiagramType } from '../types/curriculum';

export interface DiagramRegionRect {
  /** Percentage coordinates relative to the 100×100 SVG viewBox overlay on the 16:9 image. */
  x: number;
  y: number;
  w: number;
  h: number;
  shape?: 'rect' | 'ellipse';
}

export interface DiagramHighlightGroup {
  label: string;
  regions: DiagramRegionRect[];
}

/**
 * Pixel-verified spotlight coordinates for every interactive diagram plate
 * so selecting any option highlights the exact matching region of the artwork.
 */
export const DIAGRAM_HIGHLIGHTS: Partial<Record<DiagramType, DiagramHighlightGroup[]>> = {
  'cultivos-americanos': [
    { label: 'Conuco', regions: [{ x: 1, y: 1, w: 49, h: 49 }] },
    { label: 'Milpa', regions: [{ x: 50, y: 1, w: 49, h: 49 }] },
    { label: 'Canales camellones', regions: [{ x: 1, y: 50, w: 49, h: 49 }] },
    { label: 'Terrazas', regions: [{ x: 50, y: 50, w: 49, h: 49 }] },
  ],
  'culturas-tempranas': [
    { label: 'Las Vegas', regions: [{ x: 3, y: 15, w: 23, h: 68 }] },
    { label: 'Valdivia', regions: [{ x: 26, y: 12, w: 24, h: 71 }] },
    { label: 'Machalilla', regions: [{ x: 50, y: 14, w: 23, h: 69 }] },
    { label: 'Chorrera', regions: [{ x: 73, y: 12, w: 24, h: 71 }] },
  ],
  'amazonia-rios': [
    { label: 'Sistema del río Napo', regions: [{ x: 22, y: 8, w: 66, h: 28 }] },
    { label: 'Sistema del río Pastaza', regions: [{ x: 21, y: 34, w: 72, h: 31 }] },
    { label: 'Sistema del río Santiago', regions: [{ x: 27, y: 63, w: 65, h: 30 }] },
  ],
  'galapagos-islas': [
    { label: 'Isla Isabela', regions: [{ x: 19, y: 19, w: 25, h: 59 }] },
    { label: 'Isla Santa Cruz', regions: [{ x: 47, y: 45, w: 14, h: 24 }] },
    { label: 'Isla Fernandina', regions: [{ x: 17, y: 38, w: 11, h: 20 }] },
    { label: 'Isla San Cristóbal', regions: [{ x: 69, y: 49, w: 15, h: 22 }] },
  ],
  'areas-protegidas': [
    { label: 'Reserva ecológica', regions: [{ x: 2, y: 10, w: 22, h: 78 }] },
    { label: 'Bosque protector', regions: [{ x: 36, y: 18, w: 21, h: 69 }] },
    { label: 'Bosque petrificado', regions: [{ x: 20, y: 32, w: 18, h: 55 }] },
    { label: 'Refugio de vida silvestre', regions: [{ x: 48, y: 36, w: 20, h: 53 }] },
    { label: 'Parque binacional', regions: [{ x: 74, y: 8, w: 24, h: 42 }] },
    { label: 'Estación científica', regions: [{ x: 66, y: 44, w: 28, h: 42 }] },
  ],
  'sedentarismo-trueque': [
    { label: 'Cultivo de maíz', regions: [{ x: 18, y: 2, w: 33, h: 47, shape: 'ellipse' }] },
    { label: 'Pozos subterráneos', regions: [{ x: 63, y: 2, w: 32, h: 47, shape: 'ellipse' }] },
    { label: 'Aldea y plaza central', regions: [{ x: 54, y: 49, w: 32, h: 49, shape: 'ellipse' }] },
    { label: 'Trueque interregional', regions: [{ x: 8, y: 49, w: 33, h: 49, shape: 'ellipse' }] },
  ],
  'ceramica-regiones': [
    { label: 'Costa: Valdivia', regions: [{ x: 4, y: 6, w: 31, h: 36 }] },
    { label: 'Costa: Machalilla y Chorrera', regions: [{ x: 4, y: 36, w: 31, h: 58 }] },
    { label: 'Sierra: Cotocollao y Cerro Narrío', regions: [{ x: 37, y: 12, w: 25, h: 82 }] },
    { label: 'Amazonía: Pastaza', regions: [{ x: 65, y: 20, w: 31, h: 70 }] },
  ],
  'sociedades-textil': [
    { label: 'Fibras vegetales', regions: [{ x: 3, y: 10, w: 21, h: 80 }] },
    { label: 'Fibras animales', regions: [{ x: 27, y: 10, w: 21, h: 80 }] },
    { label: 'Técnica artesanal', regions: [{ x: 51, y: 10, w: 22, h: 80 }] },
    { label: 'Textiles modernos', regions: [{ x: 75, y: 10, w: 22, h: 80 }] },
  ],
  'volcanes-pisos': [
    { label: 'Chimborazo', regions: [{ x: 4, y: 9, w: 26, h: 36 }] },
    { label: 'Cotopaxi', regions: [{ x: 22, y: 18, w: 26, h: 34 }] },
    { label: 'Cayambe', regions: [{ x: 42, y: 19, w: 16, h: 26 }] },
    { label: 'Antisana', regions: [{ x: 53, y: 21, w: 18, h: 29 }] },
    { label: 'Tungurahua', regions: [{ x: 64, y: 28, w: 18, h: 28 }] },
    { label: 'Pichincha', regions: [{ x: 77, y: 31, w: 15, h: 28 }] },
  ],
  'mochila-emergencia': [
    { label: 'Agua y víveres', regions: [{ x: 5, y: 4, w: 30, h: 30 }] },
    { label: 'Botiquín', regions: [{ x: 65, y: 4, w: 30, h: 30 }] },
    { label: 'Mascarilla y gafas', regions: [{ x: 65, y: 35, w: 30, h: 30 }] },
    { label: 'Linterna y radio', regions: [{ x: 65, y: 66, w: 30, h: 30 }] },
    { label: 'Ropa abrigada', regions: [{ x: 5, y: 66, w: 30, h: 30 }] },
    { label: 'Documentos y mascotas', regions: [{ x: 5, y: 35, w: 30, h: 30 }] },
  ],
  'efecto-invernadero': [
    { label: 'Efecto invernadero natural', regions: [{ x: 2, y: 3, w: 46, h: 92 }] },
    { label: 'Calentamiento global', regions: [{ x: 52, y: 3, w: 46, h: 92 }] },
  ],
  'senorios-estructura': [
    { label: 'Cacique mayor', regions: [{ x: 37, y: 4, w: 29, h: 32 }] },
    { label: 'Jefes de ayllu y hatun runa', regions: [{ x: 18, y: 55, w: 44, h: 36 }] },
    { label: 'Camayuj y Mindalaes', regions: [{ x: 50, y: 34, w: 25, h: 22 }] },
    { label: 'Confederaciones y tianguez', regions: [{ x: 62, y: 52, w: 34, h: 39 }] },
  ],
  'tahuantinsuyo-suyos': [
    { label: 'Chinchaysuyo', regions: [{ x: 5, y: 8, w: 42, h: 42 }] },
    { label: 'Antisuyo', regions: [{ x: 53, y: 8, w: 42, h: 42 }] },
    { label: 'Contisuyo', regions: [{ x: 5, y: 50, w: 42, h: 42 }] },
    { label: 'Collasuyo', regions: [{ x: 53, y: 50, w: 42, h: 42 }] },
  ],
  'crisis-incario': [
    { label: 'Regalos y alianzas', regions: [{ x: 3, y: 28, w: 23, h: 44, shape: 'ellipse' }] },
    { label: 'Tambos y Mitmaj', regions: [{ x: 27, y: 28, w: 23, h: 44, shape: 'ellipse' }] },
    { label: 'Guerra civil', regions: [{ x: 51, y: 28, w: 22, h: 44, shape: 'ellipse' }] },
    { label: 'Cajamarca', regions: [{ x: 75, y: 28, w: 22, h: 44, shape: 'ellipse' }] },
  ],
  'huellas-ingapirca': [
    { label: 'Caranqui', regions: [{ x: 6, y: 12, w: 34, h: 28 }] },
    { label: 'San Agustín de Callo', regions: [{ x: 45, y: 29, w: 23, h: 22 }] },
    { label: 'Tomebamba', regions: [{ x: 66, y: 69, w: 28, h: 26 }] },
    { label: 'Ingapirca', regions: [{ x: 47, y: 49, w: 25, h: 25 }] },
  ],
  'movilidad-pueblos': [
    { label: 'Nacionalidades indígenas', regions: [{ x: 2, y: 2, w: 40, h: 45 }] },
    {
      label: 'Afroecuatorianos y Montubios',
      regions: [
        { x: 2, y: 52, w: 42, h: 46 },
        { x: 58, y: 2, w: 40, h: 45 },
      ],
    },
    { label: 'Migración y remesas', regions: [{ x: 58, y: 52, w: 40, h: 46 }] },
    { label: 'Interculturalidad', regions: [{ x: 35, y: 19, w: 30, h: 58, shape: 'ellipse' }] },
  ],
  'ecuador-clima': [
    { label: 'Retroceso de glaciares', regions: [{ x: 3, y: 5, w: 47, h: 45 }] },
    { label: 'Temperatura y lluvias', regions: [{ x: 50, y: 5, w: 47, h: 45 }] },
    { label: 'Salud y agricultura', regions: [{ x: 3, y: 50, w: 47, h: 45 }] },
    { label: 'Acciones ciudadanas', regions: [{ x: 50, y: 50, w: 47, h: 45 }] },
  ],
};
