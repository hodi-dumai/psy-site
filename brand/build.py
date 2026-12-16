#!/usr/bin/env python3
"""Generate every brand asset (SVG masters, PNG exports, favicons) from code.

Usage:
    pip install fonttools cairosvg pillow
    python3 brand/build.py path/to/NotoSans[wdth,wght].ttf

The font is Noto Sans (the Cyrillic face of the site's headings), instanced at
wght=600, wdth=100. Letters are converted to outlines, so no SVG here depends on
an installed font. Outputs: brand/svg, brand/png, public/ and src/assets/.
"""
import io
import math
import sys
from pathlib import Path

import cairosvg
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / "brand"

# Palette (same values as design/tokens.json).
BG = "#F6F4E1"       # cream background
SURFACE = "#DFDAC3"  # beige
ACCENT = "#BE3519"   # red
DARK = "#522A25"     # brown
ROAD = "#E2583B"     # lighter red, used on the brown tile

# Icon parameters chosen on 2026-12-16 (64x64 grid).
DOT_GAP = 13.5  # distance between the two dots of each half
DOT_R = 6.0     # dot radius; the solid road is 2 * DOT_R wide

# ---------------------------------------------------------------- icon


def mark(road, dots, scale):
    """The crossroads X centred in a 64x64 box: a solid road and a road of steps."""
    x1, y1, x2, y2 = 50, 12, 14, 52
    k = DOT_GAP / math.hypot(x2 - x1, y2 - y1)
    circles = "".join(
        f'<circle cx="{x1 + (x2 - x1) * t:.2f}" cy="{y1 + (y2 - y1) * t:.2f}" r="{DOT_R:g}" fill="{dots}"/>'
        for t in (0, k, 1 - k, 1)
    )
    return (
        f'<g transform="translate(32 32) scale({scale}) translate(-32 -32)">{circles}'
        f'<path d="M14,12 L50,52" stroke="{road}" stroke-width="{DOT_R * 2:g}" stroke-linecap="round"/></g>'
    )


def svg(view, body, w=None, h=None):
    size = f' width="{w}" height="{h}"' if w else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}"{size}>{body}</svg>\n'


ICONS = {
    # Rounded tile: favicon, app icon.
    "icon": svg("0 0 64 64", f'<rect width="64" height="64" rx="16" fill="{DARK}"/>' + mark(ROAD, BG, 0.7)),
    # Full-bleed square, mark sized to survive a circle crop: avatars (Telegram, WhatsApp, Instagram).
    "icon-square": svg("0 0 64 64", f'<rect width="64" height="64" fill="{DARK}"/>' + mark(ROAD, BG, 0.62)),
    # Already round.
    "icon-circle": svg("0 0 64 64", f'<circle cx="32" cy="32" r="32" fill="{DARK}"/>' + mark(ROAD, BG, 0.62)),
    # Mark alone, transparent background.
    "mark": svg("0 0 64 64", mark(ACCENT, DARK, 0.9)),
    "mark-on-dark": svg("0 0 64 64", mark(ROAD, BG, 0.9)),
}

# ---------------------------------------------------------------- wordmark


def load_font(path):
    font = TTFont(path)
    return instantiateVariableFont(font, {"wght": 600, "wdth": 100})


def outline(font, text, x, baseline, size):
    """Return (svg path data, advance width) for text set at x/baseline in px."""
    cmap, gs, hmtx = font.getBestCmap(), font.getGlyphSet(), font["hmtx"]
    s = size / font["head"].unitsPerEm
    pen = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    cur = 0.0
    for ch in text:
        name = cmap[ord(ch)]
        gs[name].draw(TransformPen(pen, (s, 0, 0, -s, x + cur * s, baseline)))
        cur += hmtx[name][0]
    return pen.getCommands(), cur * s


def dotted_corner(x0, y, x1, y_end, radius, step):
    """Points spaced `step` apart along: right from (x0,y) to x1-radius, a quarter turn, down to y_end."""
    seg_h = x1 - radius - x0
    seg_a = math.pi * radius / 2
    seg_v = y_end - (y + radius)
    total = seg_h + seg_a + seg_v
    n = max(1, round(total / step))
    pts = []
    for i in range(n + 1):
        d = total * i / n
        if d <= seg_h:
            pts.append((x0 + d, y))
        elif d <= seg_h + seg_a:
            a = (d - seg_h) / radius
            pts.append((x1 - radius + radius * math.sin(a), y + radius - radius * math.cos(a)))
        else:
            pts.append((x1, y + radius + d - seg_h - seg_a))
    return pts


def wordmark(font, top, bottom, path):
    """Two lines ("ходи" / "думай") and a dotted path that steps down to a full stop."""
    S = 100.0               # font size in px
    b1, b2 = 100.0, 222.0   # baselines
    xh = 0.536 * S          # Noto Sans x-height
    d1, w1 = outline(font, "ходи", 0, b1, S)
    d2, w2 = outline(font, "думай", 0, b2, S)
    xr = max(w1, w2) + 0.40 * S          # x of the descending part of the path
    y0 = b1 - xh / 2                     # path height: middle of the x-height
    end = (xr, b2 - xh / 2)              # the full stop
    pts = dotted_corner(w1 + 0.16 * S, y0, xr, end[1] - 0.30 * S, 0.45 * S, 0.21 * S)
    small = 0.048 * S
    dots = "".join(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{small:.2f}"/>' for x, y in pts)
    body = (
        f'<path fill="{top}" d="{d1}"/><path fill="{bottom}" d="{d2}"/>'
        f'<g fill="{path}">{dots}<circle cx="{end[0]:.2f}" cy="{end[1]:.2f}" r="{0.12 * S:.2f}"/></g>'
    )
    # Tight box: letters start at x~0, top of "х" ~ b1-xh, descender of "у"/"д" ~ b2+0.24S.
    pad = 8
    x_min, y_min = -pad, b1 - xh - pad - 2
    width = end[0] + 0.12 * S + pad - x_min
    height = b2 + 0.27 * S + pad - y_min
    return f"{x_min:.0f} {y_min:.0f} {width:.0f} {height:.0f}", body


# ---------------------------------------------------------------- output


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)


def png(svg_text, path, width, height=None):
    path.parent.mkdir(parents=True, exist_ok=True)
    cairosvg.svg2png(bytestring=svg_text.encode(), write_to=str(path), output_width=width, output_height=height)


def on_canvas(inner_view, inner_body, w, h, bg, box_w):
    """Place an SVG (viewBox + body) centred on a w x h canvas, box_w px wide."""
    vx, vy, vw, vh = map(float, inner_view.split())
    s = box_w / vw
    tx, ty = (w - vw * s) / 2 - vx * s, (h - vh * s) / 2 - vy * s
    fill = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return svg(f"0 0 {w} {h}", f'{fill}<g transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})">{inner_body}</g>', w, h)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    font = load_font(sys.argv[1])

    words = {
        "wordmark": (ACCENT, DARK, ACCENT),
        "wordmark-on-dark": (BG, SURFACE, BG),
        "wordmark-brown": (DARK, DARK, DARK),
        "wordmark-cream": (BG, BG, BG),
    }
    built = {}
    for name, colors in words.items():
        view, body = wordmark(font, *colors)
        built[name] = (view, body)
        write(BRAND / "svg" / f"{name}.svg", svg(view, body))
    for name, text in ICONS.items():
        write(BRAND / "svg" / f"{name}.svg", text)

    # PNG exports for chats, documents and social profiles.
    out = BRAND / "png"
    png(ICONS["icon-square"], out / "avatar-1024.png", 1024)
    png(ICONS["icon"], out / "icon-1024.png", 1024)
    png(ICONS["icon-circle"], out / "icon-circle-1024.png", 1024)
    png(ICONS["mark"], out / "mark-1024.png", 1024)
    for name in words:
        png(svg(*built[name]), out / f"{name}-1200.png", 1200)
    og = on_canvas(*built["wordmark"], 1200, 630, BG, 560)
    png(og, out / "og-image.png", 1200, 630)
    cover = on_canvas(*built["wordmark-on-dark"], 1600, 900, DARK, 760)
    png(cover, out / "cover-dark-1600x900.png", 1600, 900)

    # Site files.
    pub = ROOT / "public"
    write(pub / "favicon.svg", ICONS["icon"])
    png(ICONS["icon-square"], pub / "apple-touch-icon.png", 180)  # iOS rounds the corners itself
    png(ICONS["icon"], pub / "icon-192.png", 192)
    png(ICONS["icon"], pub / "icon-512.png", 512)
    png(og, pub / "og-image.png", 1200, 630)
    frames = [Image.open(io.BytesIO(cairosvg.svg2png(bytestring=ICONS["icon"].encode(), output_width=s))) for s in (48, 32, 16)]
    frames[0].save(pub / "favicon.ico", sizes=[(48, 48), (32, 32), (16, 16)], append_images=frames[1:])
    write(ROOT / "src" / "assets" / "wordmark.svg", svg(*built["wordmark"]))
    write(ROOT / "src" / "assets" / "wordmark-on-dark.svg", svg(*built["wordmark-on-dark"]))


if __name__ == "__main__":
    main()
