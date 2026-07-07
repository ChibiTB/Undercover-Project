import type { WordPair } from '../../types/game';
import { p } from './helper';

export const technologyPairs: WordPair[] = [
  p('tech-01', 'technology', 'easy', ['Laptop', 'Tablet'], ['Portátil', 'Tableta'], ['Ordinateur portable', 'Tablette']),
  p('tech-02', 'technology', 'easy', ['Email', 'Text message'], ['Correo electrónico', 'Mensaje de texto'], ['E-mail', 'SMS']),
  p('tech-03', 'technology', 'easy', ['Robot', 'Drone'], ['Robot', 'Dron'], ['Robot', 'Drone']),
  p('tech-04', 'technology', 'hard', ['WiFi', 'Bluetooth'], ['Wifi', 'Bluetooth'], ['WiFi', 'Bluetooth']),
  p('tech-05', 'technology', 'easy', ['Keyboard', 'Mouse'], ['Teclado', 'Ratón'], ['Clavier', 'Souris']),
  p('tech-06', 'technology', 'hard', ['Smartphone', 'Smartwatch'], ['Teléfono inteligente', 'Reloj inteligente'], ['Smartphone', 'Montre connectée']),
  p('tech-07', 'technology', 'hard', ['Headphones', 'Earbuds'], ['Cascos', 'Auriculares'], ['Casque audio', 'Écouteurs']),
  p('tech-08', 'technology', 'hard', ['Printer', 'Scanner'], ['Impresora', 'Escáner'], ['Imprimante', 'Scanner']),
  p('tech-09', 'technology', 'hard', ['USB drive', 'Hard drive'], ['Memoria USB', 'Disco duro'], ['Clé USB', 'Disque dur']),
  p('tech-10', 'technology', 'easy', ['Website', 'App'], ['Sitio web', 'Aplicación'], ['Site web', 'Application']),
  p('tech-11', 'technology', 'hard', ['Camera', 'Webcam'], ['Cámara', 'Webcam'], ['Appareil photo', 'Webcam']),
  p('tech-12', 'technology', 'hard', ['Password', 'PIN code'], ['Contraseña', 'Código PIN'], ['Mot de passe', 'Code PIN']),
  p('tech-13', 'technology', 'easy', ['Charger', 'Battery'], ['Cargador', 'Batería'], ['Chargeur', 'Batterie']),
  p('tech-14', 'technology', 'easy', ['Radio', 'Podcast'], ['Radio', 'Pódcast'], ['Radio', 'Podcast']),
];
