export type GameProps = {onExit:()=>void};
export type Cue = 'count'|'start'|'correct'|'pass'|'end'|'tick';
export type Team = {id:string;name:string;score:number};
export const teamColors=['#65e4b0','#ffcf71','#9c8bff','#ffafb9','#70d5fa','#f7ab75'];
export function shuffle<T>(items:readonly T[],random:()=>number=Math.random):T[]{const bag=[...items];for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}return bag}
export function randomItem<T>(items:readonly T[],random:()=>number=Math.random):T{if(!items.length)throw new Error('No hay opciones');return items[Math.floor(random()*items.length)]}
export function formatTime(seconds:number){const n=Math.max(0,Math.ceil(seconds));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
export function makeTeams(names:readonly string[]):Team[]{return names.map((name,i)=>({id:'team-'+i,name:name.trim()||'Equipo '+(i+1),score:0}))}
export function updateScore(teams:readonly Team[],id:string,delta:number):Team[]{return teams.map(t=>t.id===id?{...t,score:Math.max(0,t.score+delta)}:{...t})}
