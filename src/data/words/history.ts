import type { WordPair } from '../../types/game';
import { p } from './helper';

export const historyPairs: WordPair[] = [
  p('hist-01', 'history', 'easy', ['Pyramid', 'Colosseum'], ['Pirámide', 'Coliseo'], ['Pyramide', 'Colisée']),
  p('hist-02', 'history', 'easy', ['Knight', 'Samurai'], ['Caballero', 'Samurái'], ['Chevalier', 'Samouraï']),
  p('hist-03', 'history', 'hard', ['Viking', 'Pirate'], ['Vikingo', 'Pirata'], ['Viking', 'Pirate']),
  p('hist-04', 'history', 'hard', ['Pharaoh', 'Emperor'], ['Faraón', 'Emperador'], ['Pharaon', 'Empereur']),
  p('hist-05', 'history', 'hard', ['Castle', 'Palace'], ['Castillo', 'Palacio'], ['Château', 'Palais']),
  p('hist-06', 'history', 'hard', ['Napoleon', 'Julius Caesar'], ['Napoleón', 'Julio César'], ['Napoléon', 'Jules César']),
  p('hist-07', 'history', 'hard', ['Cleopatra', 'Nefertiti'], ['Cleopatra', 'Nefertiti'], ['Cléopâtre', 'Néfertiti']),
  p('hist-08', 'history', 'hard', ['Sword', 'Spear'], ['Espada', 'Lanza'], ['Épée', 'Lance']),
  p('hist-09', 'history', 'hard', ['Gladiator', 'Spartan'], ['Gladiador', 'Espartano'], ['Gladiateur', 'Spartiate']),
  p('hist-10', 'history', 'easy', ['Middle Ages', 'Renaissance'], ['Edad Media', 'Renacimiento'], ['Moyen Âge', 'Renaissance']),
  p('hist-11', 'history', 'hard', ['Christopher Columbus', 'Marco Polo'], ['Cristóbal Colón', 'Marco Polo'], ['Christophe Colomb', 'Marco Polo']),
  p('hist-12', 'history', 'easy', ['Mummy', 'Fossil'], ['Momia', 'Fósil'], ['Momie', 'Fossile']),
  p('hist-13', 'history', 'hard', ['Telegraph', 'Typewriter'], ['Telégrafo', 'Máquina de escribir'], ['Télégraphe', 'Machine à écrire']),
  p('hist-14', 'history', 'hard', ['Crown', 'Throne'], ['Corona', 'Trono'], ['Couronne', 'Trône']),
];
