import {useEffect,useState} from 'react';
import {ArrowRight,Download,Drama,EyeOff,ShieldCheck,Timer as TimerIcon,MessageCircleOff,Layers,WifiOff,CircleHelp} from 'lucide-react';
import {Button,Panel,SoundToggle} from './components/ui';
import {unlockAudio} from './lib/audio';
import Infiltrado from './games/infiltrado';
import CincoSegundos from './games/cinco-segundos';
import PalabrasProhibidas from './games/palabras-prohibidas';
type Route='home'|'infiltrado'|'cinco-segundos'|'palabras-prohibidas';
const games=[
 {id:'infiltrado' as const,title:'El infiltrado',tag:'DEDUCCIÓN',players:'4–12 personas',icon:EyeOff,description:'Una persona no conoce la palabra secreta. Den pistas, escuchen y voten.',tone:'mint'},
 {id:'cinco-segundos' as const,title:'5 segundos',tag:'RAPIDEZ',players:'2–12 equipos',icon:TimerIcon,description:'Decí tres cosas antes de que el tiempo llegue a cero.',tone:'yellow'},
 {id:'palabras-prohibidas' as const,title:'Palabras prohibidas',tag:'PISTAS',players:'2–12 equipos',icon:MessageCircleOff,description:'Explicá la palabra sin usar las tres palabras prohibidas.',tone:'purple'},
];
const views={infiltrado:Infiltrado,'cinco-segundos':CincoSegundos,'palabras-prohibidas':PalabrasProhibidas};
const route=():Route=>{const hash=location.hash.slice(1);return games.some(g=>g.id===hash)?hash as Route:'home'};
type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
function InstallPanel(){
 const [prompt,setPrompt]=useState<InstallEvent|null>(null),[guide,setGuide]=useState(false),[installed,setInstalled]=useState(()=>matchMedia('(display-mode: standalone)').matches||Boolean((navigator as Navigator&{standalone?:boolean}).standalone)),[offline,setOffline]=useState(false);
 const nav=navigator as Navigator&{install?:()=>Promise<unknown>};
 useEffect(()=>{const onPrompt=(e:Event)=>{e.preventDefault();setPrompt(e as InstallEvent)},onInstalled=()=>{setInstalled(true);setGuide(false);setPrompt(null)};window.addEventListener('beforeinstallprompt',onPrompt);window.addEventListener('appinstalled',onInstalled);const check=async()=>{try{const reg=await navigator.serviceWorker?.getRegistration(location.href);const scope=new URL('./',location.href).href;setOffline(!!reg?.active&&!!navigator.serviceWorker.controller&&reg.scope===scope&&(await caches.keys()).some(k=>k.startsWith('ronda-club:'+scope+':')))}catch{}};void check();navigator.serviceWorker?.addEventListener('controllerchange',check);navigator.serviceWorker?.ready.then(check).catch(()=>{});return()=>{window.removeEventListener('beforeinstallprompt',onPrompt);window.removeEventListener('appinstalled',onInstalled);navigator.serviceWorker?.removeEventListener('controllerchange',check)}},[]);
 if(installed)return <p className="install-status"><ShieldCheck size={17}/> Aplicación instalada {offline?'· lista sin conexión':''}</p>;
 return <Panel className="install-panel"><div className="install-copy"><span className="pill"><WifiOff size={14}/>{offline?'Lista sin conexión':'Juegos sin registro'}</span><strong>Una app para todas las rondas.</strong><p>Guardala en la pantalla de inicio después de la primera carga.</p></div><Button variant="secondary" icon={<Download size={20}/>} onClick={async()=>{try{if(prompt){await prompt.prompt();await prompt.userChoice;setPrompt(null)}else if(nav.install)await nav.install();else setGuide(v=>!v)}catch{setGuide(true)}}}>{prompt||nav.install?'Instalar aplicación':'Cómo agregar a inicio'}</Button>{guide&&<p className="install-guide">En iPhone abrí en Safari, tocá Compartir → Agregar a pantalla de inicio → Agregar. En Android elegí Instalar aplicación desde el navegador.</p>}</Panel>
}
export default function App(){
 const [current,setCurrent]=useState<Route>(route);
 useEffect(()=>{const change=()=>{setCurrent(route());window.scrollTo({top:0,behavior:'instant'})};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[]);
 const navigate=(r:Route)=>{unlockAudio();location.hash=r==='home'?'':r;setCurrent(r);window.scrollTo({top:0,behavior:'instant'})};
 if(current!=='home'){const View=views[current];return <View onExit={()=>navigate('home')}/>}
 return <main className="home">
 <header className="brand"><div className="brand-mark"><Layers size={30} strokeWidth={2.4}/></div><div><p className="eyebrow">JUEGOS DE FIESTA</p><h1>Ronda Club</h1></div><SoundToggle/></header>
 <section className="hero"><span className="pill"><ShieldCheck size={15}/> Un teléfono · toda la familia</span><h2>Que empiece<br/><span>la diversión.</span></h2><p>Elegí un juego, reuní al equipo y pasá el teléfono. Sin anuncios, sin cuentas, sin complicaciones.</p></section>
 <section className="game-grid" aria-label="Elegir un juego">{games.map(g=>{const Icon=g.icon;return <button key={g.id} className={'game-tile tone-'+g.tone} onClick={()=>navigate(g.id)}><div className="tile-top"><div className="tile-icon"><Icon size={32} strokeWidth={2.2}/></div><span className="tile-tag">{g.tag}</span></div><h2>{g.title}</h2><p>{g.description}</p><div className="tile-foot"><span>{g.players}</span><span className="tile-action">Jugar <ArrowRight size={17}/></span></div></button>})}
 <a className="game-tile tone-blue external" href="https://jonmatum.github.io/charadas-express/" aria-label="Abrir Charadas Express"><div className="tile-top"><div className="tile-icon"><Drama size={32}/></div><span className="tile-tag">MÍMICA</span></div><h2>Charadas Express</h2><p>Adiviná las palabras con el teléfono en la frente. Nuestra primera ronda.</p><div className="tile-foot"><span>2–12 equipos</span><span className="tile-action">Jugar <ArrowRight size={17}/></span></div></a></section>
 <InstallPanel/><footer className="home-footer"><CircleHelp size={16}/> Contenido familiar. Los nombres y puntajes se quedan en tu dispositivo.</footer></main>
}
