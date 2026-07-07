import type { WordPair } from '../../types/game';
import { p } from './helper';

export const sciencePairs: WordPair[] = [
  p('scie-01', 'science', 'hard', ['Sun', 'Star'], ['Sol', 'Estrella'], ['Soleil', 'Étoile']),
  p('scie-02', 'science', 'hard', ['Atom', 'Molecule'], ['Átomo', 'Molécula'], ['Atome', 'Molécule']),
  p('scie-03', 'science', 'hard', ['Comet', 'Asteroid'], ['Cometa', 'Asteroide'], ['Comète', 'Astéroïde']),
  p('scie-04', 'science', 'hard', ['Microscope', 'Telescope'], ['Microscopio', 'Telescopio'], ['Microscope', 'Télescope']),
  p('scie-05', 'science', 'hard', ['Gravity', 'Magnetism'], ['Gravedad', 'Magnetismo'], ['Gravité', 'Magnétisme']),
  p('scie-06', 'science', 'hard', ['Mars', 'Venus'], ['Marte', 'Venus'], ['Mars', 'Vénus']),
  p('scie-07', 'science', 'easy', ['Dinosaur', 'Mammoth'], ['Dinosaurio', 'Mamut'], ['Dinosaure', 'Mammouth']),
  p('scie-08', 'science', 'easy', ['Chemistry', 'Alchemy'], ['Química', 'Alquimia'], ['Chimie', 'Alchimie']),
  p('scie-09', 'science', 'easy', ['Black hole', 'Supernova'], ['Agujero negro', 'Supernova'], ['Trou noir', 'Supernova']),
  p('scie-10', 'science', 'hard', ['Vaccine', 'Antibiotic'], ['Vacuna', 'Antibiótico'], ['Vaccin', 'Antibiotique']),
  p('scie-11', 'science', 'hard', ['Solar eclipse', 'Lunar eclipse'], ['Eclipse solar', 'Eclipse lunar'], ['Éclipse solaire', 'Éclipse lunaire']),
  p('scie-12', 'science', 'easy', ['Laser', 'Flashlight'], ['Láser', 'Linterna'], ['Laser', 'Lampe de poche']),
  p('scie-13', 'science', 'hard', ['Cell', 'Bacteria'], ['Célula', 'Bacteria'], ['Cellule', 'Bactérie']),
  p('scie-14', 'science', 'hard', ['Thermometer', 'Barometer'], ['Termómetro', 'Barómetro'], ['Thermomètre', 'Baromètre']),
];
