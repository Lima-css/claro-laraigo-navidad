// Decoración navideña para el inbox (pixel art, código propio): árbol y regalos junto al menú lateral,
// gorro de Santa en el logo, nieve colgando bajo la barra superior y, en el hueco libre de la barra,
// un saludo y una guirnalda. Todo se coloca midiendo la página y nunca recibe clics.
(() => {
  "use strict";

  const P = 3;
  const OUT = "#1d2b24";
  const PAL = { G: "#2f7a45", g: "#3f9a58", T: "#6b4a2b", Y: "#f2c94c", R: "#c1272d", W: "#fff7ea", B: "#4cc9f0", K: "#33423b", O: "#f28c28" };

  const TREE = [
    "......Y......",
    ".....GGG.....",
    "....GGgGG....",
    ".....GGG.....",
    "....GGGGG....",
    "...GGgGGGG...",
    "....GGGGG....",
    "...GGGGGgG...",
    "..GGGGGGGGG..",
    ".GGgGGGGGGGG.",
    "GGGGGGGgGGGGG",
    ".....TTT.....",
    ".....TTT.....",
  ];
  const TREE_LIGHTS = [[6, 3, "R"], [5, 4, "Y"], [7, 5, "B"], [8, 6, "R"], [4, 7, "Y"], [9, 8, "B"],
    [3, 9, "R"], [10, 9, "Y"], [6, 10, "B"], [1, 10, "Y"], [11, 10, "R"]];
  const GIFT_A = ["RRYRR", "RRYRR", "YYYYY", "RRYRR", "RRYRR"];
  const GIFT_B = ["BBWBB", "BBWBB", "WWWWW", "BBWBB"];
  const HAT = [
    ".......WW",
    "......RRW",
    ".....RRR.",
    "....RRRR.",
    "...RRRRR.",
    ".WWWWWWWW",
    ".WWWWWWWW",
  ];
  const SNOWMAN = [
    "..KKK..",
    ".KKKKK.",
    ".WWWWW.",
    ".WKWKW.",
    ".WWOWW.",
    "RRRRRRR",
    ".WWWWW.",
    "WWWKWWW",
    "WWWWWWW",
    "WWWKWWW",
    ".WWWWW.",
  ];
  const BAUBLES = ["#cb1127", "#e8b84a", "#2d9bd1", "#00946b"];
  const BULB_COLORS = ["#ff4d5e", "#ffd166", "#4cc9f0", "#50f7c3", "#ff91cd"];

  function sprite(ctx, map, x, y, outline) {
    if (outline) {
      ctx.fillStyle = OUT;
      for (let r = 0; r < map.length; r++)
        for (let c = 0; c < map[r].length; c++)
          if (map[r][c] !== ".") ctx.fillRect(x + c * P - 1, y + r * P - 1, P + 2, P + 2);
    }
    for (let r = 0; r < map.length; r++)
      for (let c = 0; c < map[r].length; c++) {
        const k = map[r][c];
        if (k === ".") continue;
        ctx.fillStyle = PAL[k];
        ctx.fillRect(x + c * P, y + r * P, P, P);
      }
  }

  // ---- Medición de la página (se repite cada segundo) ----
  let M = null;
  let lastMeasure = -1e9;

  function measure() {
    const hdr = document.querySelector("header");
    const drawer = document.querySelector(".MuiDrawer-paper");
    const out = { hdr: null, logo: null, gap: null, drawer: null };

    if (hdr) {
      const hr = hdr.getBoundingClientRect();
      if (hr.height > 20 && hr.width > 200) {
        out.hdr = { top: hr.top, bottom: hr.bottom, left: hr.left, right: hr.right };
        const logo = hdr.querySelector("img");
        if (logo) {
          const r = logo.getBoundingClientRect();
          if (r.width > 20 && r.height > 10) out.logo = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
        }
        // Hueco libre más ancho de la barra: se ignoran los contenedores que ocupan media barra o más
        const spans = [];
        for (const el of hdr.querySelectorAll("*")) {
          const r = el.getBoundingClientRect();
          if (r.width < 1 || r.height < 1 || r.width > hr.width * 0.5) continue;
          spans.push([Math.max(hr.left, r.left), Math.min(hr.right, r.right)]);
        }
        spans.sort((a, b) => a[0] - b[0]);
        let cursor = hr.left, best = null;
        for (const [l, r] of spans) {
          if (l - cursor > (best ? best[1] - best[0] : 0)) best = [cursor, l];
          cursor = Math.max(cursor, r);
        }
        if (hr.right - cursor > (best ? best[1] - best[0] : 0)) best = [cursor, hr.right];
        if (best && best[1] - best[0] >= 140) out.gap = { x0: best[0] + 12, x1: best[1] - 12 };
      }
    }
    if (drawer) {
      const dr = drawer.getBoundingClientRect();
      if (dr.width >= 60 && dr.height > innerHeight * 0.5) out.drawer = { left: dr.left, width: dr.width };
    }
    return out;
  }

  // ---- Piezas ----
  function drawDrips(ctx, w, y) {
    const G = 4;
    for (let x = 0, i = 0; x < w; x += G, i++) {
      const s = Math.sin(i * 12.9898) * 43758.5453, r = s - Math.floor(s);
      const hgt = 3 + (r > 0.45 ? Math.min(5, Math.floor((r - 0.45) * 10)) : 0);
      ctx.fillStyle = "#f4f8ff";
      ctx.fillRect(x, y - 3, G, hgt + 3);
      ctx.fillStyle = "#9db8d8";
      ctx.fillRect(x, y + hgt - 1, G, 2);
    }
  }

  function drawGarland(ctx, g, hdr, t) {
    const base = hdr.top + 30, span = 36;
    ctx.fillStyle = "#3c684a";
    for (let x = g.x0; x < g.x1; x += 3) {
      ctx.fillRect(x, base + Math.round(4 * Math.sin(Math.PI * (((x - g.x0) % span) / span))), 3, 2);
    }
    for (let x = g.x0 + 10, i = 0; x < g.x1 - 10; x += span, i++) {
      const on = (Math.floor(t * 2) + i) % 3 !== 0;
      const col = BULB_COLORS[i % BULB_COLORS.length];
      ctx.fillStyle = OUT;
      ctx.fillRect(x - 1, base + 1, 11, 14);
      ctx.fillStyle = "#c9b27a";
      ctx.fillRect(x + 3, base + 2, 3, 3);
      ctx.fillStyle = on ? col : "#5a5f5c";
      ctx.fillRect(x, base + 5, 9, 6);
      ctx.fillRect(x + 3, base + 11, 3, 3);
      if (on) { ctx.globalAlpha = 0.22; ctx.fillRect(x - 4, base + 1, 17, 16); ctx.globalAlpha = 1; }
    }
  }

  function drawGreeting(ctx, g, hdr, light) {
    const text = "¡FELIZ NAVIDAD!";
    const colors = light ? ["#b3262e", "#1f5a3f"] : ["#ff7078", "#e8b84a", "#5fd18a"];
    const shadow = light ? "rgba(255,247,234,0.95)" : "rgba(0,0,0,0.65)";
    ctx.font = "800 13px ui-monospace, Menlo, Consolas, monospace";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    const adv = [...text].map((ch) => ctx.measureText(ch).width + 3);
    const total = adv.reduce((a, b) => a + b, 0);
    let x = Math.round((g.x0 + g.x1) / 2 - total / 2);
    const y = hdr.top + 17;
    [...text].forEach((ch, i) => {
      ctx.fillStyle = shadow;
      ctx.fillText(ch, x + 1, y + 1);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillText(ch, x, y);
      x += adv[i];
    });
  }

  function drawTree(ctx, h, d, t) {
    const x = d.left + 8, tw = TREE[0].length * P, th = TREE.length * P;
    // Nieve del suelo a lo ancho del menú
    ctx.fillStyle = "#c9daf0";
    ctx.fillRect(d.left, h - 12, d.width, 12);
    ctx.fillStyle = "#f4f8ff";
    ctx.fillRect(d.left, h - 12, d.width, 4);
    const y = h - 10 - th;
    sprite(ctx, TREE, x, y, true);
    TREE_LIGHTS.forEach(([c, r, k], i) => {
      if ((Math.floor(t * 2) + i) % 3 === 0) return; // apagada en este instante
      ctx.fillStyle = PAL[k];
      ctx.fillRect(x + c * P, y + r * P, P, P);
    });
    const gx = x + tw + 5;
    sprite(ctx, GIFT_A, gx, h - 10 - GIFT_A.length * P, true);
    if (d.width >= 90) sprite(ctx, GIFT_B, gx + 5 * P + 4, h - 10 - GIFT_B.length * P, true);
    if (d.width >= 150) sprite(ctx, SNOWMAN, gx + 10 * P + 14, h - 10 - SNOWMAN.length * P, true);
    if (d.width >= 200) {
      const x2 = d.left + d.width - 8 - tw - 4;
      sprite(ctx, TREE, x2, y, true);
      TREE_LIGHTS.forEach(([c, r, k], i) => {
        if ((Math.floor(t * 2) + i + 1) % 3 === 0) return;
        ctx.fillStyle = PAL[k];
        ctx.fillRect(x2 + c * P, y + r * P, P, P);
      });
    }
  }

  // Esferas que cuelgan de la barra y se balancean (cortas, para no tapar pestañas)
  function drawBaubles(ctx, g, hdr, t) {
    const n = Math.max(2, Math.min(5, Math.floor((g.x1 - g.x0) / 150)));
    for (let i = 0; i < n; i++) {
      const x = Math.round(g.x0 + ((i + 0.5) / n) * (g.x1 - g.x0) + Math.sin(t * 1.4 + i * 1.7) * 2);
      const len = 8 + (i % 3) * 4, y = hdr.bottom + len;
      ctx.fillStyle = "#b9a468";
      ctx.fillRect(x, hdr.bottom, 1, len);
      ctx.fillStyle = OUT;
      ctx.fillRect(x - 5, y - 1, 11, 12);
      ctx.fillStyle = BAUBLES[i % BAUBLES.length];
      ctx.fillRect(x - 4, y, 9, 10);
      ctx.fillStyle = "#c9b27a";
      ctx.fillRect(x - 2, y - 3, 5, 3);
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillRect(x - 3, y + 1, 2, 3);
    }
  }

  // Borde del menú lateral en rayas de bastón de caramelo
  function drawCane(ctx, h, d, top) {
    const x = Math.round(d.left + d.width - 3);
    for (let y = top, i = 0; y < h; y += 6, i++) {
      ctx.fillStyle = i % 2 ? "#fff7ea" : "#cb1127";
      ctx.fillRect(x, y, 3, 6);
    }
  }

  window.XMAS_DECOR = {
    draw(ctx, w, h, t, light, lights) {
      const now = performance.now();
      if (!M || now - lastMeasure > 1000) { M = measure(); lastMeasure = now; }
      if (M.hdr) {
        drawDrips(ctx, w, M.hdr.bottom);
        if (M.gap) {
          if (lights) drawGarland(ctx, M.gap, M.hdr, t);
          if (M.gap.x1 - M.gap.x0 >= 260) drawGreeting(ctx, M.gap, M.hdr, light);
          if (M.gap.x1 - M.gap.x0 >= 300) drawBaubles(ctx, M.gap, M.hdr, t);
        }
      }
      if (M.logo) sprite(ctx, HAT, Math.round(M.logo.right - 38), Math.max(0, Math.round(M.logo.top - 8)), true);
      if (M.drawer) { drawCane(ctx, h, M.drawer, M.hdr ? M.hdr.bottom + 4 : 0); drawTree(ctx, h, M.drawer, t); }
    },
  };
})();
