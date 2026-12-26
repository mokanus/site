# 咕噜公社官网

糖光、咕噜账本、鹈鹕壁纸、记一忘三二、双人掌机、战争艺术、齐射大轰炸的产品官网，纯 HTML/CSS/JS，无构建步骤，部署在自有服务器 https://guluclub.com 上。

## 页面

| 路径 | 内容 |
| --- | --- |
| `index.html` | 首页：APPs 与游戏两个分类 |
| `apps/tangguang/` | 糖光：产品页、`privacy.html` 隐私政策、`terms.html` 用户协议 |
| `apps/gulu/` | 咕噜账本：同上 |
| `apps/pelican/` | 鹈鹕壁纸（Mac）：同上 |
| `games/artofwar/` | 战争艺术：同上 |
| `games/salvo/` | 齐射大轰炸（iPhone/iPad 像素画益智闯关）：同上 |
| `apps/island/` | 冲吧岛主（iPhone 跑酷闯关和海岛经营）：产品页、`privacy.html` 隐私政策。放在 `apps/` 下，nginx 不用新增路径 |
| `app-ads.txt` | AdMob 广告授权声明（https://guluclub.com/app-ads.txt），nginx 里单独有一条 location |
| `assets/` | 样式 `site.css`、交互动效 `site.js`、字体与图片 |

提交 App Store 时可填写的地址（战争艺术、齐射大轰炸把路径里的 `apps` 换成 `games`）：

- 隐私政策：`https://guluclub.com/apps/<产品>/privacy.html`
- 用户协议（自定义 EULA）：`https://guluclub.com/apps/<产品>/terms.html`
- 技术支持：`https://guluclub.com/apps/<产品>/#support`

## 本地预览

```sh
python3 -m http.server 8765
```

访问 http://127.0.0.1:8765/ 。

## 发布

官网只发布到 https://guluclub.com，不再使用 GitHub Pages。改动合并到 `develop` 后执行 `scripts/deploy-funbits.sh deploy` 上线，完整流程和回滚方法见 [docs/DEPLOY.md](docs/DEPLOY.md)。

## 缓存

页面里的 `site.css?v=13`、`site.js?v=6`、`pro.css?v=3`、`pro.js?v=3`、`gulu-splash.js?v=1`、`intro.js?v=1` 是版本号，改了样式或脚本后把所有页面里的版本号加一，访客就会拿到新文件。

## 图片来源

产品截图来自各产品仓库里的交互原型（咕噜账本 `index.html`、糖光 `prototype.html`），鹈鹕壁纸的截图是 Mac 上实拍的 App Store 截图（2880×1800）缩到 1600 宽的 webp，图标来自 pelican-wallpaper 仓库的 `packaging/Assets.xcassets`；战争艺术的画面、头像和单位图标来自 ArtOfWar 仓库的 `godot/docs/design` 与 `art/` 目录。

## 品牌形象

2026-12 第二次改版起，网站不再用猫形象和牛皮纸元素。

2026-12-26 起官网和所有游戏统一用玩石引擎（pebble-engine）里的「咕噜 Game」厂牌：弯成字母 G 的小恐龙。

- `assets/img/logo.svg`：主标，就是引擎 `assets/brand/gulu/gulu-mark.svg`，用于顶栏和页脚
- `favicon-32.png`、`favicon.ico`、`apple-touch-icon.png`、`icon-192.png`、`icon-512.png`、`icon-maskable-512.png`：沙黄底 `#FFE3A8` 上放小恐龙，和引擎的 `gulu-badge.png` 一致
- 首页开场动画：和游戏里同一段（小恐龙醒来、甩身变成 G、跳出“咕噜 GULU GAME”，镜头钻进 G 的圆洞露出首页）。`assets/gulu-splash.js` 由 `scripts/build-gulu-splash.sh <pebble-engine 路径>` 从引擎 `@kit/brand` 打包生成，不要手改，引擎里的开场改了就重跑一次；`assets/intro.js` 负责在网页上放：每个浏览器会话放一次，点一下、按键或滚动跳过，系统开了“减少动态效果”时不放，`?intro=1` 强制重放、`?intro=0` 不放
- 金色点缀 `--sun` 在首页用小恐龙背刺的颜色 `#FFB52E`
- 原来的三颗金黄气泡标志已停用
- 咕噜品牌素材包（猫形象、人形咕噜等，规范见 [assets/img/brand/BRAND.md](assets/img/brand/BRAND.md)）仍保留在 `assets/img/brand/`，供 App、漫画和 `assets/gulu-cheer/` 动画使用，官网页面不引用

## 视觉（2026-12 游戏公司版）

- 首页（`assets/pro.css` + `assets/pro.js`）：深色 `#08090B`、金色点缀。首屏是整屏主视觉轮播（齐射大轰炸、战争艺术），7 秒自动切换，鼠标悬停暂停，底部切换条带进度，手机可左右滑；下面是上架平台滚动条、游戏大卡、应用列表、商务合作。按钮和游戏卡用切角造型。
- 产品页：白底、粗黑大字、大圆角彩色卡片（`assets/site.css`），每款产品一种底色，用 `body` 上的 `t-*` 类切换；战争艺术保留深色 + 青色 HUD（`body.dark`）。
- 顶栏和页脚全站统一：导航只有“作品 / 联系”，页脚是邮箱 + 各产品隐私政策和用户协议 + 备案号。
- 字体：标题用 `Gulu Display`，拉丁字母和数字是 Inter Display ExtraBold（`fonts/inter-display-extrabold.woff2`），汉字是 Noto Sans SC 800（`fonts/noto-sans-sc-heavy.woff2`，只含全站标题用到的字）。**新增或改了标题文字后要重新裁剪这个字体**，否则缺的字会退回系统黑体。正文用系统字体。
