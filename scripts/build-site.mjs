#!/usr/bin/env node
// 由 data/products.mjs 生成首页 index.html 和每款产品的介绍页 <dir>/index.html。
// 网站仍是纯静态文件：生成结果提交进仓库，服务器上不跑任何构建。
// 改了产品资料或模板后运行：node scripts/build-site.mjs
// 隐私政策 privacy.html、用户协议 terms.html 是手写的，不由这里生成。
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCTS } from '../data/products.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const V = { css: 1, js: 1, mascot: 1, intro: 1, splash: 1 }; // 改了对应文件就把数字加一，访客才会拿到新版
const MAIL = 'liaotao.studio@gmail.com';
const BEIAN = '湘ICP备2026048622号-1';

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mailLinks = s => esc(s).replace(MAIL, `<a href="mailto:${MAIL}">${MAIL}</a>`);

const PLATFORMS = {
  appstore: { name: 'App Store', icon: 'appstore.svg', go: 'App Store 下载' },
  taptap: { name: 'TapTap', icon: 'taptap.png', go: 'TapTap 下载' },
  '233': { name: '233 乐园', icon: '233.png', go: '233 乐园畅玩' },
  wechat: { name: '微信小游戏', icon: 'wechat.png', go: '微信小游戏' },
  xhs: { name: '小红书小游戏', icon: 'xhs.svg', go: '小红书小游戏' },
  mac: { name: 'Mac', icon: 'mac.svg', go: 'Mac 下载' },
  pc: { name: 'Windows', icon: 'pc.svg', go: 'Windows 下载' },
  github: { name: 'GitHub', icon: 'github.svg', go: 'GitHub 源代码' }
};
const STATUS = { live: '已上线', soon: '即将上线', dev: '开发中' };
const KIND = { game: '游戏', app: '应用' };

const games = PRODUCTS.filter(p => p.kind === 'game');
const apps = PRODUCTS.filter(p => p.kind === 'app');
const order = { live: 0, soon: 1, dev: 2 };
const byStatus = list => [...list].sort((a, b) => order[a.status] - order[b.status]);

// ── 公共部件 ─────────────────────────────────────────────────────────

function head({ up, title, desc, extra = '', home = false }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#07302E">
<link rel="icon" href="${up}assets/img/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="${up}assets/img/apple-touch-icon.png" sizes="180x180">
<link rel="manifest" href="${up}site.webmanifest">
<link rel="preload" href="${up}assets/fonts/noto-sans-sc-heavy.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}assets/v3/site.css?v=${V.css}">
${home ? '' : `<script src="${up}assets/v3/mascot.js?v=${V.mascot}" defer></script>\n`}<script src="${up}assets/v3/site.js?v=${V.js}" defer></script>
${extra}</head>`;
}

function header(up, here) {
  const nav = [['游戏', 'index.html#games', here === 'game'], ['应用', 'index.html#apps', here === 'app'], ['在哪里玩', 'index.html#where'], ['合作', 'index.html#contact']];
  return `<a class="skip" href="#main">跳到正文</a>
<header class="top" data-top><div class="wrap">
  <a class="brand" href="${up}index.html" aria-label="咕噜公社首页"><canvas class="brand-dino" data-mascot="mini" aria-hidden="true"></canvas><span>咕噜公社</span></a>
  <nav class="nav" aria-label="主导航">${nav.map(([t, h, on]) => `<a href="${up}${h}"${on ? ' aria-current="true"' : ''}>${t}</a>`).join('')}</nav>
</div></header>`;
}

function footer(up) {
  const legal = PRODUCTS.filter(p => p.legal && (p.legal.privacy || p.legal.terms));
  return `<footer class="foot"><div class="wrap">
  <div class="foot-top">
    <a class="brand" href="${up}index.html"><canvas class="brand-dino" data-mascot="mini" aria-hidden="true"></canvas><span>咕噜公社</span></a>
    <div class="foot-mail"><a href="mailto:${MAIL}">${MAIL}</a><button class="copy" type="button" data-copy="${MAIL}">复制</button></div>
  </div>
  <div class="foot-cols">
    <div><h4>游戏</h4>${games.map(p => `<a href="${up}${p.dir}/">${esc(p.name)}</a>`).join('')}</div>
    <div><h4>应用</h4>${apps.map(p => `<a href="${up}${p.dir}/">${esc(p.name)}</a>`).join('')}</div>
    <div class="foot-legal"><h4>隐私政策与用户协议</h4>${legal.map(p => `<p><span>${esc(p.name)}</span>${p.legal.privacy ? `<a href="${up}${p.dir}/privacy.html">隐私</a>` : ''}${p.legal.terms ? `<a href="${up}${p.dir}/terms.html">协议</a>` : ''}</p>`).join('')}</div>
  </div>
  <div class="copyline"><span>© 2026 咕噜公社</span><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">${BEIAN}</a></div>
</div></footer>`;
}

const platIcon = (up, key) => `<img src="${up}assets/img/platforms/${PLATFORMS[key].icon}" alt="" width="24" height="24">`;

function linkButton(up, l, big = false) {
  const P = PLATFORMS[l.platform] || { name: l.platform, icon: 'mac.svg', go: l.platform };
  const label = esc(l.status === 'live' ? (l.label || P.go) : P.name);
  if (l.status === 'live' && l.url) {
    return `<a class="pbtn${big ? ' big' : ''}" href="${esc(l.url)}" target="_blank" rel="noopener">${platIcon(up, l.platform in PLATFORMS ? l.platform : 'mac')}<span>${label}</span><i aria-hidden="true">↗</i></a>`;
  }
  return `<span class="pbtn soon${big ? ' big' : ''}" aria-disabled="true">${platIcon(up, l.platform in PLATFORMS ? l.platform : 'mac')}<span>${label}</span><em>即将上线</em></span>`;
}

const pill = s => `<span class="pill s-${s}">${STATUS[s]}</span>`;
const devices = p => p.devices.join(' · ');

// ── 首页 ─────────────────────────────────────────────────────────────

function home() {
  const up = '';
  // 首屏圆洞里轮流放的作品：先放已上线、有横版主视觉的
  const featured = ['salvo', 'island', 'kitten', 'harvest', 'trials81', 'artofwar', 'gulu', 'pelican'].map(s => PRODUCTS.find(p => p.slug === s)).filter(Boolean);
  const portal = featured.map(p => ({ src: p.portal || p.cover, pos: p.portalPos || [0.5, 0.5] }));
  const live = PRODUCTS.filter(p => p.status === 'live').length;

  const gameCard = (p, i) => `
    <a class="gcard reveal" href="${p.dir}/" style="--accent:${p.accent};--d:${(i % 3) * 0.06}s" data-look>
      <div class="gart"><img src="${p.cover}" alt="${esc(p.name)}画面" loading="lazy"></div>
      ${pill(p.status)}
      <div class="ginfo">
        <img class="gicon" src="${p.icon}" alt="" loading="lazy">
        <div class="gtext"><h3>${esc(p.name)}</h3><p>${esc(p.tagline)}</p></div>
      </div>
      <div class="gmeta"><span>${esc(p.genre)} · ${esc(devices(p))}</span><span class="plats">${p.links.filter(l => PLATFORMS[l.platform]).map(l => `<img class="${l.status}" src="assets/img/platforms/${PLATFORMS[l.platform].icon}" alt="${PLATFORMS[l.platform].name}" title="${PLATFORMS[l.platform].name}${l.status === 'live' ? '' : ' · 即将上线'}">`).join('')}</span></div>
    </a>`;

  const appCard = (p, i) => {
    const shot = p.shots.find(s => s.orient === 'portrait') || p.shots[0];
    return `
    <a class="acard reveal" href="${p.dir}/" style="--accent:${p.accent};--d:${(i % 3) * 0.06}s" data-look>
      <div class="atop"><img class="aicon" src="${p.icon}" alt="" loading="lazy">${pill(p.status)}</div>
      <h3>${esc(p.name)}</h3><p>${esc(p.tagline)}</p>
      <span class="adev">${esc(devices(p))}</span>
      ${shot ? `<div class="ashot ${shot.orient}"><img src="${shot.src}" alt="" loading="lazy"></div>` : ''}
    </a>`;
  };

  const where = ['appstore', 'taptap', '233', 'wechat', 'xhs'].map(k => [k, PLATFORMS[k]]).map(([k, P]) => {
    const ls = PRODUCTS.flatMap(p => p.links.filter(l => l.platform === k).map(l => ({ p, l })));
    if (!ls.length) return '';
    const liveN = ls.filter(x => x.l.status === 'live' && x.l.url).length;
    return `<div class="where reveal">
      <div class="wh"><img src="assets/img/platforms/${P.icon}" alt="" width="48" height="48"><div><h3>${P.name}</h3><p>${liveN ? `${liveN} 款已上线` : '即将上线'}</p></div></div>
      <div class="wl">${ls.map(({ p, l }) => l.status === 'live' && l.url
        ? `<a href="${esc(l.url)}" target="_blank" rel="noopener"><img src="${p.icon}" alt="">${esc(p.name)}<i>↗</i></a>`
        : `<a class="soon" href="${p.dir}/"><img src="${p.icon}" alt="">${esc(p.name)}<em>即将上线</em></a>`).join('')}</div>
    </div>`;
  }).join('');

  return `${head({
    up, title: '咕噜公社 · 咕噜 Game — 让每天好玩一点',
    desc: `咕噜公社是一间独立小工作室，做${PRODUCTS.map(p => p.name).join('、')}。`,
    home: true,
    extra: `<script type="application/json" id="portal-data">${JSON.stringify({ portal, items: featured.map(p => ({ slug: p.slug, name: p.name, en: p.en, genre: p.genre, devices: devices(p), dir: p.dir, icon: p.icon, accent: p.accent, status: p.status, tagline: p.tagline, links: p.links.filter(l => l.status === 'live' && l.url).slice(0, 2).map(l => ({ url: l.url, name: (PLATFORMS[l.platform] || {}).name || l.platform, icon: (PLATFORMS[l.platform] || {}).icon })) })) })}</script>\n`
  })}
<body class="home">
<script src="assets/gulu-splash.js?v=${V.splash}"></script>
<script src="assets/v3/mascot.js?v=${V.mascot}"></script>
<script src="assets/v3/intro.js?v=${V.intro}"></script>
${header(up)}
<main id="main">

<section class="hero" aria-label="咕噜公社">
  <div class="wrap hero-in">
    <div class="hero-copy">
      <span class="kick" data-rise>GULU GAME · 独立游戏与应用</span>
      <h1 data-rise><span class="l">让每天</span><span class="l">好玩一点</span></h1>
      <p class="hero-sub" data-rise>${games.length} 款游戏，${apps.length} 款应用。${live} 款已经可以下载。</p>
      <div class="now" data-rise aria-live="polite">
        <a class="now-card" href="${featured[0].dir}/" data-now>
          <img class="now-icon" src="${featured[0].icon}" alt="">
          <span class="now-text"><small>${esc(featured[0].genre)} · ${esc(devices(featured[0]))}</small><b>${esc(featured[0].name)}</b><em>${esc(featured[0].tagline)}</em></span>
          <i aria-hidden="true">→</i>
        </a>
        <div class="now-dots" role="group" aria-label="切换圆洞里的作品">${featured.map((p, i) => `<button type="button" data-go="${i}" aria-label="${esc(p.name)}"${i === 0 ? ' aria-pressed="true"' : ' aria-pressed="false"'}><img src="${p.icon}" alt=""></button>`).join('')}</div>
      </div>
    </div>
    <div class="hero-dino">
      <canvas data-hero-mascot aria-label="咕噜小恐龙，点它一下" role="img"></canvas>
      <span class="hero-hint" aria-hidden="true">戳戳它</span>
    </div>
  </div>
  <a class="cue" href="#games" aria-label="往下看作品"><i></i></a>
</section>

<section class="sec" id="games"><div class="wrap">
  <header class="sec-head reveal"><span class="kick">01 · GAMES</span><h2>游戏</h2><p>${games.length} 款 · ${games.filter(p => p.status === 'live').length} 款已上线</p></header>
  <div class="games">${byStatus(games).map(gameCard).join('')}
  </div>
</div></section>

<section class="sec" id="apps"><div class="wrap">
  <header class="sec-head reveal"><span class="kick">02 · APPS</span><h2>应用</h2><p>${apps.length} 款 · ${apps.filter(p => p.status === 'live').length} 款已上线</p></header>
  <div class="apps">${byStatus(apps).map(appCard).join('')}
  </div>
</div></section>

<section class="sec" id="where"><div class="wrap">
  <header class="sec-head reveal"><span class="kick">03 · WHERE TO PLAY</span><h2>在哪里玩</h2></header>
  <div class="wheres">${where}</div>
</div></section>

<section class="biz" id="contact"><div class="wrap">
  <div class="biz-in reveal">
    <canvas class="biz-dino" data-mascot="peek" aria-hidden="true"></canvas>
    <div><span class="kick">04 · CONTACT</span><h2>商务合作</h2><p>发行、渠道、媒体合作，欢迎来信。</p>
    <div class="mail-row"><a class="mail" href="mailto:${MAIL}">${MAIL}</a><button class="copy" type="button" data-copy="${MAIL}">复制</button></div></div>
  </div>
</div></section>

</main>
${footer(up)}
</body>
</html>
`;
}

// ── 产品页 ───────────────────────────────────────────────────────────

function product(p) {
  const up = '../'.repeat(p.dir.split('/').length);
  const others = PRODUCTS.filter(o => o.kind === p.kind && o.slug !== p.slug);
  const portraitShots = p.shots.filter(s => s.orient === 'portrait');
  const heroShot = portraitShots[0];
  const live = p.links.filter(l => l.status === 'live' && l.url);
  const extras = p.more || []; // notes 是内部备注，不上页面
  const shotsHtml = p.shots.map((s, i) => `<figure class="shot ${s.orient}" data-shot="${i}"><button type="button" class="shot-img" aria-label="放大看：${esc(s.caption || s.alt)}"><img src="${up}${s.src}" alt="${esc(s.alt)}" loading="lazy"></button><figcaption><b>${esc(s.caption)}</b>${s.note ? `<small>${esc(s.note)}</small>` : ''}</figcaption></figure>`).join('');

  return `${head({ up, title: `${p.name} · ${p.tagline} — 咕噜公社`, desc: p.summary })}
<body class="product" style="--accent:${p.accent}">
${header(up, p.kind)}
<main id="main">

<section class="p-hero">
  <div class="p-bg${p.shots.some(s => s.src === p.cover && s.orient === 'portrait') ? ' soft' : ''}" aria-hidden="true"><img src="${up}${p.cover}" alt=""></div>
  <div class="wrap p-hero-in">
    <div class="p-copy">
      <a class="crumb" href="${up}index.html#${p.kind === 'game' ? 'games' : 'apps'}">← ${KIND[p.kind]}</a>
      <div class="p-id" data-rise><img class="p-icon" src="${up}${p.icon}" alt="${esc(p.name)}图标" width="112" height="112"><div><span class="en">${esc(p.en)}</span><h1>${esc(p.name)}</h1></div></div>
      <p class="p-tag" data-rise>${esc(p.tagline)}</p>
      <p class="p-sum" data-rise>${esc(p.summary)}</p>
      <div class="p-meta" data-rise>${pill(p.status)}<span>${esc(p.genre)}</span><span>${esc(devices(p))}</span></div>
      <div class="p-links" data-rise id="get">${p.links.map(l => linkButton(up, l, true)).join('')}</div>
    </div>
    <div class="p-visual" data-rise>${heroShot
      ? `<div class="phone"><img src="${up}${heroShot.src}" alt="${esc(heroShot.alt)}"></div>`
      : `<div class="frame"><img src="${up}${p.cover}" alt="${esc(p.name)}画面"></div>`}</div>
  </div>
</section>

${p.links.some(l => l.note) ? `<section class="sec tight"><div class="wrap">
  <div class="plats-grid">${p.links.map(l => {
    const P = PLATFORMS[l.platform] || { name: l.platform, icon: 'mac.svg' };
    return `<div class="plat reveal">${platIcon(up, l.platform in PLATFORMS ? l.platform : 'mac')}<div><h3>${esc(l.label && l.status !== 'live' ? l.label : P.name)} ${l.status === 'live' && l.url ? '' : '<em>即将上线</em>'}</h3>${l.note ? `<p>${esc(l.note)}</p>` : ''}</div>${l.status === 'live' && l.url ? `<a class="go" href="${esc(l.url)}" target="_blank" rel="noopener" aria-label="打开 ${esc(P.name)}">↗</a>` : ''}</div>`;
  }).join('')}</div>
</div></section>` : ''}

${p.shots.length ? `<section class="sec"><div class="wrap">
  <header class="sec-head reveal"><span class="kick">SCREENS</span><h2>看看画面</h2><div class="gal-nav"><button type="button" data-gal="-1" aria-label="上一张">←</button><button type="button" data-gal="1" aria-label="下一张">→</button></div></header>
</div>
<div class="gallery" data-gallery>${shotsHtml}</div>
</section>` : ''}

${p.steps && p.steps.length ? `<section class="sec"><div class="wrap">
  <header class="sec-head reveal"><span class="kick">HOW TO</span><h2>${esc(p.stepsTitle || '怎么玩')}</h2></header>
  <ol class="steps">${p.steps.map((s, i) => `<li class="reveal" style="--d:${i * 0.06}s"><span class="n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>
</div></section>` : ''}

${p.features && p.features.length ? `<section class="sec"><div class="wrap">
  <header class="sec-head reveal"><span class="kick">FEATURES</span><h2>${esc(p.featuresTitle || '亮点')}</h2></header>
  <div class="feats">${p.features.map((f, i) => `<div class="feat reveal" style="--d:${(i % 3) * 0.06}s"><span class="n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join('')}</div>
</div></section>` : ''}

${extras.length ? `<section class="sec"><div class="wrap">
  <header class="sec-head reveal"><span class="kick">MORE</span><h2>更多细节</h2></header>
  <div class="extras">${extras.map(e => `<details class="extra reveal"><summary>${esc(e.title || '说明')}</summary><p>${esc(e.body)}</p></details>`).join('')}</div>
</div></section>` : ''}

<section class="sec"><div class="wrap info">
  <div class="facts reveal"><h2>基本信息</h2><dl>${p.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
  ${p.faq && p.faq.length ? `<div class="faq reveal"><h2>常见问题</h2>${p.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${mailLinks(f.a)}</p></details>`).join('')}</div>` : ''}
</div></section>

<section class="sec" id="support"><div class="wrap">
  <div class="promise reveal">
    <div><span class="kick">PRIVACY &amp; SUPPORT</span><h2>${esc(p.privacy.title)}</h2><p>${esc(p.privacy.text)}</p><p class="sup">${mailLinks(p.support)}</p></div>
    <div class="promise-btns">${p.legal.privacy ? `<a class="lbtn" href="privacy.html">隐私政策 →</a>` : ''}${p.legal.terms ? `<a class="lbtn" href="terms.html">用户协议 →</a>` : ''}<a class="lbtn" href="mailto:${MAIL}">发邮件 →</a></div>
  </div>
</div></section>

<section class="sec more"><div class="wrap">
  <header class="sec-head reveal"><span class="kick">MORE ${p.kind === 'game' ? 'GAMES' : 'APPS'}</span><h2>更多${KIND[p.kind]}</h2></header>
  <div class="minis">${others.map(o => `<a class="mini reveal" href="${up}${o.dir}/" style="--accent:${o.accent}" data-look><img src="${up}${o.icon}" alt="" loading="lazy"><span><b>${esc(o.name)}</b><small>${esc(o.tagline)}</small></span>${pill(o.status)}</a>`).join('')}</div>
</div></section>

</main>
${footer(up)}
<div class="lightbox" hidden data-lightbox><button type="button" class="lb-close" aria-label="关闭">×</button><button type="button" class="lb-prev" aria-label="上一张">←</button><img alt=""><button type="button" class="lb-next" aria-label="下一张">→</button></div>
</body>
</html>
`;
}

// ── 写文件 ───────────────────────────────────────────────────────────

const write = (rel, html) => {
  const file = join(ROOT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log('wrote', rel);
};
const missing = [];
for (const p of PRODUCTS) for (const f of [p.icon, p.cover, ...p.shots.map(s => s.src)]) if (!existsSync(join(ROOT, f))) missing.push(`${p.slug}: ${f}`);
if (missing.length) { console.error('缺图：\n' + missing.join('\n')); process.exit(1); }
write('index.html', home());
for (const p of PRODUCTS) write(`${p.dir}/index.html`, product(p));
