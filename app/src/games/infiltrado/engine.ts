import {randomItem, shuffle} from '../../lib/game';

export type Word = {category: string; word: string};
export type Player = {id: number; name: string};
export type Setup = {names: string[]; spies: 1 | 2};
export type Round = {
  players: Player[];
  spies: number[];
  secret: Word;
  clueOrder: number[];
  votes: Record<number, number>;
};
export type Result = {
  tallies: {player: Player; count: number}[];
  suspected: Player[];
  isTie: boolean;
  groupWins: boolean;
};

const groups: Record<string, string[]> = {
  Comida: ['Pizza', 'Helado', 'Gallo pinto', 'Arepa', 'Ensalada', 'Taco', 'Palomitas', 'Hamburguesa', 'Sandía', 'Churros', 'Pasta', 'Tamal', 'Panqueques', 'Empanada', 'Ceviche'],
  Animales: ['Delfín', 'Pingüino', 'Tortuga', 'Jirafa', 'León', 'Colibrí', 'Pulpo', 'Panda', 'Conejo', 'Cocodrilo', 'Perezoso', 'Mapache', 'Búho', 'Caballo', 'Mariposa'],
  Lugares: ['Aeropuerto', 'Biblioteca', 'Playa', 'Supermercado', 'Cine', 'Castillo', 'Zoológico', 'Estación de tren', 'Museo', 'Parque acuático', 'Panadería', 'Montaña', 'Escuela', 'Hotel', 'Cancha'],
  Objetos: ['Sombrilla', 'Termómetro', 'Pelota', 'Reloj', 'Cepillo de dientes', 'Calcetín', 'Candado', 'Maleta', 'Gafas de sol', 'Linterna', 'Tijeras', 'Bicicleta', 'Campana', 'Cuaderno', 'Audífonos'],
  Naturaleza: ['Cascada', 'Arcoíris', 'Volcán', 'Rayo', 'Río', 'Cactus', 'Estrella', 'Palmera', 'Cueva', 'Nube', 'Luna', 'Nieve', 'Ola', 'Desierto', 'Lago'],
  Actividades: ['Acampar', 'Cocinar', 'Bailar', 'Nadar', 'Pintar', 'Patinar', 'Pescar', 'Cantar', 'Correr', 'Leer', 'Jardinería', 'Senderismo', 'Ciclismo', 'Rompecabezas', 'Fotografía'],
};
export const words: Word[] = Object.entries(groups).flatMap(([category, terms]) => terms.map(word => ({category, word})));

export function validateSetup({names, spies}: Setup): string | null {
  if (names.length < 4 || names.length > 12) return 'Agrega entre 4 y 12 jugadores.';
  if (names.some(name => !name.trim())) return 'Todos los jugadores deben tener un nombre.';
  if (new Set(names.map(name => name.trim().normalize('NFC').toLocaleLowerCase('es'))).size !== names.length) return 'Cada jugador necesita un nombre diferente.';
  if (spies !== 1 && spies !== 2) return 'Elige uno o dos infiltrados.';
  if (spies === 2 && names.length < 8) return 'Se requieren al menos 8 jugadores para dos infiltrados.';
  return null;
}

export function createRound(setup: Setup, previousWord?: string, random: () => number = Math.random): Round {
  const error = validateSetup(setup);
  if (error) throw new Error(error);
  const players = setup.names.map((name, id) => ({id, name: name.trim()}));
  const ids = players.map(p => p.id);
  return {
    players,
    spies: shuffle(ids, random).slice(0, setup.spies),
    secret: randomItem(words.filter(entry => entry.word !== previousWord), random),
    clueOrder: shuffle(ids, random),
    votes: {},
  };
}

export function castVote(round: Round, voter: number, suspect: number): Round {
  if (!round.players.some(p => p.id === voter) || !round.players.some(p => p.id === suspect)) throw new Error('Jugador inválido.');
  if (voter === suspect) throw new Error('No puedes votar por ti mismo.');
  if (Object.hasOwn(round.votes, voter)) throw new Error('Este voto ya fue registrado.');
  return {...round, votes: {...round.votes, [voter]: suspect}};
}

export function getResult(round: Round): Result {
  if (round.players.some(p => !Object.hasOwn(round.votes, p.id))) throw new Error('Aún faltan votos.');
  const tallies = round.players.map(player => ({
    player,
    count: Object.values(round.votes).filter(id => id === player.id).length,
  })).sort((a, b) => b.count - a.count || a.player.id - b.player.id);
  const n = round.spies.length;
  const isTie = tallies[n - 1].count === tallies[n].count;
  const suspected = isTie
    ? tallies.filter(t => t.count > tallies[n-1].count).map(t => t.player)
    : tallies.slice(0, n).map(t => t.player);
  const groupWins = !isTie && suspected.every(p => round.spies.includes(p.id));
  return {tallies, suspected, groupWins, isTie};
}
