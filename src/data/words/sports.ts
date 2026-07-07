import type { WordPair } from '../../types/game';
import { p } from './helper';

export const sportsPairs: WordPair[] = [
  p('spor-01', 'sports', 'easy', ['Football', 'Rugby'], ['Fútbol', 'Rugby'], ['Football', 'Rugby']),
  p('spor-02', 'sports', 'hard', ['Tennis', 'Badminton'], ['Tenis', 'Bádminton'], ['Tennis', 'Badminton']),
  p('spor-03', 'sports', 'easy', ['Boxing', 'Wrestling'], ['Boxeo', 'Lucha libre'], ['Boxe', 'Lutte']),
  p('spor-04', 'sports', 'easy', ['Marathon', 'Sprint'], ['Maratón', 'Esprint'], ['Marathon', 'Sprint']),
  p('spor-05', 'sports', 'hard', ['Skiing', 'Snowboarding'], ['Esquí', 'Snowboard'], ['Ski', 'Snowboard']),
  p('spor-06', 'sports', 'easy', ['Basketball', 'Volleyball'], ['Baloncesto', 'Voleibol'], ['Basketball', 'Volleyball']),
  p('spor-07', 'sports', 'hard', ['Baseball', 'Cricket'], ['Béisbol', 'Críquet'], ['Baseball', 'Cricket']),
  p('spor-08', 'sports', 'hard', ['Karate', 'Judo'], ['Kárate', 'Judo'], ['Karaté', 'Judo']),
  p('spor-09', 'sports', 'hard', ['Surfing', 'Windsurfing'], ['Surf', 'Windsurf'], ['Surf', 'Planche à voile']),
  p('spor-10', 'sports', 'easy', ['Swimming', 'Diving'], ['Natación', 'Buceo'], ['Natation', 'Plongée']),
  p('spor-11', 'sports', 'hard', ['Chess', 'Checkers'], ['Ajedrez', 'Damas'], ['Échecs', 'Dames']),
  p('spor-12', 'sports', 'easy', ['Cycling', 'Skateboarding'], ['Ciclismo', 'Skate'], ['Cyclisme', 'Skateboard']),
  p('spor-13', 'sports', 'easy', ['Archery', 'Darts'], ['Tiro con arco', 'Dardos'], ["Tir à l'arc", 'Fléchettes']),
  p('spor-14', 'sports', 'hard', ['Yoga', 'Pilates'], ['Yoga', 'Pilates'], ['Yoga', 'Pilates']),
];
