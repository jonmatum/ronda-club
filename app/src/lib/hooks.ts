import {useState,useRef,useEffect,useCallback} from 'react';
export function useLocalStorage<T>(key:string,initial:T):[T,(value:T|((previous:T)=>T))=>void]{const [state,setState]=useState<T>(()=>{try{const raw=localStorage.getItem('ronda.'+key);return raw?JSON.parse(raw) as T:initial}catch{return initial}});useEffect(()=>{try{localStorage.setItem('ronda.'+key,JSON.stringify(state))}catch{}},[key,state]);return[state,setState]}
export function useCountdown(onEnd?:()=>void){const [remaining,setRemaining]=useState(0),[running,setRunning]=useState(false);const ms=useRef(0),deadline=useRef(0),timer=useRef<ReturnType<typeof setInterval>|null>(null),end=useRef(onEnd);end.current=onEnd;
 const clear=useCallback(()=>{if(timer.current!==null)clearInterval(timer.current);timer.current=null},[]);
 const pause=useCallback(()=>{if(timer.current===null)return;ms.current=Math.max(0,deadline.current-performance.now());setRemaining(Math.ceil(ms.current/1000));clear();setRunning(false)},[clear]);
 const run=useCallback((duration:number)=>{clear();ms.current=duration;deadline.current=performance.now()+duration;setRemaining(Math.ceil(duration/1000));setRunning(true);timer.current=setInterval(()=>{const left=Math.max(0,deadline.current-performance.now());ms.current=left;setRemaining(Math.ceil(left/1000));if(left<=0){clear();setRunning(false);end.current?.()}},80)},[clear]);
 const start=useCallback((seconds:number)=>run(Math.max(0,seconds)*1000),[run]);
 const resume=useCallback(()=>{if(timer.current===null&&ms.current>0)run(ms.current)},[run]);
 const reset=useCallback((seconds=0)=>{clear();ms.current=Math.max(0,seconds)*1000;setRemaining(Math.ceil(ms.current/1000));setRunning(false)},[clear]);
 useEffect(()=>{const handler=()=>{if(document.hidden)pause()};document.addEventListener('visibilitychange',handler);return()=>{document.removeEventListener('visibilitychange',handler);clear()}},[pause,clear]);
 return {remaining,running,start,pause,resume,reset};
}
