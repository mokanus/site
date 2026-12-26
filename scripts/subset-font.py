#!/usr/bin/env python3
"""重新裁剪标题汉字字体 assets/fonts/noto-sans-sc-heavy.woff2。

收集全站页面里用标题字体（Gulu Display）显示的汉字：h1–h4、<b>、kick / pill / en / p-tag 等，
再加上小恐龙气泡里说的话和字体里原有的字，从 @fontsource/noto-sans-sc 的 800 字重分片里取出来合并成一个 woff2。
用法：
  (cd /tmp/fnt && npm i @fontsource/noto-sans-sc@5) && pip install fonttools brotli
  python3 scripts/subset-font.py /tmp/fnt/node_modules/@fontsource/noto-sans-sc/files
"""
import glob, os, re, sys
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets/fonts/noto-sans-sc-heavy.woff2')
SAYS = '咕噜！嗷呜咕噜咕噜再戳一下嘿戳戳它'  # assets/v3/site.js、mascot.js 里画在画布上的字

def display_text(html):
    pats = [r'<h[1-4][^>]*>(.*?)</h[1-4]>', r'<b>(.*?)</b>', r'class="(?:kick|en|p-tag|pill[^"]*|hero-hint)"[^>]*>(.*?)<',
            r'<a class="brand"[^>]*>.*?<span>(.*?)</span>', r'<span class="l">(.*?)</span>']
    out = ''
    for p in pats:
        out += ''.join(re.findall(p, html, re.S))
    return out

def main(src):
    chars = set(SAYS)
    for f in glob.glob(os.path.join(ROOT, '**/*.html'), recursive=True):
        if '/node_modules/' in f or '/gulu-cheer/' in f:
            continue
        chars |= set(display_text(open(f, encoding='utf-8').read()))
    old = TTFont(OUT)
    chars |= {chr(c) for c in old.getBestCmap()}
    need = {ord(c) for c in chars if ord(c) >= 0x2E80}
    parts = []
    for f in sorted(glob.glob(os.path.join(src, 'noto-sans-sc-*-800-normal.woff2'))):
        font = TTFont(f)
        hit = need & set(font.getBestCmap())
        if not hit:
            continue
        opts = subset.Options(); opts.flavor = None; opts.layout_features = ['*']; opts.name_IDs = ['*']; opts.notdef_outline = True
        sub = subset.Subsetter(opts); sub.populate(unicodes=hit); sub.subset(font)
        tmp = f'/tmp/_slice_{len(parts)}.ttf'; font.flavor = None; font.save(tmp); parts.append(tmp)
        need -= hit
    merged = Merger().merge(parts)
    merged.flavor = 'woff2'
    merged.save(OUT)
    print(f'{OUT}: {len(merged.getBestCmap())} 字, {os.path.getsize(OUT)//1024} KB；缺 {len(need)} 字: {"".join(map(chr, sorted(need)))[:80]}')

if __name__ == '__main__':
    main(sys.argv[1])
