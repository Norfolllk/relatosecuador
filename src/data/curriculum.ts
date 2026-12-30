import { TopicStory, UnitOverview } from '../types/curriculum';
import { UNIT3_STORIES } from './storiesUnit3';
import { UNIT4_STORIES } from './storiesUnit4';
import { UNIT5_STORIES } from './storiesUnit5';
import { UNIT6_STORIES } from './storiesUnit6';

export const UNITS: UnitOverview[] = [
  {
    id: 'u3',
    number: 3,
    title: 'Ecuador precolombino',
    pages: 'Págs. 60–81',
    description:
      'El nacimiento de la agricultura, el maíz y los cuatro sistemas de cultivo, junto a la riqueza natural de la Amazonía, Galápagos y las áreas protegidas.',
    coverImage: '/src/assets/images/story_ecuador_agricultura_1797459649396.jpg',
    keyFocus: ['Agricultura y maíz', 'Región Amazónica', 'Región Insular', 'Áreas protegidas'],
  },
  {
    id: 'u4',
    number: 4,
    title: 'Conociendo mi país',
    pages: 'Págs. 82–101',
    description:
      'Del nomadismo al sedentarismo en Valdivia, la magia de la cerámica y los textiles, la geografía volcánica de los Andes y los planes de prevención.',
    coverImage: '/src/assets/images/story_volcanes_ceramica_1797459651396.jpg',
    keyFocus: ['Valdivia y trueque', 'Culturas cerámicas', 'Volcanes y climas', 'Plan de emergencia'],
  },
  {
    id: 'u5',
    number: 5,
    title: 'Una nueva historia',
    pages: 'Págs. 102–123',
    description:
      'La vida en los señoríos étnicos y confederaciones, la diversidad de nuestra población según el INEC y cómo frenar el calentamiento global.',
    coverImage: '/src/assets/images/story_senorios_diversidad_1797459649370.jpg',
    keyFocus: ['Señoríos étnicos', 'Censo y tradiciones', 'Calentamiento global', 'Soluciones NRDC'],
  },
  {
    id: 'u6',
    number: 6,
    title: 'El Ecuador de las conquistas',
    pages: 'Págs. 124–153',
    description:
      'El Imperio inca y el Cápac Ñan, Atahualpa y Huáscar, los vestigios de Ingapirca, nuestra identidad intercultural y el cuidado climático del Ecuador.',
    coverImage: '/src/assets/images/story_incas_ingapirca_1797459649492.jpg',
    keyFocus: ['Tahuantinsuyo', 'Atahualpa e Ingapirca', 'Interculturalidad', 'Cambio climático'],
  },
];

export const ALL_STORIES: TopicStory[] = [
  ...UNIT3_STORIES,
  ...UNIT4_STORIES,
  ...UNIT5_STORIES,
  ...UNIT6_STORIES,
];

export const SECTION_LABELS: Record<'historia' | 'espacio' | 'convivencia', string> = {
  historia: 'Historia e identidad',
  espacio: 'Los seres humanos en el espacio',
  convivencia: 'La convivencia',
};
