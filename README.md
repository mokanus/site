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

页面里的 `site.css?v=13`、`site.js?v=6`、`home.css?v=5`、`home.js?v=1` 是版本号，改了样式或脚本后把所有页面里的版本号加一，访客就会拿到新文件。

## 图片来源

产品截图来自各产品仓库里的交互原型（咕噜账本 `index.html`、糖光 `prototype.html`），鹈鹕壁纸的截图是 Mac 上实拍的 App Store 截图（2880×1800）缩到 1600 宽的 webp，图标来自 pelican-wallpaper 仓库的 `packaging/Assets.xcassets`；战争艺术的画面、头像和单位图标来自 ArtOfWar 仓库的 `godot/docs/design` 与 `art/` 目录。

## 品牌形象

2026-12 第二次改版起，网站不再用猫形象和牛皮纸元素。

- `assets/img/logo.svg`：现用主标，三颗金黄气泡（取“咕噜”冒泡的声音），用于顶栏和页脚
- `favicon-32.png`、`favicon.ico`、`apple-touch-icon.png`、`icon-192.png`、`icon-512.png`：近黑底 `#0D0D0F` 上放气泡主标；`icon-maskable-512.png` 主标缩小留出安全区
- 咕噜品牌素材包（猫形象、人形咕噜等，规范见 [assets/img/brand/BRAND.md](assets/img/brand/BRAND.md)）仍保留在 `assets/img/brand/`，供 App、漫画和 `assets/gulu-cheer/` 动画使用，官网页面不引用

## 视觉（2026-12 第三次改版）

- 首页（`assets/home.css` + `assets/home.js`）：浅色底。首屏是八颗产品气泡（canvas 绘制），鼠标靠近会被推开，可以拖着甩、互相碰撞，点一下进产品页；底部不停冒金色小泡，鼠标划过就戳破，点空白处冒一串。往下每款产品占一整屏、用自己的颜色，向上叠起，被盖住的一张缩小变暗。结尾是深色冒泡区和大号邮箱。系统开了“减少动态效果”时气泡静止，只保留点击。
- 产品气泡的位置、大小、颜色在 `home.js` 顶部的 `PRODUCTS` 表里；新增产品时这里和 `index.html` 的作品叠卡各加一条。
- 产品页：白底、粗黑大字、大圆角彩色卡片（`assets/site.css`），每款产品一种底色，用 `body` 上的 `t-*` 类切换；战争艺术保留深色 + 青色 HUD（`body.dark`）。
- 顶栏和页脚全站统一：导航只有“作品 / 联系”，页脚是邮箱 + 各产品隐私政策和用户协议 + 备案号。
- 字体：标题用 `Gulu Display`，拉丁字母和数字是 Inter Display ExtraBold（`fonts/inter-display-extrabold.woff2`），汉字是 Noto Sans SC 800（`fonts/noto-sans-sc-heavy.woff2`，只含全站标题用到的字）。**新增或改了标题文字后要重新裁剪这个字体**，否则缺的字会退回系统黑体。正文用系统字体。
