(() => {
  "use strict";

  const DECO_ID = "xmas-deco";
  const defaults = { enabled: true, snow: true, lights: true, ornaments: true, fireworks: true };
  let prefs = defaults;

  const isLogin = () => /sign-in/i.test(location.pathname);

  // ===================== Navidad (pixel art, newyear-backdrop.js) =====================
  const INTERACTIVE = 'a, button, input, textarea, select, label, summary, [contenteditable="true"], [role="button"], [role="menuitem"], [role="tab"], [role="link"], [role="option"], [role="dialog"]';

  function buildPixel(layer) {
    const bd = window.CCT_NEWYEAR;
    if (!bd) return;
    const canvas = document.createElement("canvas");
    canvas.className = "pixel";
    layer.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Capa aparte para la decoración del inbox: los copos van tenues, la decoración no
    const dcanvas = document.createElement("canvas");
    dcanvas.className = "pixel decor";
    layer.appendChild(dcanvas);
    const dctx = dcanvas.getContext("2d");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let w = 0, h = 0, state = null, allFlakes = [], allBulbs = [], allGround = [], liteFlakes = [], wasLite = null, wasLight = null, raf = 0, last = 0;

    function resize() {
      w = canvas.width = dcanvas.width = window.innerWidth;
      h = canvas.height = dcanvas.height = window.innerHeight;
      state = bd.init(w, h);
      allFlakes = state.flakes;
      allBulbs = state.bulbs;
      allGround = state.ground;
      // Más copos, como en Clauthemes: los "extra" (que el original solo muestra mientras Claude escribe)
      // quedan siempre activos, así que hay 2,5 veces más nieve y también copos grandes en las 3 capas.
      allFlakes.forEach((f) => { f.extra = false; });
      liteFlakes = allFlakes;
    }

    // Modo "lite" (inbox y demás páginas): sin luces ni nieve acumulada, pocos copos
    // pequeños y tenues, y sin fuegos artificiales automáticos. El login conserva todo.
    function draw(now) {
      const t = Math.max(0, (now - start) / 1000);
      const lite = !document.documentElement.classList.contains("xmas-login");
      const light = true;
      if (lite !== wasLite || light !== wasLight) {
        if (!lite && lite !== wasLite) state.next = t + 1.2;
        wasLite = lite;
        wasLight = light;
        // En claro los copos son azules y se ven más: un poco más de opacidad que en oscuro
        canvas.style.opacity = lite ? "0.9" : "1";
      }
      state.light = light;
      state.clock = now / 1000;
      state.lite = lite;
      state.bulbs = lite || !prefs.lights ? [] : allBulbs;
      state.ground = lite ? [] : allGround;
      if (lite || !prefs.fireworks) state.next = Infinity;
      else if (state.next === Infinity) state.next = t + 1;
      if (!prefs.fireworks) state.rockets.length = 0;
      state.flakes = layer.dataset.snow === "0" ? [] : (lite ? liteFlakes : allFlakes);
      bd.draw(ctx, w, h, t, state);
      if (!lite && prefs.ornaments && w > 740) {
        for (let i=0;i<6;i++) {
          const x=i<3 ? 34+i*49 : w-34-(i-3)*49;
          const y=[126,182,108,155,105,193][i];
          ctx.fillStyle="#ba8633"; ctx.fillRect(x-1,0,2,y); ctx.fillRect(x-5,y-20,10,8);
          ctx.fillStyle=["#cf1734","#00956e","#ed9b16"][i%3];
          ctx.beginPath(); ctx.arc(x,y,16,0,Math.PI*2); ctx.fill();
          ctx.fillStyle="#fff4cb"; ctx.fillRect(x-15,y-2,30,4);ctx.fillRect(x-8,y-10,5,4);
        }
      }
      if (dctx) {
        dctx.clearRect(0, 0, w, h);
        if (lite && window.XMAS_DECOR) window.XMAS_DECOR.draw(dctx, w, h, t, light, prefs.lights);
      }
    }

    // Clic en zona vacía = fuego artificial (no se cancela ningún evento de la página)
    const onClick = (e) => {
      if (!prefs.fireworks || e.button !== 0 || (e.target.closest && e.target.closest(INTERACTIVE))) return;
      const sel = window.getSelection && window.getSelection();
      if (sel && !sel.isCollapsed) return;
      bd.onClick(state, e.clientX, e.clientY, (performance.now() - start) / 1000);
    };
    const onResize = () => { resize(); if (reduced) draw(performance.now()); };

    function cleanup() {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("resize", onResize);
    }

    function frame(now) {
      if (!canvas.isConnected) { cleanup(); return; }
      raf = requestAnimationFrame(frame);
      if (document.hidden || now - last < 33) return; // ~30 fps
      last = now;
      draw(now);
    }

    resize();
    window.addEventListener("resize", onResize);
    layer.dispose = cleanup; layer.refresh = () => { if (reduced) draw(performance.now()); }; if (reduced) { draw(performance.now()); return; }
    document.addEventListener("click", onClick, true);
    raf = requestAnimationFrame(frame);
  }

  // ===================== Control general =====================
  function buildDeco() {
    const layer = document.createElement("div");
    layer.id = DECO_ID;
    layer.dataset.snow = prefs.snow ? "1" : "0";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
    buildPixel(layer);
  }

  function render() {
    const root = document.documentElement;
    root.classList.toggle("xmas-on", Boolean(prefs.enabled));
    root.classList.toggle("xmas-login", isLogin());
    root.classList.toggle("xmas-app", !isLogin());

    root.classList.toggle("xmas-light", prefs.enabled);
    let layer = document.getElementById(DECO_ID);
    if (layer && !prefs.enabled) {
      layer.dispose?.(); layer.remove();
      return;
    }
    if (!prefs.enabled) return;
    if (!layer) buildDeco();
    layer = document.getElementById(DECO_ID);
    if (layer) {
      layer.dataset.snow = prefs.snow ? "1" : "0";
      layer.refresh?.();
      layer.dataset.ornaments = prefs.ornaments ? "1" : "0";
    }
  }

  function load() {
    chrome.storage.sync.get(defaults, (p) => {
      prefs = p;
      render();
    });
  }

  load();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync") load();
  });

  // La app puede cambiar de ruta sin recargar: revisar el path y reconstruir si el DOM la borró.
  let lastPath = location.pathname;
  setInterval(() => {
    if (location.pathname !== lastPath || (prefs.enabled && !document.getElementById(DECO_ID))) {
      lastPath = location.pathname;
      render();
    }
  }, 1000);
})();
