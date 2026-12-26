/* ══════════════════════════════════════════════════════════════
   ESCENA 3D · los dos edificios
   Cada ventana es un mes: se enciende si ese mes entró el alquiler.
   Cada pieza del edificio lleva el gasto que le corresponde.
   Solo lee los datos de la app; nunca los cambia.
   ══════════════════════════════════════════════════════════════ */
const Escena = (function () {
  const nada = { pinta() {}, vista() {}, ok: false };
  const lienzoGL = document.createElement("canvas"); lienzoGL.id = "gl";
  if (!window.THREE) return nada;
  const T = THREE;
  let R;
  try { R = new T.WebGLRenderer({ canvas: lienzoGL, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return nada; }
  const movil = Math.min(screen.width, screen.height) < 700;
  let dpr = Math.min(devicePixelRatio || 1, movil ? 1.9 : 1.75);
  R.setPixelRatio(dpr); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .86;
  const esc3 = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 120);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* ── luz de estudio ── */
  {
    const s = new T.Scene(), g = new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "varying vec3 p;void main(){vec3 c=mix(vec3(.50,.48,.46),vec3(.80,.88,1.05),smoothstep(-.25,.5,p.y));gl_FragColor=vec4(c,1.);}" })); s.add(g);
    [[-9, 7, 7, 7, 9, 5.5], [10, 4, 3, 3, 9, 3.2], [0, 14, 0, 12, 12, 2.2]].forEach(([x, y, z, w, h, i]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); });
    const pm = new T.PMREMGenerator(R); esc3.environment = pm.fromScene(s, .03).texture; pm.dispose();
  }
  const sol = new T.DirectionalLight(0xfff2dd, 2.6); sol.position.set(-7, 11, 9); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.bias = -.0004; sol.shadow.normalBias = .03;
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 10, bottom: -5, near: 1, far: 40 }); esc3.add(sol);
  const hemi = new T.HemisphereLight(0xdfe9ff, 0xb9a998, .4); esc3.add(hemi);
  const relleno = new T.DirectionalLight(0x9db4ff, 0); relleno.position.set(8, 6, 6); esc3.add(relleno);

  /* ── texturas dibujadas ── */
  let sem = 5; const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  function tex(w, h, f, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
  function ladrillo(relieve) {
    return tex(512, 512, (x, w, h) => {
      x.fillStyle = relieve ? "#444" : "#8F6A55"; x.fillRect(0, 0, w, h); const H = 16, L = 64; sem = 9;
      for (let j = 0; j < h / H; j++) for (let i = -1; i < w / L; i++) { const a = rnd(), b = rnd(); x.fillStyle = relieve ? "#ddd" : `hsl(${17 + a * 7},${41 + b * 12}%,${29 + a * 9}%)`; x.fillRect(i * L + (j % 2 ? L / 2 : 0) + 1.5, j * H + 1.5, L - 3, H - 3); }
    }, true);
  }
  const revoco = () => tex(512, 512, (x, w, h) => { x.fillStyle = "#CFAC69"; x.fillRect(0, 0, w, h); sem = 4; for (let k = 0; k < 9000; k++) { x.fillStyle = rnd() < .5 ? `rgba(120,85,35,${rnd() * .09})` : `rgba(255,238,200,${rnd() * .1})`; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } }, true);
  const lamas = () => tex(64, 64, (x, w, h) => { x.fillStyle = "#F1F0EB"; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { x.fillStyle = "rgba(90,95,110,.5)"; x.fillRect(0, i * 16 + 13, w, 3); x.fillStyle = "rgba(255,255,255,.9)"; x.fillRect(0, i * 16 + 2, w, 3); } }, true);
  const tejas = () => tex(256, 256, (x, w, h) => { sem = 8; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const a = rnd(), g = x.createLinearGradient(i * 32, 0, i * 32 + 32, 0), l = 38 + a * 11; g.addColorStop(0, `hsl(${15 + a * 9},36%,${l * .55}%)`); g.addColorStop(.5, `hsl(${15 + a * 9},38%,${l * 1.15}%)`); g.addColorStop(1, `hsl(${15 + a * 9},36%,${l * .55}%)`); x.fillStyle = g; x.fillRect(i * 32, j * 32, 32, 32); x.fillStyle = "rgba(40,18,10,.45)"; x.fillRect(i * 32, j * 32 + 28, 32, 4); } }, true);
  const adoquin = () => tex(256, 256, (x, w, h) => { x.fillStyle = "#A9AEB8"; x.fillRect(0, 0, w, h); sem = 6; for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { x.fillStyle = `hsl(218,9%,${76 + rnd() * 7}%)`; x.fillRect(i * 32 + (j % 2) * 16 + .8, j * 16 + .8, 30.4, 14.4); } }, true);
  const M = (c, r = .8, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: 0 }, o));
  const mats = {
    ladrillo: M(0xffffff, .88, { map: ladrillo(), bumpMap: ladrillo(true), bumpScale: .6 }), ocre: M(0xffffff, .92, { map: revoco() }), ocreC: M(0xD9BC80, .85), banda: M(0x4B2D22, .7), bronce: M(0x4A3427, .45, { metalness: .25 }), portal: M(0x4B2A1C, .5), persiana: M(0xffffff, .6, { map: lamas() }), tejado: M(0xffffff, .85, { map: tejas() }), forjado: M(0xA9A59C, .85), grava: M(0xB5B2AA, 1), seto: M(0x34592B, 1), palma: M(0x5C7F3A, .8, { side: T.DoubleSide }), palma2: M(0x7B9A4C, .8, { side: T.DoubleSide }), vidrioE: M(0x3A4A50, .1, { metalness: .3, envMapIntensity: 1.3 }),
    blanco: M(0xF4F3EF, .55), hormigon: M(0xD9DBDD, .8), acera: M(0xffffff, .9, { map: adoquin() }), canto: M(0xF7F8FA, .5), cesped: M(0x7FA05A, 1), asfalto: M(0x596070, .95),
    metal: M(0x9AA3B0, .32, { metalness: .9 }), grafito: M(0x2B3142, .5, { metalness: .3 }), pizarra: M(0x465066, .55), teja: M(0xB9634A, .8),
    toldo: M(0x1F6B4A, .75, { side: T.DoubleSide }), madera: M(0x7A4B2C, .55), tronco: M(0x6B5140, .95), hoja: M(0x3F6B34, 1), hoja2: M(0x527F3F, 1), azul: M(0x2C5E86, .5), laton: M(0xD0A24A, .3, { metalness: .85 }),
    yeso: M(0xF1EEE8, .9), parquet: M(0xffffff, .5, { map: tex(256, 256, (x, w, h) => { sem = 3; for (let j = 0; j < 16; j++) for (let i = -1; i < 4; i++) { x.fillStyle = `hsl(${28 + rnd() * 5},46%,${50 + rnd() * 12}%)`; x.fillRect(i * 64 + (j % 3) * 22, j * 16, 63, 15); } }, true) }), tela: M(0x8FA3C8, .95), sofa: M(0x2440C8, .9), sofa2: M(0xD08A3C, .9),
    vidrio: M(0x222D45, .08, { metalness: .35, envMapIntensity: 1.5 }), agua: M(0x2F86A6, .08, { metalness: .15, envMapIntensity: 1.4 }), barandilla: M(0x2B3142, .45, { metalness: .5 }), luz: M(0xFFF3D0, .4, { emissive: 0xFFD27A, emissiveIntensity: .1 })
  };

  /* ── geometría ── */
  function une(gs) { let nv = 0, ni = 0; gs.forEach(g => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U2 = new Float32Array(nv * 2), I = new Uint32Array(ni); let v = 0, i = 0;
    gs.forEach(g => { const n = g.attributes.position.count; P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); if (g.attributes.uv) U2.set(g.attributes.uv.array, v * 2);
      const c = g.index ? g.index.count : n; for (let k = 0; k < c; k++) I[i + k] = (g.index ? g.index.array[k] : k) + v; v += n; i += c; });
    const o = new T.BufferGeometry(); o.setAttribute("position", new T.BufferAttribute(P, 3)); o.setAttribute("normal", new T.BufferAttribute(N, 3)); o.setAttribute("uv", new T.BufferAttribute(U2, 2)); o.setIndex(new T.BufferAttribute(I, 1)); return o; }
  function uvMundo(g, k) { const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let a, b; if (az >= ax && az >= ay) { a = p.getX(i); b = p.getY(i); } else if (ax >= ay) { a = p.getZ(i); b = p.getY(i); } else { a = p.getX(i); b = p.getZ(i); } u[i * 2] = a * k; u[i * 2 + 1] = b * k; } g.setAttribute("uv", new T.BufferAttribute(u, 2)); return g; }
  const caja = (w, h, d, x = 0, y = 0, z = 0) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); return g; };
  /* caja con canto redondeado: el brillo del borde es lo que la hace parecer real */
  function suave(w, h, d, x = 0, y = 0, z = 0, r = .035) { const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, h - 2 * r), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3, steps: 1 }); g.rotateX(-Math.PI / 2); g.translate(x, y + r, z); return g; }
  function losa(w, d, r, h, y) { const s = new T.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 3, curveSegments: 14 }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; }
  const cil = (r1, r2, h, x, y, z, n = 16) => { const g = new T.CylinderGeometry(r1, r2, h, n); g.translate(x, y + h / 2, z); return g; };
  const bola = (r, x, y, z) => { const g = new T.IcosahedronGeometry(r, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + .07 * Math.sin(a * 15 + b * 9) * Math.cos(c * 13 + b * 7) + .05 * Math.sin(b * 23 + a * 5); p.setXYZ(i, a * k, b * k * .92, c * k); } { const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); n.setXYZ(i, p.getX(i) / l, p.getY(i) / l, p.getZ(i) / l); } } g.translate(x, y, z); return g; };

  const interior = tex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w * .62, h * .3, 4, w * .6, h * .45, w * .85); g.addColorStop(0, "#FFF3C8"); g.addColorStop(.35, "#FFC766"); g.addColorStop(1, "#C8641C"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    [0, 1].forEach(k => { x.save(); if (k) { x.translate(w, 0); x.scale(-1, 1); } for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? "rgba(255,236,196,.55)" : "rgba(214,140,66,.55)"; x.fillRect(i * 6, 0, 6, h); } x.restore(); });
    x.fillStyle = "rgba(90,40,12,.5)"; x.fillRect(w * .34, h * .74, w * .34, h * .26); x.fillStyle = "#FFF9E2"; x.beginPath(); x.moveTo(w * .54, h * .3); x.lineTo(w * .7, h * .3); x.lineTo(w * .75, h * .44); x.lineTo(w * .49, h * .44); x.fill(); });
  /* Los dos edificios, a partir de sus fotos. Planta baja + tres plantas altas
     con cuatro huecos cada una: doce ventanas, un mes en cada una. */
  const W = 4.3, D = 2.5, HB = 1.1, HP = .98, NP = 3;
  function construye(tipo) {
    const mad = tipo === "madrid", MURO = mad ? "ladrillo" : "ocre", ku = mad ? 1.15 : .5;
    const raiz = new T.Group(), capas = [], vent = [];
    const capa = (y) => { const g = new T.Group(); g.position.y = y; raiz.add(g); const c = { g, y, pz: {} }; capas.push(c); return c; };
    const pon = (c, m, ...gs) => { (c.pz[m] = c.pz[m] || []).push(...gs); };
    const muro = (c, ...gs) => pon(c, MURO, ...gs.map(g => uvMundo(g, ku)));
    const z0 = -.25, F = z0 + D / 2, GR = .14; // fondo, plano de fachada y grueso del muro
    /* muro de fachada con sus huecos */
    const frente = (c, h, hs) => { let x = -W / 2; hs.slice().sort((a, b) => a.x - b.x).forEach(o => { const a = o.x - o.w / 2, b = o.x + o.w / 2; if (a > x + .001) muro(c, caja(a - x, h, GR, (a + x) / 2, 0, F - GR / 2)); if (o.y > .001) muro(c, caja(o.w, o.y, GR, o.x, 0, F - GR / 2)); if (o.y + o.h < h - .001) muro(c, caja(o.w, h - o.y - o.h, GR, o.x, o.y + o.h, F - GR / 2)); x = b; }); muro(c, caja(W / 2 - x, h, GR, (W / 2 + x) / 2, 0, F - GR / 2)); };
    const caras = (c, h) => muro(c, caja(W, h, GR, 0, 0, z0 - D / 2 + GR / 2), caja(GR, h, D - GR * 2, -W / 2 + GR / 2, 0, z0), caja(GR, h, D - GR * 2, W / 2 - GR / 2, 0, z0));
    /* carpintería: marco, hojas, persiana enrollable y alféizar */
    const hueco = (c, o, marco, pers, zz) => { const z = zz == null ? F - .09 : zz, f = .032, { x, y, w, h } = o, t = (a, b, d, e) => caja(a, b, .05, d, e, z);
      pon(c, marco, t(w, f, x, y), t(w, f, x, y + h - f), t(f, h, x - w / 2 + f / 2, y), t(f, h, x + w / 2 - f / 2, y), caja(.034, h, .055, x, y, z));
      if (pers) { const a = h * pers; pon(c, "persiana", uvMundo(caja(w - .03, a, .03, x, y + h - a, z + .03), 6)); pon(c, "blanco", caja(w - .02, .02, .038, x, y + h - a - .008, z + .032)); } };
    const cristal = (c, o, i, zz) => { const m = new T.MeshStandardMaterial({ color: 0x22325A, roughness: .1, metalness: .35, envMapIntensity: 1.4, emissive: 0xFFFFFF, emissiveMap: interior, emissiveIntensity: 0 }), z = zz == null ? F - .105 : zz; c.g.add(new T.Mesh(caja(o.w - .02, o.h - .02, .012, o.x, o.y + .01, z), m)); if (i != null) vent[i] = { m }; };
    const alfeizar = (c, o, m = "blanco") => pon(c, m, suave(o.w + .1, .035, .13, o.x, o.y - .035, F - .01, .01));
    const dentro = (c, h, p) => { const hi = h - .1, y = .06, t = .035, L = W / 2; pon(c, "hormigon", caja(W - GR * 2, .05, D - GR * 2, 0, 0, z0)); pon(c, "parquet", uvMundo(caja(W - GR * 2, .012, D - GR * 2, 0, .05, z0), 1.1));
      pon(c, "yeso", caja(W - .29, hi, .012, 0, y, z0 - D / 2 + .15), caja(.012, hi, D - .29, -L + .15, y, z0), caja(.012, hi, D - .29, L - .15, y, z0), caja(t, hi, D - .3, -.36, y, z0), caja(t, hi, D - .3, .36, y, z0), caja(1.62, hi, t, -1.18, y, z0 - .12), caja(1.62, hi, t, 1.18, y, z0 - .12), caja(t, hi, .96, -1.25, y, z0 - .62), caja(t, hi, .96, 1.25, y, z0 - .62));
      [-1, 1].forEach(s => { pon(c, "tela", suave(.56, .12, .74, s * 1.66, y, z0 - .7, .03), suave(.52, .12, .7, s * .82, y, z0 - .72, .03)); pon(c, "blanco", suave(.5, .05, .17, s * 1.66, y + .11, z0 - .96, .02), suave(.46, .05, .17, s * .82, y + .11, z0 - .96, .02)); pon(c, (p + (s > 0 ? 1 : 0)) % 2 ? "sofa" : "sofa2", suave(.8, .13, .28, s * 1.5, y, z0 + .16, .03), suave(.8, .27, .09, s * 1.5, y, z0 + .05, .03)); pon(c, "madera", suave(.36, .035, .22, s * 1.5, y + .1, z0 + .5, .01), suave(.42, .035, .32, s * .78, y + .22, z0 + .4, .012), cil(.028, .05, .22, s * .78, y, z0 + .4, 12)); }); };

    /* ── solar ── */
    const base = capa(0); pon(base, "canto", losa(5.7, 4.7, .75, .2, -.3)); pon(base, "acera", uvMundo(losa(5.52, 4.52, .68, .03, -.07), 1.6)); pon(base, "hormigon", suave(W + .1, .03, D + .1, 0, -.02, z0, .01));
    const farola = (x, z) => { pon(base, "grafito", cil(.018, .03, 1.25, x, 0, z, 10), cil(.055, .055, .05, x, 0, z, 14), cil(.09, .05, .05, x, 1.35, z, 14)); pon(base, "luz", cil(.055, .045, .11, x, 1.24, z, 12)); };
    const seto = (x, z, w, h, d) => { const n = Math.ceil(w / .15); sem = 31; for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const r = .12 + rnd() * .05; pon(base, k ? "hoja" : "hoja2", bola(r, x - w / 2 + (i + .5) * w / n, h - r * .75 + rnd() * .04, z + (k - .5) * d * .55)); } pon(base, "seto", suave(w, h - .08, d, x, 0, z, .06)); };
    const arbol = (x, z, s) => { pon(base, "tronco", cil(.035 * s, .055 * s, .62 * s, x, 0, z, 9)); pon(base, "hoja", bola(.3 * s, x, .84 * s, z), bola(.23 * s, x + .19 * s, .7 * s, z + .1 * s)); pon(base, "hoja2", bola(.24 * s, x - .17 * s, .76 * s, z - .06 * s), bola(.2 * s, x + .03 * s, 1.08 * s, z + .05 * s)); };
    if (mad) { seto(-1.98, 1.72, 1.1, .34, .42); arbol(-2.25, 1.35, 1.05); farola(1.12, 1.95); muro(base, caja(.3, .34, .16, -.98, 0, F + .08)); pon(base, "blanco", suave(.22, .25, .02, -.98, .04, F + .165, .006)); pon(base, "hormigon", suave(.36, .035, .2, -.98, .34, F + .08, .01)); }
    else { pon(base, "cesped", losa(5.1, .74, .2, .02, -.035).translate(0, .012, 1.42)); seto(-1.42, 1.52, 2.1, .36, .34); seto(1.62, 1.52, 1.66, .36, .34); pon(base, "acera", suave(.5, .02, .86, .28, .0, 1.42, .005)); farola(.72, 2.02);
      /* la palmera */ const px = -2.28, pz = 1.42, tr = []; for (let i = 0; i < 12; i++) tr.push(cil(.075 - i * .0018, .092 - i * .002, .155, px + Math.sin(i * .2) * .03, i * .15, pz, 10)); pon(base, "tronco", ...tr);
      const hoja = (az, cae, l, col) => { const P = [], I = [], n = 9; for (let i = 0; i <= n; i++) { const t = i / n, r = l * t * (1 - .16 * t * cae), y = .34 * Math.sin(t * 2.0) * (1.25 - cae) - cae * t * t * .62, w = .085 * Math.sin(Math.PI * Math.min(1, t * .9 + .12)) + .006; [[-1, -.05], [0, .02], [1, -.05]].forEach(([s, dy]) => P.push(r, y + dy * (w * 9), s * w)); if (i < n) { const a = i * 3; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); g.rotateY(az); g.translate(px, 1.84, pz); pon(base, col, g); };
      for (let i = 0; i < 26; i++) hoja(i * 2.4, (i % 5) / 4 * 1.05, .72 + (i % 3) * .07, i % 2 ? "palma" : "palma2"); }

    /* ── planta baja ── */
    const pb = capa(0); caras(pb, HB); dentro(pb, HB, 1);
    if (mad) {
      const hs = [{ x: -1.62, y: .42, w: .62, h: .42 }, { x: -.72, y: .42, w: .56, h: .42 }, { x: 0, y: 0, w: .56, h: .98 }, { x: 1.62, y: .42, w: .62, h: .42 }]; frente(pb, HB, hs);
      [0, 1, 3].forEach((k) => { hueco(pb, hs[k], "blanco", k === 3 ? .62 : .97); cristal(pb, hs[k]); alfeizar(pb, hs[k]); });
      { const r = []; for (let i = 0; i <= 10; i++) r.push(cil(.006, .006, .44, 1.33 + i * .058, .41, F + .03, 5)); r.push(caja(.6, .014, .014, 1.62, .42, F + .03), caja(.6, .014, .014, 1.62, .83, F + .03)); pon(pb, "blanco", ...r); }
      /* portal: puerta blanca de cuarterones con rejilla encima */
      pon(pb, "vidrio", caja(.54, .8, .02, 0, 0, F - .08)); const q = []; [-.265, 0, .265].forEach(x => q.push(caja(.032, .8, .05, x, 0, F - .06))); [0, .19, .38, .57, .775].forEach(y => q.push(caja(.56, .028, .05, 0, y, F - .06))); pon(pb, "blanco", ...q, suave(.09, .1, .03, 0, .33, F - .035, .008)); pon(pb, "persiana", uvMundo(caja(.54, .17, .04, 0, .81, F - .06), 6)); pon(pb, "hormigon", suave(.7, .03, .24, 0, -.01, F + .06, .008)); pon(pb, "luz", caja(.1, .02, .05, 0, 1.0, F + .02));
      pon(pb, "persiana", uvMundo(suave(.5, .46, .03, .74, .42, F + .01, .006), 4)); pon(pb, "metal", suave(.07, .13, .025, -.36, .42, F + .01, .006), cil(.013, .013, .8, .41, 0, F + .03, 8));
    } else {
      const xs = [-1.68, -.82, .98, 1.72], hs = xs.map(x => ({ x, y: .44, w: .56, h: .44 })).concat([{ x: .28, y: 0, w: .44, h: .86 }]); frente(pb, HB, hs);
      [0, 1, 2, 3].forEach(k => { hueco(pb, hs[k], k < 2 ? "blanco" : "bronce", [.9, .85, .55, .3][k]); cristal(pb, hs[k]); alfeizar(pb, hs[k], k < 2 ? "blanco" : "ocreC"); });
      pon(pb, "portal", suave(.4, .84, .05, .28, .01, F - .07, .01)); pon(pb, "vidrio", caja(.12, .56, .02, .36, .2, F - .035)); pon(pb, "laton", cil(.011, .011, .2, .17, .34, F - .02, 8)); pon(pb, "metal", caja(.07, .12, .02, .58, .42, F + .01)); pon(pb, "ocreC", suave(.62, .04, .2, .28, .88, F + .05, .01)); pon(pb, "luz", caja(.16, .012, .05, .28, .872, F + .07)); pon(pb, "hormigon", suave(.6, .03, .26, .28, -.01, F + .06, .008));
    }

    /* ── tres plantas altas ── */
    for (let p = 0; p < NP; p++) {
      const c = capa(HB + p * HP), fila = NP - 1 - p; caras(c, HP); dentro(c, HP, p);
      if (mad) {
        const hs = [{ x: -1.62, y: .3, w: .52, h: .5 }, { x: -.62, y: .07, w: .66, h: .76 }, { x: .62, y: .07, w: .66, h: .76 }, { x: 1.62, y: .3, w: .6, h: .5 }]; frente(c, HP, hs);
        hs.forEach((o, i) => { hueco(c, o, "blanco", [[.42, .5, .3, .55], [.5, .34, .5, .42], [.36, .3, .55, .5]][p][i]); cristal(c, o, fila * 4 + i); if (i === 0 || i === 3) alfeizar(c, o); });
        /* terrazas: pilastras de ladrillo, forjado y barandilla blanca de barrotes */
        [-.62, .62].forEach((x, k) => { const sal = .34; muro(c, caja(.13, HP, sal, x - .435, 0, F + sal / 2), caja(.13, HP, sal, x + .435, 0, F + sal / 2)); pon(c, "forjado", suave(1.0, p ? .06 : .09, sal, x, p ? 0 : -.03, F + sal / 2, .01)); const r = [], fz = F + sal - .02; for (let i = 0; i <= 16; i++) r.push(cil(.0065, .0065, .32, x - .36 + i * .045, .07, fz, 5)); r.push(caja(.74, .024, .024, x, .39, fz), caja(.74, .018, .018, x, .09, fz)); pon(c, "blanco", ...r); pon(c, "luz", bola(.028, x, HP - .05, F + .17)); });
        if (p === 0) { const g = new T.SphereGeometry(.17, 24, 10, 0, 7, 0, .95); g.rotateX(Math.PI / 2 - .35); g.rotateY(.35); g.translate(1.05, .74, F + .36); pon(c, "blanco", g); pon(c, "metal", cil(.01, .01, .2, 1.05, .5, F + .38, 6), caja(.012, .012, .16, 1.09, .7, F + .56)); }
      } else {
        const hs = [-1.68, -.82, .98, 1.72].map(x => ({ x, y: .32, w: .54, h: .42 })), esc = { x: .28, y: .06, w: .6, h: .84 }; frente(c, HP, hs.concat([esc]));
        hs.forEach((o, i) => { hueco(c, o, p === 0 && i < 2 ? "blanco" : "bronce", [[.22, .4, .5, .42], [0, .2, .6, .5], [.18, .24, .2, .3]][p][i]); cristal(c, o, fila * 4 + i); alfeizar(c, o, "ocreC"); });
        /* franja marrón de cada forjado, cortada por la escalera */
        pon(c, "banda", caja(2.13, .07, .03, -1.085, 0, F + .012), caja(1.5, .07, .03, 1.4, 0, F + .012)); [-1, 1].forEach(s => pon(c, "banda", caja(.03, .07, D, s * (W / 2 + .012), 0, z0))); pon(c, "banda", caja(W, .07, .03, 0, 0, z0 - D / 2 - .012));
        /* cristalera de la escalera */
        pon(c, "vidrioE", caja(esc.w, esc.h, .015, esc.x, esc.y, F - .1)); const r = []; [-.29, -.1, .1, .29].forEach(x => r.push(caja(.028, esc.h, .045, esc.x + x, esc.y, F - .08))); [0, .205, .41, .615, .812].forEach(y => r.push(caja(esc.w, .026, .045, esc.x, esc.y + y, F - .08))); pon(c, "bronce", ...r); pon(c, "ocreC", caja(.72, .03, .05, esc.x, esc.y - .03, F), caja(.72, .03, .05, esc.x, esc.y + esc.h, F), caja(.045, esc.h, .05, esc.x - .335, esc.y, F), caja(.045, esc.h, .05, esc.x + .335, esc.y, F));
        pon(c, "ocreC", cil(.014, .014, HP, -.36, 0, F + .03, 8), cil(.014, .014, HP, 1.36, 0, F + .03, 8)); pon(c, "banda", cil(.022, .022, HP, -W / 2 + .03, 0, F + .035, 8));
        if (p) { const j = []; [-1.68, -.82].forEach(x => { for (let i = 0; i < 9; i++) j.push(cil(.005, .005, .09, x - .24 + i * .06, .32, F + .03, 5)); j.push(caja(.5, .012, .012, x, .41, F + .03)); }); pon(c, "grafito", ...j); }
      }
    }

    /* ── cubierta e instalaciones ── */
    const yT = HB + NP * HP, cub = capa(yT), ins = capa(yT);
    if (mad) { const h = .2; pon(cub, "forjado", caja(W - .02, .04, D - .02, 0, 0, z0)); pon(cub, "grava", caja(W - .3, .02, D - .3, 0, .04, z0)); muro(cub, caja(W, h, GR, 0, .02, F - GR / 2), caja(W, h, GR, 0, .02, z0 - D / 2 + GR / 2), caja(GR, h, D - GR * 2, -W / 2 + GR / 2, .02, z0), caja(GR, h, D - GR * 2, W / 2 - GR / 2, .02, z0));
      pon(cub, "metal", suave(W + .05, .03, GR + .05, 0, .02 + h, z0 - D / 2 + GR / 2, .008), suave(GR + .05, .03, D, -W / 2 + GR / 2, .02 + h, z0, .008), suave(GR + .05, .03, D, W / 2 - GR / 2, .02 + h, z0, .008), suave(W / 2 - 1.1, .03, GR + .05, -(W / 2 + 1.1) / 2, .02 + h, F - GR / 2, .008), suave(W / 2 - 1.1, .03, GR + .05, (W / 2 + 1.1) / 2, .02 + h, F - GR / 2, .008));
      /* el pico de ladrillo sobre las terrazas */
      const s = new T.Shape(); s.moveTo(-1.12, 0); s.lineTo(1.12, 0); s.lineTo(1.12, .2); s.lineTo(0, .62); s.lineTo(-1.12, .2); const g = new T.ExtrudeGeometry(s, { depth: .48, bevelEnabled: false }); g.translate(0, .02, F - .14); muro(cub, g); const a = Math.atan2(.42, 1.12), L = Math.hypot(.42, 1.12) + .05; [-1, 1].forEach(k => { const t = new T.BoxGeometry(L, .03, .54); t.rotateZ(-k * a); t.translate(k * .57, .445, F + .1); pon(cub, "metal", t); });
      muro(ins, caja(.42, .52, .42, -1.2, .06, -.75)); pon(ins, "hormigon", suave(.52, .05, .52, -1.2, .58, -.75, .015)); pon(ins, "metal", cil(.05, .05, .72, 1.05, .06, -.7, 14), cil(.09, .05, .08, 1.05, .78, -.7, 14), cil(.05, .05, .5, 1.25, .06, -.7, 14)); pon(ins, "grafito", cil(.01, .01, 1.0, -.2, .06, -.9, 6), caja(.5, .012, .012, -.2, 1.02, -.9), caja(.34, .012, .012, -.2, .9, -.9)); }
    else { const o = .34; pon(cub, "banda", suave(W + o * 2, .13, D + o * 2, 0, .0, z0, .015)); pon(cub, "madera", caja(W + o * 2 - .06, .02, D + o * 2 - .06, 0, -.012, z0));
      const g = new T.BoxGeometry(W + o * 2 + .06, .56, D + o * 2 + .06).toNonIndexed(), q = g.attributes.position; for (let i = 0; i < q.count; i++) if (q.getY(i) > 0) { q.setX(i, q.getX(i) * .52); q.setZ(i, q.getZ(i) * .015); } g.computeVertexNormals(); g.translate(0, .41, z0); { const n = g.attributes.normal, u = new Float32Array(q.count * 2); for (let i = 0; i < q.count; i++) { const lz = Math.abs(n.getZ(i)) > Math.abs(n.getX(i)); u[i * 2] = (lz ? q.getX(i) : q.getZ(i)) * 1.5; u[i * 2 + 1] = q.getY(i) * 4.4; } g.setAttribute("uv", new T.BufferAttribute(u, 2)); } pon(cub, "tejado", g); pon(cub, "teja", cil(.04, .04, (W + o * 2) * .52, 0, 0, 0, 10).rotateZ(Math.PI / 2).translate((W + o * 2) * .26, .69, z0));
      muro(ins, caja(.3, .5, .36, -1.0, .42, -.62), caja(.3, .5, .36, 1.05, .42, -.62)); pon(ins, "hormigon", suave(.4, .045, .46, -1.0, .92, -.62, .012), suave(.4, .045, .46, 1.05, .92, -.62, .012)); pon(ins, "metal", cil(.05, .05, .2, 1.05, .96, -.62, 12)); pon(ins, "teja", cil(.05, .06, .15, -1.0, .96, -.62, 12)); pon(ins, "grafito", cil(.009, .009, .8, .1, .6, -.5, 6), caja(.44, .01, .01, .1, 1.36, -.5), caja(.3, .01, .01, .1, 1.26, -.5)); }
    capas.forEach(c => { for (const k in c.pz) { const m = new T.Mesh(une(c.pz[k]), mats[k]); m.castShadow = !/^(vidrio|luz)/.test(k); m.receiveShadow = true; m.userData.casa = tipo; c.g.add(m); } delete c.pz; });
    esc3.add(raiz);
    /* a qué pieza se engancha cada gasto */
    const A = (lv, x, y, z) => ({ c: capas[lv], p: V(x, y, z) }), der = W / 2 + .02;
    const anc = { "IBI": A(0, mad ? -2.4 : 2.4, -.12, 2.1), "Comunidad": A(1, mad ? 0 : .28, .9, F + .1), "Caldera": A(6, 1.05, mad ? .85 : 1.1, mad ? -.7 : -.62), "Seguro Hogar": A(5, mad ? -1.3 : 1.2, mad ? .2 : .3, mad ? F : F + .1), "Agua": A(3, der, .5, .35), "Luz": A(4, der, .5, .35), "Gas": A(2, der, .5, .35), "Basuras": A(1, -1.5, .3, F), "Derrama": A(4, -der, .5, .35), "Reparaciones": A(3, -1.2, .4, F + .02) };
    const libres = [A(2, -1.15, .5, F), A(4, 1.25, .5, F), A(3, -1.15, .5, F)];
    const punto = new T.PointLight(0xFFC877, 0, 5, 1.8); punto.position.set(mad ? 1.12 : .72, 1.35, mad ? 2.1 : 2.17); raiz.add(punto);
    return { raiz, capas, vent, anc, libres, punto };
  }
  const E = { madrid: construye("madrid"), donostia: construye("donostia") };
  E.madrid.raiz.position.x = -2.98; E.donostia.raiz.position.x = 2.98;
  /* sombra de apoyo de cada maqueta */
  const tS = tex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, "rgba(20,28,60,.55)"); g.addColorStop(.62, "rgba(20,28,60,.28)"); g.addColorStop(1, "rgba(20,28,60,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  const mS = new T.MeshBasicMaterial({ map: tS, transparent: true, depthWrite: false }); for (const k in E) { const m = new T.Mesh(new T.PlaneGeometry(9.0, 7.6), mS); m.rotation.x = -Math.PI / 2; m.position.set(.35, -.36, .1); m.renderOrder = -1; E[k].raiz.add(m); }

  /* ══ Fondos: la Castellana y La Concha ══
     Se levantan del suelo al elegir una vivienda y giran con la cámara. */
  const uF = { uT: { value: 0 }, uA: { value: 0 }, uN: { value: 0 }, uC1: { value: new T.Color() }, uC2: { value: new T.Color() }, uFN: { value: 20 }, uFF: { value: 130 }, uFC: { value: new T.Color() } };
  const crudo = h => { const c = new T.Color(h); return c.convertLinearToSRGB(); }; // color tal cual, para sombreadores propios
  esc3.fog = new T.Fog(0xffffff, 900, 1000);
  /* cielo */
  const cieloM = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, fog: false, uniforms: uF, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 p;uniform float uT,uA,uN;uniform vec3 uC1,uC2;
    float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 q){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(q);q=q*2.1+3.;a*=.5;}return s;}
    void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 c=mix(uC2,uC1,smoothstep(0.,.34,y));vec2 q=vec2(atan(d.x,-d.z)*5.+uT*.006,d.y*19.);float nb=smoothstep(.46,.78,fb(q))*smoothstep(.015,.07,d.y);c=mix(c,vec3(1.),nb*.72*(1.-uN*.93));
    vec2 g=vec2(atan(d.x,-d.z),d.y)*70.;float r=h(floor(g));c+=step(.93,r)*smoothstep(.16,.0,length(fract(g)-.5))*uN*smoothstep(.04,.16,d.y)*r;gl_FragColor=vec4(c,uA);}` }));
  cieloM.renderOrder = -20; cieloM.frustumCulled = false; esc3.add(cieloM);

  /* ventanas de la ciudad: de día cristal, de noche unas cuantas encendidas */
  const vent0 = (luz) => tex(256, 256, (x, w, h) => { sem = 77; x.fillStyle = luz ? "#000" : "#fff"; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const on = rnd() < .42, t = rnd(); x.fillStyle = luz ? (on ? ["#FFD48A", "#FFE9BE", "#FFB65C"][Math.floor(t * 3)] : "#05070d") : (t < .3 ? "#8FA3BC" : "#6F86A5"); x.fillRect(i * 32 + 8, j * 32 + 7, 16, 18); } }, true);
  const rayas = (a, b, n) => tex(64, 256, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let i = 0; i < n; i++) x.fillRect(0, i * h / n, w, h / n * .26); }, true);
  const tV = vent0(), tVL = vent0(true), tR = rayas("#ffffff", "#8b9bb0", 16), ciu = (c) => M(c, .9, { map: tV, emissive: 0xffffff, emissiveMap: tVL, emissiveIntensity: 0 });
  Object.assign(mats, {
    c1: ciu(0xE9DAC4), c2: ciu(0xD9A585), c3: ciu(0xF4F0E8), c4: ciu(0xC7B7A6), acero: M(0xDDE3EB, .3, { metalness: .55 }), nucleo: M(0x5E6E86, .5, { emissive: 0xCFE2FF, emissiveIntensity: 0 }), torreV: M(0x86A9CF, .18, { metalness: .35, map: tR, emissive: 0xFFE2AE, emissiveMap: tVL, emissiveIntensity: 0 }), torreO: M(0x4B617D, .2, { metalness: .4, map: tR, emissive: 0xFFE2AE, emissiveMap: tVL, emissiveIntensity: 0 }), torreG: M(0xBFC6CF, .5), rojizo: M(0x8E3B34, .6),
    calzada: M(0x767D8A, .95), bordillo: M(0xD6D3CC, .95), pradera: M(0x86A862, 1), raya: M(0xffffff, .8), arboleda: M(0x4F7F3B, 1), arboleda2: M(0x6B9A4B, 1), monte: M(0x4E7C41, 1), monte2: M(0x6A9A52, 1), roca: M(0x9A8F7E, 1), piedraC: M(0xE8DDC6, .9), mansarda: M(0x5A6579, .7), txuri: M(0xFCFCFA, .45), urdin: M(0x1F5FBF, .35, { metalness: .15, emissive: 0x2F7BFF, emissiveIntensity: 0, map: tex(256, 256, (x, w, h) => { x.fillStyle = "#cfe0ff"; x.fillRect(0, 0, w, h); x.fillStyle = "#ffffff"; for (let i = -8; i < 16; i++) { x.save(); x.translate(i * 32, 0); x.transform(1, 0, .5, 1, 0, 0); x.fillRect(0, 0, 5, h); x.restore(); x.save(); x.translate(i * 32, 0); x.transform(1, 0, -.5, 1, 0, 0); x.fillRect(0, 0, 5, h); x.restore(); } }, true) }), farolN: M(0xFFF6DC, .4, { emissive: 0xFFD890, emissiveIntensity: .05 }), toldoA: M(0x2A62C9, .8), toldoB: M(0xE8574A, .8), toldoC: M(0xF2B53A, .8)
  });
  const LUCES = { c1: 1, c2: 1, c3: 1, c4: 1, nucleo: 1.5, torreV: .9, torreO: 1.1, urdin: .9, farolN: 3 };
  const grupo = () => { const g = new T.Group(), pz = {}; return { g, pon(m, ...gs) { (pz[m] = pz[m] || []).push(...gs); return this; }, fin() { for (const k in pz) { const m = new T.Mesh(une(pz[k]), mats[k]); m.frustumCulled = false; g.add(m); } return g; } }; };
  const copa = (r, x, y, z) => { const g = new T.IcosahedronGeometry(r, r > .8 ? 3 : 2), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), l = Math.hypot(a, b, c), k = 1 + .1 * Math.sin(a / r * 4 + x) * Math.cos(c / r * 4 + z); n.setXYZ(i, a / l, b / l, c / l); p.setXYZ(i, a * k, b * k * .95, c * k); } g.translate(x, y, z); return g; };
  /* superficie de revolución con planta cuadrada, redonda o intermedia. filas: [y, rx, rz, n, giro] */
  function planta(fl, S = 48, ku = 1, kv = .5, tapa = true) { const P = [], U2 = [], I = []; fl.forEach(([y, rx, rz, n = 2, gi = 0]) => { for (let i = 0; i <= S; i++) { const t = i / S * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), r = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n), a = rx * r * c, b = rz * r * s; P.push(a * Math.cos(gi) - b * Math.sin(gi), y, a * Math.sin(gi) + b * Math.cos(gi)); U2.push(i / S * ku, y * kv); } });
    for (let j = 0; j < fl.length - 1; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + S + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } if (tapa) { const j = fl.length - 1, c = P.length / 3; P.push(0, fl[j][0], 0); U2.push(0, 0); for (let i = 0; i < S; i++) I.push(c, j * (S + 1) + i + 1, j * (S + 1) + i); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U2, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
  const inclina = (g, dx, h) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + dx * p.getY(i) / h); g.computeVertexNormals(); return g; };
  const bloque = (w, h, d, x, z) => uvMundo(caja(w, h, d, x, 0, z), .19);
  const SUELO = -.37;

  /* ── Madrid ── */
  const FM = { raiz: new T.Group(), lm: {} }, FD = { raiz: new T.Group(), lm: {} };
  { const s = grupo(), RX = -11.6; // la Castellana
    s.pon("bordillo", new T.PlaneGeometry(420, 260).rotateX(-Math.PI / 2).translate(0, -.03, -90));
    s.pon("calzada", caja(9.4, .02, 150, RX, -.02, -58)); s.pon("pradera", caja(1.1, .05, 150, RX, 0, -58), caja(1.3, .05, 150, RX - 5.6, 0, -58), caja(1.3, .05, 150, RX + 5.6, 0, -58));
    for (let z = 14; z > -120; z -= 2.6) [-3, -1.7, 1.7, 3].forEach(x => s.pon("raya", caja(.09, .012, 1.1, RX + x, .003, z)));
    sem = 12; for (let z = 4; z > -105; z -= 3.1) [-5.6, 5.6, 0].forEach((x, i) => { const r = (i === 2 ? .55 : .95) + rnd() * .25, X0 = RX + x + (rnd() - .5) * .3; s.pon("tronco", cil(.07, .1, r * 1.5, X0, 0, z, 6)); s.pon(rnd() < .5 ? "arboleda" : "arboleda2", copa(r, X0, r * 2.0, z)); });
    /* manzanas */
    sem = 41; const B = []; for (let z = -12; z > -112; z -= 6.4) for (let x = -88; x < 70; x += 6.2) { if (Math.abs(x - RX) < 9.4) continue; if (x < -11 && z > -62 && x > -46) continue; if (z > -17 && Math.abs(x) < 8) continue; const h = 2.6 + rnd() * 3.2 + (z < -60 ? rnd() * 3 : 0); B.push([4.9 + rnd() * .7, h, 4.8, x + rnd() * .6, z]); }
    B.forEach(b => { s.pon("c" + (1 + Math.floor(rnd() * 4)), bloque(...b)); s.pon(rnd() < .4 ? "teja" : "hormigon", caja(b[0] + .16, .12, b[2] + .16, b[3], b[1], b[4])); if (rnd() < .5) s.pon("bordillo", caja(1.3, .5, 1.3, b[3] + .5, b[1] + .1, b[4])); });
    FM.raiz.add(s.fin());
    /* Santiago Bernabéu: lamas de acero onduladas y cubierta */
    const b = grupo(), H = 6.2, rx = 8.2, rz = 6.6, N = 3.1, pf = t => 1 + .075 * Math.sin(t * Math.PI * .95) - .05 * t; b.pon("nucleo", planta([[0, rx * .95, rz * .95, N], [H * .5, rx * .99, rz * .99, N], [H * .97, rx * .9, rz * .9, N]], 72, 20, 1, false));
    for (let j = 0; j < 15; j++) { const y = .35 + j * (H - .5) / 15, h = (H - .5) / 15 * .7, a = pf(y / H), c = pf((y + h) / H) + .012, g = planta([[y, rx * a, rz * a, N], [y + h, rx * c, rz * c, N]], 96, 1, 1, false), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .13 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 3 + 1)); b.pon("acero", g); }
    b.pon("txuri", planta([[H - .05, rx * .97, rz * .97, N], [H + .28, rx * .93, rz * .93, N], [H + .34, rx * .86, rz * .84, N], [H + .2, rx * .52, rz * .5, 4]], 72, 1, 1, false)); b.pon("pradera", planta([[H * .5, .1, .1, 4], [H * .5, .1, .1, 4]], 8)); [-1, 1].forEach(k => [-1, 1].forEach(q => b.pon("acero", planta([[0, 1.15, 1.15, 2], [H * .98, 1.0, 1.0, 2]], 24).translate(k * rx * .83, 0, q * rz * .83))));
    FM.lm.estadio = b.fin(); 
    /* torres KIO */
    const kio = grupo(), hk = 10; [-1, 1].forEach(k => { const L = -k * hk * .268, X0 = k * 5.2; kio.pon("torreO", inclina(uvMundo(new T.BoxGeometry(2.7, hk, 2.7, 1, 12, 1).translate(0, hk / 2, 0), .24), L, hk).translate(X0, 0, 0)); [-1.36, 1.36].forEach(q => kio.pon("acero", inclina(caja(.12, hk, .12, q, 0, 1.38), L, hk).translate(X0, 0, 0))); kio.pon("rojizo", inclina(caja(.16, hk, .06, 0, 0, 1.39), L, hk).translate(X0, 0, 0)); kio.pon("acero", caja(2.9, .16, 2.9, X0 + L, hk, 0)); });
    FM.lm.kio = kio.fin();
    /* las torres del norte */
    const t = grupo(); { const h = 21, x = -13; [-1, 1].forEach(k => t.pon("torreG", caja(.75, h, 2.7, x + k * 1.75, 0, 0))); [0, 1, 2].forEach(i => t.pon("torreV", uvMundo(caja(2.8, 5.5, 2.4, x, .8 + i * 6.2, 0), .24))); t.pon("torreG", caja(4.25, .5, 2.7, x, h - .1, 0)); }
    { const x = -4.4; t.pon("torreO", planta([[0, 2, 2, 2.6], [15, 2, 2, 2.6], [19.6, 1.85, 1.85, 2.3]], 36, 5, .24).translate(x, 0, -2)); t.pon("acero", planta([[19.6, 1.3, 1.3, 2], [20.4, 1.3, 1.3, 2]], 24).translate(x, 0, -2)); }
    { const x = 4.4, g = new T.BoxGeometry(3.8, 22, 3.2, 1, 10, 1).translate(0, 11, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 21) { p.setY(i, p.getX(i) > 0 ? 22 : 19.2); p.setX(i, p.getX(i) * .72); } g.computeVertexNormals(); t.pon("torreV", uvMundo(g, .24).translate(x, 0, 1)); }
    { t.pon("torreO", planta([[0, 1.9, 1.9, 6, 0], [7, 1.85, 1.8, 4, .12], [14, 1.7, 1.5, 2.6, .3], [20.6, 1.45, 1.15, 2, .5]], 40, 5, .24).translate(12.6, 0, -1)); }
    FM.lm.torres = t.fin(); for (const k in FM.lm) FM.raiz.add(FM.lm[k]);
    /* coches */
    const cg = une([suave(.62, .26, 1.35, 0, .09, 0, .07), suave(.52, .24, .72, 0, .32, -.05, .07)]), NC = 34; FM.coches = new T.InstancedMesh(cg, M(0xffffff, .3, { metalness: .2 }), NC); FM.coches.frustumCulled = false; mats.coche = FM.coches.material; sem = 5; FM.pos = []; const col = ["#ffffff", "#ffffff", "#1d2230", "#C5303B", "#2A52B8", "#C9CED6", "#8A93A3"]; for (let i = 0; i < NC; i++) { FM.pos.push([RX + [-3.7, -2.35, 2.35, 3.7][i % 4], rnd() * 118, i % 4 < 2 ? 1 : -1, 3.2 + (i % 4 === 0 || i % 4 === 3 ? 0 : 1.4)]); FM.coches.setColorAt(i, new T.Color(col[Math.floor(rnd() * 7)])); } FM.raiz.add(FM.coches);
  }
  const mc = new T.Matrix4();
  function mueveCoches(t) { FM.pos.forEach((c, i) => { const z = c[2] > 0 ? ((c[1] + t * c[3]) % 118) - 104 : 14 - ((c[1] + t * c[3]) % 118); mc.makeRotationY(c[2] > 0 ? Math.PI : 0); mc.setPosition(c[0], .0, z); FM.coches.setMatrixAt(i, mc); }); FM.coches.instanceMatrix.needsUpdate = true; }

  /* ── Donostia ── */
  { const orilla = "float orilla(float x){return -21.-62.*smoothstep(-13.,-40.,x)-20.*smoothstep(9.,30.,x)+.9*sin(x*.21);}";
    const mar = new T.Mesh(new T.PlaneGeometry(420, 300, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, -110), new T.ShaderMaterial({ uniforms: uF, vertexShader: "varying vec3 l,w;void main(){l=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
      fragmentShader: `varying vec3 l,w;uniform float uT,uN,uFN,uFF;uniform vec3 uFC;${orilla}
      float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){ vec2 p=l.xz; float d=orilla(p.x)-p.y; // >0 agua
        float ds=length(w-cameraPosition); float ol=.5*sin(uT*.55+p.x*.12)+.35*n(vec2(p.x*.5,uT*.25));
        vec3 a=mix(vec3(.93,.83,.62),vec3(.98,.90,.72),n(p*1.7)); a*=.95+.07*n(p*9.); a=mix(a,vec3(.70,.60,.43),smoothstep(-2.3,.1,d+ol)*.85);
        vec3 m=mix(vec3(.47,.84,.80),vec3(.10,.53,.69),smoothstep(0.,9.,d)); m=mix(m,vec3(.07,.37,.60),smoothstep(8.,40.,d));
        float r=n(vec2(p.x*.55,p.y*2.1-uT*.7))*.6+n(vec2(p.x*1.3+uT*.3,p.y*4.6-uT*1.1))*.4; m+=(r-.5)*.20; m+=smoothstep(.72,.90,r)*.38*smoothstep(3.,14.,d);
        float e=smoothstep(.55,.0,abs(d+ol-.25))+.75*smoothstep(.35,.0,abs(d-2.9+ol*.6-.4*n(vec2(p.x*.7,uT*.2))))*step(.42,n(vec2(p.x*.6,uT*.13)))+.5*smoothstep(.3,.0,abs(d-5.6+ol*.4))*step(.5,n(vec2(p.x*.45+4.,uT*.1)));
        vec3 c=mix(a,m,smoothstep(-.15,.25,d+ol)); c=mix(c,vec3(1.),clamp(e,0.,1.)*.88);
        float pa=smoothstep(-9.7,-9.6,p.y); vec2 q=abs(fract(p*.62)-.5); vec3 t=mix(vec3(.90,.88,.84),vec3(.80,.78,.75),step(.485,max(q.x,q.y))); t=mix(t,vec3(.86,.72,.62),step(.5,fract(p.x*.155))*.35); c=mix(c,t,pa); c*=1.-.25*smoothstep(.5,.0,abs(p.y+9.9))*(1.-pa);
        vec3 no=c*vec3(.13,.18,.36); no+=vec3(1.,.80,.45)*smoothstep(.66,.95,r)*.55*smoothstep(1.,6.,d)*exp(-pow((p.x+4.)*.05,2.)); no+=vec3(.55,.36,.14)*exp(-abs(p.y+8.)*.16)*(.5+.2*sin(p.x*1.26)); c=mix(c,no,uN);
        gl_FragColor=vec4(mix(c,uFC,smoothstep(uFN,uFF,ds)),1.); }` })); mar.frustumCulled = false; FD.raiz.add(mar);
    const s = grupo();
    /* barandilla del paseo */
    const zb = -9.3; for (let x = -34; x <= 26; x += 1.5) { s.pon("txuri", caja(.15, 1.0, .15, x, 0, zb), copa(.1, x, 1.06, zb)); [[.375, .28], [1.125, .28]].forEach(([o, r]) => { s.pon("txuri", new T.TorusGeometry(r, .03, 5, 18).translate(x + o, .5, zb), new T.TorusGeometry(r * .42, .026, 5, 12).translate(x + o, .5, zb)); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; s.pon("txuri", new T.BoxGeometry(r * .6, .03, .03).rotateZ(a).translate(x + o + Math.cos(a) * r * .7, .5 + Math.sin(a) * r * .7, zb)); } }); }
    s.pon("txuri", caja(61, .07, .17, -4, .9, zb), caja(61, .05, .1, -4, .13, zb), caja(61, .03, .05, -4, .8, zb), caja(61, .03, .05, -4, .2, zb)); s.pon("bordillo", caja(61, .05, .5, -4, -.02, zb));
    /* farolas y tamarindos */
    [-27, -18, -9, 9, 18].forEach(x => { s.pon("txuri", cil(.05, .1, 3.3, x, 0, zb + .9, 10), cil(.16, .2, .3, x, 0, zb + .9, 12), caja(1.1, .05, .05, x, 3.0, zb + .9)); [-.5, .5].forEach(k => { s.pon("farolN", copa(.17, x + k, 2.82, zb + .9)); s.pon("txuri", cil(.05, .13, .1, x + k, 2.96, zb + .9, 10)); }); });
    [-22.5, -13.5, 13.5].forEach((x, i) => { s.pon("tronco", inclina(cil(.09, .15, 1.5, 0, 0, 0, 7), .3, 1.5).translate(x, 0, zb + 1.2)); [[0, 1.9, .62], [.5, 1.75, .5], [-.45, 1.8, .48], [.1, 2.25, .42]].forEach(([a, b, r], k) => s.pon(k % 2 ? "arboleda2" : "arboleda", copa(r, x + .3 + a, b, zb + 1.2 + (k - 1.5) * .15))); });
    /* sombrillas en la arena */
    sem = 23; for (let i = 0; i < 30; i++) { const x = -27 + rnd() * 40, z = -12 - rnd() * 6; s.pon("txuri", cil(.02, .02, .72, x, 0, z, 5)); s.pon(["toldoA", "toldoB", "toldoC", "txuri"][Math.floor(rnd() * 4)], new T.ConeGeometry(.5, .24, 10).translate(x, .8, z)); s.pon("toldoA", caja(.2, .03, .55, x + .5, .02, z + .1)); }
    FD.raiz.add(s.fin());
    /* montes */
    const monte = (rx, rz, h, s0, pico = 1.25) => { const g = new T.PlaneGeometry(2, 2, 46, 46).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i), r = Math.min(1, Math.hypot(a, b)), y = Math.pow(Math.cos(r * Math.PI / 2), pico) * (1 + .13 * Math.sin(a * 7 + s0) * Math.cos(b * 6 + s0) + .06 * Math.sin(a * 17 + b * 13)); p.setXYZ(i, a * rx, y * h - .06, b * rz); } g.computeVertexNormals(); return g; };
    const bosque = (gr, rx, rz, h, n, s0, tam, pico = 1.25) => { sem = s0; for (let i = 0; i < n; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * .86, x = Math.cos(a) * r, z = Math.sin(a) * r, y = Math.pow(Math.cos(r * Math.PI / 2), pico) * h; gr.pon(rnd() < .55 ? "arboleda" : "arboleda2", copa(tam * (.7 + rnd() * .6), x * rx, y + tam * .1, z * rz)); } };
    const ig = grupo(); ig.pon("monte", monte(22, 14, 13, 1)); bosque(ig, 22, 14, 13, 190, 9, 1.0); ig.pon("piedraC", caja(1.6, 3.4, 1.6, 1, 12.4, 0), caja(2, .3, 2, 1, 15.8, 0), caja(4.6, 1.5, 2.2, -2.2, 12, .4)); ig.pon("teja", new T.ConeGeometry(1.1, .9, 4).rotateY(Math.PI / 4).translate(1, 16.5, 0)); sem = 3; for (let i = 0; i < 15; i++) { const x = -17 + i * 2.3; ig.pon(i % 3 ? "c3" : "piedraC", bloque(1.7, 1.5 + rnd(), 1.6, x, 12.6 - Math.abs(x) * .1)); }
    FD.lm.igueldo = ig.fin();
    const sc = grupo(); sc.pon("roca", monte(9.4, 5.4, 1.5, 4, .5)); sc.pon("monte2", monte(8.6, 4.8, 4.7, 4)); bosque(sc, 8.6, 4.6, 4.7, 95, 4, .62); sc.pon("txuri", cil(.34, .42, 1.6, 1.4, 4.5, 0, 14), cil(.44, .44, .12, 1.4, 6.05, 0, 14), caja(1.7, .8, 1.1, 2.5, 4.1, .1)); sc.pon("farolN", cil(.24, .24, .4, 1.4, 6.15, 0, 12)); sc.pon("teja", new T.ConeGeometry(.34, .32, 12).translate(1.4, 6.7, 0)); FD.lm.isla = sc.fin();
    const ur = grupo(); ur.pon("monte", monte(13, 10, 9.4, 7)); bosque(ur, 13, 10, 9.4, 130, 6, .9); ur.pon("piedraC", caja(3.4, 1.7, 2.4, 0, 8.7, 0), caja(1.2, 2.5, 1.2, 0, 9.2, 0)); ur.pon("txuri", planta([[11.6, .42, .4, 2], [12.8, .34, .3, 2], [13.6, .22, .2, 2]], 14), copa(.24, 0, 13.85, 0)); FD.lm.urgull = ur.fin();
    /* frente de casas del ensanche */
    const ca = grupo(); sem = 15; for (let i = 0; i < 11; i++) { const x = i * 2.95, z = -Math.pow(i / 10, 2) * 5, h = 3.4 + rnd() * .9; ca.pon(i % 3 === 1 ? "piedraC" : "c3", bloque(2.75, h, 2.8, x, z)); ca.pon("c3", bloque(2.75, h, 2.8, x, z)); const m = new T.BoxGeometry(2.85, 1, 2.9).translate(x, h + .5, z), p = m.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) > h + .5) { p.setX(k, x + (p.getX(k) - x) * .74); p.setZ(k, z + (p.getZ(k) - z) * .6); } m.computeVertexNormals(); ca.pon("mansarda", m); if (i % 4 === 0) { ca.pon("piedraC", cil(.55, .55, h + .6, x + 1.2, 0, z + 1.35, 14)); ca.pon("mansarda", new T.ConeGeometry(.66, 1.3, 14).translate(x + 1.2, h + 1.25, z + 1.35)); } } FD.lm.casas = ca.fin();
    /* Anoeta, con su piel azul */
    const an = grupo(), Ha = 5.2; an.pon("urdin", planta([[.7, 7.4, 5.9, 3.4], [2.2, 7.75, 6.2, 3.4], [4.1, 7.7, 6.15, 3.4], [Ha, 7.2, 5.7, 3.4], [Ha + .35, 6.6, 5.1, 3.4]], 72, 18, .55, false)); an.pon("nucleo", planta([[0, 7.1, 5.6, 3.4], [.8, 7.2, 5.7, 3.4]], 60, 20, 1, false)); an.pon("txuri", planta([[Ha + .33, 6.65, 5.15, 3.4], [Ha + .5, 6.4, 4.9, 3.4], [Ha + .1, 4.1, 2.9, 4]], 60, 1, 1, false), planta([[.62, 7.5, 6, 3.4], [.78, 7.5, 6, 3.4]], 60, 1, 1, false)); for (let i = 0; i < 40; i++) { const t = i / 40 * 6.2832, c = Math.cos(t), q = Math.sin(t), k = Math.pow(Math.pow(Math.abs(c), 3.4) + Math.pow(Math.abs(q), 3.4), -1 / 3.4); an.pon('txuri', caja(.09, 3.6, .09, 7.78 * k * c, .85, 6.23 * k * q)); } FD.lm.estadio = an.fin();
    /* veleros */
    FD.barcos = [[-8, -34, 1], [-15, -42, .9], [-24, -58, 1], [-3, -50, .9], [-30, -66, 1.1], [7, -40, .9], [-20, -36, .75], [-11, -62, 1]].map(([x, z, e], i) => { const v = grupo(); v.pon(i % 3 ? "txuri" : "toldoA", planta([[0, .28, .75, 2.2], [.3, .42, 1.05, 2.2]], 20)); const q = (a, b, c) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([0, .55, a, 0, 3, b, .12, .55, c, .02, .55, a, .02, 3, b, .14, .55, c], 3)); g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(12), 2)); g.setIndex([0, 1, 2, 5, 4, 3]); g.computeVertexNormals(); return g; }; v.pon("txuri", q(-.9, -.05, 0), q(.08, .02, .85), cil(.02, .02, 2.8, 0, .3, 0, 5)); const g = v.fin(); g.position.set(x, .02, z); g.scale.setScalar(e); g.rotation.y = 1.2 + i * .4; g.userData = { x, i }; FD.raiz.add(g); return g; });
    for (const k in FD.lm) FD.raiz.add(FD.lm[k]);
  }
  FM.raiz.position.set(E.madrid.raiz.position.x, SUELO, 0); FD.raiz.position.set(E.donostia.raiz.position.x, SUELO, 0); FM.raiz.visible = FD.raiz.visible = false; esc3.add(FM.raiz, FD.raiz);
  /* dónde va cada cosa: en pantalla ancha a la izquierda de la casa; en el móvil, asomando por encima */
  function colocaFondos(v) {
    const p = (o, x, z, s, ry = 0, sy = s) => { o.position.set(x, 0, z); o.scale.set(s, sy, s); o.rotation.y = ry; };
    if (v) { p(FM.lm.estadio, -9.5, -46, .95, .2, 1.45); p(FM.lm.kio, 6.5, -66, 1, -.1, 1.25); p(FM.lm.torres, -1.5, -100, .72, 0, 1.0); p(FD.lm.estadio, -9.5, -43, .8, .15, 1.35); p(FD.lm.isla, 3.5, -82, .95, 0, 1.6); p(FD.lm.igueldo, -17, -112, .85, 0, 1.2); p(FD.lm.urgull, 16, -88, .85, 0, 1.15); p(FD.lm.casas, -40, -54, 1, .1); }
    else { p(FM.lm.estadio, -27.5, -48, 1.08, .22, 1.4); p(FM.lm.kio, -11.8, -58, 1, 0, 1.12); p(FM.lm.torres, -36, -98, 1.08, .1, 1); p(FD.lm.estadio, -37, -62, 1.12, .3, 1.55); p(FD.lm.isla, -21, -96, 1, 0, 1.35); p(FD.lm.igueldo, -45, -112, 1.05, 0, 1.25); p(FD.lm.urgull, 13, -74, 1); p(FD.lm.casas, -27.5, -66, .42, -.1, .72); }
  }
  const PAL = { madrid: { a: crudo("#5B9BE0"), b: crudo("#E9EEF3") }, donostia: { a: crudo("#4C9BE2"), b: crudo("#DCEBF4") }, na: crudo("#070C26"), nb: crudo("#2C3C7C") };
  function fondos(bm, bd, no, d, az, t) {
    const A = Math.max(bm, bd); cieloM.visible = A > .004; FM.raiz.visible = bm > .004; FD.raiz.visible = bd > .004; if (!cieloM.visible) { esc3.fog.near = 900; esc3.fog.far = 1000; return; }
    const pal = bd > bm ? PAL.donostia : PAL.madrid; uF.uC1.value.copy(pal.a).lerp(PAL.na, no); uF.uC2.value.copy(pal.b).lerp(PAL.nb, no); uF.uFC.value.copy(uF.uC2.value); esc3.fog.color.copy(uF.uC2.value).convertSRGBToLinear(); uF.uA.value = A; uF.uN.value = no; uF.uT.value = t; uF.uFN.value = esc3.fog.near = d + 12; uF.uFF.value = esc3.fog.far = d + (no > .5 ? 175 : 150); cieloM.position.copy(cam.position);
    [[FM, bm], [FD, bd]].forEach(([f, b]) => { if (!f.raiz.visible) return; f.raiz.rotation.y = az; f.raiz.scale.y = Math.max(.002, 1 - Math.pow(1 - b, 3)); f.raiz.position.y = SUELO - (1 - b) * .6; });
    for (const k in LUCES) mats[k].emissiveIntensity = k === "farolN" ? lerp(.05, 3, no) : LUCES[k] * no;
    if (bm > .004) mueveCoches(t); if (bd > .004) FD.barcos.forEach(b => { b.position.x = b.userData.x + Math.sin(t * .06 + b.userData.i) * 1.6; b.rotation.z = Math.sin(t * .9 + b.userData.i * 2) * .05; });
  }

  /* ── datos que llegan de la app ── */
  const D3 = { prop: "todas", vista: "resumen", pagos: { madrid: [], donostia: [] }, gastos: [], gestor: null, mes: 11 };
  let secs = {}, marcas = [];
  function pinta(o) { Object.assign(D3, o); recoge(); sucio = 60; }
  const NS = "http://www.w3.org/2000/svg", nuevo = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  function recoge() {
    secs = {}; document.querySelectorAll("[data-esc]").forEach(e => secs[e.dataset.esc] = e);
    const cj = document.getElementById("marcas"), ley = document.getElementById("gleg"); marcas = []; if (!cj) return; cj.querySelectorAll(".marca").forEach(m => m.remove()); const svg = cj.querySelector("svg"); svg.innerHTML = ""; ley.innerHTML = "";
    const nm = innerWidth < 760, tipos = []; D3.gastos.forEach(g => { if (tipos.indexOf(g.t) < 0) tipos.push(g.t); });
    const porCasa = {}; D3.gastos.forEach(g => { const e = E[g.casa]; let a = e.anc[g.t]; if (!a) { porCasa[g.casa] = (porCasa[g.casa] || 0) + 1; a = e.libres[(porCasa[g.casa] - 1) % 3]; }
      const l = document.createElementNS(NS, "path"), p = document.createElementNS(NS, "circle"); p.setAttribute("r", nm ? 11 : 5); let d = null, n = null;
      if (nm) { n = document.createElementNS(NS, "text"); n.textContent = tipos.indexOf(g.t) + 1; svg.append(p, n); } else { d = nuevo("div", "marca"); d.append(nuevo("span", "", g.t), nuevo("b", "", g.v)); cj.append(d); svg.append(l, p); }
      marcas.push({ d, l, p, n, a, casa: g.casa }); });
    if (nm && tipos.length) { const casas = D3.prop === "todas" ? ["madrid", "donostia"] : [D3.prop]; ley.className = "gleg c" + casas.length;
      if (casas.length > 1) { const f = nuevo("div", "cab-l"); f.append(nuevo("i"), nuevo("span"), nuevo("b", "", "Madrid"), nuevo("b", "", "Donostia")); ley.append(f); }
      tipos.forEach((t, i) => { const f = nuevo("div"); f.append(nuevo("i", "", i + 1), nuevo("span", "", t)); casas.forEach(c => { const g = D3.gastos.find(x => x.t === t && x.casa === c); f.append(nuevo("b", "", g ? g.v : "–")); }); ley.append(f); }); }
  }

  /* ── cámara y estado animado ── */
  let AN = 1, AL = 1, vert = false, sucio = 60, giro = 0, vg = 0, arr = null, ant = 0, mesVisto = -1, reloj = 0;
  const X = { tx: 0, ty: 2.5, w: 10, h: 6, az: -.3, el: .14, sx: 0, sy: 0, ex: 0, no: 0, me: 0, fm: 1, fd: 1, bm: 0, bd: 0 }; let ini = false;
  function mide() { AN = innerWidth; AL = lienzoGL.clientHeight || innerHeight; R.setSize(AN, AL, false); cam.aspect = AN / AL; const nv = AN < 760; if (nv !== vert) recoge(); vert = nv; colocaFondos(vert); sucio = 60; }
  function meta() {
    const vh = innerHeight, y = scrollY, p = D3.prop, una = p !== "todas", cx = una ? E[p].raiz.position.x : 0;
    const pr = (n) => { const e = secs[n]; return e ? -e.getBoundingClientRect().top / vh : -9; }; // en pantallas
    const mad = p === "madrid", m = { tx: cx, ty: 2.12, w: una ? (vert ? 7.0 : 6.3) : 11.5, h: 5.7, az: una ? (mad ? -.42 : -.36) : -.34, el: una ? .055 : .13, sx: vert ? 0 : .235, sy: vert ? (una ? .06 : .055) : una ? .05 : .02, ex: 0, no: 0, fm: !una || mad ? 1 : 0, fd: !una || !mad ? 1 : 0, aw: vert ? 1 : una ? .52 : .56, ah: vert ? (una ? .47 : .5) : una ? .74 : .84, bm: una && mad ? 1 : 0, bd: una && !mad ? 1 : 0 };
    if (D3.vista === "viviendas") { Object.assign(m, { sx: vert ? 0 : .27, sy: vert ? -.235 : .06, ah: vert ? .3 : .74, aw: vert ? .8 : .42, el: .06 }); return m; }
    const g = pr("gastos"), n = pr("meses");
    if (secs.gastos) { const e = ss(-.62, .06, g) * (1 - ss(-1.0, -.3, n)); m.ex = e; m.ty = lerp(m.ty, 3.75, e); m.h = lerp(m.h, 10.2, e); m.el = lerp(m.el, .47, e); m.az = lerp(m.az, una ? -.62 : -.3, e); m.bm *= 1 - ss(0, .45, e); m.bd *= 1 - ss(0, .45, e);
      if (vert) { m.sy = lerp(m.sy, -.045, e); m.ah = lerp(m.ah, D3.gastos.length > 9 ? .4 : .47, e); m.aw = lerp(m.aw, una ? .8 : .96, e); } else { m.sy = lerp(m.sy, .01, e); m.ah = lerp(m.ah, .86, e); m.sx = lerp(m.sx, una ? .19 : .155, e); if (!una) m.aw = lerp(m.aw, .43, e); } }
    const k = ss(-.9, -.2, n); m.no = k; m.az = lerp(m.az, una ? -.24 : -.13, k); m.el = lerp(m.el, .06, k); m.sy = lerp(m.sy, vert ? .075 : -.035, k); m.ah = lerp(m.ah, vert ? .42 : .74, k); if (una) { m.bm = mad ? Math.max(m.bm, ss(.35, .9, k)) : 0; m.bd = mad ? 0 : Math.max(m.bd, ss(.35, .9, k)); }
    return m; }
  const v3 = V(0, 0, 0);
  function aplica() {
    const t = Math.tan(cam.fov * Math.PI / 360), as = cam.aspect, d = Math.max(X.w / (2 * t * as * X.aw), X.h / (2 * t * X.ah)) + 1.4, az = X.az + giro;
    cam.position.set(X.tx + Math.sin(az) * Math.cos(X.el) * d, X.ty + Math.sin(X.el) * d, Math.cos(az) * Math.cos(X.el) * d); cam.lookAt(X.tx, X.ty, 0);
    cam.setViewOffset(AN, AL, -X.sx * AN, -X.sy * AL, AN, AL); cam.updateMatrixWorld();
    fondos(X.bm, X.bd, X.no, d, X.az, reloj);
    const orden = D3.mes; { const vl = document.getElementById('velo'), a = Math.max(X.bm, X.bd) * Math.abs(1 - 2 * X.no); if (vl) vl.style.opacity = D3.vista === 'resumen' ? a : 0; }
    for (const k in E) { const e = E[k], vis = k === "madrid" ? X.fm : X.fd; e.raiz.visible = vis > .03; const s = Math.max(.01, vis); e.raiz.scale.setScalar(s); 
      e.capas.forEach((c, i) => { c.g.position.y = c.y + X.ex * [-.35, 0, .72, 1.42, 2.12, 2.9, 3.65][i]; });
      e.vent.forEach((w, i) => { const pg = D3.pagos[k][i] ? 1 : 0, on = pg * (X.no > .01 ? lerp(1, clamp(X.me - i), X.no) : 1); w.m.emissiveIntensity = on * lerp(.95, 2.6, X.no); const f = X.no * (i === orden ? 1 : 0); w.m.color.setRGB(.014 + f * .06, .024 + f * .09, .055 + f * .2); w.m.emissive.setHex(on > 0 ? 0xFFFFFF : 0); w.m.metalness = on > .5 ? .05 : .35; });
      e.punto.intensity = X.no * 5; }
    sol.intensity = lerp(3.3, .4, X.no); sol.color.setRGB(1, lerp(.9, .72, X.no) + X.no * .05, lerp(.76, 1, X.no)); if (X.no > .5) sol.color.setRGB(.55, .66, 1); hemi.intensity = lerp(.4, .16, X.no); relleno.intensity = X.no * .5;
    const env = lerp(1, .2, X.no); for (const k in mats) mats[k].envMapIntensity = (k === "vidrio" ? 1.5 : k === "agua" ? 1.4 : 1) * env; for (const k in E) E[k].vent.forEach(w => w.m.envMapIntensity = 1.4 * lerp(1, .35, X.no));
    mats.luz.emissiveIntensity = lerp(.1, 3, X.no); mS.opacity = 1 - X.no * .3;
    document.getElementById("noche").style.opacity = X.no; document.body.classList.toggle("nocturno", X.no > .45);
    /* etiquetas */
    const vis = ss(.45, .95, X.ex); if (marcas.length) { const cj = document.getElementById("marcas"); if (cj) { cj.style.opacity = vis; if (vis > .01) coloca(); } }
    
  }
  function coloca() {
    const una = D3.prop !== "todas", bh = innerHeight, tope = vert ? 178 : 92, fondo = bh - (vert ? 104 : 40), alto = vert ? (una ? 48 : 60) : 62, L = [], Rr = [], mg = vert ? 10 : 40;
    marcas.forEach((m, i) => { v3.copy(m.a.p); m.a.c.g.localToWorld(v3); v3.project(cam); m.sx = (v3.x + 1) / 2 * AN; m.sy = (1 - v3.y) / 2 * AL; });
    if (marcas[0].n) { const pt = marcas.slice().sort((a, b) => a.sy - b.sy); pt.forEach((m, i) => { for (let j = 0; j < i; j++) { const o = pt[j]; if (Math.hypot(o.sx - m.sx, o.sy - m.sy) < 24) m.sy = o.sy + 24; } m.p.setAttribute('cx', m.sx); m.p.setAttribute('cy', m.sy); m.n.setAttribute('x', m.sx); m.n.setAttribute('y', m.sy + 4.5); }); return; }
    if (una) { const o = marcas.slice().sort((a, b) => a.sx - b.sx); o.forEach((m, i) => (i < o.length / 2 ? L : Rr).push(m)); } else marcas.forEach(m => (m.casa === "madrid" ? L : Rr).push(m));
    const caja1 = (casa) => { const g = E[casa].raiz.position.x; let a = 1e9, b = -1e9; [-2.85, 2.85].forEach(x => [-2.2, 2.2].forEach(z => { v3.set(g + x, 2.5, z).project(cam); const s = (v3.x + 1) / 2 * AN; a = Math.min(a, s); b = Math.max(b, s); })); return [a, b]; };
    const bi = caja1(una ? D3.prop : "madrid"), bd = caja1(una ? D3.prop : "donostia");
    [[L, 0], [Rr, 1]].forEach(([l, lado]) => { l.sort((a, b) => a.sy - b.sy); let y = tope; const ys = l.map(m => { y = Math.max(y, m.sy - 20); const r = y; y += alto; return r; }); let ex = y - fondo; if (ex > 0) for (let i = ys.length - 1, lim = fondo - alto; i >= 0; i--) { ys[i] = Math.min(ys[i], lim); lim = ys[i] - alto; }
      l.forEach((m, i) => { const w = m.w || (m.w = m.d.offsetWidth); const x = lado ? Math.min(AN - w - mg, bd[1] + (vert ? 0 : 26)) : Math.max(mg, bi[0] - w - (vert ? 0 : 26)); m.d.className = "marca " + (lado ? "der" : "izq"); m.d.style.transform = `translate(${x.toFixed(1)}px,${ys[i].toFixed(1)}px)`;
        const ax = lado ? x - 9 : x + w + 9, ay = ys[i] + 24; m.l.setAttribute("d", `M${ax.toFixed(1)} ${ay.toFixed(1)}L${(ax + (m.sx - ax) * .35).toFixed(1)} ${ay.toFixed(1)}L${m.sx.toFixed(1)} ${m.sy.toFixed(1)}`); m.p.setAttribute("cx", m.sx); m.p.setAttribute("cy", m.sy); }); }); }

  function paso(ah) {
    let dt = Math.min(.05, (ah - ant) / 1000 || .016); if (dt <= 0) dt = .016; ant = ah;
    const visible = D3.vista === "resumen" || D3.vista === "viviendas"; if (!visible) return;
    const hoja = document.querySelector(".hoja"), ht = hoja ? hoja.getBoundingClientRect().top : 1e9; document.body.classList.toggle("con-hoja", ht < 80); if (ht < -10) return; if (!quieto) reloj += dt;
    const m = meta(), k = ini && !quieto ? 1 - Math.exp(-dt * 7) : 1, kr = ini && !quieto ? 1 - Math.exp(-dt * 18) : 1; let dif = 0; { const q = secs.meses && -secs.meses.getBoundingClientRect().top / innerHeight > -.45 ? 13 : 0; const a = X.me; X.me = quieto || !q ? q : Math.min(q, a + dt * 9); dif += Math.abs(X.me - a); } for (const n in m) { if (typeof X[n] !== "number") X[n] = m[n]; const a = X[n]; X[n] = Math.abs(m[n] - a) < 1e-4 ? m[n] : lerp(a, m[n], n === "fm" || n === "fd" ? kr : n === "bm" || n === "bd" ? (m[n] < .01 ? kr : k * .8) : k); dif += Math.abs(X[n] - a); } ini = true;
    vg *= Math.exp(-dt * 3.2); giro += vg; if (!arr) giro = lerp(giro, 0, dt * .45); dif += Math.abs(vg) + (Math.abs(giro) > .002 ? .01 : 0);
    if (dif > 2e-4 || (!quieto && X.bm + X.bd > .01)) sucio = 3; if (sucio-- <= 0) return;
    const ex0 = paso.ex; aplica(); if (paso.ex == null || Math.abs(X.ex - ex0) > .0005 || paso.f !== X.fm + X.fd * 2 || paso.s !== X.no) { paso.s = X.no; R.shadowMap.needsUpdate = true; paso.ex = X.ex; paso.f = X.fm + X.fd * 2; }
    R.render(esc3, cam); }
  let lento = 16, cu = 0, ua = 0;
  function bucle(t) { requestAnimationFrame(bucle); if (document.hidden) return; const r = t - ua; ua = t; if (sucio > 0 && r < 200) { lento = lerp(lento, r, .05); if (++cu > 90 && lento > 30 && dpr > .9) { dpr = Math.max(.9, dpr * .84); R.setPixelRatio(dpr); mide(); cu = 0; lento = 16; } } paso(t); }

  /* girar arrastrando y elegir vivienda tocando su edificio */
  const ray = new T.Raycaster(); let mv = 0;
  addEventListener("pointerdown", e => { if (e.target.closest("button,input,select,textarea,a,label,.hoja,.vcasa,.pag:not(.fichas),.barra,.pie,.modal,.sheet,.ov,.sheet-ov,.pmenu,.pmenu-ov")) return; arr = { x: e.clientX }; mv = 0; });
  addEventListener("pointermove", e => { if (!arr) return; const d = e.clientX - arr.x; arr.x = e.clientX; mv += Math.abs(d); vg -= d * .0011; sucio = 5; });
  const suelta = e => { if (arr && mv < 6 && e.type === "pointerup" && D3.elige && scrollY < innerHeight * .6) { ray.setFromCamera(new T.Vector2(e.clientX / AN * 2 - 1, 1 - e.clientY / AL * 2), cam); const h = ray.intersectObjects([E.madrid.raiz, E.donostia.raiz].filter(r => r.visible), true).find(h => h.object.userData.casa); if (h) D3.elige(h.object.userData.casa); } arr = null; };
  addEventListener("pointerup", suelta); addEventListener("pointercancel", suelta);
  addEventListener("scroll", () => { sucio = Math.max(sucio, 4); }, { passive: true });
  addEventListener("resize", () => { if (innerWidth !== AN || Math.abs(innerHeight - AL) > 130) mide(); });
  lienzoGL.addEventListener("webglcontextlost", e => { e.preventDefault(); setTimeout(() => location.reload(), 300); });

  return { ok: true, lienzo: lienzoGL, pinta, arranca() { mide(); paso(performance.now()); if (window.__prueba) window.__info = () => R.info.render, window.__paso = paso; else requestAnimationFrame(bucle); }, vista(v) { D3.vista = v; ini = false; sucio = 60; }, mes(i) { D3.mes = i; sucio = 10; if (D3.gestor) D3.gestor(i); } };
})();
