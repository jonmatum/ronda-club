import {describe, expect, it} from 'vitest';
import {castVote, createRound, getResult, validateSetup, words, type Round} from './engine';
const names=['Abi','Jon','Cristina','Alex','Mónica','Ana','Lucas','Sofía'];
const initial = (spies:1|2=1, n=4) => createRound({names:names.slice(0,n),spies},undefined,()=>0.25);
function votes(round:Round, ballots:number[]) {return ballots.reduce((r,s,i)=>castVote(r,i,s),round)}

describe('El infiltrado',()=>{
  it('valida de 4 a 12 nombres y dos infiltrados desde 8 participantes',()=>{
    expect(validateSetup({names:names.slice(0,3),spies:1})).toBeTruthy();
    expect(validateSetup({names:names.slice(0,4),spies:2})).toBeTruthy();
    expect(validateSetup({names,spies:2})).toBeNull();
    expect(validateSetup({names:['a',' a ','C','D'],spies:1})).toBeTruthy();
    expect(validateSetup({names:['A','','C','D'],spies:1})).toBeTruthy();
    expect(validateSetup({names:Array.from({length:13},(_,n)=>String(n)),spies:1})).toBeTruthy();
  });
  it('utiliza palabras únicas, crea roles únicos y sortea toda la ronda de pistas',()=>{
    expect(new Set(words.map(w=>w.word)).size).toBe(words.length);
    const round=initial(2,8);
    expect(round.spies).toHaveLength(2);
    expect(new Set(round.spies).size).toBe(2);
    expect(new Set(round.clueOrder).size).toBe(8);
    expect(round.players.every(p=>round.clueOrder.includes(p.id))).toBe(true);
    expect(words).toContain(round.secret);
    expect(round.votes).toEqual({});
  });
  it('no repite la palabra inmediatamente en una nueva partida',()=>{
    const a=initial();
    const b=createRound({names:names.slice(0,4),spies:1},a.secret.word,()=>0.25);
    expect(b.secret.word).not.toBe(a.secret.word);
  });
  it('rechaza votos inválidos, propios y duplicados y evita mutar la ronda',()=>{
    const a=initial();
    expect(()=>castVote(a,0,0)).toThrow();
    expect(()=>castVote(a,0,99)).toThrow();
    expect(()=>castVote(a,99,0)).toThrow();
    const b=castVote(a,0,1);
    expect(a.votes).toEqual({});
    expect(b.votes).toEqual({0:1});
    expect(()=>castVote(b,0,2)).toThrow();
    expect(()=>getResult(b)).toThrow();
  });
  it('da la victoria al grupo cuando identifica al único infiltrado',()=>{
    const round={...initial(),spies:[1]};
    const result=getResult(votes(round,[1,0,1,1]));
    expect(result.groupWins).toBe(true);
    expect(result.tallies[0].count).toBe(3);
    expect(result.suspected.map(p=>p.id)).toEqual([1]);
  });
  it('da la victoria al infiltrado cuando hay empate en el corte',()=>{
    const result=getResult(votes({...initial(),spies:[1]},[1,0,1,0]));
    expect(result.isTie).toBe(true);
    expect(result.groupWins).toBe(false);
    expect(result.suspected).toEqual([]);
  });
  it('da la victoria al infiltrado cuando se sospecha de otra persona',()=>{
    const result=getResult(votes({...initial(),spies:[2]},[1,0,1,1]));
    expect(result.isTie).toBe(false);
    expect(result.groupWins).toBe(false);
  });
  it('identifica a dos infiltrados con empate interno pero no en el corte',()=>{
    const result=getResult(votes({...initial(2,8),spies:[0,1]},[1,0,0,1,0,1,1,0]));
    expect(result.isTie).toBe(false);
    expect(result.groupWins).toBe(true);
    expect(result.suspected.map(p=>p.id)).toEqual([0,1]);
  });
  it('detecta empate en el segundo lugar con dos infiltrados',()=>{
    const result=getResult(votes({...initial(2,8),spies:[0,1]},[1,0,0,0,0,1,2,2]));
    expect(result.isTie).toBe(true);
    expect(result.groupWins).toBe(false);
    expect(result.suspected.map(p=>p.id)).toEqual([0]);
  });
});
