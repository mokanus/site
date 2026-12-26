# 咕噜公社官网

咕噜公社（咕噜 Game）全部游戏和应用的官网，纯 HTML/CSS/JS，部署在自有服务器 https://guluclub.com 上。

## 页面怎么来的

首页 `index.html` 和每款产品的介绍页 `<dir>/index.html` 都由 `scripts/build-site.mjs` 从 `data/products.mjs` 生成，生成结果提交进仓库，服务器上不跑构建。

- 加产品、改文案、换图、填上架链接：改 `data/products.mjs`，再运行 `node scripts/build-site.mjs`。脚本会先检查图片都在。
- 平台链接只写真实存在的。没有链接的平台写 `status: 'soon'`，页面上显示「即将上线」。App Store 链接可用 `https://itunes.apple.com/lookup?id=1554206156&entity=software&country=jp` 查到（1554206156 是开发者 ID）。
- `notes` 字段是内部备注，不上页面；`more` 是可折叠的「更多细节」。
- 隐私政策 `privacy.html`、用户协议 `terms.html` 是手写的，不由脚本生成，仍用旧样式 `assets/site.css`。
- 新游戏放在 `apps/<slug>/` 下：服务器 nginx 只给 `games/` 里已有的两款放行，`games/` 下新目录要先改 nginx（见 docs/DEPLOY.md）。

| 目录 | 产品 |
| --- | --- |
| `games/salvo/` | 齐射大轰炸 |
| `games/artofwar/` | 战争艺术 |
| `apps/island/` | 冲吧岛主（游戏） |
| `apps/kitten/` | 搜了个喵（游戏） |
| `apps/harvest/` | 一起偷菜吧（游戏） |
| `apps/trials81/` | 八十一难（游戏，开发中） |
| `apps/chess/` | 中国象棋（游戏，开发中） |
| `apps/suibianzou/`、`apps/gulu/`、`apps/tangguang/`、`apps/keepone/`、`apps/pelican/`、`apps/handheld/` | 随便走、咕噜账本、糖光、记一忘三二、鹈鹕壁纸、双人掌机 |
| `app-ads.txt` | AdMob 广告授权声明，nginx 里单独有一条 location |

提交 App Store 时可填写的地址：隐私政策 `https://guluclub.com/<dir>/privacy.html`，用户协议 `.../terms.html`，技术支持 `.../#support`。

## 本地预览

```sh
python3 -m http.server 8765
```

访问 http://127.0.0.1:8765/ 。

## 发布

官网只发布到 https://guluclub.com，不再使用 GitHub Pages。改动合并到 `develop` 后执行 `scripts/deploy-funbits.sh deploy` 上线，完整流程和回滚方法见 [docs/DEPLOY.md](docs/DEPLOY.md)。

## 缓存

新页面引用的 `assets/v3/*` 和 `gulu-splash.js` 的版本号在 `scripts/build-site.mjs` 顶部的 `V` 里，改了文件就把数字加一再生成；隐私和协议页里的 `site.css?v=13`、`site.js?v=6` 要手动加。

## 图片来源

搜了个喵的截图和封面来自 Mac 上的备案截图与游戏圈素材，一起偷菜吧来自 sneaky-harvest 仓库的 `上架素材/`，八十一难来自 iOS 真机检查截图和 `风格样图/B-圆胖厚描边.png`，中国象棋来自 iOS 检查截图（图标暂时是从截图里裁出的「帥」字棋子，正式 App 图标出来后替换）。其他产品截图来自各产品仓库里的交互原型（咕噜账本 `index.html`、糖光 `prototype.html`），鹈鹕壁纸的截图是 Mac 上实拍的 App Store 截图（2880×1800）缩到 1600 宽的 webp，图标来自 pelican-wallpaper 仓库的 `packaging/Assets.xcassets`；战争艺术的画面、头像和单位图标来自 ArtOfWar 仓库的 `godot/docs/design` 与 `art/` 目录。

## 品牌形象

2026-12 第二次改版起，网站不再用猫形象和牛皮纸元素。

2026-12-26 起官网和所有游戏统一用玩石引擎（pebble-engine）里的「咕噜 Game」厂牌：弯成字母 G 的小恐龙。

- 顶栏和页脚的标志是会动的小恐龙（`assets/v3/mascot.js` 画在 canvas 上）；`assets/img/logo.svg` 是同一只的静态版（引擎 `assets/brand/gulu/gulu-mark.svg`）
- `favicon-32.png`、`favicon.ico`、`apple-touch-icon.png`、`icon-192.png`、`icon-512.png`、`icon-maskable-512.png`：沙黄底 `#FFE3A8` 上放小恐龙，和引擎的 `gulu-badge.png` 一致
- 首页开场动画：和游戏里同一段（小恐龙醒来、甩身变成 G、跳出“咕噜 GULU GAME”，）。官网版本不钻洞：名字跳出来后开场淡掉，小恐龙一路飞到首屏右边，G 的圆洞张开，里面轮流放作品画面。`assets/gulu-splash.js` 由 `scripts/build-gulu-splash.sh <pebble-engine 路径>` 从引擎 `@kit/brand` 打包生成，不要手改，引擎里的开场改了就重跑一次；`assets/v3/intro.js` 负责在网页上放和交接：每个浏览器会话放一次，点一下、按键或滚动跳过，系统开了“减少动态效果”时不放，`?intro=1` 强制重放、`?intro=0` 不放
- 金色点缀 `--sun` 在首页用小恐龙背刺的颜色 `#FFB52E`
- 原来的三颗金黄气泡标志已停用
- 咕噜品牌素材包（猫形象、人形咕噜等，规范见 [assets/img/brand/BRAND.md](assets/img/brand/BRAND.md)）仍保留在 `assets/img/brand/`，供 App、漫画和 `assets/gulu-cheer/` 动画使用，官网页面不引用

## 小恐龙（`assets/v3/mascot.js`）

造型照搬引擎开场里小恐龙的画法（同样的设计单位和姿势字段），另加网页上的动作：呼吸、眨眼、眼睛跟着鼠标、悬停作品卡时转头看并竖起背刺、随滚动晃身子和抖背刺、偶尔舔舌头、被点了会跳并冒「咕噜！」气泡、二十来秒没动静就打瞌睡冒 z，一动就吓醒。首屏那只的圆洞是作品窗口，换作品时用开场钻洞同样的橙、珊瑚红、画面三层圈张开。只在看得见时逐帧画，系统开了「减少动态效果」时只画静止的一帧。

## 视觉（2026-12-26 品牌版）

- 全站用咕噜 Game 品牌色：底色深潭绿 `#07302E`（和开场同色，开场淡掉时无缝接上首页），小恐龙的青绿、肚皮薄荷、背刺金黄 `#FFB52E`、舌头珊瑚红 `#FF6A55`、奶油 `#FFE3A8`。按钮全是圆角胶囊，跟小恐龙的圆润一致。
- 首页：首屏左边标语和「正在看」的作品卡（下面一排图标可切换），右边是会动的小恐龙；然后是游戏（7 款，前两张大卡）、应用（底部露出截图）、在哪里玩（按平台列出每款作品，已上线的直接跳转）、商务合作。
- 产品页：主视觉做背景，图标、名字、一句话、状态和各平台下载按钮（没上线的灰掉标「即将上线」），手机样机；然后是平台说明、可放大的截图画廊、玩法、亮点、更多细节、基本信息和常见问题、隐私与支持（`#support`）、同类的其他作品。每款产品的主色 `accent` 用在编号、描边和隐私卡上。
- 样式 `assets/v3/site.css`，交互 `assets/v3/site.js`。旧的游戏公司版首页（`pro.css`、`pro.js`）已删除；隐私和协议页仍用旧的 `assets/site.css`。
- 字体：标题用 `Gulu Display`，拉丁字母和数字是 Inter Display ExtraBold，汉字是 Noto Sans SC 800（`fonts/noto-sans-sc-heavy.woff2`，只含标题用到的字）。**新增或改了标题文字后运行 `scripts/subset-font.py` 重新裁剪**（用法写在脚本开头），否则缺的字会退回系统黑体。正文用系统字体。
