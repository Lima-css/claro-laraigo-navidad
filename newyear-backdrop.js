// Fondo "New Year" en pixel art, extraído de la extensión Clauthemes v1.9.86 (autor original).
// Se usa tal cual, para uso personal; no lo publiques ni redistribuyas sin permiso del autor.
// Yumuşak ışık parlaması: katkılı karışım (lighter) ile radyal gradyan.
// color: '#rrggbb' ya da 'r,g,b'
window.CCT_GLOW = function (ctx, x, y, r, color, a) {
  if (a <= 0.01 || r <= 0) return;
  let rgb = color;
  if (color[0] === '#') { const n = parseInt(color.slice(1), 16); rgb = `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; }
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(0.35, `rgba(${rgb},${a * 0.45})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
};


window.CCT_NEWYEAR = {
    // Pixel-art yılbaşı: her şey bir piksel ızgarasına oturur, yumuşatma yok.
    sprites: {
      dot: ['#'],
      plus: ['.#.', '###', '.#.'],
      star: ['..#..', '#.#.#', '.###.', '#.#.#', '..#..'],
      flake: ['...#...', '.#.#.#.', '..###..', '###.###', '..###..', '.#.#.#.', '...#...'],
      bulb: ['.###.', '#####', '#####', '#####', '.###.', '..#..'],
      cap: ['.###.', '.###.'],
      glow: ['..###..', '.#####.', '#######', '#######', '#######', '.#####.', '..###..']
    },
    init(w, h) {
      // Üç katman: uzak (küçük, yavaş), orta, yakın (büyük kar taneleri, hızlı)
      const layers = [
        { P: 2, kinds: ['dot', 'dot', 'plus'], v: 0.35, a: 0.55, n: (w * h) / 9000 },
        { P: 3, kinds: ['plus', 'star'], v: 0.7, a: 0.8, n: (w * h) / 26000 },
        { P: 3, kinds: ['flake', 'star'], v: 1.15, a: 1, n: (w * h) / 70000 }
      ];
      const flakes = [];
      layers.forEach((L, li) => {
        // Normal kar + Claude yazarken beliren ekstra kar (n'in 1.5 katı)
        for (let i = 0; i < L.n * 2.5; i++) {
          flakes.push({ li, extra: i >= L.n, x: Math.random() * w, y: Math.random() * h, kind: L.kinds[Math.floor(Math.random() * L.kinds.length)], d: Math.random() * 6.28, sp: 0.6 + Math.random() * 0.8 });
        }
      });
      // Zemindeki piksel kar yığını
      const G = 4, cols = Math.ceil(w / G) + 1, ground = [];
      for (let i = 0; i < cols; i++) {
        const x = i / cols;
        ground.push(Math.max(2, Math.round(7 + Math.sin(x * 9.1) * 3 + Math.sin(x * 23.7 + 1.3) * 1.5 + Math.sin(x * 3.3 + 0.4) * 4)));
      }
      // Işık zinciri
      const colors = ['#ff4d5e', '#ffd166', '#4cc9f0', '#7ae582', '#f72585'];
      const span = 230, SAG = 80, bulbs = [];
      for (let x0 = -span / 2; x0 < w + span; x0 += span) {
        for (let k = 1; k < 5; k++) {
          const p = k / 5;
          bulbs.push({ x: x0 + p * span, y: 6 + 2 * p * (1 - p) * SAG, c: colors[bulbs.length % colors.length], ph: Math.floor(Math.random() * 4) });
        }
      }
      return { layers, flakes, G, ground, span, SAG, bulbs, rockets: [], next: 1.2, finaleFor: -1, finale: [] };
    },
    sprite(ctx, rows, x, y, P) {
      const ox = Math.round(x / P) * P - Math.floor(rows[0].length / 2) * P;
      const oy = Math.round(y / P) * P - Math.floor(rows.length / 2) * P;
      for (let r = 0; r < rows.length; r++)
        for (let c = 0; c < rows[r].length; c++)
          if (rows[r][c] === '#') ctx.fillRect(ox + c * P, oy + r * P, P, P);
    },
    onClick(st, x, y, t) {
      // ampule tıklanırsa yanıp söner
      for (const b of st.bulbs) if (Math.abs(x - b.x) < 16 && Math.abs(y - (b.y + 26)) < 20) { b.blinkUntil = t + 2; return true; }
      // başka bir yere tıklanırsa oraya havai fişek
      const cols = ['255,209,102', '255,77,94', '76,201,240', '122,229,130', '247,37,133'];
      const n = 28;
      st.rockets.push({ big: true, x, y, c: cols[Math.floor(Math.random() * cols.length)], born: t,
        parts: Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28; return { vx: Math.cos(a), vy: Math.sin(a) }; }) });
      return true;
    },
    draw(ctx, w, h, t, st) {
      const S = this.sprites;
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;
      const ai = st.ai || { energy: 0, doneAt: -1, typing: false, startedAt: 0 }, E = ai.energy, clock = st.clock || t;
      // Kar: Claude başladığı an tam yoğunluğa çıkar, bitince yavaşça azalır
      const SE = ai.typing ? 1 : E;

      // Cevap bitti: kısa bir havai fişek gösterisi sıraya koy
      if (ai.doneAt > 0 && ai.doneAt !== st.finaleFor && clock - ai.doneAt < 1) {
        st.finaleFor = ai.doneAt;
        for (let i = 0; i < 6; i++) st.finale.push(t + i * 0.22 + Math.random() * 0.1);
      }
      const launchNow = st.finale.length && t >= st.finale[0];
      if (launchNow) { st.finale.shift(); st.next = Math.min(st.next, t); }

      // Havai fişekler (piksel kareler, iz bırakarak sönerek)
      if (t > st.next) {
        const cols = ['255,209,102', '255,77,94', '76,201,240', '122,229,130', '247,37,133'];
        const c = cols[Math.floor(Math.random() * cols.length)];
        const n = launchNow ? 30 : 18 + Math.floor(Math.random() * 10);
        st.rockets.push({
          big: launchNow,
          x: w * (0.1 + Math.random() * 0.8), y: h * (0.12 + Math.random() * 0.25), c, born: t,
          parts: Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28; return { vx: Math.cos(a), vy: Math.sin(a) }; })
        });
        st.next = t + (1.6 + Math.random() * 2.2) * (1 - E * 0.5);
      }
      st.rockets = st.rockets.filter(r => t - r.born < 1.6);
      const FP = 4;
      for (const r of st.rockets) {
        const age = t - r.born, rad = (r.big ? 110 : 70) * (1 - Math.pow(1 - Math.min(age / 0.9, 1), 3));
        const fade = Math.max(0, 1 - age / 1.6);
        // Ortada kısa bir parlama
        if (age < 0.15) { ctx.fillStyle = `rgba(255,255,240,${1 - age / 0.15})`; this.sprite(ctx, S.plus, r.x, r.y, FP); }
        for (const p of r.parts) {
          for (let k = 0; k < 3; k++) { // kuyruk: 3 piksel
            const rr = rad - k * 7; if (rr <= 0) continue;
            ctx.fillStyle = `rgba(${r.c},${fade * (1 - k * 0.3)})`;
            const px = Math.round((r.x + p.vx * rr) / FP) * FP;
            const py = Math.round((r.y + p.vy * rr + age * age * 22) / FP) * FP;
            ctx.fillRect(px, py, FP, FP);
          }
        }
      }

      // Kar taneleri
      for (const f of st.flakes) {
        const L = st.layers[f.li];
        f.y += L.v * f.sp * (1 + SE * 0.9);
        if (f.extra && SE < 0.03) continue;
        f.x += Math.sin(t * 0.7 + f.d) * 0.25 * (f.li + 1);
        if (f.y > h + 12) { f.y = -12; f.x = Math.random() * w; }
        const fa = L.a * (f.extra ? SE : 1);
        if (st.light) {
          // Modo claro: sin contornos oscuros. Halo celeste claro + centro blanco; los grandes son copos de 6 puntas.
          const r = [1.6, 2.6, 4][f.li] * (0.85 + (f.sp - 0.6) * 0.5), a = Math.min(1, fa + 0.1);
          if (f.li === 2) {
            ctx.strokeStyle = `rgba(120,180,235,${a})`; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
            ctx.beginPath();
            for (let k = 0; k < 3; k++) {
              const an = k * 1.0472 + t * 0.15 + f.d, dx = Math.cos(an) * r * 2.1, dy = Math.sin(an) * r * 2.1;
              ctx.moveTo(f.x - dx, f.y - dy); ctx.lineTo(f.x + dx, f.y + dy);
            }
            ctx.stroke();
          } else {
            ctx.fillStyle = `rgba(150,200,240,${a * 0.75})`;
            ctx.beginPath(); ctx.arc(f.x, f.y, r + 1.4, 0, 6.2832); ctx.fill();
          }
          ctx.fillStyle = `rgba(255,255,255,${a})`;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.li === 2 ? r * 0.75 : r, 0, 6.2832); ctx.fill();
          continue;
        }
        ctx.fillStyle = f.li === 2 ? `rgba(235,245,255,${fa})` : `rgba(210,228,255,${fa})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, [1.6, 2.6, 4][f.li] * (0.85 + (f.sp - 0.6) * 0.5), 0, 6.2832);
        ctx.fill();
      }

      // Zemin kar yığını: beyaz gövde, açık mavi gölge, arada parıltı
      const G = st.G;
      for (let i = 0; i < st.ground.length; i++) {
        const hh = st.ground[i] * G, x = i * G;
        ctx.fillStyle = 'rgba(200,220,245,0.9)';
        ctx.fillRect(x, h - hh, G, hh);
        ctx.fillStyle = 'rgba(250,252,255,0.95)';
        ctx.fillRect(x, h - hh, G, G);
        if ((i * 7 + Math.floor(t * 2)) % 37 === 0) { ctx.fillStyle = '#fff'; ctx.fillRect(x, h - hh - G, G, G); }
      }

      // Işık zinciri: piksel tel + yanıp sönen ampuller
      const WP = 3;
      ctx.fillStyle = 'rgba(60,104,74,0.95)';
      for (let x0 = -st.span / 2; st.bulbs.length && x0 < w + st.span; x0 += st.span) { // lite: sin cable en el inbox
        for (let q = 0; q <= 1; q += 1 / 120) {
          const x = x0 + q * st.span, y = 6 + 2 * q * (1 - q) * st.SAG;
          ctx.fillRect(Math.round(x / WP) * WP, Math.round(y / WP) * WP, WP, WP);
        }
      }
      const step = Math.floor(t * 1.2);
      // Boştayken: tek tük ampul yanar (~%20), yavaşça yer değiştirir.
      // Claude yazarken: hepsi söner, sonra soldan sağa tek tek yanar (3 sn),
      // 1 sn hepsi yanık kalır, sonra baştan.
      let sweepX = -Infinity;
      if (ai.typing) {
        const ph = Math.max(0, clock - ai.startedAt) % 4;
        sweepX = ph < 3 ? (ph / 3) * (w + 40) - 20 : Infinity;
      }
      for (let bi = 0; bi < st.bulbs.length; bi++) {
        const b = st.bulbs[bi];
        let on = ai.typing ? b.x <= sweepX : ((bi * 7 + b.ph * 5 + step * 3) % 11) < 2;
        if (b.blinkUntil > t) on = Math.floor(t * 10) % 2 === 0; // tıklanan ampul yanıp söner
        const P = 4, by = b.y + 26;
        if (on) {
          CCT_GLOW(ctx, b.x, by, 34, b.c, 0.55); // yumuşak parlama
          ctx.globalAlpha = 0.22; ctx.fillStyle = b.c;
          this.sprite(ctx, S.glow, b.x, by, 8); // piksel parıltı halesi
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = '#c9b27a';
        this.sprite(ctx, S.cap, b.x, b.y + 8, P);
        ctx.fillStyle = on ? b.c : 'rgba(80,84,82,0.9)';
        this.sprite(ctx, S.bulb, b.x, by, P);
        if (on) { // parlak nokta
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.fillRect(Math.round(b.x / P) * P - P, Math.round(by / P) * P - 2 * P, P, P);
        }
      }
    }
};
