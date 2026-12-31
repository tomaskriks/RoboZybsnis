import { defineConfig } from 'vite'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
// After the build: write a service worker that precaches every file, so the game works offline.
const sw = () => ({ name: 'sw', closeBundle() { const d = process.env.OUT || 'dist', list = []; const walk = p => fs.readdirSync(path.join(d, p)).forEach(f => { const q = p ? `${p}/${f}` : f; fs.statSync(path.join(d, q)).isDirectory() ? walk(q) : list.push(q); }); walk(''); const files = list.filter(f => f !== 'sw.js' && !f.endsWith('.woff')); const h = crypto.createHash('sha1'); files.forEach(f => h.update(fs.readFileSync(path.join(d, f)))); const v = h.digest('hex').slice(0, 10);
  fs.writeFileSync(`${d}/sw.js`, `const C='burzgis-${v}',F=${JSON.stringify(['./', ...files])};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('burzgis-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Another game on the same address may clear every saved copy: put back what is missing whenever the page is opened.
const heal=()=>caches.open(C).then(async c=>{for(const f of F)if(!(await c.match(f)))await c.add(new Request(f,{cache:'reload'}));}).catch(()=>{});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;if(e.request.mode==='navigate')e.waitUntil(heal());e.respondWith(caches.match(e.request,{ignoreSearch:true,ignoreVary:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('./'):Response.error())))});
`); } });
export default defineConfig({ base: './', define: { __VERSION__: JSON.stringify(JSON.parse(fs.readFileSync('package.json')).version) }, build: { outDir: process.env.OUT || 'dist', emptyOutDir: true, target: 'es2020', chunkSizeWarningLimit: 1500, assetsInlineLimit: 0 }, plugins: [sw()] });
