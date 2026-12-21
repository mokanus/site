// 首页 · 主视觉轮播：自动切换（悬停暂停），点底部切换条跳转，左右滑动切换
(() => {
  const stage = document.querySelector('.stage');
  if (!stage) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slides = [...stage.querySelectorAll('.slide')];
  const tabs = [...stage.querySelectorAll('.gtab')];
  const DUR = 7000;
  let cur = 0, timer = 0, left = DUR, started = 0;

  const show = n => {
    cur = (n + slides.length) % slides.length;
    slides.forEach((s, i) => { s.classList.toggle('is-on', i === cur); s.inert = i !== cur; });
    tabs.forEach((t, i) => {
      t.classList.toggle('is-on', i === cur);
      t.setAttribute('aria-selected', i === cur);
      // 重启进度条动画
      const bar = t.querySelector('.bar i'); bar.style.animation = 'none'; bar.offsetWidth; bar.style.animation = '';
    });
    const img = slides[cur].querySelector('.art img');
    if (img.loading === 'lazy') img.loading = 'eager';
    schedule(DUR);
  };
  const schedule = ms => {
    clearTimeout(timer);
    if (reduce) return;
    left = ms; started = performance.now();
    timer = setTimeout(() => show(cur + 1), ms);
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
  stage.style.setProperty('--dur', DUR / 1000 + 's');

  // 鼠标停在主视觉上时暂停
  stage.addEventListener('pointerenter', e => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer); left -= performance.now() - started; stage.classList.add('paused');
  });
  stage.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'mouse') return;
    stage.classList.remove('paused'); schedule(Math.max(400, left));
  });
  // 手机左右滑动
  let x0 = null;
  stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });
  // 预加载第二张主视觉
  addEventListener('load', () => slides.forEach(s => { const i = s.querySelector('.art img'); if (i.loading === 'lazy') i.loading = 'eager'; }));
  show(0);
})();
