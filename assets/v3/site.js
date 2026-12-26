// 咕噜公社官网 v3 的交互：小恐龙、首屏圆洞轮播、出场动画、画廊、复制邮箱（无依赖）。
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = window.GuluMascot;
  const mascots = [];

  // ---------- 顶栏：滚动后加底色，往下滚收起、往上滚露出 ----------
  const top = $('[data-top]');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    if (top) {
      top.classList.toggle('scrolled', y > 20);
      top.classList.toggle('hide', y > 400 && y > lastY + 4);
      if (y < lastY - 4) top.classList.remove('hide');
    }
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- 进场 ----------
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));
  $$('[data-rise]').forEach((el, i) => el.style.setProperty('--i', i));

  // ---------- 小恐龙 ----------
  const SAYS = ['咕噜！', '嗷呜！', '咕噜咕噜', '再戳一下', '嘿！'];
  const say = () => SAYS[Math.floor(Math.random() * SAYS.length)];
  if (M) {
    $$('[data-mascot]').forEach(c => mascots.push(M.create(c, { say, sleepAfter: c.dataset.mascot === 'mini' ? 30 : 18 })));
  }
  // 品牌标志里的小恐龙：点它跳一下，不跳转（点名字才回首页）
  $$('.brand-dino').forEach(c => c.addEventListener('click', e => { e.preventDefault(); }));

  // 悬停作品卡：小恐龙们都转头看，背刺竖起来
  $$('[data-look]').forEach(el => {
    el.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      const pt = { x: r.left + r.width / 2, y: r.top + r.height / 3 };
      mascots.forEach(m => m.lookAt(pt, true));
    });
    el.addEventListener('pointerleave', () => mascots.forEach(m => m.lookAt(null)));
  });

  // ---------- 首屏：圆洞里轮流放作品 ----------
  const heroCanvas = $('[data-hero-mascot]');
  const data = $('#portal-data');
  if (heroCanvas && M && data) {
    const { portal, items } = JSON.parse(data.textContent);
    const hero = M.create(heroCanvas, { portal, portalClosed: true, say, sleepAfter: 24 });
    mascots.push(hero);
    const card = $('[data-now]');
    const dots = $$('.now-dots button');
    const hint = $('.hero-hint');
    let cur = 0, timer = 0, paused = false;
    const fill = i => {
      const p = items[i];
      card.href = p.dir + '/';
      card.querySelector('.now-icon').src = p.icon;
      card.querySelector('small').textContent = `${p.genre} · ${p.devices}`;
      card.querySelector('b').textContent = p.name;
      card.querySelector('em').textContent = p.tagline;
      card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
      dots.forEach((d, j) => d.setAttribute('aria-pressed', String(j === i)));
    };
    const go = i => {
      i = (i + items.length) % items.length;
      if (i === cur) return;
      if (!hero.show(i)) return;
      cur = i;
      fill(i);
    };
    const schedule = () => {
      clearTimeout(timer);
      if (reduce) return;
      timer = setTimeout(() => { if (!paused && !document.hidden) go(cur + 1); schedule(); }, 5200);
    };
    dots.forEach((d, i) => d.addEventListener('click', () => { go(i); schedule(); }));
    const heroEl = $('.hero');
    heroEl.addEventListener('pointerenter', () => (paused = true));
    heroEl.addEventListener('pointerleave', () => (paused = false));
    heroCanvas.addEventListener('click', () => hint && hint.classList.add('gone'), { once: true });
    // 换到哪款作品，小恐龙就朝「正在看」的卡片瞟一眼
    card.addEventListener('pointerenter', () => { const r = card.getBoundingClientRect(); hero.lookAt({ x: r.left + 40, y: r.top + r.height / 2 }, true); });
    card.addEventListener('pointerleave', () => hero.lookAt(null));

    const intro = window.guluIntro || { reveal: Promise.resolve(), played: false };
    const begin = delay => {
      document.body.classList.add('risen');
      hero.openPortal(delay);
      setTimeout(schedule, delay * 1000 + 600);
    };
    intro.reveal.then(() => {
      if (intro.flying) {
        // 开场的小恐龙正飞过来：文字先出来，落地后再张开圆洞
        document.body.classList.add('risen');
        intro.landed = () => { hero.say('咕噜！'); begin(0.15); };
      } else {
        // 没放开场（或被跳过）：首屏的小恐龙自己醒过来
        if (!reduce) hero.wake();
        begin(reduce ? 0 : 1.25);
      }
    });
  } else {
    requestAnimationFrame(() => document.body.classList.add('risen'));
  }

  // ---------- 复制邮箱 ----------
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch { return; }
    const t = b.textContent;
    b.textContent = '已复制'; b.classList.add('done');
    setTimeout(() => { b.textContent = t; b.classList.remove('done'); }, 1600);
  }));

  // ---------- 画廊与大图 ----------
  const gal = $('[data-gallery]');
  if (gal) {
    const step = () => (gal.querySelector('.shot')?.getBoundingClientRect().width || 260) + 20;
    $$('[data-gal]').forEach(b => b.addEventListener('click', () => gal.scrollBy({ left: step() * Number(b.dataset.gal), behavior: reduce ? 'auto' : 'smooth' })));
    const lb = $('[data-lightbox]');
    const imgs = $$('.shot img', gal);
    let at = 0;
    const open = i => { at = (i + imgs.length) % imgs.length; lb.querySelector('img').src = imgs[at].currentSrc || imgs[at].src; lb.querySelector('img').alt = imgs[at].alt; lb.hidden = false; lb.querySelector('.lb-close').focus(); };
    const close = () => { lb.hidden = true; };
    $$('.shot-img', gal).forEach((b, i) => b.addEventListener('click', () => open(i)));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => open(at - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => open(at + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') open(at - 1);
      if (e.key === 'ArrowRight') open(at + 1);
    });
  }
})();
