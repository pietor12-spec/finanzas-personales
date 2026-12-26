import { chromium } from 'playwright'; import fs from 'fs';
// node dibuja.mjs salida escala comps modos
const AQUI=new URL('.',import.meta.url).pathname, CHROME=process.env.CHROME||'/usr/bin/google-chrome'; // Chrome instalado
const [,, out, esc, comps, modos='d']=process.argv; fs.mkdirSync(out,{recursive:true}); const S=+esc, TAM={pc:[2240,1260],movil:[1080,2340]};
const coc=fs.readFileSync(AQUI+'paisajes.js','utf8'), corte=coc.indexOf('  function LMsuelo()');
const src=fs.readFileSync(AQUI+'modelos.js','utf8').split('  /* ── datos que llegan de la app ── */')[0]+coc.slice(0,corte)+fs.readFileSync(AQUI+'banco-y-casa.js','utf8')+coc.slice(corte);
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const guarda=async(p,f,n,W,H)=>{const u=await p.evaluate(([f,W,H])=>{const g=eval(f),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(g,0,0,W,H);return c.toDataURL('image/png')},[f,W,H]); fs.writeFileSync(n,Buffer.from(u.split(',')[1],'base64'));};
for(const q of comps.split(',')){const t0=Date.now(),p=await b.newPage(); p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500))); p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,500))}); await p.setContent('<body></body>'); await p.addScriptTag({path:AQUI+'node_modules/three/build/three.min.js'}); await p.addScriptTag({content:src});
 if(q.startsWith('pila')){const W=240,H=1500; console.log(q,JSON.stringify(await p.evaluate(([c,W,H])=>HORNO.pilaSola(c,W,H,46),[q=='pilaC'?1:0,W,H]))); await guarda(p,`HORNO.pintaPila(${W},${H},3)`,`${out}/${q}.png`,W,H);}
 else {const [c,f]=q.split('.'),[W,H]=TAM[f].map(v=>Math.round(v*S)); await p.evaluate(([c,f,W,H])=>HORNO.montaF(c,f,W,H),[c,f,W,H]); for(const m of modos.split(',')) await guarda(p,`HORNO.pinta(${m[0]=='n'?1:0},1,${W},${H},${S<1?1.5:2})`,`${out}/${c}-${f}-${m}.png`,W,H);}
 await p.close(); console.log(q,Date.now()-t0);}
await b.close();
