
import { Exercise, SoundCard } from './types';

export const ARTICULATION_EXERCISES: Exercise[] = [
  {
    id: '1',
    title: 'Улыбочка',
    description: 'Растяни губы в широкой улыбке, не показывая зубы.',
    imageUrl: 'https://picsum.photos/seed/smile/400/300'
  },
  {
    id: '2',
    title: 'Трубочка',
    description: 'Вытяни губы вперед длинной трубочкой.',
    imageUrl: 'https://picsum.photos/seed/tube/400/300'
  },
  {
    id: '3',
    title: 'Лошадка',
    description: 'Пощелкай языком, как копытцами скачущей лошадки.',
    imageUrl: 'https://picsum.photos/seed/horse/400/300'
  },
  {
    id: '4',
    title: 'Качели',
    description: 'Поднимай и опускай кончик языка за верхние и нижние зубы.',
    imageUrl: 'https://picsum.photos/seed/swing/400/300'
  }
];

export const SOUND_CARDS: SoundCard[] = [
  { sound: 'Р', words: ['Рыба', 'Ракета', 'Радуга', 'Робот'], color: 'bg-red-400' },
  { sound: 'Л', words: ['Лампа', 'Лодка', 'Лимон', 'Лес'], color: 'bg-yellow-400' },
  { sound: 'Ш', words: ['Шапка', 'Шкаф', 'Шмель', 'Шоколад'], color: 'bg-blue-400' },
  { sound: 'С', words: ['Солнце', 'Слон', 'Самолёт', 'Сыр'], color: 'bg-green-400' }
];
