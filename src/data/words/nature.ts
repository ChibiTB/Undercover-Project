import type { WordPair } from '../../types/game';
import { p } from './helper';

export const naturePairs: WordPair[] = [
  p('natu-01', 'nature', 'easy', ['Rain', 'Snow'], ['Lluvia', 'Nieve'], ['Pluie', 'Neige']),
  p('natu-02', 'nature', 'hard', ['Thunder', 'Lightning'], ['Trueno', 'Relámpago'], ['Tonnerre', 'Éclair']),
  p('natu-03', 'nature', 'easy', ['River', 'Lake'], ['Río', 'Lago'], ['Rivière', 'Lac']),
  p('natu-04', 'nature', 'hard', ['Mountain', 'Volcano'], ['Montaña', 'Volcán'], ['Montagne', 'Volcan']),
  p('natu-05', 'nature', 'hard', ['Forest', 'Jungle'], ['Bosque', 'Selva'], ['Forêt', 'Jungle']),
  p('natu-06', 'nature', 'easy', ['Beach', 'Desert'], ['Playa', 'Desierto'], ['Plage', 'Désert']),
  p('natu-07', 'nature', 'hard', ['Cloud', 'Fog'], ['Nube', 'Niebla'], ['Nuage', 'Brouillard']),
  p('natu-08', 'nature', 'easy', ['Earthquake', 'Tsunami'], ['Terremoto', 'Tsunami'], ['Séisme', 'Tsunami']),
  p('natu-09', 'nature', 'hard', ['Waterfall', 'Geyser'], ['Cascada', 'Géiser'], ['Cascade', 'Geyser']),
  p('natu-10', 'nature', 'hard', ['Island', 'Peninsula'], ['Isla', 'Península'], ['Île', 'Péninsule']),
  p('natu-11', 'nature', 'easy', ['Cactus', 'Palm tree'], ['Cactus', 'Palmera'], ['Cactus', 'Palmier']),
  p('natu-12', 'nature', 'hard', ['Rose', 'Tulip'], ['Rosa', 'Tulipán'], ['Rose', 'Tulipe']),
  p('natu-13', 'nature', 'hard', ['Oak', 'Pine'], ['Roble', 'Pino'], ['Chêne', 'Pin']),
  p('natu-14', 'nature', 'easy', ['Rainbow', 'Aurora'], ['Arcoíris', 'Aurora boreal'], ['Arc-en-ciel', 'Aurore boréale']),
];
