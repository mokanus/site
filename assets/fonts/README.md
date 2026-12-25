# 字体

- `inter-display-extrabold.woff2`、`inter-display-black.woff2`：Inter Display（v4.1），只保留拉丁字符与数字，用于标题和大数字。现用 ExtraBold，Black 备用。
- `noto-sans-sc-heavy.woff2`：Noto Sans SC 800，按全站标题（h1–h3、品牌名、宣言等）用到的汉字裁剪子集，约 500 字。新增标题文字后需要重新裁剪：从 `@fontsource/noto-sans-sc` 的 800 字重分片里取出用到的字，再用 fontTools 合并成一个 woff2。
- `noto-sans-sc-island.woff2`：Noto Sans SC 800，只含 `apps/island/` 两个页面标题用到的汉字。
- `kuaile.woff2`（站酷快乐体）、`fredoka.woff2`：上一版牛皮纸风用的字体，`assets/gulu-cheer/` 仍在用。

以上字体均以 SIL Open Font License 1.1 授权，可免费商用。
