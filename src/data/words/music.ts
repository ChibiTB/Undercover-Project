import type { WordPair } from '../../types/game';
import { p } from './helper';

export const musicPairs: WordPair[] = [
  p('musi-01', 'music', 'easy', ['Guitar', 'Violin'], ['Guitarra', 'Violín'], ['Guitare', 'Violon']),
  p('musi-02', 'music', 'hard', ['Piano', 'Organ'], ['Piano', 'Órgano'], ['Piano', 'Orgue']),
  p('musi-03', 'music', 'hard', ['Drums', 'Bongos'], ['Batería', 'Bongós'], ['Batterie', 'Bongos']),
  p('musi-04', 'music', 'hard', ['Opera', 'Musical'], ['Ópera', 'Musical'], ['Opéra', 'Comédie musicale']),
  p('musi-05', 'music', 'hard', ['Rock', 'Heavy metal'], ['Rock', 'Heavy metal'], ['Rock', 'Heavy metal']),
  p('musi-06', 'music', 'hard', ['Jazz', 'Blues'], ['Jazz', 'Blues'], ['Jazz', 'Blues']),
  p('musi-07', 'music', 'hard', ['Flute', 'Clarinet'], ['Flauta', 'Clarinete'], ['Flûte', 'Clarinette']),
  p('musi-08', 'music', 'easy', ['DJ', 'Conductor'], ['DJ', 'Director de orquesta'], ['DJ', "Chef d'orchestre"]),
  p('musi-09', 'music', 'easy', ['Karaoke', 'Concert'], ['Karaoke', 'Concierto'], ['Karaoké', 'Concert']),
  p('musi-10', 'music', 'hard', ['Trumpet', 'Saxophone'], ['Trompeta', 'Saxofón'], ['Trompette', 'Saxophone']),
  p('musi-11', 'music', 'easy', ['Choir', 'Band'], ['Coro', 'Banda'], ['Chorale', 'Groupe de musique']),
  p('musi-12', 'music', 'easy', ['Rap', 'Poetry'], ['Rap', 'Poesía'], ['Rap', 'Poésie']),
  p('musi-13', 'music', 'easy', ['Harp', 'Accordion'], ['Arpa', 'Acordeón'], ['Harpe', 'Accordéon']),
  p('musi-14', 'music', 'easy', ['Microphone', 'Speaker'], ['Micrófono', 'Altavoz'], ['Micro', 'Haut-parleur']),
];
