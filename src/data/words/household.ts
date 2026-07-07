import type { WordPair } from '../../types/game';
import { p } from './helper';

export const householdPairs: WordPair[] = [
  p('home-01', 'household', 'hard', ['Fork', 'Spoon'], ['Tenedor', 'Cuchara'], ['Fourchette', 'Cuillère']),
  p('home-02', 'household', 'hard', ['Sofa', 'Armchair'], ['Sofá', 'Sillón'], ['Canapé', 'Fauteuil']),
  p('home-03', 'household', 'hard', ['Blanket', 'Duvet'], ['Manta', 'Edredón'], ['Couverture', 'Couette']),
  p('home-04', 'household', 'easy', ['Lamp', 'Candle'], ['Lámpara', 'Vela'], ['Lampe', 'Bougie']),
  p('home-05', 'household', 'easy', ['Mirror', 'Window'], ['Espejo', 'Ventana'], ['Miroir', 'Fenêtre']),
  p('home-06', 'household', 'hard', ['Vacuum cleaner', 'Broom'], ['Aspiradora', 'Escoba'], ['Aspirateur', 'Balai']),
  p('home-07', 'household', 'hard', ['Fridge', 'Freezer'], ['Nevera', 'Congelador'], ['Réfrigérateur', 'Congélateur']),
  p('home-08', 'household', 'hard', ['Pillow', 'Cushion'], ['Almohada', 'Cojín'], ['Oreiller', 'Coussin']),
  p('home-09', 'household', 'hard', ['Curtain', 'Blind'], ['Cortina', 'Persiana'], ['Rideau', 'Store']),
  p('home-10', 'household', 'hard', ['Kettle', 'Teapot'], ['Hervidor', 'Tetera'], ['Bouilloire', 'Théière']),
  p('home-11', 'household', 'easy', ['Ladder', 'Stool'], ['Escalera', 'Taburete'], ['Échelle', 'Tabouret']),
  p('home-12', 'household', 'easy', ['Toothbrush', 'Hairbrush'], ['Cepillo de dientes', 'Cepillo de pelo'], ['Brosse à dents', 'Brosse à cheveux']),
  p('home-13', 'household', 'hard', ['Washing machine', 'Dishwasher'], ['Lavadora', 'Lavavajillas'], ['Machine à laver', 'Lave-vaisselle']),
  p('home-14', 'household', 'easy', ['Clock', 'Calendar'], ['Reloj', 'Calendario'], ['Horloge', 'Calendrier']),
];
