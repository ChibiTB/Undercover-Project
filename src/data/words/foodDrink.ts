import type { WordPair } from '../../types/game';
import { p } from './helper';

export const foodDrinkPairs: WordPair[] = [
  p('food-01', 'foodDrink', 'hard', ['Espresso', 'Cappuccino'], ['Espresso', 'Capuchino'], ['Expresso', 'Cappuccino']),
  p('food-02', 'foodDrink', 'easy', ['Pizza', 'Lasagna'], ['Pizza', 'Lasaña'], ['Pizza', 'Lasagnes']),
  p('food-03', 'foodDrink', 'hard', ['Butter', 'Margarine'], ['Mantequilla', 'Margarina'], ['Beurre', 'Margarine']),
  p('food-04', 'foodDrink', 'hard', ['Sushi', 'Sashimi'], ['Sushi', 'Sashimi'], ['Sushi', 'Sashimi']),
  p('food-05', 'foodDrink', 'easy', ['Ketchup', 'Mustard'], ['Kétchup', 'Mostaza'], ['Ketchup', 'Moutarde']),
  p('food-06', 'foodDrink', 'easy', ['Croissant', 'Baguette'], ['Cruasán', 'Baguette'], ['Croissant', 'Baguette']),
  p('food-07', 'foodDrink', 'hard', ['Honey', 'Maple syrup'], ['Miel', 'Sirope de arce'], ['Miel', "Sirop d'érable"]),
  p('food-08', 'foodDrink', 'easy', ['Beer', 'Wine'], ['Cerveza', 'Vino'], ['Bière', 'Vin']),
  p('food-09', 'foodDrink', 'hard', ['Cupcake', 'Muffin'], ['Cupcake', 'Muffin'], ['Cupcake', 'Muffin']),
  p('food-10', 'foodDrink', 'hard', ['Taco', 'Burrito'], ['Taco', 'Burrito'], ['Taco', 'Burrito']),
  p('food-11', 'foodDrink', 'hard', ['Soup', 'Stew'], ['Sopa', 'Estofado'], ['Soupe', 'Ragoût']),
  p('food-12', 'foodDrink', 'easy', ['Coffee', 'Tea'], ['Café', 'Té'], ['Café', 'Thé']),
  p('food-13', 'foodDrink', 'hard', ['Jam', 'Jelly'], ['Mermelada', 'Jalea'], ['Confiture', 'Gelée']),
  p('food-14', 'foodDrink', 'hard', ['Pancake', 'Waffle'], ['Panqueque', 'Gofre'], ['Crêpe', 'Gaufre']),
];
