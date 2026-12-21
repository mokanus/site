// 首页 · 咕噜冒泡：产品气泡（可戳、可拖、可甩）+ 金色小泡 + 整屏叠卡（无依赖）
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const GOLD = '#FFC83D';

  // [名称, 链接, 底色, 字色, 宽屏位置 x,y,大小, 竖屏位置 x,y,大小]
  const PRODUCTS = [
    ['齐射大轰炸', 'games/salvo/', '#7C8CFF', '#FFFFFF', [.15, .3, 1.25], [.25, .2, 1.1]],
    ['战争艺术', 'games/artofwar/', '#0F1C24', '#5FE0CF', [.86, .27, 1.1], [.76, .15, .95]],
    ['随便走', 'apps/suibianzou/', '#C8F03C', '#0D0D0D', [.08, .74, .85], [.85, .77, .8]],
    ['咕噜账本', 'apps/gulu/', '#FFC83D', '#0D0D0D', [.27, .85, .9], [.2, .82, .9]],
    ['糖光', 'apps/tangguang/', '#FF8FB0', '#0D0D0D', [.72, .84, .95], [.56, .89, .85]],
    ['记一忘三二', 'apps/keepone/', '#B49CFF', '#0D0D0D', [.94, .62, .78], [.5, .29, .62]],
    ['鹈鹕壁纸', 'apps/pelican/', '#9BD27A', '#0D0D0D', [.62, .13, .8], [.4, .7, .62]],
    ['双人掌机', 'apps/handheld/', '#4FD1A5', '#0D0D0D', [.37, .14, .72], [.9, .34, .6]],
  ];

  // 颜色混合：把 hex 往白或黑推
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (h, to, k) => 'rgb(' + rgb(h).map(v => Math.round(v + (to - v) * k)).join(',') + ')';

  // 一颗球画成离屏小图，之后每帧只 drawImage
  function sprite(r, color, text, tcolor, flat) {
    const pad = flat ? 2 : r * .9;
    const size = Math.ceil((r * 2 + pad * 2) * DPR);
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const g = cv.getContext('2d');
    g.scale(DPR, DPR);
    const c = size / DPR / 2;
    const dark = color === '#0F1C24';
    const grad = g.createRadialGradient(c - r * .35, c - r * .42, r * .05, c, c, r * 1.02);
    grad.addColorStop(0, mix(color, 255, dark ? .12 : .42));
    grad.addColorStop(.55, color);
    grad.addColorStop(1, mix(color, 0, dark ? .3 : .22));
    g.save();
    g.shadowColor = dark ? 'rgba(0,0,0,.35)' : mix(color, 0, .1).replace('rgb', 'rgba').replace(')', ',.42)');
    g.shadowBlur = flat ? 0 : r * .55 * DPR; g.shadowOffsetY = flat ? 0 : r * .28 * DPR;
    g.fillStyle = grad;
    g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
    g.restore();
    if (dark) { g.strokeStyle = 'rgba(95,224,207,.45)'; g.lineWidth = 1.5; g.stroke(); }
    // 底部反光
    const rim = g.createRadialGradient(c + r * .2, c + r * .55, 0, c + r * .2, c + r * .55, r * .7);
    rim.addColorStop(0, 'rgba(255,255,255,.22)'); rim.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rim; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
    // 和标志一样的白色弧形高光
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round'; g.lineWidth = Math.max(2, r * .075);
    g.beginPath(); g.arc(c, c, r * .72, Math.PI * 1.08, Math.PI * 1.38); g.stroke();
    if (text) {
      const fs = Math.min(r * .4, (r * 1.45) / text.length);
      g.font = `800 ${fs}px "Gulu Display",-apple-system,"PingFang SC",sans-serif`;
      g.fillStyle = tcolor; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, c, c + fs * .06);
    }
    return cv;
  }

  // ---------- 冒泡引擎：首屏完整版，结尾只要小泡 ----------
  function fizz(canvas, opts) {
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    let W = 0, H = 0, big = [], small = [], pops = [], goldSprite, raf = 0, last = 0, acc = 0, running = false;
    const ptr = { x: -1e4, y: -1e4, inside: false, vx: 0, vy: 0 };
    let drag = null, intro = true;

    function layout() {
      const r = host.getBoundingClientRect();
      const oW = W, oH = H;
      W = r.width; H = r.height;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      goldSprite = sprite(32, GOLD, '', '', true);
      if (!opts.products) return;
      const portrait = W < H * .9;
      const base = portrait ? Math.min(W * .17, H * .09) : Math.min(W * .068, H * .13);
      PRODUCTS.forEach((p, i) => {
        const [ax, ay, k] = portrait ? p[5] : p[4];
        const b = big[i] || (big[i] = { x: 0, y: 0, vx: 0, vy: 0, s: 1, hs: 1, ph: Math.random() * 6.28, href: p[1] });
        b.r = base * k;
        b.hx = ax * W; b.hy = ay * H;
        b.img = sprite(b.r, p[2], p[0], p[3]);
        if (!oW) {
          if (reduce) { b.x = b.hx; b.y = b.hy; }
          else { b.x = b.hx + (Math.random() - .5) * 60; b.y = H + b.r + 40 + i * 50; b.vy = -6 - Math.random() * 4; }
        } else { b.x *= W / oW; b.y *= H / oH; }
      });
    }

    function hit(x, y) {
      for (let i = big.length - 1; i >= 0; i--) {
        const b = big[i];
        if ((x - b.x) ** 2 + (y - b.y) ** 2 < (b.r * b.s) ** 2) return b;
      }
      return null;
    }

    function addSmall(x, y, burst) {
      const r = burst ? 3 + Math.random() * 7 : 2.5 + Math.random() ** 2 * 12;
      small.push({ x, y, r, vy: burst ? -(2 + Math.random() * 4) : 0, vx: burst ? (Math.random() - .5) * 6 : 0, ph: Math.random() * 6.28, a: opts.alpha || 1 });
    }
    function pop(s) {
      pops.push({ x: s.x, y: s.y, r: s.r, t: 0 });
      s.dead = true;
    }

    function step(dt, t) {
      // 金色小泡：从底部冒上来
      acc += dt;
      const every = opts.rate || 5;
      while (acc > every) { acc -= every; if (small.length < (opts.max || 70)) addSmall(Math.random() * W, H + 16, false); }
      for (const s of small) {
        s.vy += (-(.35 + s.r * .045) - s.vy) * .04 * dt;
        s.vx *= Math.pow(.96, dt);
        s.x += (s.vx + Math.sin(s.ph + t * .002 + s.r) * .35) * dt;
        s.y += s.vy * dt;
        // 绕开大气泡
        for (const b of big) {
          const dx = s.x - b.x, dy = s.y - b.y, d = Math.hypot(dx, dy), min = b.r * b.s + s.r;
          if (d < min && d > 0) { s.x = b.x + dx / d * min; s.y = b.y + dy / d * min; s.vx += dx / d * .4; }
        }
        // 鼠标经过就戳破
        if (opts.products && ptr.inside && (s.x - ptr.x) ** 2 + (s.y - ptr.y) ** 2 < (s.r + 14) ** 2) pop(s);
        if (s.y < -s.r * 2) s.dead = true;
      }
      small = small.filter(s => !s.dead);
      for (const p of pops) p.t += dt / 22;
      pops = pops.filter(p => p.t < 1);

      if (!big.length) return;
      // 大气泡：弹回自己的位置，轻轻浮动，被鼠标推开，互相碰撞
      for (const b of big) {
        if (b === drag?.b) {
          const nx = ptr.x - drag.ox, ny = ptr.y - drag.oy;
          b.vx = (nx - b.x) / dt; b.vy = (ny - b.y) / dt;
          b.x = nx; b.y = ny;
        } else {
          const tx = b.hx + Math.sin(t * .0006 + b.ph) * 10, ty = b.hy + Math.cos(t * .0005 + b.ph * 1.3) * 12;
          const k = intro ? .0045 : .0028;
          b.vx += (tx - b.x) * k * dt; b.vy += (ty - b.y) * k * dt;
          if (ptr.inside && !drag) {
            const dx = b.x - ptr.x, dy = b.y - ptr.y, d = Math.hypot(dx, dy), R = b.r + 70;
            if (d < R && d > b.r * .92) { const f = (1 - d / R) * 1.1 * dt; b.vx += dx / d * f; b.vy += dy / d * f; }
          }
          const damp = Math.pow(.93, dt);
          b.vx *= damp; b.vy *= damp;
          b.x += b.vx * dt; b.y += b.vy * dt;
        }
        const hover = ptr.inside && !drag && (ptr.x - b.x) ** 2 + (ptr.y - b.y) ** 2 < b.r * b.r;
        b.hs = b.go ? 1.18 : hover || b === drag?.b ? 1.07 : 1;
        b.s += (b.hs - b.s) * .18 * dt;
      }
      for (let i = 0; i < big.length; i++) for (let j = i + 1; j < big.length; j++) {
        const a = big[i], c = big[j];
        const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || .01, min = a.r * a.s + c.r * c.s + 6;
        if (d >= min) continue;
        const nx = dx / d, ny = dy / d, over = min - d;
        const fa = a === drag?.b ? 0 : c === drag?.b ? 1 : .5;
        a.x -= nx * over * fa; a.y -= ny * over * fa;
        c.x += nx * over * (1 - fa); c.y += ny * over * (1 - fa);
        const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
        if (rv < 0) {
          const imp = -rv * .8;
          if (fa) { a.vx -= nx * imp * fa * 2; a.vy -= ny * imp * fa * 2; }
          if (fa < 1) { c.vx += nx * imp * (1 - fa) * 2; c.vy += ny * imp * (1 - fa) * 2; }
        }
      }
      for (const b of big) {
        if (b === drag?.b) continue;
        const r = b.r * b.s;
        if (b.x < r) { b.x = r; b.vx = Math.abs(b.vx) * .6; }
        if (b.x > W - r) { b.x = W - r; b.vx = -Math.abs(b.vx) * .6; }
        if (b.y < r && !intro) { b.y = r; b.vy = Math.abs(b.vy) * .6; }
        if (b.y > H - r && !intro) { b.y = H - r; b.vy = -Math.abs(b.vy) * .6; }
      }
      if (intro && big.every(b => b.y < H - b.r)) intro = false;
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (const s of small) {
        const d = s.r * 2 * (68 / 64);
        ctx.globalAlpha = s.a;
        ctx.drawImage(goldSprite, s.x - d / 2, s.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = GOLD; ctx.fillStyle = GOLD;
      for (const p of pops) {
        const e = 1 - (1 - p.t) ** 3;
        ctx.globalAlpha = 1 - p.t;
        ctx.lineWidth = 2 * (1 - p.t) + .5;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + e * (p.r + 14), 0, Math.PI * 2); ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const an = k / 6 * Math.PI * 2 + p.r, rr = p.r + e * (p.r * 2 + 22);
          ctx.beginPath(); ctx.arc(p.x + Math.cos(an) * rr, p.y + Math.sin(an) * rr, 2 * (1 - p.t) + .4, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      for (const b of big) {
        const sz = b.img.width / DPR * b.s;
        ctx.drawImage(b.img, b.x - sz / 2, b.y - sz / 2, sz, sz);
      }
    }

    function frame(t) {
      const dt = clamp((t - last) / 16.67, .2, 2.5);
      last = t;
      step(dt, t);
      draw();
      raf = running ? requestAnimationFrame(frame) : 0;
    }
    function start() { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); raf = 0; }

    layout();
    if (!reduce) for (let i = 0; i < (opts.max || 70) * .4; i++) addSmall(Math.random() * W, H * (.35 + Math.random() * .7), false);
    if (reduce) {
      for (let i = 0; i < (opts.products ? 26 : 18); i++) addSmall(Math.random() * W, Math.random() * H, false);
      draw();
    }
    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); if (reduce) draw(); }, 120); });
    if (document.fonts && opts.products) {
      document.fonts.load('800 40px "Gulu Display"', PRODUCTS.map(p => p[0]).join('')).then(() => {
        big.forEach((b, i) => { const p = PRODUCTS[i]; b.img = sprite(b.r, p[2], p[0], p[3]); });
        if (reduce) draw();
      }).catch(() => {});
    }

    let vis = false;
    new IntersectionObserver(es => { vis = es[0].isIntersecting; vis && !document.hidden ? start() : stop(); }).observe(host);
    document.addEventListener('visibilitychange', () => (vis && !document.hidden ? start() : stop()));

    if (!opts.products) return;
    // ---------- 指针：悬停推开、拖着甩、点一下进产品页、空白处点一下冒一串泡 ----------
    const local = e => { const r = canvas.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; };
    canvas.addEventListener('pointermove', e => {
      local(e); ptr.inside = e.pointerType === 'mouse' || !!drag;
      if (!drag) canvas.classList.toggle('grab', !!hit(ptr.x, ptr.y));
    });
    canvas.addEventListener('pointerleave', () => { if (!drag) { ptr.inside = false; ptr.x = ptr.y = -1e4; } });
    canvas.addEventListener('pointerdown', e => {
      local(e);
      const b = hit(ptr.x, ptr.y);
      if (b) {
        drag = { b, ox: ptr.x - b.x, oy: ptr.y - b.y, sx: ptr.x, sy: ptr.y, t: performance.now() };
        ptr.inside = true;
        canvas.setPointerCapture(e.pointerId);
        canvas.classList.add('grabbing');
        if (reduce) { location.href = b.href; }
      } else {
        for (let i = 0; i < 9; i++) addSmall(ptr.x + (Math.random() - .5) * 20, ptr.y + (Math.random() - .5) * 20, true);
        pops.push({ x: ptr.x, y: ptr.y, r: 10, t: 0 });
        if (reduce) draw();
      }
    });
    const end = e => {
      if (!drag) return;
      const { b, sx, sy, t } = drag;
      const moved = Math.hypot(ptr.x - sx, ptr.y - sy);
      drag = null;
      canvas.classList.remove('grabbing');
      if (e.pointerType !== 'mouse') { ptr.inside = false; ptr.x = ptr.y = -1e4; }
      if (e.type === 'pointerup' && moved < 8 && performance.now() - t < 450) {
        b.go = true;
        setTimeout(() => { location.href = b.href; }, 160);
      }
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    addEventListener('pageshow', () => big.forEach(b => (b.go = false)));
  }

  const hero = document.querySelector('.fizz');
  if (hero) fizz(hero, { products: true, rate: innerWidth < 700 ? 8 : 5.5, max: innerWidth < 700 ? 42 : 70 });
  const lite = document.querySelector('.fizz-lite');
  if (lite) fizz(lite, { products: false, rate: 9, max: 40, alpha: .9 });

  // ---------- 作品叠卡：进场时画面升起，被下一张盖住时缩小变暗 ----------
  const panels = [...document.querySelectorAll('.panel')];
  if (!panels.length || reduce) return;
  const after = document.querySelector('.contact');
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = innerHeight;
    panels.forEach((p, i) => {
      const top = p.getBoundingClientRect().top;
      const e = clamp(1 - top / vh, 0, 1);
      const next = panels[i + 1] || after;
      const c = next ? clamp(1 - next.getBoundingClientRect().top / vh, 0, 1) : 0;
      p.style.setProperty('--e', (1 - (1 - e) ** 2).toFixed(3));
      p.style.setProperty('--s', (1 - c * .06).toFixed(4));
      p.style.setProperty('--dim', (c * .35).toFixed(3));
      p.style.visibility = c >= 1 && panels[i + 1] ? 'hidden' : '';
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();
