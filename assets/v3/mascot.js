/* 咕噜小恐龙：官网上会动的品牌形象。
 *
 * 造型和开场动画（assets/gulu-splash.js，玩石引擎 @kit/brand）是同一只：弯成 G 的身体、五根背刺、一只大眼睛。
 * 这里把引擎里画「醒来以后那一刻」的部分照搬过来（同样的设计单位、同样的姿势字段），
 * 再加上网页上才有的动作：呼吸、眨眼、看鼠标、吐舌头、被点了会跳、闲久了打瞌睡，
 * 以及 G 中间的圆洞可以当成一扇窗，里面轮流放作品画面（开场最后镜头就是钻进这个洞里）。
 *
 * 用法：GuluMascot.create(canvas, { portal: [{ src }], ... })。只在看得见时才逐帧画。
 */
(() => {
  const C = {
    ground: '#07302E', body: '#17A89B', shade: '#0C7A72', belly: '#BFF0DF',
    spike: '#FFB52E', tongue: '#FF6A55', cream: '#FFE3A8'
  };
  const DEG = Math.PI / 180;
  const RING = { x: 200, y: 226 };
  const FEET = { x: 200, y: 392 };
  // 小恐龙在设计单位里占的框（含背刺和起跳的余量）。
  const BOX = { x: -2, y: -44, w: 380, h: 456 };
  const HOLE = 72; // 圆洞半径（身体内沿是 70，留 2 个单位压在身体下面）

  const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const out = x => 1 - Math.pow(1 - x, 3);
  const inOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) * 0.5);
  const bumpOf = (t, dur) => (t < 0 || t > dur ? 0 : Math.sin((t / dur) * Math.PI));
  const kick = (t, f, d) => (t <= 0 ? 0 : Math.exp(-d * t) * Math.sin(f * t));

  /** 醒着、站好的姿势：开场里落地之后、钻洞之前的样子。 */
  const restPose = () => ({
    squashX: 1, squashY: 1, lean: 0, lift: 0,
    tail: 8 * DEG, head: 316 * DEG, ring: 112, halfWidth: 42,
    eye: { x: 183.7, y: 104 }, open: 1, look: { x: 9.6, y: 1.6 }, lid: 0, bump: 50,
    spikes: [1, 1, 1, 1, 1], feet: [1, 1], tongue: 0, teeth: 1,
    bellyEnd: 150 * DEG, bellyHalf: 12, nostril: 1
  });

  // ── 画法（与引擎 drawGuluSplash 里小恐龙那一段一致） ─────────────────────

  function strokeArc(ctx, cx, cy, r, from, to, half) {
    ctx.beginPath();
    ctx.lineWidth = half * 2;
    ctx.arc(cx, cy, r, from, to);
    ctx.stroke();
  }
  function thorn(ctx, baseX, halfBase, height) {
    ctx.beginPath();
    ctx.moveTo(baseX, -halfBase);
    ctx.lineTo(baseX + Math.max(height, 0.01), 0);
    ctx.lineTo(baseX, halfBase);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  function disc(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(r, 0), 0, Math.PI * 2);
    ctx.fill();
  }
  function oval(ctx, x, y, rx, ry) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(Math.max(rx, 1e-3), Math.max(ry, 1e-3));
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.restore();
  }

  /**
   * 在当前坐标系（设计单位）里画小恐龙。portal(ctx, r) 负责往圆洞里画东西，r 是洞的半径。
   * ground 是眼珠的颜色（引擎里眼珠用背景色）。
   */
  function drawMascot(ctx, p, portal, ground) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.translate(0, -p.lift);
    ctx.translate(FEET.x, FEET.y);
    ctx.rotate(p.lean);
    ctx.scale(p.squashX, p.squashY);
    ctx.translate(-FEET.x, -FEET.y);

    // 背刺
    ctx.lineWidth = 7;
    ctx.fillStyle = ctx.strokeStyle = C.spike;
    for (let i = 0; i < 5; i++) {
      const s = p.spikes[i];
      if (s <= 0.01) continue;
      const tall = i === 2 ? 42 : i === 1 || i === 3 ? 38 : 30;
      ctx.save();
      ctx.translate(RING.x, RING.y);
      ctx.rotate((130 + 26 * i) * DEG);
      thorn(ctx, 138, 23, (tall + 8) * s);
      ctx.restore();
    }
    // 脚
    ctx.fillStyle = C.shade;
    oval(ctx, 140, 374, 36 * p.feet[0], 18 * p.feet[0]); ctx.fill();
    oval(ctx, 252, 374, 36 * p.feet[1], 18 * p.feet[1]); ctx.fill();
    // 圆洞里的窗
    if (portal) portal(ctx, HOLE);
    // 舌头、牙
    if (p.tongue > 0.01) {
      const r = 25 * Math.min(p.tongue * 2, 1);
      ctx.fillStyle = ctx.strokeStyle = C.tongue;
      ctx.lineWidth = r * 2;
      ctx.beginPath();
      ctx.moveTo(312 - 84 * p.tongue, 236);
      ctx.lineTo(312, 236);
      ctx.stroke();
    }
    if (p.teeth > 0.01) {
      ctx.fillStyle = ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 7;
      for (const deg of [-84, -64]) {
        const a = deg * DEG;
        ctx.save();
        ctx.translate(RING.x + 74 * Math.cos(a), RING.y + 74 * Math.sin(a));
        ctx.rotate(a + Math.PI);
        thorn(ctx, -8, 12, 8 + 22 * p.teeth);
        ctx.restore();
      }
    }
    // 身体、头、肚皮
    ctx.fillStyle = ctx.strokeStyle = C.body;
    strokeArc(ctx, RING.x, RING.y, p.ring, p.tail, p.head, p.halfWidth);
    disc(ctx, p.eye.x, p.eye.y, p.bump);
    ctx.fillStyle = ctx.strokeStyle = C.belly;
    strokeArc(ctx, RING.x, RING.y, 92, 24 * DEG, p.bellyEnd, p.bellyHalf);
    // 眼睛
    ctx.save();
    ctx.translate(p.eye.x, p.eye.y);
    if (p.open > 0.03) {
      const whiteR = Math.max(32 * p.open, 0.5);
      ctx.fillStyle = '#FFFFFF';
      oval(ctx, 4, 0, 32, whiteR); ctx.fill();
      ctx.save();
      oval(ctx, 4, 0, 32, whiteR);
      ctx.clip();
      ctx.fillStyle = ground;
      disc(ctx, p.look.x, p.look.y, 17.3);
      ctx.fillStyle = '#FFFFFF';
      disc(ctx, p.look.x + 6.4, p.look.y - 6.4, 5.8);
      ctx.restore();
      const lidEdge = 36 * p.lid - 42;
      if (lidEdge > -42) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-40, -50, 80, lidEdge + 50);
        ctx.clip();
        ctx.fillStyle = C.shade;
        oval(ctx, 0, -6, 34, 36); ctx.fill();
        ctx.restore();
      }
    }
    if (p.open < 0.25) {
      ctx.globalAlpha *= 1 - p.open * 4;
      ctx.strokeStyle = ground;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(4, -14, 26, 35 * DEG, 145 * DEG);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = C.shade;
    disc(ctx, 286, 124, 6.5 * p.nostril);
    disc(ctx, 303, 138, 6.5 * p.nostril);
    ctx.restore();
  }

  /** 设计单位 → 画布内坐标：框按 contain 摆进 r（宽高），底对齐。 */
  function frameOf(r) {
    const s = Math.min(r.width / BOX.w, r.height / BOX.h);
    return { s, ox: (r.width - BOX.w * s) / 2 - BOX.x * s, oy: r.height - BOX.h * s - BOX.y * s };
  }

  // ── 全局：鼠标位置、谁在看得见 ─────────────────────────────────────────

  const pointer = { x: -1, y: -1, at: -1e9, moved: false };
  const all = new Set();
  const now = () => performance.now() / 1000;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.at = now(); pointer.moved = true;
    for (const m of all) m.poke();
  }, { passive: true });
  let lastScroll = scrollY;
  addEventListener('scroll', () => {
    const d = scrollY - lastScroll;
    lastScroll = scrollY;
    for (const m of all) m.scrolled(d);
  }, { passive: true });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 一只会动的小恐龙 ─────────────────────────────────────────────────

  function create(canvas, opts = {}) {
    const ctx = canvas.getContext('2d');
    const ground = opts.ground || C.ground;
    const portalSlides = (opts.portal || []).map(s => {
      const img = new Image();
      img.decoding = 'async';
      img.src = s.src;
      return { img, pos: s.pos || [0.5, 0.5] };
    });
    let slide = 0, nextSlide = -1, wipeAt = -1, openAt = opts.portalClosed ? -1 : -99;
    const sleepAfter = opts.sleepAfter ?? 22;

    let t = 0, last = 0, raf = 0, visible = false, alive = true;
    let hopAt = -9, exciteAt = -9, excite = 0, exciteTarget = 0, blinkAt = 3, lickAt = -9, shiverAt = -9;
    let wakeAt = -9, nextIdle = 2 + Math.random() * 3, idleKind = '';
    let leanV = 0, lean = 0;
    let lookX = 9.6, lookY = 1.6, wantX = 9.6, wantY = 1.6, wander = -9;
    let sleep = 0, asleep = false, activeAt = 0;
    let focus = null; // 一个屏幕上的点，鼠标以外让它看的地方（比如悬停的作品卡）
    const bubbles = []; // 「咕噜！」小气泡
    let introT = opts.intro ? 0 : -1; // 自己从团成一团醒来（没看开场的访客）

    const fit = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      return r;
    };

    // 设计单位 → 画布像素：框按 contain 摆进画布，底对齐。
    const frame = frameOf;

    const pose = () => {
      const p = restPose();
      const breathe = Math.sin(t * 2.1);
      // 醒来：开场里那段「团成一团 → 甩成 G」的简化版（只在没看过开场时放）
      if (introT >= 0) {
        const k = clamp01(introT / 1.1);
        const sweep = inOut(clamp01((introT - 0.25) / 0.7));
        p.head = lerp(170 * DEG, 316 * DEG, sweep);
        p.tail = lerp(170 * DEG, 8 * DEG, sweep);
        p.ring = lerp(0, 112, out(clamp01((introT - 0.2) / 0.5)));
        p.halfWidth = lerp(60, 42, sweep);
        const at = p.head - 53.6 * DEG * sweep;
        const reach = p.ring + 11 * sweep;
        p.eye = { x: RING.x + Math.cos(at) * reach, y: RING.y + Math.sin(at) * reach };
        p.open = clamp01((introT - 0.1) / 0.2);
        p.bump = lerp(30, 50, sweep);
        p.feet = [out(clamp01((introT - 0.75) / 0.3)), out(clamp01((introT - 0.7) / 0.3))];
        for (let i = 0; i < 5; i++) p.spikes[i] = out(clamp01((introT - 0.45 - 0.06 * i) / 0.25));
        p.bellyHalf = 12 * clamp01((introT - 0.6) / 0.3);
        p.nostril = clamp01((introT - 0.8) / 0.2);
        p.teeth = clamp01((introT - 0.85) / 0.2);
        const land = kick(introT - 0.95, 15, 5.5);
        p.squashX = 1 - 0.12 * land; p.squashY = 1 + 0.12 * land;
        if (k >= 1 && introT > 1.6) introT = -1;
      }
      // 呼吸
      const sq = 0.012 * breathe;
      p.squashX *= 1 + sq; p.squashY *= 1 - sq;
      // 跳
      const ht = t - hopAt;
      if (ht >= 0 && ht < 1.2) {
        const crouch = bumpOf(ht, 0.14) * 0.14;
        const air = clamp01((ht - 0.12) / 0.42);
        const lift = ht > 0.12 && ht < 0.54 ? Math.sin(air * Math.PI) * 58 : 0;
        const land = kick(ht - 0.54, 15, 6);
        p.lift = lift;
        const stretch = lift > 0 ? 0.06 * Math.sin(air * Math.PI * 2 - 0.3) : 0;
        p.squashX *= 1 + crouch - stretch - 0.12 * land;
        p.squashY *= 1 - crouch + stretch + 0.12 * land;
        p.feet = [1 - 0.25 * (lift / 58), 1 - 0.25 * (lift / 58)];
        for (let i = 0; i < 5; i++) p.spikes[i] *= 1 + 0.5 * Math.max(0, kick(ht - 0.1 - 0.05 * i, 16, 6));
        p.tongue = Math.max(p.tongue, bumpOf(ht - 0.5, 0.55));
      }
      // 抖背刺（滚动、闲着没事）
      const sv = t - shiverAt;
      if (sv >= 0 && sv < 1) for (let i = 0; i < 5; i++) p.spikes[i] *= 1 + 0.35 * Math.max(0, kick(sv - 0.06 * i, 18, 7));
      // 兴奋（看到感兴趣的东西）：背刺竖起来，眼睛睁圆
      excite += (exciteTarget - excite) * 0.12;
      for (let i = 0; i < 5; i++) p.spikes[i] *= 1 + 0.18 * excite + 0.04 * excite * Math.sin(t * 18 + i);
      // 舔一下
      p.tongue = Math.max(p.tongue, bumpOf(t - lickAt, 0.7));
      // 眨眼
      const bt = t - blinkAt;
      const blink = bt >= 0 && bt < 0.18 ? Math.sin((bt / 0.18) * Math.PI) : 0;
      // 打瞌睡：眼皮慢慢落下，最后闭眼
      p.lid = Math.max(p.lid, clamp01(sleep * 1.6));
      p.open = p.open * (1 - 0.95 * blink) * (1 - clamp01((sleep - 0.55) * 2.4) * 0.97);
      // 被吵醒：吓一跳
      const wt = t - wakeAt;
      if (wt >= 0 && wt < 0.8) {
        p.open = Math.min(1.12, p.open + 0.12 * bumpOf(wt, 0.5));
        for (let i = 0; i < 5; i++) p.spikes[i] *= 1 + 0.4 * Math.max(0, kick(wt - 0.03 * i, 20, 6));
      }
      // 身子跟着滚动方向晃
      p.lean += lean;
      p.look = { x: lookX, y: lookY };
      return p;
    };

    const aim = r => {
      // 眼睛看向：悬停目标 > 鼠标 > 自己东张西望
      const f = frame(r);
      const ex = r.left + f.ox + (183.7 + 4) * f.s, ey = r.top + f.oy + 104 * f.s;
      let tx = null, ty = null;
      if (focus) { tx = focus.x; ty = focus.y; }
      else if (pointer.moved && now() - pointer.at < 6) { tx = pointer.x; ty = pointer.y; }
      if (tx !== null) {
        const dx = tx - ex, dy = ty - ey;
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(d / (180 * f.s + 60), 1);
        wantX = 4 + (dx / d) * 13 * k + 5.6 * (1 - k) * 0;
        wantY = (dy / d) * 12 * k;
      } else if (t > wander) {
        wander = t + 1.5 + Math.random() * 2.5;
        const a = Math.random() * Math.PI * 2;
        wantX = 6 + Math.cos(a) * 9; wantY = 2 + Math.sin(a) * 8;
      }
      const ease = 1 - Math.pow(0.0005, 1 / 60); // 约 0.12/帧，和帧率无关地补上
      lookX += (wantX - lookX) * ease * 1.4;
      lookY += (wantY - lookY) * ease * 1.4;
    };

    const idle = () => {
      if (asleep || introT >= 0) return;
      if (t < nextIdle) return;
      nextIdle = t + 2.5 + Math.random() * 4;
      const roll = Math.random();
      if (roll < 0.55) blinkAt = t;
      else if (roll < 0.72) { lickAt = t; idleKind = 'lick'; }
      else if (roll < 0.86) shiverAt = t;
      else if (roll < 0.94) { blinkAt = t; setTimeout(() => (blinkAt = t), 260); }
      else hop(false);
    };

    const drawPortal = r => (ctx2, R) => {
      if (!portalSlides.length) return;
      const cur = portalSlides[slide];
      const paint = (s, rad) => {
        if (rad <= 0) return;
        ctx2.save();
        ctx2.beginPath();
        ctx2.arc(RING.x, RING.y, rad, 0, Math.PI * 2);
        ctx2.clip();
        ctx2.fillStyle = C.ground;
        ctx2.fillRect(RING.x - R, RING.y - R, R * 2, R * 2);
        const img = s.img;
        if (img.complete && img.naturalWidth) {
          // cover 进 2R 见方的圆，焦点可调；慢慢推近，像在看窗外
          const zoom = 1.08 + 0.05 * Math.sin(t * 0.35);
          const side = R * 2 * zoom;
          const sc = Math.max(side / img.naturalWidth, side / img.naturalHeight);
          const w = img.naturalWidth * sc, h = img.naturalHeight * sc;
          const x = RING.x - w * s.pos[0] + (0.5 - s.pos[0]) * 0, y = RING.y - h * s.pos[1];
          ctx2.drawImage(img, Math.min(RING.x - R * zoom, Math.max(RING.x + R * zoom - w, x)), Math.min(RING.y - R * zoom, Math.max(RING.y + R * zoom - h, y)), w, h);
        }
        ctx2.restore();
      };
      if (openAt === -1) return;
      const ot = t - openAt;
      if (ot < 0.6) {
        const ring = d => R * out(clamp01((ot - d) / 0.32));
        ctx2.fillStyle = C.spike; disc(ctx2, RING.x, RING.y, ring(0));
        ctx2.fillStyle = C.tongue; disc(ctx2, RING.x, RING.y, ring(0.07));
        paint(cur, ring(0.14));
        return;
      }
      paint(cur, R);
      if (nextSlide >= 0) {
        // 换画面：和开场钻洞同样的三层圈，橙、珊瑚红、新画面依次张开
        const wt = t - wipeAt;
        const ring = d => R * out(clamp01((wt - d) / 0.32));
        ctx2.fillStyle = C.spike; disc(ctx2, RING.x, RING.y, ring(0));
        ctx2.fillStyle = C.tongue; disc(ctx2, RING.x, RING.y, ring(0.07));
        paint(portalSlides[nextSlide], ring(0.14));
        if (wt > 0.48) { slide = nextSlide; nextSlide = -1; }
      }
    };

    const render = () => {
      const r = fit();
      const dpr = canvas.width / Math.max(r.width, 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, r.width, r.height);
      const f = frame(r);
      const p = pose();
      ctx.save();
      ctx.translate(f.ox, f.oy);
      ctx.scale(f.s, f.s);
      // 跳起时地上的影子
      if (p.lift > 0.5 || opts.shadow) {
        ctx.fillStyle = 'rgba(0,0,0,.22)';
        const k = 1 - p.lift / 90;
        oval(ctx, 196, 392, 130 * k, 14 * k); ctx.fill();
      }
      drawMascot(ctx, p, opts.portal ? drawPortal(r) : null, ground);
      // 瞌睡的 z 和「咕噜！」
      ctx.font = '800 34px "Gulu Display", system-ui, sans-serif';
      ctx.textAlign = 'center';
      if (sleep > 0.7) {
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.45 + i / 3) % 1;
          ctx.globalAlpha = clamp01(sleep - 0.7) * 3 * Math.sin(ph * Math.PI);
          ctx.fillStyle = C.cream;
          ctx.font = `800 ${22 + ph * 20}px "Gulu Display", system-ui, sans-serif`;
          ctx.fillText('z', 250 + ph * 70 + Math.sin(ph * 6) * 6, 70 - ph * 70);
        }
        ctx.globalAlpha = 1;
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i], bt = t - b.at;
        if (bt > 1.1) { bubbles.splice(i, 1); continue; }
        const pop = out(clamp01(bt / 0.18));
        ctx.globalAlpha = 1 - clamp01((bt - 0.8) / 0.3);
        ctx.save();
        ctx.translate(318, 40 - bt * 26);
        ctx.scale(pop, pop);
        ctx.rotate(0.12);
        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.ellipse ? ctx.ellipse(0, 0, 58, 32, 0, 0, Math.PI * 2) : ctx.arc(0, 0, 40, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath(); ctx.moveTo(-28, 20); ctx.lineTo(-44, 44); ctx.lineTo(-8, 26); ctx.fill();
        ctx.fillStyle = C.ground;
        ctx.font = '800 30px "Gulu Display", system-ui, sans-serif';
        ctx.fillText(b.text, 0, 11);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      return r;
    };

    const tick = ms => {
      raf = 0;
      if (!alive) return;
      const s = ms / 1000;
      const dt = last ? Math.min(Math.max(s - last, 0), 0.05) : 0;
      last = s;
      t += dt;
      if (introT >= 0) introT += dt;
      // 瞌睡：鼠标、键盘、滚动都没动静一段时间后
      const quiet = now() - activeAt;
      if (!reduced && sleepAfter > 0 && quiet > sleepAfter && !focus) { sleep = Math.min(1, sleep + dt * 0.35); asleep = sleep > 0.6; }
      else if (sleep > 0) { if (asleep) { wakeAt = t; bubble('！'); } asleep = false; sleep = Math.max(0, sleep - dt * 3); }
      leanV += (-lean * 60 - leanV * 9) * dt;
      lean += leanV * dt;
      idle();
      const r = canvas.getBoundingClientRect();
      aim(r);
      render();
      if (visible && !reduced) raf = requestAnimationFrame(tick);
    };

    const start = () => { if (!raf && alive) { last = 0; raf = requestAnimationFrame(tick); } };
    const io = new IntersectionObserver(es => {
      visible = es.some(e => e.isIntersecting);
      if (visible) start();
    });
    io.observe(canvas);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });

    function bubble(text) { bubbles.push({ text, at: t }); }
    function hop(say = true) {
      if (t - hopAt < 0.7) return;
      hopAt = t;
      if (say) bubble(opts.say ? opts.say() : '咕噜！');
    }

    const api = {
      canvas,
      /** 鼠标动了：醒过来 */
      poke() { activeAt = now(); start(); },
      scrolled(d) {
        activeAt = now();
        if (Math.abs(d) > 2) { leanV += Math.max(-1, Math.min(1, d / 60)) * 0.9; if (t - shiverAt > 0.8 && Math.abs(d) > 30) shiverAt = t; }
        start();
      },
      hop,
      say: bubble,
      /** 看某个屏幕点（null 取消），excited 时背刺竖起来 */
      lookAt(pt, excited = false) { focus = pt; exciteTarget = pt && excited ? 1 : 0; activeAt = now(); start(); },
      /** 圆洞换到第 i 张 */
      show(i) {
        if (!portalSlides.length || i === slide || nextSlide >= 0 || openAt === -1 || t - openAt < 0.6) return false;
        nextSlide = ((i % portalSlides.length) + portalSlides.length) % portalSlides.length;
        wipeAt = t;
        start();
        return true;
      },
      get slide() { return nextSlide >= 0 ? nextSlide : slide; },
      wake() { introT = 0; start(); },
      /** 打开圆洞里的窗（开场以后） */
      openPortal(delay = 0) { if (openAt === -1) { openAt = t + delay; start(); } },
      get portalOpen() { return openAt !== -1 && t - openAt > 0.6; },
      render,
      destroy() { alive = false; io.disconnect(); all.delete(api); }
    };
    activeAt = now();
    canvas.addEventListener('click', () => { activeAt = now(); if (asleep) { sleep = 0; asleep = false; wakeAt = t; } hop(); });
    all.add(api);
    if (reduced) requestAnimationFrame(() => render());
    return api;
  }

  window.GuluMascot = { create, drawMascot, restPose, frameOf, COLORS: C, BOX, RING };
})();
