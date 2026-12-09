# 咕噜公社官网

糖光、咕噜账本、鹈鹕壁纸、记一忘三二、玩时物语、战争艺术、齐射大轰炸的产品官网，纯 HTML/CSS/JS，无构建步骤，部署在自有服务器 https://guluclub.com 上。

## 页面

| 路径 | 内容 |
| --- | --- |
| `index.html` | 首页：APPs 与游戏两个分类 |
| `apps/tangguang/` | 糖光：产品页、`privacy.html` 隐私政策、`terms.html` 用户协议 |
| `apps/gulu/` | 咕噜账本：同上 |
| `apps/pelican/` | 鹈鹕壁纸（Mac）：同上 |
| `games/artofwar/` | 战争艺术：同上 |
| `games/salvo/` | 齐射大轰炸（iPhone/iPad 像素画益智闯关）：同上 |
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

页面里的 `site.css?v=9`、`site.js?v=5` 是版本号，改了样式或脚本后把所有页面里的版本号加一，访客就会拿到新文件。

## 图片来源

产品截图来自各产品仓库里的交互原型（咕噜账本 `index.html`、糖光 `prototype.html`），鹈鹕壁纸的截图是 Mac 上实拍的 App Store 截图（2880×1800）缩到 1600 宽的 webp，图标来自 pelican-wallpaper 仓库的 `packaging/Assets.xcassets`；战争艺术的画面、头像和单位图标来自 ArtOfWar 仓库的 `godot/docs/design` 与 `art/` 目录。

## 品牌形象

Logo 和网站图标来自咕噜品牌素材包（规范见 [assets/img/brand/BRAND.md](assets/img/brand/BRAND.md)，SVG 源文件也在 `assets/img/brand/`）：

- `assets/img/logo.svg`：现用主标（复制自 `brand/logo-mark.svg`，端坐的白猫），用于顶栏和页脚
- `favicon-32.png`、`favicon.ico`：金黄圆底上放 `logo-head-small.svg`，32px 以下用
- `assets/img/logo-kraft-192.png`、`logo-kraft.png`：上一版牛皮纸主标，页面上已不再使用
- `assets/img/mark.svg`、`mark-small.svg`：旧版矢量主标，页面上已不再使用
- `apple-touch-icon.png`、`icon-192.png`、`icon-512.png`：金黄底（`#FFC83D`）上放主标；`icon-maskable-512.png` 的主标缩小留出安全区，适配安卓圆形遮罩
- 人形咕噜频道头像（内部素材，网站页面不用）：`assets/img/brand/character/kraft/avatar/avatar-human-kraft-curious.png`（“好奇”版，2026-11-03 定稿），1024×1024，牛皮纸毛毡剪纸风，主体在内切圆内可直接裁圆。同目录的 `-calm`（淡定）、`-purr`（咕噜）两版备用。视频、封面等流程要用咕噜头像时以这张为准，角色设定见 [CHARACTER.md](assets/img/brand/character/CHARACTER.md)
- 表情 `face-*.svg` 和姿态 `pose-*.svg` 用于插画位和空状态，同一屏最多出现一只咕噜。漫画里的“咕噜”是没有五官的声骸，和这只猫是两个角色，不要混用

## 视觉（2026-12 改版，参考 voodoo.io）

白底、粗黑大字、大圆角彩色卡片，取代 2026-10 的牛皮纸 + 毛毡风。

- 字体：标题用 `Gulu Display`，拉丁字母和数字是 Inter Display ExtraBold（`fonts/inter-display-extrabold.woff2`），汉字是 Noto Sans SC 800（`fonts/noto-sans-sc-heavy.woff2`，只含全站标题用到的约 500 个字）。**新增或改了标题文字后要重新裁剪这个字体**，否则缺的字会退回系统黑体。正文用系统字体。
- 颜色：主色是黑 `--ink` 和咕噜吊牌的金黄 `--sun`；每款产品一种底色（`--c-tang`、`--c-gulu`、`--c-pelican`、`--c-keepone`、`--c-handheld`、`--c-salvo`、`--c-war`），产品页用 `body` 上的 `t-*` 类切换。战争艺术保留深色 + 青色 HUD（`body.dark`）。
- 首页：大标题 + 两排滚动作品卡，游戏区与 APP 区是可整卡点击的彩色大卡，关于区的宣言随滚动逐字点亮（`site.js` 里的 `[data-light]`），黑底数字条，金黄联系卡，黑底页脚上的大号“咕噜公社”。
- 角色：只用 Q 版咕噜，透明底小图在 `assets/img/chibi/`（从 `brand/character/chibi/gulu-chibi-poses.png` 抠出）：`wave` 首页关于区、`read` 产品页隐私承诺卡上沿、`peek` 法律文档标题旁、`sleep` 备用。同一屏最多一只。
- 牛皮纸剪纸素材 `assets/img/kraft/` 仍保留给 `assets/gulu-cheer/` 动画使用，页面上不再引用。
