import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=path.resolve('dist');const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const files=walk(root).filter(f=>!f.endsWith('.map')&&!f.endsWith('sw.js')).map(f=>path.relative(root,f).split(path.sep).join('/')).sort();
const hash=crypto.createHash('sha256');for(const file of files){hash.update(file);hash.update(fs.readFileSync(path.join(root,file)))}
const revision=hash.digest('hex').slice(0,16);
fs.writeFileSync(path.join(root,'sw.js'),`'use strict';
const PREFIX='ronda-club:'+self.registration.scope+':',CACHE=PREFIX+${JSON.stringify(revision)},FILES=${JSON.stringify(files.map(f=>'./'+f))};
const SCOPE=new URL(self.registration.scope),ASSETS=new Set(FILES.map(f=>new URL(f,SCOPE).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==SCOPE.origin)return;const shell=u.pathname===SCOPE.pathname||u.pathname===new URL('index.html',SCOPE).pathname;if(req.mode==='navigate'?!shell:!ASSETS.has(u.href))return;e.respondWith(caches.open(CACHE).then(async c=>(await c.match(req.mode==='navigate'?'./index.html':req))||fetch(req)))});
`);
fs.writeFileSync(path.join(root,'.nojekyll'),'');console.log('Offline PWA',revision,files.length,'assets');
