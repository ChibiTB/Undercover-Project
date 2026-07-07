import type { WordPair } from '../../types/game';
import { p } from './helper';

export const jobsPairs: WordPair[] = [
  p('jobs-01', 'jobs', 'hard', ['Doctor', 'Nurse'], ['Médico', 'Enfermero'], ['Médecin', 'Infirmier']),
  p('jobs-02', 'jobs', 'hard', ['Pilot', 'Flight attendant'], ['Piloto', 'Auxiliar de vuelo'], ['Pilote', "Hôtesse de l'air"]),
  p('jobs-03', 'jobs', 'hard', ['Chef', 'Baker'], ['Chef', 'Panadero'], ['Chef', 'Boulanger']),
  p('jobs-04', 'jobs', 'hard', ['Teacher', 'Professor'], ['Maestro', 'Profesor'], ['Instituteur', 'Professeur']),
  p('jobs-05', 'jobs', 'hard', ['Police officer', 'Security guard'], ['Policía', 'Guardia de seguridad'], ['Policier', 'Agent de sécurité']),
  p('jobs-06', 'jobs', 'easy', ['Lawyer', 'Judge'], ['Abogado', 'Juez'], ['Avocat', 'Juge']),
  p('jobs-07', 'jobs', 'easy', ['Firefighter', 'Paramedic'], ['Bombero', 'Paramédico'], ['Pompier', 'Ambulancier']),
  p('jobs-08', 'jobs', 'easy', ['Actor', 'Director'], ['Actor', 'Director'], ['Acteur', 'Réalisateur']),
  p('jobs-09', 'jobs', 'easy', ['Plumber', 'Electrician'], ['Fontanero', 'Electricista'], ['Plombier', 'Électricien']),
  p('jobs-10', 'jobs', 'hard', ['Journalist', 'Blogger'], ['Periodista', 'Bloguero'], ['Journaliste', 'Blogueur']),
  p('jobs-11', 'jobs', 'hard', ['Farmer', 'Gardener'], ['Agricultor', 'Jardinero'], ['Agriculteur', 'Jardinier']),
  p('jobs-12', 'jobs', 'hard', ['Dentist', 'Orthodontist'], ['Dentista', 'Ortodoncista'], ['Dentiste', 'Orthodontiste']),
  p('jobs-13', 'jobs', 'easy', ['Architect', 'Engineer'], ['Arquitecto', 'Ingeniero'], ['Architecte', 'Ingénieur']),
  p('jobs-14', 'jobs', 'hard', ['Waiter', 'Bartender'], ['Camarero', 'Barman'], ['Serveur', 'Barman']),
];
