import {makeTeams, shuffle, updateScore, type Team} from '../../lib/game';
import {deck, type Card} from './deck';

export type Mark = 'correct'|'pass'|'forbidden';
export type Settings = {names: readonly string[]; rounds: number; seconds: number};
export type Match = {
  settings: Settings; teams: readonly Team[]; queue: readonly Card[]; cards: readonly Card[]; seenInTurn: readonly string[]; turn: number;
  phase: 'ready'|'playing'|'summary'|'finished'; marks: readonly Mark[];
};
export const validSettings = (s:Settings)=>s.names.length>=2&&s.names.length<=12&&Number.isInteger(s.rounds)&&s.rounds>=1&&s.rounds<=5&&[30,45,60,90].includes(s.seconds);
export const activeTeam = (m:Match)=>m.teams[m.turn%m.teams.length];
export const roundNumber = (m:Match)=>Math.floor(m.turn/m.teams.length)+1;
export const isLastTurn = (m:Match)=>m.turn===m.teams.length*m.settings.rounds-1;
export function createMatch(settings:Settings,random:()=>number=Math.random,cards:readonly Card[]=deck):Match {
  if(!validSettings(settings)||!cards.length)throw new Error('Configuración inválida');
  return {settings,teams:makeTeams(settings.names),queue:shuffle(cards,random),cards,seenInTurn:[],turn:0,phase:'ready',marks:[]};
}
export function startTurn(m:Match):Match {
  return m.phase==='ready'?{...m,queue:m.queue.length?m.queue:shuffle(m.cards),phase:'playing',marks:[],seenInTurn:[]}:m;
}
export function finishTurn(m:Match):Match {
  return m.phase==='playing'?{...m,phase:'summary'}:m;
}
export function markCard(m:Match,turn:number,id:string,mark:Mark,random:()=>number=Math.random):Match {
  if(m.phase!=='playing'||m.turn!==turn||m.queue[0]?.id!==id)return m;
  const delta=mark==='correct'?1:mark==='forbidden'?-1:0;
  const seenInTurn=[...m.seenInTurn,id];
  const remaining=m.queue.slice(1);
  const queue=remaining.length?remaining:shuffle(m.cards.filter(card=>!seenInTurn.includes(card.id)),random);
  const next={...m,teams:updateScore(m.teams,activeTeam(m).id,delta),queue,seenInTurn,marks:[...m.marks,mark]};
  return next.queue.length?next:finishTurn(next);
}
export function advanceTurn(m:Match):Match {
  if(m.phase!=='summary')return m;
  if(isLastTurn(m))return {...m,phase:'finished'};
  return {...m,phase:'ready',turn:m.turn+1,marks:[]};
}
export function totals(marks:readonly Mark[]) {
  return marks.reduce((acc,mark)=>({...acc,[mark]:acc[mark]+1}),{correct:0,pass:0,forbidden:0});
}
export function standings(teams:readonly Team[]) {
  const sorted=[...teams].sort((a,b)=>b.score-a.score);
  return sorted.map((team,i)=>({team,rank:i>0&&team.score===sorted[i-1].score?sorted.findIndex(t=>t.score===team.score)+1:i+1}));
}
