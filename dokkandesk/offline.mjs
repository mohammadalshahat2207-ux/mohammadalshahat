import { readdirSync, writeFileSync } from "node:fs";
const files = readdirSync("out/_next/static", { recursive: true })
  .map((s) => s.replaceAll("\\", "/"))
  .filter((s) => /\.(css|js|woff2?)$/.test(s))
  .map((s) => "./_next/static/" + s);
writeFileSync(
  "out/sw.js",
  `const key="dokkan-${Date.now()}"
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./',...${JSON.stringify(files)}])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('dokkan-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(key).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))}`,
);
