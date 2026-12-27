import { describe, expect, it } from 'vitest';
import {createMatch,currentPrompt,currentRound,currentTeam, PROMPTS,reviewTurn,scoreTurn,standings,startTurn,totalTurns,TURN_SECONDS} from './engine';

describe('Reto de 5 segundos',()=>{
  it('uses exactly five seconds per turn',()=>expect(TURN_SECONDS).toBe(5));
  it('supports the maximum game without repeating any challenge',()=>{
    const names=Array.from({length:12},(_,i)=>'Equipo '+(i+1));
    let match=createMatch(names,10,()=>0.5);
    expect(totalTurns(match)).toBe(120);
    expect(new Set(PROMPTS).size).toBe(PROMPTS.length);
    const used=new Set<string>();
    for(let i=0;i<120;i++){
      expect(currentRound(match)).toBe(1+Math.floor(i/12));
      expect(currentTeam(match).name).toBe(names[i%12]);
      expect(currentPrompt(match)).toBeTruthy();
      used.add(currentPrompt(match));
      match=scoreTurn(reviewTurn(startTurn(match)),i,true);
    }
    expect(used.size).toBe(120);
    expect(match.phase).toBe('finished');
    expect(match.teams.every(team=>team.score===10)).toBe(true);
    expect(standings(match.teams).every(row=>row.rank===1)).toBe(true);
  });
  it('only accepts manually adjudicated results and rejects stale/repeated actions',()=>{
    let match=createMatch(['A','B'],2,()=>0);
    expect(scoreTurn(match,0,true)).toBe(match);
    match=startTurn(match);
    expect(startTurn(match)).toBe(match);
    expect(scoreTurn(match,0,true)).toBe(match);
    match=reviewTurn(match);
    expect(reviewTurn(match)).toBe(match);
    match=scoreTurn(match,0,true);
    expect(match.teams[0].score).toBe(1);
    expect(match.teams[1].score).toBe(0);
    expect(match.phase).toBe('ready');
    expect(scoreTurn(match,0,true)).toBe(match);
    match=reviewTurn(startTurn(match));
    expect(scoreTurn(match,0,true)).toBe(match);
    match=scoreTurn(match,1,false);
    expect(match.teams[1].score).toBe(0);
    expect(currentTeam(match).name).toBe('A');
    expect(currentRound(match)).toBe(2);
  });
  it('returns competition ranks with ties and leaves the source unchanged',()=>{
    const match=createMatch(['A','B','C','D'],1,()=>0.2);
    const teams=match.teams.map((team,index)=>({...team,score:[2,3,3,1][index]}));
    expect(standings(teams).map(s=>[s.team.name,s.rank])).toEqual([['B',1],['C',1],['A',3],['D',4]]);
    expect(teams.map(team=>team.name)).toEqual(['A','B','C','D']);
  });
  it('keeps two to twelve teams and at least one round',()=>{
    expect(createMatch([' '],0).teams.map(t=>t.name)).toEqual(['Equipo 1','Equipo 2']);
    expect(createMatch([' '],0).rounds).toBe(1);
    expect(createMatch(Array(20).fill('A'),40).teams).toHaveLength(12);
    expect(createMatch(['A','B'],40).rounds).toBe(10);
  });
  it('starts each new match with a fresh shuffled deck and zeroed scores',()=>{
    const first=createMatch(['A','B'],1,()=>0);
    const next=createMatch(['A','B'],1,()=>0.999);
    expect(first.prompts).not.toEqual(next.prompts);
    expect(next.teams.every(t=>t.score===0)).toBe(true);
  });
});
