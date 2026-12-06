# Builds wordmark lockups as outlined paths (Fira Sans Bold, OFL) next to the B symbol.
import re, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONT = TTFont('/usr/share/fonts/TTF/FiraSans-Bold.ttf')
GS, CMAP, UPM = FONT.getGlyphSet(), FONT.getBestCmap(), FONT['head'].unitsPerEm
SYMBOL = re.search(r'<svg[^>]*>(.*)</svg>', open('kit/flmhy-symbol.svg').read(), re.S).group(1)

def text_path(s, x, y, size, track=0):
    """Return (path d, advance width) for s with baseline at y."""
    pen = SVGPathPen(GS); k = size / UPM; cx = x
    for ch in s:
        g = CMAP[ord(ch)]
        GS[g].draw(TransformPen(pen, (k, 0, 0, -k, cx, y)))
        cx += GS[g].width * k + track
    return pen.getCommands(), cx - x - track

def lockup(name, horizontal):
    if horizontal:   # symbol 256 tall, two lines to the right
        d1, w1 = text_path('Free Local Media', 300, 118, 92, -1)
        d2, w2 = text_path('Heck Yeah!', 300, 222, 92, -1)
        W = 300 + max(w1, w2) + 12; H = 256; sym = ''
    else:            # symbol on top, centred lines below
        _, w1 = text_path('Free Local Media', 0, 0, 72); _, w2 = text_path('Heck Yeah!', 0, 0, 72)
        W = max(w1, w2, 256) + 24
        d1, _ = text_path('Free Local Media', (W - w1) / 2, 340, 72)
        d2, _ = text_path('Heck Yeah!', (W - w2) / 2, 426, 72)
        H = 450; sym = f' transform="translate({(W-256)/2:.1f} 0)"'
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H}">'
           f'<g{sym}>{SYMBOL}</g><path d="{d1}"/><path d="{d2}"/></svg>')
    open(f'kit/{name}.svg', 'w').write(svg)

lockup('flmhy-horizontal', True)
lockup('flmhy-stacked', False)
assert '<text' not in open('kit/flmhy-horizontal.svg').read()
print('ok')
