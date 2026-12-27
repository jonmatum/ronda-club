import { makeTeams, shuffle, updateScore, type Team } from '../../lib/game';

export const TURN_SECONDS = 5;
export const MAX_ROUNDS = 10;
export const MAX_TEAMS = 12;

// A unique deck for even the longest match (12 teams × 10 rounds).
export const PROMPTS: readonly string[] = [
  'animales que podrían usar sombrero',
  'cosas que guardás en la refri',
  'nombres para un perro astronauta',
  'comidas que se comen con cuchara',
  'cosas que hacen ruido en la cocina',
  'animales que viven en el agua',
  'formas de saludar sin hablar',
  'cosas que llevarías a la playa',
  'frutas que podés comer sin pelar',
  'nombres para una tortuga veloz',
  'cosas que se derriten con el calor',
  'lugares donde cuesta guardar silencio',
  'cosas que caben en un bolsillo',
  'superpoderes bastante inútiles',
  'objetos que tienen ruedas',
  'sabores de helado que existen',
  'cosas que podrías hacer con una caja',
  'sonidos que escuchás bajo la lluvia',
  'cosas que tienen forma de círculo',
  'excusas para llegar tarde a una fiesta',
  'animales con cuello largo',
  'cosas que no llevarías a una piscina',
  'nombres para un robot cocinero',
  'cosas que se encuentran en un parque',
  'frutas de color amarillo',
  'cosas que se abren con una mano',
  'prendas que usarías con frío',
  'cosas que hacen cosquillas',
  'lugares para esconder un tesoro',
  'comidas para un picnic',
  'animales que vuelan',
  'objetos que brillan',
  'cosas que podés dibujar con tres líneas',
  'nombres para un gato detective',
  'cosas que flotan',
  'instrumentos musicales',
  'colores que usarías para pintar una nave espacial',
  'cosas que encontrarías en una mochila escolar',
  'deportes que usan una pelota',
  'cosas que hacen burbujas',
  'cosas que necesitan pilas',
  'nombres para un dragón tímido',
  'verduras de color verde',
  'motivos para bailar en la sala',
  'objetos que se pueden doblar',
  'cosas que tienen botones',
  'cosas que llevaría un explorador',
  'sabores de pizza poco comunes',
  'cosas que huelen muy bien',
  'animales con rayas',
  'cosas que hay en un aeropuerto',
  'cosas que podés regalar sin gastar dinero',
  'personajes que usarían una capa',
  'cosas que se hacen con papel',
  'lugares donde encontrarías un reloj',
  'cosas que saltan',
  'comidas que crujen',
  'nombres para un concurso de mascotas',
  'cosas que están muy lejos',
  'cosas que se pueden atar',
  'animales que tienen cola',
  'cosas que usarías para hacer una fiesta',
  'cosas que comprarías en una panadería',
  'formas de hacer reír a alguien',
  'objetos de color rojo',
  'cosas que se inflan',
  'nombres para un pirata que no sabe nadar',
  'cosas que se ven desde una ventana',
  'palabras que empiecen con la letra M',
  'cosas que empacarías para la montaña',
  'cosas que tienen cierre',
  'animales que podrían vivir en una granja',
  'cosas que podés apilar',
  'comidas típicas de Costa Rica',
  'objetos que se usan para limpiar',
  'cosas que se mueven con el viento',
  'nombres para una nave lunar',
  'cosas que ruedan cuesta abajo',
  'cosas que se pegan',
  'bebidas que se toman frías',
  'cosas pequeñas pero útiles',
  'animales que se mueven despacio',
  'cosas que brillan en la oscuridad',
  'cosas que podrías hacer en un día libre',
  'nombres para un helado gigante',
  'lugares donde hay mucha gente',
  'cosas con las que podrías marcar un ritmo',
  'cosas que se pueden colgar',
  'comidas que tienen queso',
  'objetos que usarías para medir algo',
  'cosas que pueden romperse si se caen',
  'nombres para un loro parlanchín',
  'actividades que se hacen al aire libre',
  'comidas que cocinarías en una parrilla',
  'cosas que encontrarías debajo de una cama',
  'animales con cuernos',
  'cosas que usarías en una acampada',
  'cosas que se pueden compartir',
  'nombres para una heladería en la Luna',
  'cosas que se mueven en una calle',
  'objetos con forma de estrella',
  'cosas que no pueden faltar en un cumpleaños',
  'comidas que suelen comerse con la mano',
  'cosas que se hacen con madera',
  'animales pequeños de un jardín',
  'palabras que rimen con gato',
  'cosas que hacen sombra',
  'regalos para una jirafa',
  'cosas que tienen tapa',
  'cosas que usarías en una biblioteca',
  'cosas que pondrías en un sándwich',
  'nombres para un oso bailarín',
  'cosas que se pueden enrollar',
  'cosas que se encuentran en un hotel',
  'comidas que te manchan los dedos',
  'cosas que podrías coleccionar',
  'cosas que tienen ventanas',
  'actividades que no necesitan electricidad',
  'cosas que se pueden llevar en alto',
  'nombres para una gallina campeona',
  'cosas que pondrías en una maleta misteriosa',
  'cosas que están sobre una mesa',
  'frutas que tienen muchas semillas',
  'objetos que usan los artistas',
  'formas de atravesar un río',
  'nombres para una carrera de caracoles',
  'cosas que te protegen de la lluvia',
  'palabras que empiecen con la letra P',
  'objetos que se pueden usar como tambor',
  'cosas que crecen en un árbol',
  'cosas que suelen ser suaves',
  'comidas que se disfrutan calientes',
  'nombres para un fantasma amistoso',
  'cosas que usarías para decorar una casa',
  'animales que tienen pico',
  'cosas que harías en otro planeta',
  'cosas que tienen cordones',
  'cosas que se cuentan de una en una',
  'nombres para un equipo de monstruos simpáticos',
  'cosas que se hacen con agua',
  'cosas que se ven en el cielo',
  'objetos que caben en una taza',
  'cosas que se pueden lavar',
  'motivos para usar una lupa',
  'nombres para una rana cantante',
  'cosas que comprarías en una ferretería',
  'cosas que se pueden desarmar',
  'cosas que sirven para transportar algo',
  'comidas que tienen chocolate',
  'nombres para un pingüino surfista',
] as const;

export type Phase = 'ready' | 'playing' | 'review' | 'finished';
export interface Match {
  teams: Team[];
  rounds: number;
  turn: number;
  prompts: string[];
  phase: Phase;
}
export function createMatch(names: readonly string[], rounds: number, rng = Math.random): Match {
  const count = Math.min(MAX_ROUNDS, Math.max(1, Math.floor(rounds) || 1));
  const safeNames = names.slice(0, MAX_TEAMS);
  while (safeNames.length < 2) safeNames.push('');
  return {
    teams: makeTeams(safeNames),
    rounds: count,
    turn: 0,
    prompts: shuffle(PROMPTS, rng).slice(0, count * safeNames.length),
    phase: 'ready',
  };
}
export const totalTurns = (match: Match) => match.teams.length * match.rounds;
export const currentTeam = (match: Match) => match.teams[match.turn % match.teams.length];
export const currentRound = (match: Match) => Math.min(match.rounds, Math.floor(match.turn / match.teams.length) + 1);
export const currentPrompt = (match: Match) => match.prompts[match.turn];
export function startTurn(match: Match): Match {
  return match.phase === 'ready' ? {...match, phase:'playing'} : match;
}
export function reviewTurn(match: Match): Match {
  return match.phase === 'playing' ? {...match, phase:'review'} : match;
}
// Turn token protects against a double tap or stale event awarding twice.
export function scoreTurn(match: Match, turnToken: number, success: boolean): Match {
  if (match.phase !== 'review' || match.turn !== turnToken) return match;
  const turn = match.turn + 1;
  return {
    ...match,
    teams: updateScore(match.teams, currentTeam(match).id, success ? 1 : 0),
    turn,
    phase: turn >= totalTurns(match) ? 'finished' : 'ready',
  };
}
export function standings(teams: readonly Team[]) {
  const ordered = [...teams].sort((a,b) => b.score - a.score);
  return ordered.map(team => ({team, rank: ordered.findIndex(t => t.score === team.score) + 1}));
}
