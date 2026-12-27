import {describe,expect,it} from 'vitest';
import {deck} from './deck';
import {activeTeam,advanceTurn,createMatch,finishTurn,markCard,roundNumber,standings,startTurn,totals,validSettings} from './engine';

const settings={names:['Uno','Dos'],rounds:2,seconds:60};
describe('Palabras prohibidas',()=>{
  it('has at least 150 original unique cards, with three distinct exclusions',()=>{
    expect(deck.length).toBeGreaterThanOrEqual(150);
    expect(new Set(deck.map(c=>c.id)).size).toBe(deck.length);
    expect(new Set(deck.map(c=>c.target.toLowerCase())).size).toBe(deck.length);
    for(const c of deck){expect(c.forbidden.length).toBe(3);expect(new Set(c.forbidden).size).toBe(3);expect(c.forbidden).not.toContain(c.target.toLowerCase())}
  });
  it('rotates each team exactly once per round for 2 to 12 teams',()=>{
    for(let n=2;n<=12;n++){
      let m=createMatch({names:Array.from({length:n},(_,i)=>'T'+i),rounds:5,seconds:90});
      const seen:string[]=[];
      for(let t=0;t<n*5;t++){expect(roundNumber(m)).toBe(Math.floor(t/n)+1);seen.push(activeTeam(m).name);m=advanceTurn(finishTurn(startTurn(m)))}
      expect(m.phase).toBe('finished');expect(seen).toEqual(Array.from({length:n*5},(_,i)=>'T'+i%n));
    }
  });
  it('scores correct and forbidden answers, never below zero; passes do not count',()=>{
    let m=startTurn(createMatch(settings));m=markCard(m,0,m.queue[0].id,'forbidden');expect(m.teams[0].score).toBe(0);
    m=markCard(m,0,m.queue[0].id,'correct');m=markCard(m,0,m.queue[0].id,'pass');expect(m.teams[0].score).toBe(1);
    m=markCard(m,0,m.queue[0].id,'forbidden');expect(m.teams[0].score).toBe(0);
    expect(totals(m.marks)).toEqual({correct:1,pass:1,forbidden:2});expect(m.teams[1].score).toBe(0);
  });
  it('rejects double taps, old turn actions, or updates outside playing',()=>{
    const m=startTurn(createMatch(settings)),id=m.queue[0].id;
    const next=markCard(m,0,id,'correct');expect(markCard(next,0,id,'correct')).toBe(next);
    const ready=advanceTurn(finishTurn(next));expect(markCard(ready,1,ready.queue[0].id,'correct')).toBe(ready);
    const playing=startTurn(ready);expect(markCard(playing,0,playing.queue[0].id,'pass')).toBe(playing);
  });
  it('uses every card before recycling, never repeating within the same turn',()=>{
    let m=startTurn(createMatch(settings,()=>.5,deck.slice(0,3)));
    const first=m.queue[0].id;m=markCard(m,0,first,'pass');m=advanceTurn(finishTurn(m));m=startTurn(m);
    const seen:string[]=[];
    while(m.phase==='playing'){const id=m.queue[0].id;expect(seen).not.toContain(id);seen.push(id);m=markCard(m,1,id,'pass',()=>.5)}
    expect(seen).toHaveLength(3);expect(seen.slice(0,2)).not.toContain(first);expect(seen[2]).toBe(first);
  });
  it('ranks ties correctly and validates settings boundaries',()=>{
    const t=[{id:'a',name:'A',score:3},{id:'b',name:'B',score:5},{id:'c',name:'C',score:5},{id:'d',name:'D',score:1}];expect(standings(t).map(x=>x.rank)).toEqual([1,1,3,4]);
    expect(validSettings(settings)).toBe(true);expect(validSettings({...settings,names:['A']})).toBe(false);expect(validSettings({...settings,rounds:6})).toBe(false);expect(validSettings({...settings,seconds:59})).toBe(false);
  });
});
