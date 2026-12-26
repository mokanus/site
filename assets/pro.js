// 首页 · 游戏公司版交互：主视觉轮播、鼠标视差、游戏卡倾斜、复制邮箱、滚动进度（无依赖）
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---------- 主视觉轮播 ----------
  const stage = document.querySelector('.stage');
  if (stage) {
    const slides = $$('.slide', stage);
    const tabs = $$('.gtab', stage);
    const DUR = 7000;
    let cur = -1, timer = 0, left = DUR, started = 0, wasT = 0;

    // 标题拆成单字，逐字升起
    slides.forEach(s => {
      const h = s.querySelector('h1,.h1');
      const node = [...h.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
      if (!node) return;
      const t = document.createElement('span');
      t.className = 't';
      [...node.textContent.trim()].forEach((c, i) => {
        const ch = document.createElement('span');
        ch.className = 'ch'; ch.textContent = c; ch.style.setProperty('--i', i);
        t.appendChild(ch);
      });
      node.replaceWith(t);
    });

    const schedule = ms => {
      clearTimeout(timer);
      if (reduce) return;
      left = ms; started = performance.now();
      timer = setTimeout(() => show(cur + 1), ms);
    };
    const show = n => {
      n = (n + slides.length) % slides.length;
      if (n === cur) return;
      const prev = cur;
      cur = n;
      clearTimeout(wasT);
      slides.forEach((s, i) => {
        s.classList.toggle('is-on', i === cur);
        s.classList.toggle('was-on', i === prev);
        s.inert = i !== cur;
      });
      wasT = setTimeout(() => slides[prev]?.classList.remove('was-on'), 1400);
      tabs.forEach((t, i) => {
        t.classList.toggle('is-on', i === cur);
        t.setAttribute('aria-pressed', i === cur);
        const bar = t.querySelector('.bar i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      });
      const img = slides[cur].querySelector('.art img');
      if (img.loading === 'lazy') img.loading = 'eager';
      schedule(DUR);
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
    stage.style.setProperty('--dur', DUR / 1000 + 's');

    if (fine) {
      stage.addEventListener('pointerenter', () => { clearTimeout(timer); left -= performance.now() - started; stage.classList.add('paused'); });
      stage.addEventListener('pointerleave', () => {
        stage.classList.remove('paused'); schedule(Math.max(400, left));
        stage.style.setProperty('--px', 0); stage.style.setProperty('--py', 0);
      });
      // 鼠标视差：主视觉反向轻移
      if (!reduce) {
        let raf = 0, mx = 0, my = 0;
        stage.addEventListener('pointermove', e => {
          const r = stage.getBoundingClientRect();
          mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1;
          if (!raf) raf = requestAnimationFrame(() => { raf = 0; stage.style.setProperty('--px', mx.toFixed(3)); stage.style.setProperty('--py', my.toFixed(3)); });
        });
      }
    }
    let x0 = null;
    stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    });
    addEventListener('load', () => slides.forEach(s => { const i = s.querySelector('.art img'); if (i.loading === 'lazy') i.loading = 'eager'; }));
    // 有开场动画时，等镜头钻进 G 的圆洞再擦入第一张主视觉（intro.js）
    if (window.guluIntro) window.guluIntro.reveal.then(() => show(0)); else show(0);
  }

  // ---------- 游戏卡：跟随鼠标倾斜 + 高光 ----------
  if (fine && !reduce) $$('.gcard').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add('tilting');
      card.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg');
      card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('tilting');
      card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
    });
  });

  // ---------- 复制邮箱 ----------
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const label = btn.querySelector('span');
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      label.textContent = '已复制';
    } catch { location.href = 'mailto:' + btn.dataset.copy; return; }
    btn.classList.remove('done'); void btn.offsetWidth; btn.classList.add('done');
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { label.textContent = '复制'; btn.classList.remove('done'); }, 1800);
  }));

  // ---------- 顶部滚动进度 ----------
  const bar = document.querySelector('.scrollbar');
  if (bar) {
    let tick = false;
    const upd = () => {
      tick = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--sp', max > 0 ? (scrollY / max).toFixed(4) : 0);
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
})();
