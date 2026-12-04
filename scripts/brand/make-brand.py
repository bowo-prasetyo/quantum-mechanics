#!/usr/bin/env python3
"""Generate Quantica's logo, symbol and favicon as SVG.

Usage, from the repository root:

    pip install fonttools
    python3 scripts/brand/make-brand.py
    node scripts/brand/make-png.mjs

The wordmark is Inter Display SemiBold (SIL Open Font License), converted to
outlines so every file looks the same on every device. The font is read from
/usr/share/fonts/opentype/inter, or from the folder in INTER_DIR.

The symbol is a Q drawn as a detector screen seen face-on. Inside it, single
detections build an interference pattern; one amber point marks the latest
detection, the family's shared "thing to watch". The detections are sampled
from a two-slit intensity with a fixed seed, as the app's own runs are, so the
files are the same every time they are generated.
"""
import math
import os

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.getcwd()
PUBLIC = os.path.join(ROOT, 'public')
BRAND = os.path.join(ROOT, 'docs', 'brand')
INTER = os.path.join(os.environ.get('INTER_DIR', '/usr/share/fonts/opentype/inter'), 'InterDisplay-SemiBold.otf')

# The palette. docs/brand/BRAND_IDENTITY.md and src/styles/main.css use the same
# values, and src/brand.test.ts checks that they agree.
DEEP_INDIGO = '#24204F'   # foundation: the symbol's tile, the wordmark on light, primary buttons
INDIGO = '#3F3FA3'        # links and accents on light backgrounds
VIOLET = '#6B3FA0'        # restrained secondary: postulates, secondary emphasis
LAVENDER = '#B4B6FF'      # the screen and its fringes; accents on dark backgrounds
MIST = '#EEEEFF'          # the wordmark on dark backgrounds
DETECTION_AMBER = '#FFC44D'  # one detection: the thing to watch. Keep it rare

TAGLINE = 'Explore the quantum world through experiments.'


def mulberry32(seed):
    """The same small generator family the app uses for seeded runs."""
    state = seed & 0xFFFFFFFF

    def next_value():
        nonlocal state
        state = (state + 0x6D2B79F5) & 0xFFFFFFFF
        t = state
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    return next_value


def detections(count, radius, fringe, seed=1801):
    """Points inside a circle, with x drawn from cos²(πx/fringe) under a soft envelope."""
    rand = mulberry32(seed)
    points = []
    while len(points) < count:
        x = (rand() * 2 - 1) * radius
        y = (rand() * 2 - 1) * radius
        if x * x + y * y > radius * radius:
            continue
        envelope = math.exp(-(x / (radius * 0.95)) ** 2)
        # cos² sharpened to cos⁶ so that a few dozen dots still show the fringes
        intensity = math.cos(math.pi * x / fringe) ** 6 * envelope
        if rand() < intensity:
            points.append((x, y, intensity))
    return points


def fmt(value):
    return f'{value:.2f}'.rstrip('0').rstrip('.')


# ---------- the symbol ----------
# A 64 × 64 tile. The ring is the screen; a short stroke crossing its lower
# right makes it a Q (crossing the ring, not hanging from it, so it does not
# read as a magnifying glass). Ring centre (30, 29.5), radius 18.
CX, CY, R, STROKE = 30.0, 29.5, 18.0, 5.0
TAIL = ((38.6, 39.6), (48.6, 49.6))
AMBER_AT = (CX, CY + 5.0)  # on the central bright fringe


def symbol(uid, detailed=True):
    tile = f'<rect width="64" height="64" rx="15" fill="{DEEP_INDIGO}"/>'
    ring = (f'<circle cx="{fmt(CX)}" cy="{fmt(CY)}" r="{fmt(R)}" fill="none" stroke="{LAVENDER}" stroke-width="{fmt(STROKE)}"/>'
            f'<path d="M{fmt(TAIL[0][0])} {fmt(TAIL[0][1])}L{fmt(TAIL[1][0])} {fmt(TAIL[1][1])}" stroke="{LAVENDER}" stroke-width="{fmt(STROKE)}" stroke-linecap="round"/>')
    if detailed:
        inner = R - STROKE / 2 - 1.4
        dots = []
        for x, y, intensity in detections(90, inner - 0.9, 6.4):
            px, py = CX + x, CY + y
            if math.hypot(px - AMBER_AT[0], py - AMBER_AT[1]) < 4.4:
                continue  # leave the amber point a clear space
            if px + py > TAIL[0][0] + TAIL[0][1] - 4:
                continue  # and keep the tail clean where it enters the screen
            opacity = 0.5 + 0.5 * intensity
            dots.append(f'<circle cx="{fmt(px)}" cy="{fmt(py)}" r=".85" fill="{LAVENDER}" fill-opacity="{fmt(opacity)}"/>')
        pattern = ''.join(dots)
        amber = f'<circle cx="{fmt(AMBER_AT[0])}" cy="{fmt(AMBER_AT[1])}" r="3.1" fill="{DETECTION_AMBER}"/>'
    else:
        # Favicon: the fringes as three bars, readable at 16 px.
        pattern = (f'<path d="M{fmt(CX)} 20V30" stroke="{LAVENDER}" stroke-width="2.8" stroke-linecap="round"/>'
                   f'<path d="M{fmt(CX - 7)} 24V35M{fmt(CX + 7)} 24V33" stroke="{LAVENDER}" stroke-opacity=".6" stroke-width="2.8" stroke-linecap="round"/>')
        amber = f'<circle cx="{fmt(CX)}" cy="{fmt(CY + 6)}" r="4.4" fill="{DETECTION_AMBER}" stroke="{DEEP_INDIGO}" stroke-width="1.6"/>'
    return tile + ring + pattern + amber


def svg(width, height, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {fmt(width)} {fmt(height)}" '
            f'width="{fmt(width)}" height="{fmt(height)}" role="img" aria-label="{title}">'
            f'<title>{title}</title>{body}</svg>\n')


# ---------- the wordmark ----------
def text_path(text, size, x0, baseline, tracking=0.0):
    font = TTFont(INTER)
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    scale = size / font['head'].unitsPerEm
    pen = SVGPathPen(glyphs)
    advance = 0.0
    for char in text:
        name = cmap[ord(char)]
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x0 + advance * scale, baseline)))
        advance += glyphs[name].width + tracking * font['head'].unitsPerEm
    return pen.getCommands(), advance * scale


def horizontal(ink):
    word, word_w = text_path('Quantica', 38, 80, 45, tracking=-0.01)
    width = 80 + word_w + 4
    body = symbol('h') + f'<path d="{word}" fill="{ink}"/>'
    return svg(width, 64, body, 'Quantica')


def stacked(ink):
    word, word_w = text_path('Quantica', 34, 0, 0, tracking=-0.01)
    width = max(word_w, 96) + 8
    sx = (width - 96) / 2
    tx = (width - word_w) / 2
    body = (f'<g transform="translate({fmt(sx)} 0) scale(1.5)">{symbol("s")}</g>'
            f'<path transform="translate({fmt(tx)} 138)" d="{word}" fill="{ink}"/>')
    return svg(width, 150, body, 'Quantica')


def social_preview():
    # 1280 × 640: the symbol, the wordmark and the tagline on Deep Indigo, over a
    # faint field of detections that build fringes across the whole card.
    field = []
    rand = mulberry32(2026)
    while len(field) < 900:
        x, y = rand() * 1280, rand() * 640
        intensity = math.cos(math.pi * (x - 640) / 96) ** 2 * math.exp(-((x - 640) / 620) ** 2)
        if rand() < intensity:
            field.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.4" fill="{LAVENDER}" fill-opacity="{0.06 + 0.22 * intensity:.3f}"/>')
    word, word_w = text_path('Quantica', 120, 0, 0, tracking=-0.01)
    tag, tag_w = text_path(TAGLINE, 34, 0, 0)
    group_w = 200 + 24 + word_w
    gx = (1280 - group_w) / 2
    body = (f'<rect width="1280" height="640" fill="{DEEP_INDIGO}"/>{"".join(field)}'
            f'<g transform="translate({fmt(gx)} 196) scale(3.125)">{symbol("p")}</g>'
            f'<path transform="translate({fmt(gx + 224)} 340)" d="{word}" fill="{MIST}"/>'
            f'<path transform="translate({fmt((1280 - tag_w) / 2)} 500)" d="{tag}" fill="{LAVENDER}"/>')
    return svg(1280, 640, body, 'Quantica: ' + TAGLINE)


def write(path, text):
    with open(path, 'w', encoding='utf-8') as handle:
        handle.write(text)


os.makedirs(BRAND, exist_ok=True)
write(os.path.join(PUBLIC, 'favicon.svg'), svg(64, 64, symbol('f', detailed=False), 'Quantica'))
write(os.path.join(PUBLIC, 'quantica-mark.svg'), svg(64, 64, symbol('m'), 'Quantica'))
write(os.path.join(PUBLIC, 'quantica-logo.svg'), horizontal(DEEP_INDIGO))
write(os.path.join(BRAND, 'quantica-logo-on-light.svg'), horizontal(DEEP_INDIGO))
write(os.path.join(BRAND, 'quantica-logo-on-dark.svg'), horizontal(MIST))
write(os.path.join(BRAND, 'quantica-stacked-on-light.svg'), stacked(DEEP_INDIGO))
write(os.path.join(BRAND, 'quantica-stacked-on-dark.svg'), stacked(MIST))
write(os.path.join(BRAND, 'social-preview.svg'), social_preview())
print('Wrote the favicon, symbol, logos and social preview.')
