#!/usr/bin/env python3
"""
Generate 1200x630 social/Discover cards for every Tools Maya page.

Google Discover wants a large image (>=1200px wide) on every article, and
Open Graph / Twitter previews look broken without one. This script renders
branded PNG cards from the catalogue and the blog HTML, so no external
service or upload is ever involved.

Run:  python3 scripts/make_og_images.py
Out:  assets/og/*.png
"""
import html
import json
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og"
OUT.mkdir(parents=True, exist_ok=True)

W, H = 1200, 630
FONT_DIR = Path("/system/fonts")
BOLD = FONT_DIR / "SourceSansPro-Bold.ttf"
SEMI = FONT_DIR / "SourceSansPro-SemiBold.ttf"
REG = FONT_DIR / "SourceSansPro-Regular.ttf"

ACCENTS = {
    "Developer & Security": "#34d399",
    "US Converters": "#38bdf8",
    "Image & Media": "#c084fc",
    "Privacy & PDF": "#fbbf24",
    "US Finance & Tax": "#2dd4bf",
    "Students & Education": "#a78bfa",
    "Social Media & Creators": "#fb7185",
    "Freelancers & Agencies": "#22c55e",
    "Accounting & Bookkeeping": "#38bdf8",
    "Invoice & Billing": "#fbbf24",
    "HR & Payroll": "#a78bfa",
    "Real Estate & Property": "#22d3ee",
    "Home & Interior": "#a3e635",
    "Construction & Renovation": "#fb923c",
    "Tools Maya": "#818cf8",
}

BASE_TOP = (10, 16, 30)
BASE_BOTTOM = (17, 28, 51)


def hex_to_rgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def font(path, size):
    return ImageFont.truetype(str(path), size)


def background(accent):
    img = Image.new("RGB", (W, H), BASE_TOP)
    draw = ImageDraw.Draw(img)
    for y in range(H):
        t = y / (H - 1)
        color = tuple(
            int(BASE_TOP[i] + (BASE_BOTTOM[i] - BASE_TOP[i]) * t) for i in range(3)
        )
        draw.line([(0, y), (W, y)], fill=color)

    # soft accent glow behind the top-right corner
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    rgb = hex_to_rgb(accent)
    gd.ellipse([W - 520, -300, W + 220, 430], fill=rgb + (70,))
    gd.ellipse([W - 300, -120, W + 60, 230], fill=rgb + (55,))
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    img = Image.alpha_composite(img.convert("RGBA"), glow)

    # faint grid for texture
    grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gr = ImageDraw.Draw(grid)
    for x in range(0, W, 60):
        gr.line([(x, 0), (x, H)], fill=(255, 255, 255, 8))
    for y in range(0, H, 60):
        gr.line([(0, y), (W, y)], fill=(255, 255, 255, 8))
    img = Image.alpha_composite(img, grid)

    # concentric rounded squares motif
    motif = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    md = ImageDraw.Draw(motif)
    for i, size in enumerate((300, 220, 140)):
        x0 = W - 130 - size
        y0 = H - 120 - size
        md.rounded_rectangle(
            [x0, y0, x0 + size, y0 + size],
            radius=34,
            outline=rgb + (34 - i * 6,),
            width=2,
        )
    img = Image.alpha_composite(img, motif)
    return img


def wrap(draw, text, fnt, max_width, max_lines):
    words = text.split()
    lines, current = [], ""
    for word in words:
        probe = f"{current} {word}".strip()
        if draw.textlength(probe, font=fnt) <= max_width:
            current = probe
        else:
            if current:
                lines.append(current)
            current = word
            if len(lines) == max_lines:
                break
    if current and len(lines) < max_lines:
        lines.append(current)
    if len(lines) == max_lines:
        joined = " ".join(lines)
        if len(joined) < len(text):
            while lines and draw.textlength(lines[-1] + "…", font=fnt) > max_width:
                lines[-1] = lines[-1][: -2].rstrip()
            lines[-1] = lines[-1].rstrip(" ,.;:") + "…"
    return lines


LOGO_PATH = ROOT / "Logo" / "logo.png"


def load_logo_tile(tile):
    """Load the real Maya logo and resize it to a square tile."""
    try:
        logo = Image.open(LOGO_PATH).convert("RGBA")
        logo = logo.resize((tile, tile), Image.LANCZOS)
        return logo
    except Exception:
        return None


def render(path, title, category, kicker):
    accent = ACCENTS.get(category, ACCENTS["Tools Maya"])
    rgb = hex_to_rgb(accent)
    img = background(accent)
    draw = ImageDraw.Draw(img)

    pad = 72

    # brand row: real logo tile + wordmark
    tile = 46
    draw.rounded_rectangle([pad, pad, pad + tile, pad + tile], radius=12, fill=rgb)
    logo_tile = load_logo_tile(tile)
    if logo_tile is not None:
        img.paste(logo_tile, (pad, pad), logo_tile)
    else:
        kfont = font(BOLD, 34)
        kw = draw.textlength("K", font=kfont)
        draw.text((pad + (tile - kw) / 2, pad + 2), "K", font=kfont, fill="#0a1020")
    brand_font = font(SEMI, 27)
    draw.text((pad + tile + 14, pad + 8), "Tools Maya", font=brand_font, fill="#e2e8f5")

    # kicker chip
    chip_font = font(SEMI, 22)
    chip_text = kicker.upper()
    chip_w = draw.textlength(chip_text, font=chip_font)
    chip_y = pad + 92
    draw.rounded_rectangle(
        [pad, chip_y, pad + chip_w + 34, chip_y + 40], radius=20, fill=rgb + (0,)
    )
    draw.rounded_rectangle(
        [pad, chip_y, pad + chip_w + 34, chip_y + 40],
        radius=20,
        outline=rgb,
        width=2,
        fill=(int(rgb[0] * 0.18), int(rgb[1] * 0.18), int(rgb[2] * 0.18)),
    )
    draw.text((pad + 17, chip_y + 7), chip_text, font=chip_font, fill=accent)

    # title
    title_font = font(BOLD, 62)
    max_text_w = W - pad * 2 - 120
    lines = wrap(draw, title, title_font, max_text_w, 3)
    line_h = 74
    start_y = chip_y + 66
    for i, line in enumerate(lines):
        draw.text((pad, start_y + i * line_h), line, font=title_font, fill="#f8fafc")

    # divider + footer
    footer_y = H - pad - 26
    draw.line([(pad, footer_y - 34), (pad + 96, footer_y - 34)], fill=rgb, width=4)

    small = font(REG, 24)
    draw.text(
        (pad, footer_y),
        "toolsmaya.com",
        font=font(SEMI, 24),
        fill="#cbd5e1",
    )
    tagline = "100% local  ·  no uploads  ·  free"
    tw = draw.textlength(tagline, font=small)
    draw.text((W - pad - tw, footer_y), tagline, font=small, fill="#8fa3bf")

    img.convert("RGB").save(path, "PNG", optimize=True)
    print(f"wrote {path.relative_to(ROOT)}")


def clean(value):
    value = html.unescape(value or "")
    value = re.sub(r"\s+", " ", value)
    return value.strip()


def make_logo():
    """600x600 publisher logo (Google requires a raster logo for Discover)."""
    size = 600
    try:
        logo = Image.open(LOGO_PATH).convert("RGBA")
        logo = logo.resize((size, size), Image.LANCZOS)
        logo.save(OUT / "logo.png", "PNG", optimize=True)
    except Exception:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        draw.rounded_rectangle([0, 0, size, size], radius=132, fill=(79, 70, 229, 255))
        draw.rounded_rectangle(
            [18, 18, size - 18, size - 18],
            radius=116,
            outline=(255, 255, 255, 60),
            width=4,
        )
        kfont = font(BOLD, 380)
        kw = draw.textlength("K", font=kfont)
        bbox = draw.textbbox((0, 0), "K", font=kfont)
        kh = bbox[3] - bbox[1]
        draw.text(
            ((size - kw) / 2, (size - kh) / 2 - bbox[1] - 10),
            "K",
            font=kfont,
            fill="#ffffff",
        )
        img.save(OUT / "logo.png", "PNG", optimize=True)
    print("wrote assets/og/logo.png")


def main():
    catalog = json.loads((ROOT / "tools_catalog.json").read_text(encoding="utf-8"))
    tools = {t["slug"]: t for t in catalog["tools"] if t["status"] == "live"}

    render(
        OUT / "home.png",
        "1000+ free tools that never upload your files",
        "Tools Maya",
        "100% local utilities",
    )
    render(
        OUT / "blog.png",
        "Guides for every Tools Maya utility",
        "Tools Maya",
        "Tools Maya blog",
    )

    for slug, tool in tools.items():
        render(
            OUT / f"tool-{slug}.png",
            tool["name"],
            tool["category"],
            tool["category"],
        )

    for blog in sorted((ROOT / "blog").glob("*.html")):
        if blog.name == "index.html":
            continue
        source = blog.read_text(encoding="utf-8")
        title_match = re.search(r"<title>(.*?)</title>", source, re.S)
        h1_match = re.search(r"<h1[^>]*>(.*?)</h1>", source, re.S)
        cat_match = re.search(r'class="badge-local">(.*?)</span>', source, re.S)
        title = clean(re.sub(r"<[^>]+>", "", (h1_match.group(1) if h1_match else title_match.group(1))))
        # keep cards readable: drop the trailing " - ..." tail after a colon
        title = re.sub(r":\s.*$", "", title).strip() or title
        render(
            OUT / f"{blog.stem}.png",
            title,
            clean(cat_match.group(1)) if cat_match else "Tools Maya",
            "Free guide",
        )

    make_logo()


if __name__ == "__main__":
    main()
