import {useEffect, useState} from 'react';
import {Check, ChevronRight, Eye, EyeOff, Fingerprint, LockKeyhole, MessageCircle, Plus, RotateCcw, ScanFace, Settings2, ShieldCheck, Trophy, Users, Vote, X} from 'lucide-react';
import {BigCard, Button, Field, GameShell, Panel} from '../../components/ui';
import type {GameProps} from '../../lib/game';
import {playCue, unlockAudio} from '../../lib/audio';
import {castVote, createRound, getResult, validateSetup, type Round} from './engine';
import './style.css';

type Stage = 'setup' | 'deal' | 'clues' | 'vote' | 'result';
const defaultNames = ['Jugador 1', 'Jugador 2', 'Jugador 3', 'Jugador 4'];

export default function Game({onExit}: GameProps) {
  const [names, setNames] = useState(defaultNames);
  const [spies, setSpies] = useState<1|2>(1);
  const [round, setRound] = useState<Round | null>(null);
  const [stage, setStage] = useState<Stage>('setup');
  const [index, setIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [suspect, setSuspect] = useState<number | null>(null);

  useEffect(() => {
    const conceal = () => { setIsOpen(false); setSuspect(null); };
    const visibility = () => { if (document.visibilityState === 'hidden') conceal(); };
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', conceal);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', conceal);
    };
  }, []);

  function start() {
    unlockAudio();
    setRound(createRound({names, spies}, round?.secret.word));
    setIndex(0);
    setIsOpen(false);
    setSuspect(null);
    setStage('deal');
    playCue('start');
  }

  function advanceDeal() {
    setIsOpen(false);
    if (round && index === round.players.length - 1) {
      setStage('clues'); setIndex(0);
    } else setIndex(i => i + 1);
  }

  function submitVote() {
    if (!round || suspect === null) return;
    setRound(castVote(round, round.players[index].id, suspect));
    setIsOpen(false);
    setSuspect(null);
    if (index === round.players.length - 1) {
      setStage('result'); setIndex(0); playCue('end');
    } else setIndex(i => i + 1);
  }

  function changeNames(next: string[]) {
    setNames(next);
    if (next.length < 8) setSpies(1);
  }
  const error = validateSetup({names, spies});
  const player = round?.players[index];
  const role = player && round?.spies.includes(player.id);

  return <GameShell title="El infiltrado" icon={<ScanFace size={16}/>} subtitle="DEDUCCIÓN" onExit={onExit}>
    <div className="infiltrado">
      {stage === 'setup' && <>
        <Panel className="inf-intro">
          <span className="inf-symbol"><Fingerprint size={36}/></span>
          <div><p className="eyebrow">4–12 JUGADORES · UN TELÉFONO</p><h2>¿Quién está fingiendo?</h2>
            <p>Todos conocen la misma palabra secreta, menos los infiltrados. Den pistas, observen y voten sin revelar demasiado.</p></div>
        </Panel>
        <Panel title="Jugadores">
          <div className="inf-player-editor">
            {names.map((name, i) => <div className="inf-player-input" key={i}>
              <Field label={'Jugador '+(i+1)}><input autoComplete="off" maxLength={24} value={name} onChange={e=>changeNames(names.map((n,j)=>i===j?e.target.value:n))}/></Field>
              <Button variant="ghost" aria-label={'Quitar jugador '+(i+1)} disabled={names.length<=4} icon={<X size={19}/>} onClick={()=>changeNames(names.filter((_,j)=>j!==i))}>Quitar</Button>
            </div>)}
          </div>
          <Button variant="secondary" disabled={names.length>=12} icon={<Plus size={19}/>} onClick={()=>{
            let j = names.length+1;
            while(names.includes('Jugador '+j)) j++;
            changeNames([...names,'Jugador '+j]);
          }}>Agregar jugador ({names.length}/12)</Button>
        </Panel>
        <Panel title="Infiltrados">
          <div className="inf-choice-grid">
            {[1,2].map(count=><button className={'inf-choice '+(spies===count?'inf-choice--selected':'')} key={count} type="button" aria-pressed={spies===count} disabled={count===2&&names.length<8} onClick={()=>setSpies(count as 1|2)}><strong>{count}</strong><span>{count===1?'Clásico':'Dos infiltrados'}</span>{count===2&&names.length<8&&<small>8 jugadores o más</small>}</button>)}
          </div>
          <p className="inf-note">El grupo gana si identifica a todos los infiltrados sin empates en el corte de la votación.</p>
        </Panel>
        {error&&<p className="inf-error" role="alert">{error}</p>}
        <Button icon={<ChevronRight size={21}/>} disabled={!!error} onClick={start}>Comenzar partida</Button>
      </>}
      {round && player && stage==='deal' && <>
        <Progress index={index} total={round.players.length} label="Roles secretos"/>
        {!isOpen ? <>
          <BigCard eyebrow="PASE PRIVADO"><LockKeyhole size={44}/><h2>{player.name}</h2><p>Entrega el teléfono a esta persona. Nadie más debe mirar.</p></BigCard>
          <Button icon={<Eye size={20}/>} onClick={()=>setIsOpen(true)}>Ver mi tarjeta</Button>
        </>:<>
          <BigCard eyebrow={role?'TU ROL ES INFILTRADO':'TU PALABRA SECRETA'} variant={role?'bad':'accent'}>
            {role?<Fingerprint size={42}/>:<ShieldCheck size={42}/>}
            <h2>{role?'Infiltrado':round.secret.word}</h2>
            <p>Categoría: {round.secret.category}</p>
            <p>{role?'No conoces la palabra. Escucha las pistas y disimula.':'Da una pista sin decir la palabra exacta.'}</p>
          </BigCard>
          <Button icon={<EyeOff size={20}/>} onClick={advanceDeal}>Ocultar y continuar</Button>
        </>}
        <p className="inf-note">Tu rol no se mostrará de nuevo durante la partida.</p>
      </>}
      {round&&stage==='clues'&& <>
        <Progress index={index} total={round.players.length} label="Ronda de pistas"/>
        <BigCard eyebrow={'TURNO '+(index+1)} variant="accent">
          <MessageCircle size={42}/><h2>{round.players.find(p=>p.id===round.clueOrder[index])?.name}</h2>
          <p>Di una pista que describa la palabra. Evita decirla literalmente y no reveles tu rol.</p>
        </BigCard>
        <Panel title="Escuchen con atención"><p>Una pista por persona. Los infiltrados pueden inventarla. Cuando todos terminen, conversen y voten en secreto.</p></Panel>
        <Button icon={<ChevronRight size={20}/>} onClick={()=>{
          if(index===round.players.length-1){setIndex(0);setStage('vote');setIsOpen(false);}
          else setIndex(i=>i+1);
        }}>{index===round.players.length-1?'Ir a votación':'Siguiente pista'}</Button>
      </>}
      {round&&player&&stage==='vote'&&<>
        <Progress index={index} total={round.players.length} label="Votación secreta"/>
        {!isOpen?<>
          <BigCard eyebrow="PASE PRIVADO"><Vote size={44}/><h2>{player.name}</h2><p>Entrega el teléfono a esta persona para votar sin que los demás miren.</p></BigCard>
          <Button icon={<LockKeyhole size={20}/>} onClick={()=>setIsOpen(true)}>Emitir mi voto</Button>
        </>:<>
          <Panel title={player.name+', ¿quién es infiltrado?'}><p>Elige a una persona. No puedes votar por ti mismo.</p>
            <div className="inf-vote-list">{round.players.filter(p=>p.id!==player.id).map(p=><button className={'inf-vote '+(suspect===p.id?'inf-vote--selected':'')} key={p.id} aria-pressed={suspect===p.id} type="button" onClick={()=>setSuspect(p.id)}>
              <Users size={20}/><strong>{p.name}</strong>{suspect===p.id&&<Check size={21}/>}
            </button>)}</div>
          </Panel>
          <Button disabled={suspect===null} icon={<Check size={20}/>} onClick={submitVote}>Confirmar y ocultar mi voto</Button>
        </>}
      </>}
      {round&&stage==='result'&&(()=>{
        const result = getResult(round);
        return <>
          <BigCard eyebrow="FIN DE LA PARTIDA" variant={result.groupWins?'good':'bad'}>
            <Trophy size={42}/><h2>{result.groupWins?'¡Ganó el grupo!':'¡Ganaron los infiltrados!'}</h2>
            <p>{result.isTie?'Hubo un empate que impidió identificar a todos los sospechosos.':result.groupWins?'Identificaron a todos los infiltrados.':'El grupo no descubrió a todos los infiltrados.'}</p>
          </BigCard>
          <Panel title="La verdad"><div className="inf-result-secret"><p><span className="eyebrow">PALABRA</span><strong>{round.secret.word}</strong><small>{round.secret.category}</small></p><p><span className="eyebrow">{round.spies.length===1?'INFILTRADO':'INFILTRADOS'}</span><strong>{round.players.filter(p=>round.spies.includes(p.id)).map(p=>p.name).join(' · ')}</strong></p></div></Panel>
          <Panel title="Resultado de la votación">
            <div className="inf-tally">{result.tallies.map(({player:p,count})=><div key={p.id}>
              <span>{p.name} {round.spies.includes(p.id)&&<span className="inf-badge">Infiltrado</span>}</span><strong>{count} {count===1?'voto':'votos'}</strong>
              <span className="inf-tally-track"><span style={{width:(count/round.players.length*100)+'%'}}/></span>
            </div>)}</div>
          </Panel>
          <Button icon={<RotateCcw size={20}/>} onClick={start}>Jugar otra partida</Button>
          <Button icon={<Settings2 size={20}/>} variant="secondary" onClick={()=>setStage('setup')}>Cambiar jugadores</Button>
        </>;
      })()}
    </div>
  </GameShell>;
}

function Progress({index,total,label}:{index:number;total:number;label:string}) {
  return <div className="inf-progress">
    <div><span className="eyebrow">{label}</span><strong>{index+1}/{total}</strong></div>
    <progress value={index+1} max={total} aria-label={label}/>
  </div>;
}
