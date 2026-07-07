import type { WordPair } from '../../types/game';
import { p } from './helper';

export const moviesPairs: WordPair[] = [
  p('movi-01', 'movies', 'hard', ['Horror movie', 'Thriller'], ['Película de terror', 'Thriller'], ["Film d'horreur", 'Thriller']),
  p('movi-02', 'movies', 'hard', ['Cartoon', 'Anime'], ['Dibujos animados', 'Anime'], ['Dessin animé', 'Animé japonais']),
  p('movi-03', 'movies', 'easy', ['Popcorn', 'Nachos'], ['Palomitas', 'Nachos'], ['Pop-corn', 'Nachos']),
  p('movi-04', 'movies', 'hard', ['Director', 'Producer'], ['Director de cine', 'Productor'], ['Réalisateur', 'Producteur']),
  p('movi-05', 'movies', 'easy', ['Trailer', 'Poster'], ['Tráiler', 'Póster'], ['Bande-annonce', 'Affiche']),
  p('movi-06', 'movies', 'hard', ['Oscar', 'Grammy'], ['Óscar', 'Grammy'], ['Oscar', 'Grammy']),
  p('movi-07', 'movies', 'hard', ['Sequel', 'Remake'], ['Secuela', 'Remake'], ['Suite', 'Remake']),
  p('movi-08', 'movies', 'easy', ['Documentary', 'Reality show'], ['Documental', 'Reality'], ['Documentaire', 'Télé-réalité']),
  p('movi-09', 'movies', 'easy', ['Villain', 'Hero'], ['Villano', 'Héroe'], ['Méchant', 'Héros']),
  p('movi-10', 'movies', 'easy', ['Stuntman', 'Bodyguard'], ['Doble de acción', 'Guardaespaldas'], ['Cascadeur', 'Garde du corps']),
  p('movi-11', 'movies', 'easy', ['James Bond', 'Sherlock Holmes'], ['James Bond', 'Sherlock Holmes'], ['James Bond', 'Sherlock Holmes']),
  p('movi-12', 'movies', 'hard', ['Titanic', 'Avatar'], ['Titanic', 'Avatar'], ['Titanic', 'Avatar']),
  p('movi-13', 'movies', 'hard', ['Pixar', 'DreamWorks'], ['Pixar', 'DreamWorks'], ['Pixar', 'DreamWorks']),
  p('movi-14', 'movies', 'hard', ['Cinema', 'Theater'], ['Cine', 'Teatro'], ['Cinéma', 'Théâtre']),
];
