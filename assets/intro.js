// 首页开场：和所有游戏同一段「咕噜 Game」开场动画。
// 画法来自 assets/gulu-splash.js（scripts/build-gulu-splash.sh 从玩石引擎 @kit/brand 生成），这里只负责在网页上放：
// 每个浏览器会话放一次，点一下、按键或滚动就跳过；系统开了「减少动态效果」时不放。地址加 ?intro=1 可以强制再放。
// 镜头最后钻进 G 的圆洞，洞里透出来的就是首页，主视觉在这一刻开始擦入（pro.js 等 guluIntro.reveal）。
(() => {
  const G = window.GuluBrand;
  let reveal;
  window.guluIntro = { reveal: new Promise(r => (reveal = r)) };
  const force = /[?&]intro=1\b/.test(location.search);
  let seen = false;
  try { seen = sessionStorage.getItem('gulu-intro') === '1'; sessionStorage.setItem('gulu-intro', '1'); } catch {}
  if (!G || (!force && (seen || /[?&]intro=0\b/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches))) {
    reveal();
    return;
  }

  const root = document.documentElement;
  const canvas = document.createElement('canvas');
  canvas.className = 'gulu-intro';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) { reveal(); return; }
  root.classList.add('gulu-intro-on');
  document.body.prepend(canvas);

  const END = G.GULU_SPLASH_DURATION;
  const DIVE = END - 0.78; // 与引擎里钻洞开始的时刻一致
  const FADE = 0.25;
  let w = 0, h = 0, dpr = 1;
  const fit = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  };
  fit();
  addEventListener('resize', fit);

  let time = 0, last = 0, warm = 0, skipped = -1, revealed = false;
  const show = () => { if (!revealed) { revealed = true; reveal(); } };
  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const fade = skipped >= 0 ? 1 - Math.min(skipped / FADE, 1) : 1;
    G.drawGuluSplash(ctx, w, h, G.guluPoseAt(time), time, G.GULU_COLORS.ground, fade);
  };
  const finish = () => {
    removeEventListener('resize', fit);
    for (const e of SKIP_ON) removeEventListener(e, skip, true);
    canvas.remove();
    root.classList.remove('gulu-intro-on');
    show();
  };
  const skip = () => { if (skipped < 0) { skipped = 0; show(); } };
  const SKIP_ON = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  for (const e of SKIP_ON) addEventListener(e, skip, { capture: true, passive: true });

  draw(); // 第一帧（睡着的小恐龙）立刻画上，不让首页先闪一下
  const tick = now => {
    // 与引擎一样：单帧最多走 34ms，卡一下只会变慢，不会跳帧；头两帧还带着页面加载的时间，不计入。
    const dt = last ? Math.min(Math.max((now - last) / 1000, 0), 0.034) : 0;
    last = now;
    if (skipped >= 0) skipped += dt;
    else if (++warm > 2) time += dt;
    if (time >= DIVE - 0.1) show();
    if (time >= END || skipped >= FADE) return finish();
    draw();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
