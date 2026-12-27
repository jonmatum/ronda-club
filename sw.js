'use strict';
const PREFIX='ronda-club:'+self.registration.scope+':',CACHE=PREFIX+"aac323226f167220",FILES=["./assets/index-B25S9QF6.css","./assets/index-BISc2Hhv.js","./icon.svg","./icons/icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./index.html","./manifest.webmanifest","./sounds/correct.wav","./sounds/count.wav","./sounds/end.wav","./sounds/pass.wav","./sounds/start.wav","./sounds/tick.wav"];
const SCOPE=new URL(self.registration.scope),ASSETS=new Set(FILES.map(f=>new URL(f,SCOPE).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==SCOPE.origin)return;const shell=u.pathname===SCOPE.pathname||u.pathname===new URL('index.html',SCOPE).pathname;if(req.mode==='navigate'?!shell:!ASSETS.has(u.href))return;e.respondWith(caches.open(CACHE).then(async c=>(await c.match(req.mode==='navigate'?'./index.html':req))||fetch(req)))});
