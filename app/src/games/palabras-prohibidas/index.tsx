import {useRef,useState} from 'react';
import {Ban,Check,SkipForward,Pause,Play,Trophy,ArrowRight,RotateCcw,MessageCircle} from 'lucide-react';
import {Button,Panel,GameShell,Timer,Scoreboard,Field,BigCard,TeamEditor} from '../../components/ui';
import {useCountdown,useLocalStorage} from '../../lib/hooks';
import {playCue,unlockAudio} from '../../lib/audio';
import {type GameProps} from '../../lib/game';
import {activeTeam,advanceTurn,createMatch,finishTurn,isLastTurn,markCard,roundNumber,standings,startTurn,totals,validSettings,type Match,type Mark} from './engine';
import './style.css';

export default function Game({onExit}:GameProps){
  const [names,setNames]=useLocalStorage<string[]>('palabras.names',['Equipo 1','Equipo 2']);
  const [rounds,setRounds]=useLocalStorage('palabras.rounds',3);
  const [seconds,setSeconds]=useLocalStorage('palabras.seconds',60);
  const [match,setMatch]=useState<Match|null>(null);
  const current=useRef<Match|null>(null);
  const commit=(next:Match|null)=>{current.current=next;setMatch(next)};
  const onEnd=()=>{const m=current.current;if(m?.phase==='playing'){commit(finishTurn(m));playCue('end')}};
  const timer=useCountdown(onEnd);
  const settings={names,rounds,seconds};
  const beginTurn=()=>{const m=current.current;if(m?.phase!=='ready')return;unlockAudio();commit(startTurn(m));timer.start(m.settings.seconds);playCue('start')};
  const mark=(id:string,turn:number,choice:Mark)=>{
    const m=current.current;
    if(!m||!timer.running||document.hidden)return;
    const next=markCard(m,turn,id,choice);
    if(next===m)return;
    commit(next);
    playCue(choice==='correct'?'correct':'pass');
    if(next.phase==='summary'){timer.reset();playCue('end')}
  };
  const exit=()=>{timer.reset();onExit()};
  const setup=()=>{timer.reset();commit(null)};
  const next=()=>{if(current.current?.phase==='summary'){timer.reset();commit(advanceTurn(current.current))}};
  const title='Palabras prohibidas',icon=<MessageCircle size={16}/>;
  if(!match)return <GameShell title={title} subtitle="Juego por equipos" icon={icon} onExit={exit}>
    <Panel title="Cómo jugar">
      <p>Describí la palabra principal sin decir ninguna de las palabras prohibidas, ni sus derivados. Tu equipo intenta adivinarla y el equipo rival lleva el control.</p>
      <p className="pp-rule"><strong>+1</strong> Acierto <strong>0</strong> Pasar <strong>−1</strong> Prohibida (mínimo 0 puntos)</p>
    </Panel>
    <Panel title="Equipos"><TeamEditor names={names} onChange={setNames}/></Panel>
    <Panel title="Configuración"><div className="pp-fields">
      <Field label="Rondas"><select value={rounds} onChange={e=>setRounds(Number(e.target.value))}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} {n===1?'ronda':'rondas'}</option>)}</select></Field>
      <Field label="Tiempo por turno"><select value={seconds} onChange={e=>setSeconds(Number(e.target.value))}>{[30,45,60,90].map(n=><option key={n} value={n}>{n} segundos</option>)}</select></Field>
    </div></Panel>
    <Button disabled={!validSettings(settings)} icon={<Play size={20}/>} onClick={()=>{unlockAudio();commit(createMatch(settings))}}>Preparar partida</Button>
  </GameShell>;
  const team=activeTeam(match),round=roundNumber(match);
  const score=<Panel title="Marcador"><Scoreboard teams={match.teams} activeId={match.phase==='finished'?undefined:team.id}/></Panel>;
  if(match.phase==='ready')return <GameShell title={title} subtitle={'Ronda '+round+' de '+match.settings.rounds} icon={icon} onExit={exit}>
    <BigCard eyebrow="Siguiente turno" variant="accent"><h2>{team.name}</h2><p className="pp-card-note">Pasale el teléfono a quien dará las pistas. El resto de su equipo no debe mirar la pantalla.</p></BigCard>
    <Panel><p>Tenés {match.settings.seconds} segundos. Una persona de otro equipo puede controlar las palabras prohibidas.</p></Panel>
    <Button icon={<Play size={20}/>} onClick={beginTurn}>Empezar turno</Button>{score}
  </GameShell>;
  if(match.phase==='playing'){
    const card=match.queue[0];
    return <GameShell title={title} subtitle={'Ronda '+round+' de '+match.settings.rounds} icon={icon} onExit={exit}>
      <div className="pp-playing"><div className="pp-status"><div><span className="eyebrow">Turno de</span><strong>{team.name}</strong><small>{team.score} puntos</small></div><Timer seconds={timer.remaining} total={match.settings.seconds}/></div>
      {!timer.running?<BigCard eyebrow="Turno pausado"><h2>En pausa</h2><p className="pp-card-note">La carta está oculta. Continuá cuando estén listos.</p><Button icon={<Play size={20}/>} onClick={()=>{if(timer.remaining>0)timer.resume();else onEnd()}}>Continuar</Button></BigCard>:
      <><BigCard eyebrow="Adiviná esta palabra" variant="accent"><h2 className="pp-target">{card.target}</h2></BigCard>
      <Panel title="No podés decir"><div className="pp-forbidden">{card.forbidden.map(word=><span key={word}><Ban size={20} aria-hidden="true"/>{word}</span>)}</div></Panel>
      <div className="pp-actions">
        <Button variant="danger" icon={<Ban size={20}/>} onClick={()=>mark(card.id,match.turn,'forbidden')}>Prohibida −1</Button>
        <Button variant="secondary" icon={<SkipForward size={20}/>} onClick={()=>mark(card.id,match.turn,'pass')}>Pasar</Button>
        <Button variant="success" icon={<Check size={20}/>} onClick={()=>mark(card.id,match.turn,'correct')}>Acierto +1</Button>
      </div><Button variant="ghost" icon={<Pause size={20}/>} onClick={timer.pause}>Pausar turno</Button></>}</div>
    </GameShell>
  }
  if(match.phase==='summary'){
    const count=totals(match.marks);
    return <GameShell title={title} subtitle={'Ronda '+round+' de '+match.settings.rounds} icon={icon} onExit={exit}>
      <BigCard eyebrow="Turno terminado"><h2>{team.name}</h2><p className="pp-card-note">{team.score} puntos acumulados</p></BigCard>
      <Panel title="Resultado del turno"><div className="pp-results"><span><Check/>{count.correct} aciertos</span><span><SkipForward/>{count.pass} pasadas</span><span><Ban/>{count.forbidden} prohibidas</span></div></Panel>
      <Button icon={<ArrowRight size={20}/>} onClick={next}>{isLastTurn(match)?'Ver resultados':'Siguiente equipo'}</Button>{score}
    </GameShell>
  }
  const ranking=standings(match.teams),winners=ranking.filter(s=>s.rank===1);
  return <GameShell title={title} subtitle="Partida terminada" icon={icon} onExit={exit}>
    <BigCard variant="good" eyebrow={winners.length>1?'Empate en primer lugar':'Equipo ganador'}><Trophy size={40}/><h2>{winners.map(w=>w.team.name).join(' · ')}</h2><p>{winners[0].team.score} puntos</p></BigCard>
    <Panel title="Clasificación final"><ol className="pp-ranking">{ranking.map(({team:t,rank})=><li key={t.id}><strong>{rank}. {t.name}</strong><span>{t.score} pts</span></li>)}</ol></Panel>
    <Button icon={<RotateCcw size={20}/>} onClick={()=>commit(createMatch(match.settings))}>Jugar otra vez</Button>
    <Button variant="secondary" onClick={setup}>Cambiar configuración</Button>
  </GameShell>;
}
