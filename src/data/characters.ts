import { CharacterId, CharacterProfile } from '../types/curriculum';

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  amaru: {
    id: 'amaru',
    name: 'Amaru',
    role: 'Explorador de Raíces Antiguas',
    specialty: 'Agricultura, Valdivia, cerámica y señoríos étnicos',
    greeting:
      '¡Hola! Soy Amaru. Viajo por los pueblos antiguos del Ecuador para contarte cómo descubrieron la agricultura, la cerámica y el comercio.',
    accentHex: '#B45309',
    bgTint: '#FEF3C7',
  },
  sisa: {
    id: 'sisa',
    name: 'Sisa',
    role: 'Guardiana de Culturas y Naturaleza',
    specialty: 'Amazonía, Galápagos, diversidad ecuatoriana y áreas protegidas',
    greeting:
      '¡Bienvenidos! Soy Sisa. Te ayudaré a conocer la riqueza de nuestras regiones, pueblos, fiestas y tesoros naturales.',
    accentHex: '#047857',
    bgTint: '#D1FAE5',
  },
  inti: {
    id: 'inti',
    name: 'Inti',
    role: 'Chasqui y Guía Andino',
    specialty: 'Imperio inca, Cápac Ñan, Ingapirca, volcanes y prevención',
    greeting:
      '¡Saludos, viajero! Soy Inti. Corro por los caminos de piedra para explicarte cómo vivían los incas y cómo cuidarnos cerca de los volcanes.',
    accentHex: '#C2410C',
    bgTint: '#FFEDD5',
  },
  killa: {
    id: 'killa',
    name: 'Killa',
    role: 'Científica del Clima y el Agua',
    specialty: 'Ríos, pisos climáticos, efecto invernadero y cambio climático',
    greeting:
      '¡Hola! Soy Killa. Observo las nubes, los glaciares y los ríos para explicar de forma sencilla cómo funciona el clima y cómo cuidar el planeta.',
    accentHex: '#0369A1',
    bgTint: '#E0F2FE',
  },
};

export const CHARACTER_LIST: CharacterProfile[] = Object.values(CHARACTERS);
