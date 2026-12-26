#!/usr/bin/env bash
# 从玩石引擎（pebble-engine）的 @kit/brand 打包咕噜 Game 开场动画的画法，生成 assets/gulu-splash.js。
# 官网和所有游戏用的是同一份代码：引擎里的开场改了，重新跑这个脚本即可。
# 用法：scripts/build-gulu-splash.sh ../pebble-engine
set -euo pipefail
ENGINE="$(cd "${1:?用法：scripts/build-gulu-splash.sh <pebble-engine 路径>}" && pwd)"
SITE="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ENGINE/packages/brand/src/splash.ts"
VERSION="$(node -p "require('$ENGINE/package.json').version")"
COMMIT="$(git -C "$ENGINE" rev-parse --short HEAD)"
OUT="$SITE/assets/gulu-splash.js"
# 只取画法（drawGuluSplash / guluPoseAt），音效没用到，会被摇树去掉。
echo "export { drawGuluSplash, guluPoseAt, GULU_SPLASH_DURATION, GULU_COLORS } from '$SRC';" |
  npx --yes esbuild@0.24 --bundle --format=iife --global-name=GuluBrand --minify --target=es2018 \
    --loader=ts --log-level=warning > "$OUT.tmp"
{ echo "/* 咕噜 Game 开场动画，由 scripts/build-gulu-splash.sh 从 pebble-engine v$VERSION ($COMMIT) 的 @kit/brand 生成，不要手改。 */"; cat "$OUT.tmp"; } > "$OUT"
rm "$OUT.tmp"
echo "wrote $OUT ($(wc -c < "$OUT") bytes)"
