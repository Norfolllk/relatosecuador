export type AtlasEraId =
  | 'preceramico'
  | 'formativo'
  | 'integracion'
  | 'incario'
  | 'reciente'
  | 'actualidad';

export type AtlasMapScope = 'ecuador' | 'mundo';

export interface AtlasGeoMeta {
  era: AtlasEraId;
  sortYear: number;
  scope: AtlasMapScope;
  /** Exact real-world Longitude (WGS84 decimal degrees) */
  lon: number;
  /** Exact real-world Latitude (WGS84 decimal degrees) */
  lat: number;
  /** True when located in the Galápagos archipelago */
  isGalapagos?: boolean;
  /** Short geographic label */
  regionLabel: string;
}

export const ATLAS_ERAS: {
  id: AtlasEraId;
  label: string;
  range: string;
  accent: string;
  bg: string;
  border: string;
}[] = [
  {
    id: 'preceramico',
    label: 'Precerámico y orígenes',
    range: 'Antes de 3500 a. C.',
    accent: '#92400E',
    bg: '#FEF3C7',
    border: '#F59E0B',
  },
  {
    id: 'formativo',
    label: 'Período Formativo',
    range: '3500–300 a. C.',
    accent: '#9A3412',
    bg: '#FFEDD5',
    border: '#EA580C',
  },
  {
    id: 'integracion',
    label: 'Integración y Señoríos',
    range: '300 a. C.–1465 d. C.',
    accent: '#6B21A8',
    bg: '#F3E8FF',
    border: '#9333EA',
  },
  {
    id: 'incario',
    label: 'Imperio Inca y conquista',
    range: '1465–1553',
    accent: '#991B1B',
    bg: '#FEE2E2',
    border: '#DC2626',
  },
  {
    id: 'reciente',
    label: 'Hitos recientes y leyes',
    range: '1960–2011',
    accent: '#075985',
    bg: '#E0F2FE',
    border: '#0284C7',
  },
  {
    id: 'actualidad',
    label: 'Geografía y actualidad',
    range: 'Hoy',
    accent: '#065F46',
    bg: '#D1FAE5',
    border: '#059669',
  },
];

export const DEVELOPER_ATLAS_GEO: Record<string, AtlasGeoMeta> = {
  // === UNIDAD 3 · AGRICULTURA ===
  'u3-a-01': { era: 'preceramico', sortYear: -11000, scope: 'ecuador', lat: -0.255, lon: -78.320, regionLabel: 'El Inga, Pichincha' },
  'u3-a-02': { era: 'preceramico', sortYear: -7500, scope: 'ecuador', lat: -1.850, lon: -79.450, regionLabel: 'Cuenca del Guayas' },
  'u3-a-03': { era: 'formativo', sortYear: -3500, scope: 'ecuador', lat: -2.010, lon: -79.880, regionLabel: 'Guayas / Santa Elena' },
  'u3-a-04': { era: 'integracion', sortYear: 200, scope: 'ecuador', lat: -0.994, lon: -77.813, regionLabel: 'Tena, Napo (Conuco)' },
  'u3-a-04b': { era: 'integracion', sortYear: 220, scope: 'ecuador', lat: -0.330, lon: -78.440, regionLabel: 'Los Chillos (Milpa)' },
  'u3-a-05': { era: 'integracion', sortYear: 500, scope: 'ecuador', lat: -2.140, lon: -79.720, regionLabel: 'Camellones, Guayas' },
  'u3-a-05b': { era: 'integracion', sortYear: 520, scope: 'ecuador', lat: -2.201, lon: -78.847, regionLabel: 'Alausí, Chimborazo' },

  // === UNIDAD 3 · TRANSICIÓN ===
  'u3-t-01': { era: 'preceramico', sortYear: -6500, scope: 'ecuador', lat: -2.580, lon: -80.180, regionLabel: 'Golfo de Guayaquil' },
  'u3-t-02': { era: 'preceramico', sortYear: -9000, scope: 'ecuador', lat: -2.226, lon: -80.858, regionLabel: 'Las Vegas, Sta. Elena' },
  'u3-t-03': { era: 'formativo', sortYear: -3500, scope: 'ecuador', lat: -1.946, lon: -80.720, regionLabel: 'Valdivia, Sta. Elena' },
  'u3-t-04': { era: 'formativo', sortYear: -1800, scope: 'ecuador', lat: -1.487, lon: -80.768, regionLabel: 'Machalilla, Manabí' },
  'u3-t-05': { era: 'formativo', sortYear: -1000, scope: 'ecuador', lat: -1.800, lon: -79.530, regionLabel: 'Chorrera, Los Ríos' },
  'u3-t-06': { era: 'formativo', sortYear: -2200, scope: 'ecuador', lat: -1.663, lon: -78.654, regionLabel: 'Riobamba, Chimborazo' },
  'u3-t-07': { era: 'reciente', sortYear: 1974, scope: 'mundo', lat: 11.100, lon: 40.580, regionLabel: 'Hadar, Etiopía' },

  // === UNIDAD 3 · AMAZONÍA ===
  'u3-am-01': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -1.492, lon: -78.002, regionLabel: 'Puyo, Pastaza' },
  'u3-am-02a': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.465, lon: -76.985, regionLabel: 'Río Napo' },
  'u3-am-02b': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -1.900, lon: -77.450, regionLabel: 'Río Pastaza' },
  'u3-am-02c': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -2.980, lon: -77.950, regionLabel: 'Río Santiago' },
  'u3-am-03': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.916, lon: -77.810, regionLabel: 'Archidona, Napo' },
  'u3-am-04': { era: 'reciente', sortYear: 1995, scope: 'ecuador', lat: 0.088, lon: -76.883, regionLabel: 'Lago Agrio, Sucumbíos' },
  'u3-am-05': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -2.308, lon: -78.111, regionLabel: 'Macas, Morona Santiago' },

  // === UNIDAD 3 · GALÁPAGOS ===
  'u3-ga-01': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.583, lon: -90.350, isGalapagos: true, regionLabel: 'Santa Cruz, Galápagos' },
  'u3-ga-02a': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: 0.020, lon: -91.350, isGalapagos: true, regionLabel: 'Volcán Wolf, Isabela' },
  'u3-ga-02b': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.896, lon: -89.480, isGalapagos: true, regionLabel: 'El Junco, S. Cristóbal' },
  'u3-ga-03': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.654, lon: -90.405, isGalapagos: true, regionLabel: 'Santa Rosa, Sta. Cruz' },
  'u3-ga-04': { era: 'reciente', sortYear: 1998, scope: 'ecuador', lat: -0.902, lon: -89.609, isGalapagos: true, regionLabel: 'San Cristóbal (Ley 1998)' },
  'u3-ga-05': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.370, lon: -91.450, isGalapagos: true, regionLabel: 'Reserva Marina Galápagos' },

  // === UNIDAD 3 · ÁREAS PROTEGIDAS (SEPARADAS EXACTAMENTE) ===
  'u3-ar-01': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.176, lon: -78.485, regionLabel: 'SNAP (Quito)' },
  'u3-ar-02a': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.175, lon: -77.995, regionLabel: 'Cayambe-Coca' },
  'u3-ar-02b': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: 0.680, lon: -77.880, regionLabel: 'El Ángel, Carchi' },
  'u3-ar-03a': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.980, lon: -75.820, regionLabel: 'P. N. Yasuní' },
  'u3-ar-03b': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -2.830, lon: -79.220, regionLabel: 'P. N. Cajas, Azuay' },
  'u3-ar-03c': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.683, lon: -78.437, regionLabel: 'P. N. Cotopaxi' },
  'u3-ar-04': { era: 'preceramico', sortYear: -12000, scope: 'ecuador', lat: -3.884, lon: -80.083, regionLabel: 'Puyango (El Oro / Loja)' },
  'u3-ar-05a': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -3.172, lon: -80.433, regionLabel: 'Isla Santa Clara, El Oro' },
  'u3-ar-05b': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.463, lon: -78.480, regionLabel: 'Pasochoa, Pichincha' },
  'u3-ar-06': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -4.200, lon: -78.450, regionLabel: 'P. Binacional El Cóndor' },
  'u3-ar-07': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.742, lon: -90.303, isGalapagos: true, regionLabel: 'Estación Charles Darwin' },

  // === UNIDAD 4 · REAL ALTO Y VALDIVIA ===
  'u4-n-01': { era: 'formativo', sortYear: -3200, scope: 'ecuador', lat: -2.350, lon: -80.620, regionLabel: 'Chanduy, Sta. Elena' },
  'u4-n-02': { era: 'formativo', sortYear: -3000, scope: 'ecuador', lat: -2.180, lon: -81.080, regionLabel: 'Corrientes del Pacífico' },
  'u4-n-03': { era: 'formativo', sortYear: -3400, scope: 'ecuador', lat: -2.404, lon: -80.692, regionLabel: 'Real Alto (Chanduy)' },
  'u4-n-04': { era: 'formativo', sortYear: -2800, scope: 'ecuador', lat: -2.420, lon: -80.640, regionLabel: 'Valle de Chanduy' },
  'u4-n-05': { era: 'formativo', sortYear: -1900, scope: 'ecuador', lat: -1.557, lon: -80.812, regionLabel: 'Puerto López, Manabí' },

  // === UNIDAD 4 · CERÁMICA ===
  'u4-c-01': { era: 'formativo', sortYear: -2600, scope: 'ecuador', lat: -1.850, lon: -80.120, regionLabel: 'Talleres del Litoral' },
  'u4-c-02': { era: 'formativo', sortYear: -1500, scope: 'ecuador', lat: -1.594, lon: -80.844, regionLabel: 'Salango, Manabí' },
  'u4-c-03': { era: 'formativo', sortYear: -1200, scope: 'ecuador', lat: -0.111, lon: -78.497, regionLabel: 'Cotocollao, Quito' },
  'u4-c-04': { era: 'formativo', sortYear: -1400, scope: 'ecuador', lat: -2.556, lon: -78.938, regionLabel: 'Cerro Narrío, Cañar' },
  'u4-c-05': { era: 'formativo', sortYear: -1600, scope: 'ecuador', lat: -1.780, lon: -77.380, regionLabel: 'Pastaza (Cerámica)' },

  // === UNIDAD 4 · SOCIEDADES Y TEXTIL ===
  'u4-s-01': { era: 'formativo', sortYear: -900, scope: 'ecuador', lat: -1.250, lon: -79.480, regionLabel: 'Los Ríos / Guayas' },
  'u4-s-02': { era: 'formativo', sortYear: -1100, scope: 'ecuador', lat: -3.050, lon: -78.221, regionLabel: 'Cueva de los Tayos' },
  'u4-s-03a': { era: 'integracion', sortYear: 380, scope: 'ecuador', lat: -0.220, lon: -78.512, regionLabel: 'Quito, Pichincha' },
  'u4-s-03b': { era: 'integracion', sortYear: 400, scope: 'ecuador', lat: -0.960, lon: -78.698, regionLabel: 'La Victoria, Pujilí' },
  'u4-s-04': { era: 'integracion', sortYear: 600, scope: 'ecuador', lat: 0.234, lon: -78.262, regionLabel: 'Otavalo, Imbabura' },
  'u4-s-05': { era: 'integracion', sortYear: 250, scope: 'mundo', lat: -5.166, lon: -80.175, regionLabel: 'Vicús, Piura (Perú)' },

  // === UNIDAD 4 · VOLCANES Y CLIMAS ===
  'u4-v-01': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -1.469, lon: -78.817, regionLabel: 'Volcán Chimborazo' },
  'u4-v-02': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: 0.990, lon: -79.640, regionLabel: 'Río Esmeraldas' },
  'u4-v-03': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.955, lon: -80.712, regionLabel: 'Manta, Manabí (El Niño)' },
  'u4-v-04': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -1.400, lon: -78.425, regionLabel: 'Baños, Tungurahua' },

  // === UNIDAD 4 · CUIDADO ===
  'u4-cu-01': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -2.420, lon: -79.650, regionLabel: 'Manglares Churute' },
  'u4-cu-02': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -1.550, lon: -80.780, regionLabel: 'Senderos de Machalilla' },

  // === UNIDAD 5 · SEÑORÍOS ÉTNICOS ===
  'u5-se-01': { era: 'integracion', sortYear: 850, scope: 'ecuador', lat: -0.222, lon: -78.516, regionLabel: 'Tianguez de Quito' },
  'u5-se-02': { era: 'integracion', sortYear: 1050, scope: 'ecuador', lat: -1.050, lon: -80.430, regionLabel: 'Cerro Jaboncillo, Manabí' },
  'u5-se-03': { era: 'integracion', sortYear: 1150, scope: 'ecuador', lat: 0.056, lon: -78.303, regionLabel: 'Cochasquí, Pichincha' },
  'u5-se-04': { era: 'incario', sortYear: 1495, scope: 'ecuador', lat: 0.372, lon: -78.100, regionLabel: 'Yahuarcocha, Imbabura' },
  'u5-se-05a': { era: 'incario', sortYear: 1492, scope: 'mundo', lat: -25.300, lon: -57.580, regionLabel: 'Guaraníes (Paraguay)' },
  'u5-se-05b': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -1.200, lon: -76.500, regionLabel: 'Waorani, Amazonía' },

  // === UNIDAD 5 · DIVERSIDAD Y CALENTAMIENTO ===
  'u5-di-01': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.195, lon: -78.490, regionLabel: 'INEC, Quito' },
  'u5-di-02': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -3.993, lon: -79.204, regionLabel: 'Loja (regiones)' },
  'u5-ca-01': { era: 'actualidad', sortYear: 2024, scope: 'mundo', lat: 0.0, lon: -30.0, regionLabel: 'Escala planetaria' },
  'u5-ca-02': { era: 'reciente', sortYear: 1997, scope: 'mundo', lat: 35.011, lon: 135.768, regionLabel: 'Kioto, Japón' },

  // === UNIDAD 6 · IMPERIO INCA ===
  'u6-im-01': { era: 'incario', sortYear: 1465, scope: 'mundo', lat: -13.330, lon: -72.197, regionLabel: 'Moray, Cusco (Perú)' },
  'u6-im-02a': { era: 'integracion', sortYear: 700, scope: 'mundo', lat: -16.555, lon: -68.674, regionLabel: 'Tiahuanaco (Bolivia)' },
  'u6-im-02b': { era: 'integracion', sortYear: 750, scope: 'mundo', lat: -13.060, lon: -74.205, regionLabel: 'Huari, Ayacucho (Perú)' },
  'u6-im-03': { era: 'incario', sortYear: 1475, scope: 'mundo', lat: -13.532, lon: -71.967, regionLabel: 'Cusco (Perú)' },
  'u6-im-04': { era: 'incario', sortYear: 1485, scope: 'mundo', lat: -8.500, lon: -76.500, regionLabel: 'Chinchaysuyo (Andes)' },
  'u6-im-05': { era: 'incario', sortYear: 1490, scope: 'ecuador', lat: -2.288, lon: -78.774, regionLabel: 'Cápac Ñan (Achupallas)' },

  // === UNIDAD 6 · CRISIS DEL INCARIO ===
  'u6-cr-01': { era: 'incario', sortYear: 1500, scope: 'ecuador', lat: -2.905, lon: -79.000, regionLabel: 'Tomebamba, Cuenca' },
  'u6-cr-02': { era: 'incario', sortYear: 1505, scope: 'ecuador', lat: -3.620, lon: -79.236, regionLabel: 'Saraguro, Loja' },
  'u6-cr-03': { era: 'incario', sortYear: 1525, scope: 'ecuador', lat: -1.249, lon: -78.617, regionLabel: 'Ambato, Tungurahua' },
  'u6-cr-04': { era: 'incario', sortYear: 1533, scope: 'mundo', lat: -7.161, lon: -78.513, regionLabel: 'Cajamarca (Perú)' },

  // === UNIDAD 6 · HUELLAS INCAS ===
  'u6-hu-01': { era: 'reciente', sortYear: 1965, scope: 'ecuador', lat: -0.043, lon: -78.221, regionLabel: 'Quitoloma, Pichincha' },
  'u6-hu-02': { era: 'incario', sortYear: 1510, scope: 'ecuador', lat: 0.334, lon: -78.120, regionLabel: 'Caranqui, Imbabura' },
  'u6-hu-03': { era: 'incario', sortYear: 1502, scope: 'ecuador', lat: -0.708, lon: -78.591, regionLabel: 'S. Agustín de Callo' },
  'u6-hu-04': { era: 'incario', sortYear: 1508, scope: 'ecuador', lat: -2.548, lon: -78.875, regionLabel: 'Ingapirca, Cañar' },
  'u6-hu-05': { era: 'incario', sortYear: 1500, scope: 'mundo', lat: -32.653, lon: -70.011, regionLabel: 'Aconcagua (Argentina)' },

  // === UNIDAD 6 · POBLACIONES Y MOVILIDAD ===
  'u6-po-01': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -1.350, lon: -75.950, regionLabel: 'Orellana (Aislamiento)' },
  'u6-po-02': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -1.555, lon: -79.756, regionLabel: 'Vinces, Los Ríos' },
  'u6-po-03a': { era: 'incario', sortYear: 1553, scope: 'ecuador', lat: 0.960, lon: -79.654, regionLabel: 'Esmeraldas' },
  'u6-po-03b': { era: 'incario', sortYear: 1553, scope: 'ecuador', lat: 0.483, lon: -78.079, regionLabel: 'Valle del Chota' },
  'u6-po-04': { era: 'reciente', sortYear: 2000, scope: 'mundo', lat: 40.416, lon: -3.703, regionLabel: 'Madrid, España' },

  // === UNIDAD 6 · CAMBIO CLIMÁTICO ===
  'u6-cl-01': { era: 'reciente', sortYear: 2006, scope: 'ecuador', lat: -0.481, lon: -78.141, regionLabel: 'Volcán Antisana' },
  'u6-cl-02': { era: 'reciente', sortYear: 2011, scope: 'ecuador', lat: -3.988, lon: -79.359, regionLabel: 'Catamayo, Loja' },
  'u6-cl-03': { era: 'actualidad', sortYear: 2024, scope: 'ecuador', lat: -0.253, lon: -79.175, regionLabel: 'Santo Domingo' },
};
