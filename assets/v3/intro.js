// 首页开场：先放和所有游戏同一段「咕噜 Game」开场（assets/gulu-splash.js，由引擎生成，不要手改），
// 到小恐龙站好、名字跳出来的那一刻不再钻洞，而是把它交给首页：
// 开场画面淡掉，小恐龙一路缩小飞到首屏右边自己的位置，G 中间的圆洞张开，露出作品画面。
// 每个浏览器会话放一次；点一下、按键或滚动就跳过；系统开了「减少动态效果」时不放。?intro=1 强制再放，?intro=0 不放。
// 首页的脚本等 window.guluIntro.reveal 再开始首屏文字动画；window.guluIntro.played 表示这次放了开场。
(() => {
  const G = window.GuluBrand, M = window.GuluMascot;
  let reveal;
  const intro = (window.guluIntro = { reveal: new Promise(r => (reveal = r)), played: false, flying: false });
  const force = /[?&]intro=1\b/.test(location.search);
  let seen = false;
  try { seen = sessionStorage.getItem('gulu-intro') === '1'; sessionStorage.setItem('gulu-intro', '1'); } catch {}
  if (!G || !M || (!force && (seen || /[?&]intro=0\b/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches))) {
    reveal();
    return;
  }
  intro.played = true;

  const root = document.documentElement;
  const canvas = document.createElement('canvas');
  canvas.className = 'gulu-intro';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) { reveal(); return; }
  root.classList.add('gulu-intro-on');
  document.body.prepend(canvas);

  const HANDOFF = 2.5;   // 开场里名字跳完、准备钻洞之前
  const FLY = 0.95;      // 飞到首屏用的时间
  const FADE = 0.25;     // 跳过时淡出
  let w = 0, h = 0, dpr = 1;
  const fit = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  };
  fit();
  addEventListener('resize', fit);

  const inOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) * 0.5);
  const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = (a, b, t) => a + (b - a) * t;

  let time = 0, last = 0, warm = 0, skipped = -1, revealed = false, fly = -1, from = null;
  const show = () => { if (!revealed) { revealed = true; reveal(); } };
  const slot = () => document.querySelector('[data-hero-mascot]');

  const drawSplash = (t, alpha) => {
    G.drawGuluSplash(ctx, w, h, G.guluPoseAt(t), t, G.GULU_COLORS.ground, alpha);
  };

  // 交接：开场的姿势和摆放 → 首屏小恐龙的静止姿势和摆放
  const drawFly = k => {
    const e = inOut(k);
    const start = from;
    const el = slot();
    const r = el ? el.getBoundingClientRect() : { left: w / 2 - 150, top: h / 2 - 160, width: 300, height: 320 };
    const f = M.frameOf(r);
    const s = lerp(start.s, f.s, e);
    const ox = lerp(start.ox, r.left + f.ox, e);
    const oy = lerp(start.oy, r.top + f.oy, e);
    const rest = M.restPose();
    const p = Object.assign({}, start.pose, {
      lid: lerp(start.pose.lid, 0, clamp01(k * 3)),
      tongue: Math.max(0, start.pose.tongue * (1 - k * 2.2)),
      look: { x: lerp(start.pose.look.x, rest.look.x, e), y: lerp(start.pose.look.y, rest.look.y, e) },
      squashX: 1 + 0.06 * Math.sin(k * Math.PI) * (k < 0.5 ? -1 : 1),
      squashY: 1 - 0.06 * Math.sin(k * Math.PI) * (k < 0.5 ? -1 : 1),
      lean: -0.18 * Math.sin(k * Math.PI),
      lift: 0
    });
    ctx.save();
    ctx.translate(ox, oy - Math.sin(e * Math.PI) * 40 * s);
    ctx.scale(s, s);
    M.drawMascot(ctx, p, null, M.COLORS.ground);
    ctx.restore();
  };

  const finish = () => {
    removeEventListener('resize', fit);
    for (const e of SKIP_ON) removeEventListener(e, skip, true);
    canvas.remove();
    root.classList.remove('gulu-intro-on', 'gulu-intro-fly');
    show();
  };
  const skip = () => { if (skipped < 0 && fly < 0) { skipped = 0; show(); } };
  const SKIP_ON = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  for (const e of SKIP_ON) addEventListener(e, skip, { capture: true, passive: true });

  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (fly >= 0) {
      const k = clamp01(fly / FLY);
      drawSplash(HANDOFF, 1 - clamp01(fly / 0.32));
      drawFly(k);
      return;
    }
    const fade = skipped >= 0 ? 1 - Math.min(skipped / FADE, 1) : 1;
    drawSplash(time, fade);
  };

  draw(); // 第一帧（睡着的小恐龙）立刻画上，不让首页先闪一下
  const tick = now => {
    const dt = last ? Math.min(Math.max((now - last) / 1000, 0), 0.034) : 0;
    last = now;
    if (skipped >= 0) {
      skipped += dt;
      if (skipped >= FADE) return finish();
    } else if (fly >= 0) {
      fly += dt;
      if (fly >= FLY) {
        // 首屏的小恐龙接着站在同一个位置，从这里开始自己动
        intro.flying = false;
        intro.landed && intro.landed();
        return finish();
      }
    } else if (++warm > 2) {
      time += dt;
      if (time >= HANDOFF) {
        time = HANDOFF;
        const unit = (Math.min(w, h) / 1536) * 1.75;
        const pose = G.guluPoseAt(HANDOFF);
        const s = unit * pose.zoom;
        from = { s, ox: w / 2 - pose.camera.x * s, oy: h / 2 - pose.camera.y * s, pose: Object.assign({ lift: 0 }, pose) };
        fly = 0;
        intro.flying = true;
        root.classList.add('gulu-intro-fly'); // 页面开始露出来（CSS 里把开场画布底色去掉）
        show();
      }
    }
    draw();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
