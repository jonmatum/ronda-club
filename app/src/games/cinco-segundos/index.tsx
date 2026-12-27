import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CirclePause, Clock, Play, RotateCcw, Trophy, X } from 'lucide-react';
import { BigCard, Button, Field, GameShell, Panel, Scoreboard, TeamEditor, Timer } from '../../components/ui';
import { playCue, unlockAudio } from '../../lib/audio';
import { type GameProps } from '../../lib/game';
import { useCountdown } from '../../lib/hooks';
import { createMatch, currentPrompt, currentRound, currentTeam, MAX_ROUNDS, reviewTurn, scoreTurn, standings, startTurn, totalTurns, TURN_SECONDS, type Match } from './engine';
import './styles.css';

export default function Game({onExit}: GameProps) {
  const [names, setNames] = useState(['Equipo 1','Equipo 2']);
  const [rounds, setRounds] = useState(3);
  const [match, setMatch] = useState<Match | null>(null);
  const adjudicated = useRef<number | null>(null);
  const timer = useCountdown(() => {
    playCue('end');
    setMatch(previous => previous ? reviewTurn(previous) : previous);
  });
  // Cover visibility changes that occur after the deadline but before the interval fires.
  useEffect(() => {
    if (match?.phase === 'playing' && !timer.running && timer.remaining === 0) setMatch(previous => previous ? reviewTurn(previous) : previous);
  }, [match?.phase, timer.running, timer.remaining]);
  function startMatch() {
    unlockAudio();
    adjudicated.current = null;
    timer.reset(TURN_SECONDS);
    setMatch(createMatch(names, rounds));
  }
  function start() {
    if (!match || match.phase !== 'ready') return;
    unlockAudio();
    timer.start(TURN_SECONDS);
    setMatch(previous => previous ? startTurn(previous) : previous);
    playCue('start');
  }
  function endEarly() {
    timer.pause();
    setMatch(previous => previous ? reviewTurn(previous) : previous);
  }
  function score(success: boolean) {
    if (!match || match.phase !== 'review' || adjudicated.current === match.turn) return;
    adjudicated.current = match.turn;
    playCue(success ? 'correct' : 'pass');
    timer.reset(TURN_SECONDS);
    setMatch(previous => previous ? scoreTurn(previous, match.turn, success) : previous);
  }
  function reset() {
    timer.reset();
    adjudicated.current = null;
    setMatch(null);
  }
  const exit = () => { timer.reset(); onExit(); };

  return <GameShell title="Reto de 5 segundos" subtitle="VELOCIDAD MENTAL" icon={<Clock size={17}/>} onExit={exit}>
    <div className="cinco">
    {!match ? <>
      <Panel className="cinco-intro"><h2>¡Pensá rápido!</h2><p>Decí tres respuestas antes de que se acaben los cinco segundos. Cada reto superado suma un punto para tu equipo.</p></Panel>
      <Panel title="Equipos"><TeamEditor names={names} onChange={setNames}/></Panel>
      <Panel><Field label="Rondas por equipo"><select value={rounds} onChange={e=>setRounds(Number(e.target.value))}>{Array.from({length:MAX_ROUNDS}, (_,i)=><option key={i} value={i+1}>{i+1} {i === 0 ? 'ronda' : 'rondas'}</option>)}</select></Field><p className="cinco-muted">Total: {names.length * rounds} turnos.</p></Panel>
      <Button icon={<Play size={20}/>} onClick={startMatch}>Empezar partida</Button>
    </> : match.phase === 'finished' ? <>
      <BigCard eyebrow="PARTIDA TERMINADA" variant="good"><Trophy size={48} aria-hidden="true"/><h2>{standings(match.teams).filter(s=>s.rank===1).map(s=>s.team.name).join(' y ')}</h2><p>{standings(match.teams).filter(s=>s.rank===1).length > 1 ? '¡Empate!' : '¡Ganó la partida!'}</p></BigCard>
      <Panel title="Clasificación final"><ol className="cinco-rank">{standings(match.teams).map(({team,rank})=><li key={team.id}><span>{rank}.</span><strong>{team.name}</strong><span>{team.score} {team.score === 1 ? 'punto' : 'puntos'}</span></li>)}</ol></Panel>
      <Button icon={<RotateCcw size={20}/>} onClick={startMatch}>Jugar otra vez</Button>
      <Button variant="secondary" onClick={reset}>Cambiar equipos o rondas</Button>
    </> : <>
      <div className="cinco-turn"><span>Ronda {currentRound(match)}/{match.rounds}</span><span>Turno {match.turn+1}/{totalTurns(match)}</span></div>
      {match.phase === 'ready' ? <>
        <BigCard eyebrow="LE TOCA A" variant="accent"><h2>{currentTeam(match).name}</h2><p>El reto se revela al empezar.</p></BigCard>
        <Button icon={<Play size={20}/>} onClick={start}>Iniciar los 5 segundos</Button>
      </> : match.phase === 'playing' ? <>
        <Timer seconds={timer.remaining} total={TURN_SECONDS}/>
        {timer.running ? <>
          <BigCard eyebrow="DECÍ 3"><h2 className="cinco-prompt">{currentPrompt(match)}</h2></BigCard>
          <Button variant="success" icon={<Check size={20}/>} onClick={endEarly}>Terminé de responder</Button>
          <Button variant="ghost" icon={<CirclePause size={20}/>} onClick={timer.pause}>Pausar</Button>
        </> : <>
          <BigCard eyebrow="TIEMPO PAUSADO"><h2>¿Todo listo?</h2><p>El reto se oculta mientras está en pausa.</p></BigCard>
          <Button icon={<Play size={20}/>} onClick={()=>{unlockAudio();timer.resume();}}>Continuar</Button>
        </>}
      </> : <>
        <BigCard eyebrow={timer.remaining === 0 ? '¡TIEMPO!' : 'RESPUESTAS COMPLETADAS'}><h2 className="cinco-prompt">{currentPrompt(match)}</h2><p>¿Dijo tres respuestas válidas a tiempo?</p></BigCard>
        <div className="cinco-actions"><Button variant="success" icon={<Check size={20}/>} onClick={()=>score(true)}>Logrado (+1)</Button><Button variant="danger" icon={<X size={20}/>} onClick={()=>score(false)}>No logrado</Button></div>
      </>}
      <Panel title="Marcador"><Scoreboard teams={match.teams} activeId={currentTeam(match).id}/></Panel>
      {match.phase==='ready' && <p className="cinco-muted"><ArrowRight size={16}/> Pasá el teléfono al siguiente equipo.</p>}
    </>}
    </div>
  </GameShell>;
}
