/* con ratón: cada giro de rueda pasa a la pantalla siguiente o anterior, sin quedarse a medias */
(function(){
  let quieta = 0, ultimo = 0, fuerza = 0;
  const pantallas = () => [...document.querySelectorAll(".esc, #cuentas, #panel")].filter(e => e.offsetHeight);
  const sigue = (t, dy) => { for (let e = t; e && e !== document.body && e.nodeType === 1; e = e.parentElement) { if (e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY) && (dy > 0 ? e.scrollTop + e.clientHeight < e.scrollHeight - 2 : e.scrollTop > 1)) return true; } return false; };
  addEventListener("wheel", e => {
    if (!document.documentElement.classList.contains("encaje") || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || document.querySelector(".modal-overlay.open,.nav-drawer.open,.modal.open,.ov.open,.sheet.open,.pmenu.open")) return;
    const dy = e.deltaY, ah = performance.now(), hueco = ah - ultimo, f = Math.abs(dy), P = pantallas(), vh = innerHeight; if (P.length < 2) return;
    const nuevo = hueco > 160 || f > fuerza * 1.6 + 8; ultimo = ah; fuerza = f;
    if (ah < quieta) { e.preventDefault(); return; }
    if (sigue(e.target, dy)) return;
    let i = 0; P.forEach((p, j) => { if (p.getBoundingClientRect().top <= vh * .5) i = j; }); const r = P[i].getBoundingClientRect();
    if (r.height > vh * 1.06 && (dy > 0 ? r.bottom > vh + 4 : r.top < -4)) return; // una pantalla larga se recorre normal
    const j = i + (dy > 0 ? 1 : -1); if (j < 0 || j >= P.length) return;
    e.preventDefault(); if (!nuevo) return;
    quieta = ah + 520; scrollTo({ top: Math.round(P[j].getBoundingClientRect().top + scrollY), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }, { passive: false });
})();
