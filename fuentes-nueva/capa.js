/* ═══════════ Finanzas · versión nueva: paisaje y portada ═══════════
   Solo lee lo que ya calcula la app. Nunca escribe en los datos. */
(function(){
  const $ = id => document.getElementById(id), RUTA = 'img/', TAM = {pc:[2240,1260], movil:[1080,2340]}, PILA = [224,1361,46];
  const html = document.documentElement, B = document.body;
  /* ── piezas nuevas ── */
  const bar = document.createElement('header'); bar.id = 'barra';
  const NOM = {resumen:'Resumen', ingresos:'Ingresos y gastos', registro:'Registro', categorias:'Categorías', recurrentes:'Recurrentes', anual:'Anual'};
  bar.innerHTML = '<button type="button" class="b-logo" aria-label="Abrir menú"><img src="../logo5.svg" alt=""><i id="b-sync" title="Sincronización"></i><span>Finanzas</span></button><nav class="b-nav" aria-label="Secciones">'
    + NAV.map(n=>`<button type="button" data-t="${n.id}">${NOM[n.id]}</button>`).join('') + '</nav><div class="b-seg" role="group" aria-label="Perfil"><button type="button" data-p="sergio">Sergio</button><button type="button" data-p="comunes">Comunes</button></div><button type="button" class="b-add">Añadir</button>';
  const pie = document.createElement('nav'); pie.id = 'pie'; pie.setAttribute('aria-label','Navegación');
  pie.innerHTML = `<button type="button" data-t="resumen">${ICON.resumen}Resumen</button><button type="button" data-t="registro">${ICON.registro}Registro</button><button type="button" class="add" aria-label="Añadir movimiento">+</button><button type="button" data-t="recurrentes">${ICON.recurrentes}Fijos</button><button type="button" data-m="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menú</button>`;
  const esc3 = document.createElement('div'); esc3.id = 'esce'; esc3.innerHTML = '<div class="cua dia"><img alt=""><img alt=""></div><div class="cua noc"><img alt=""><img alt=""></div><div class="des"></div>';
  const velo = document.createElement('div'); velo.id = 'velo';
  const por = document.createElement('div'); por.id = 'portada';
  const per = '<span class="p-per"><button type="button" data-paso="-1" aria-label="Anterior">‹</button><button type="button" class="p-ran" title="Cambiar entre mes, año y todo"></button><button type="button" data-paso="1" aria-label="Siguiente">›</button></span>';
  por.innerHTML = '<section class="esc" id="s-hero" data-mom="hero"><div class="fijo"><div class="p-txt"><div class="p-lead"><span id="p-lead"></span>'+per+'</div><div class="p-bal" id="p-bal"></div><div class="p-aba"><div class="p-par" id="p-par"></div><div class="p-acc"><button type="button" class="p-btn" data-ir="panel">Ver cuentas</button><button type="button" class="p-btn sec" data-ir="s-meses">Mes a mes</button></div></div></div></div></section>'
    + '<section class="esc" id="s-gastos" data-mom="gastos"><div class="fijo"><div class="p-txt"><h2 class="p-tit" id="g-tit"></h2><p class="p-baj" id="g-baj"></p></div><div class="g-pil" id="g-pil"></div></div></section>'
    + '<section class="esc" id="s-meses" data-mom="meses"><div class="fijo"><div class="p-txt"><h2 class="p-tit" id="m-tit"></h2><div class="p-par" id="m-par"></div><div class="m-ley"><span><i></i>Ingresos</span><span><i class="c"></i>Gastos</span></div></div><div class="m-pil" id="m-pil"></div></div></section>';
  const panel = document.createElement('main'); panel.id = 'panel'; const cab = document.createElement('div'); cab.id = 'cabT';
  const tabs = [...document.querySelectorAll('.tab-content')];
  tabs[0].before(esc3, velo, por, panel); B.prepend(bar); B.append(pie); panel.append(cab, ...tabs); cab.append($('hdrTitle'), $('periodHost'), $('mvPeriodSlot'));

  /* ── escenario ── */
  const cuas = [esc3.children[0], esc3.children[1]], cara = [0,0], pues = ['',''], cache = {};
  const carga = n => cache[n] || (cache[n] = new Promise((ok,no)=>{ const i = new Image(); i.onload = ()=>(i.decode?i.decode().catch(()=>0):Promise.resolve()).then(()=>ok(i)); i.onerror = ()=>{ delete cache[n]; no(); }; i.src = RUTA+n+'.webp'; }));
  let primera; const lista = new Promise(r=>primera=r); let adel = false, AN = 0, AL = 0;
  const fmt = () => innerWidth/innerHeight < .82 ? 'movil' : 'pc';
  function encuadra(){ AN = innerWidth; AL = esc3.clientHeight || innerHeight; const f = fmt(), [w,h] = TAM[f], e = Math.max(AN/w, AL/h), x = (AN-w*e)*(f==='pc'?.86:.5), y = (AL-h*e)*(f==='pc'?.6:.45);
    cuas.forEach(q=>{ q.style.width = (w*e).toFixed(1)+'px'; q.style.height = (h*e).toFixed(1)+'px'; q.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }); }
  function viste(){ const f = fmt(), base = ST.profile+'-'+f, osc = TEMA==='dark'; esc3.children[2].style.backgroundImage = `url("${RUTA}${base}-b${osc?'n':'d'}.webp")`; encuadra();
    const pon = (k,suf) => { const n = base+suf; if (pues[k]===n) return Promise.resolve(); pues[k] = n; return carga(n).then(i=>{ if (pues[k]!==n) return; const q = cuas[k].children, a = q[cara[k]], b = q[cara[k]=1-cara[k]]; b.src = i.src; b.classList.add('on'); a.classList.remove('on'); }).catch(()=>{ pues[k]=''; }); };
    pon(osc?1:0, osc?'-n':'-d').then(()=>{ primera(); if (adel){ pon(osc?0:1, osc?'-d':'-n'); return; } adel = true; const idle = window.requestIdleCallback || (g=>setTimeout(g,300)); idle(()=>{ pon(osc?0:1, osc?'-d':'-n'); const o = ST.profile==='sergio'?'comunes':'sergio'; ['-d','-n','-bd'].forEach(s=>carga(o+'-'+f+s).catch(()=>0)); }); }); }

  /* ── pilas: alto en monedas enteras ── */
  function pila(val, max, w, hMax, cobre){ const el = document.createElement('span'); el.className = 'pl'+(cobre?' c':''); el.style.width = w+'px'; const elip = w*.333, alto = w*PILA[1]/PILA[0], mon = (alto-elip)/PILA[2], tope = Math.max(1, Math.min(PILA[2], Math.floor((hMax-elip)/mon)));
    const n = val>0 ? Math.max(1, Math.round(val/max*tope)) : 0; el.style.height = (n ? elip+n*mon : 0).toFixed(1)+'px'; el.style.borderRadius = `0 0 50% 50% / 0 0 ${(elip/2).toFixed(1)}px ${(elip/2).toFixed(1)}px`; return el; }
  let mSel = null, firmaMes = '';
  const cifra = n => eur(n).replace(/\s?€$/,'');
  function pinta(){
    if (ST.tab!=='resumen') return; const movil = innerWidth<=820, pr = periodRecords(), ing = sumBy(pr,'Ingreso'), gas = sumBy(pr,'Gasto'), bal = ing-gas, tasa = ing>0 ? Math.round(bal/ing*100)+' %' : '—', nom = ST.profile==='comunes' ? (movil?'Comunes':'Balance de los dos') : (movil?'Balance':'Balance de Sergio');
    $('p-lead').textContent = movil ? 'Balance' : nom; por.querySelectorAll('.p-ran').forEach(e=>e.textContent = ST.rango==='Total' ? 'Todo' : ST.rango==='Anual' ? ST.year : MESES[ST.month].slice(0,3)+' '+ST.year); por.querySelectorAll('[data-paso]').forEach(e=>e.style.visibility = ST.rango==='Total'?'hidden':'');
    $('p-bal').innerHTML = cifra(bal)+'<small>€</small>'; $('p-bal').style.fontSize = cifra(bal).length>7 ? (movil?'18.5vw':'clamp(64px,8.2vw,140px)') : '';
    $('p-par').innerHTML = `<div class="up"><b>${eur(ing)}</b>Ingresos</div><div class="dn"><b>${eur(gas)}</b>Gastos</div><div><b>${tasa}</b>Ahorro</div>`;
    /* gastos por categoría */
    const cat = donutData('Gasto').filter(d=>d.value>0), top = cat.length>6 ? cat.slice(0,5).concat({name:'Resto', value:cat.slice(5).reduce((a,d)=>a+d.value,0), resto:1}) : cat;
    $('g-tit').innerHTML = movil ? eur(gas)+' en gastos' : eur(gas)+'<br>en gastos'; $('g-baj').textContent = !cat.length ? 'Sin gastos en este periodo.' : (movil ? periodoLabel()+'.' : 'Cada pila, una categoría. Toca una para ver sus movimientos. '+periodoLabel()+'.');
    const gp = $('g-pil'); gp.innerHTML = ''; gp.style.gridTemplateColumns = movil ? '' : `repeat(${Math.max(3,top.length)},minmax(0,1fr))`; const max = Math.max(1, ...top.map(d=>d.value)), gh = gp.clientHeight, filas = movil ? Math.ceil(top.length/3) : 1, gw = (gp.clientWidth || (movil?358:790)) / (movil?3:6); const gw2 = Math.min(movil?64:104, gw*.8), hMax = Math.max(70, (gh || (movil?460:600))/Math.max(1,filas) - (movil?66:84));
    top.forEach((d,i)=>{ const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--i', i); const p = pila(d.value, max, gw2, hMax, true); const n = document.createElement('span'); n.textContent = d.name; const v = document.createElement('b'); v.textContent = eur(d.value); b.append(p, n, v); b.onclick = ()=>{ ST.regTipo = 'Gasto'; ST.regCat = d.resto ? 'Todos' : d.name; ST.regQ = ''; setTab('registro'); window.scrollTo(0,0); }; gp.append(b); });
    /* mes a mes */
    const y = ST.year, hoy = new Date(), I = Array(12).fill(0), G = Array(12).fill(0); recs().forEach(r=>{ const p = (r.fecha||'').split('-'); if (+p[0]!==y) return; if (r.tipo==='Ingreso') I[p[1]-1] += r.cantidad; else if (r.tipo==='Gasto') G[p[1]-1] += r.cantidad; });
    const fm = ST.profile+y+ST.rango+ST.month; if (fm!==firmaMes || mSel==null){ firmaMes = fm; mSel = ST.rango==='Mensual' ? ST.month : y===hoy.getFullYear() ? hoy.getMonth() : 11; }
    const mp = $('m-pil'); mp.innerHTML = ''; const mm = Math.max(1, ...I, ...G), mw = (mp.clientWidth || (movil?362:800))/12, mh = Math.max(60, (mp.clientHeight || 330) - 44), w1 = Math.max(10, Math.min(30, (mw-(movil?3:10))/2));
    MESES.forEach((m,i)=>{ const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', m); const s = document.createElement('span'); s.textContent = movil ? m[0] : m.slice(0,3); b.append(pila(I[i],mm,w1,mh), pila(G[i],mm,w1,mh,true), s); b.onclick = ()=>{ mSel = i; mes(); }; mp.append(b); });
    function mes(){ const i = mSel; $('m-tit').innerHTML = MESES[i]+`<small>${y}</small>`; $('m-par').innerHTML = `<div class="up"><b>${eur(I[i])}</b>Ingresos</div><div class="dn"><b>${eur(G[i])}</b>Gastos</div><div><b>${eur(I[i]-G[i])}</b>Balance</div>`; [...mp.children].forEach((b,j)=>b.classList.toggle('on', j===i)); }
    mes(); }
  function marca(){ B.dataset.tab = ST.tab; html.classList.toggle('encaje', ST.tab==='resumen'); if (ST.tab!=='resumen') B.dataset.mom = 'panel'; else if (!B.dataset.mom || scrollY<innerHeight*.4) B.dataset.mom = 'hero';
    document.querySelectorAll('#barra [data-t],#pie [data-t]').forEach(b=>b.classList.toggle('on', b.dataset.t===ST.tab)); bar.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on', b.dataset.p===ST.profile)); }

  /* ── engancharse a la app: después de pintar ella, pinta la portada ── */
  const _ra = renderAhora; renderAhora = function(){ _ra(); marca(); viste(); pinta(); };
  const _sb = syncBadge; syncBadge = function(t,c){ _sb(t,c); const i = $('b-sync'); if (i){ i.className = c||''; i.title = t; } };
  const _st = setTab; setTab = function(id){ const era = ST.tab; _st(id); marca(); if (era!==id) window.scrollTo(0,0); };
  new IntersectionObserver(es=>es.forEach(e=>{ if (e.isIntersecting && ST.tab==='resumen') B.dataset.mom = e.target.dataset.mom || 'panel'; }), {rootMargin:'-50% 0px -49% 0px'}).observe($('s-hero'));
  { const o = new IntersectionObserver(es=>es.forEach(e=>{ if (e.isIntersecting && ST.tab==='resumen') B.dataset.mom = e.target.dataset.mom || 'panel'; }), {rootMargin:'-50% 0px -49% 0px'}); [$('s-gastos'),$('s-meses'),panel].forEach(e=>o.observe(e)); }
  /* ── botones ── */
  document.addEventListener('click', e=>{ const b = e.target.closest('#barra button,#pie button,#portada button'); if (!b) return; const d = b.dataset;
    if (b.classList.contains('b-logo') || d.m) openDrawer(); else if (b.classList.contains('b-add') || b.classList.contains('add')) openAdd();
    else if (d.t){ if (d.t===ST.tab) window.scrollTo({top:0,behavior:'smooth'}); setTab(d.t); } else if (d.p) setProfile(d.p); else if (d.paso) stepPeriod(+d.paso); else if (d.ir) $(d.ir).scrollIntoView({behavior:'smooth'});
    else if (b.classList.contains('p-ran')) setRango({Anual:'Mensual', Mensual:'Total', Total:'Anual'}[ST.rango]); });
  let rz; addEventListener('resize', ()=>{ if (innerWidth!==AN || Math.abs(esc3.clientHeight-AL)>40){ clearTimeout(rz); rz = setTimeout(()=>{ viste(); pinta(); }, 80); } });
  { const i = $('b-sync'), c = $('cloudPill'); if (i && c){ i.className = c.className.replace('cloud-pill','').trim(); i.title = c.textContent; } }
  marca(); viste(); renderAll();
  const sp = $('splash'); if (sp) Promise.race([Promise.all([lista, document.fonts ? document.fonts.ready : 0]), new Promise(r=>setTimeout(r,3500))]).then(()=>{ requestAnimationFrame(()=>{ pinta(); sp.classList.add('out'); setTimeout(()=>sp.remove(), 380); }); });
})();
