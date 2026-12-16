"""Generate deterministic monochrome Pipiu brand icons, favicons, and 1200x630 social images."""

from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[3]
BRAND_DIR = ROOT / "brand"
GEIST_FONT = ROOT / "docs" / "components" / "fonts" / "Geist.woff2"
MONO_FONT = ROOT / "docs" / "components" / "fonts" / "IBMPlexMono.woff2"
WAVEFORMS_JSON = ROOT / "apps" / "web" / "lib" / "waveforms.json"

INK = (15, 15, 15, 255)          # #0F0F0F
SECONDARY = (82, 82, 82, 255)    # #525252
MUTED = (102, 102, 102, 255)     # #666666
HAIRLINE = (234, 234, 234, 255)  # #EAEAEA
SOFT_SURFACE = (250, 250, 250, 255)  # #FAFAFA
MID_STROKE = (217, 217, 217, 255)    # #D9D9D9
WHITE = (255, 255, 255, 255)     # #FFFFFF
TRANSPARENT = (255, 255, 255, 0)


def load_geist(size: int, weight: int) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(GEIST_FONT), size)
    font.set_variation_by_axes([weight])
    return font


def draw_pipiu_mark(
    draw: ImageDraw.ImageDraw,
    x: float,
    y: float,
    size: float,
    bg_color: tuple[int, int, int, int] = INK,
    fg_color: tuple[int, int, int, int] = WHITE,
) -> None:
    """Draw the exact 24x24 Pipiu sound mark scaled cleanly to (x, y, size)."""
    s = size / 24.0
    draw.rounded_rectangle(
        [x, y, x + 24 * s, y + 24 * s],
        radius=7 * s,
        fill=bg_color,
    )
    # Left bar: x=6.25, y=10, w=2.5, h=6.5, r=1.25
    draw.rounded_rectangle(
        [x + 6.25 * s, y + 10 * s, x + 8.75 * s, y + 16.5 * s],
        radius=1.25 * s,
        fill=fg_color,
    )
    # Center bar: x=10.75, y=6.75, w=2.5, h=10.5, r=1.25
    draw.rounded_rectangle(
        [x + 10.75 * s, y + 6.75 * s, x + 13.25 * s, y + 17.25 * s],
        radius=1.25 * s,
        fill=fg_color,
    )
    # Right bar: x=15.25, y=11, w=2.5, h=5.5, r=1.25
    draw.rounded_rectangle(
        [x + 15.25 * s, y + 11 * s, x + 17.75 * s, y + 16.5 * s],
        radius=1.25 * s,
        fill=fg_color,
    )
    # Right dot: cx=16.5, cy=8.25, r=1.25
    draw.ellipse(
        [x + 15.25 * s, y + 7.0 * s, x + 17.75 * s, y + 9.5 * s],
        fill=fg_color,
    )


def render_icon(
    target_size: int,
    *,
    background: tuple[int, int, int, int] = TRANSPARENT,
    padding_ratio: float = 0.0,
) -> Image.Image:
    scale = 4
    canvas_size = target_size * scale
    img = Image.new("RGBA", (canvas_size, canvas_size), background)
    draw = ImageDraw.Draw(img)
    pad = canvas_size * padding_ratio
    draw_pipiu_mark(draw, pad, pad, canvas_size - 2 * pad)
    return img.resize((target_size, target_size), Image.Resampling.LANCZOS)


def render_social_card(
    filename: str,
    *,
    eyebrow: str,
    headline: str,
    subline: str,
    footer_meta: str,
    bars: list[int],
) -> None:
    scale = 2
    width, height = 1200, 630
    w, h = width * scale, height * scale
    img = Image.new("RGBA", (w, h), WHITE)
    draw = ImageDraw.Draw(img)

    # Subtle monochrome outer card surface
    margin = 36 * scale
    draw.rounded_rectangle(
        [margin, margin, w - margin, h - margin],
        radius=28 * scale,
        fill=WHITE,
        outline=HAIRLINE,
        width=2 * scale,
    )

    pad_x = 96 * scale
    top_y = 92 * scale

    # Top-left Pipiu lockup (approved sound mark + Geist Semibold wordmark)
    mark_size = 44 * scale
    draw_pipiu_mark(draw, pad_x, top_y, mark_size)
    brand_font = load_geist(32 * scale, 600)
    draw.text(
        (pad_x + mark_size + 16 * scale, top_y + 5 * scale),
        "Pipiu",
        font=brand_font,
        fill=INK,
    )

    # Top-right subtle badge
    if eyebrow:
        badge_font = load_geist(20 * scale, 500)
        bbox = draw.textbbox((0, 0), eyebrow, font=badge_font)
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        bx2 = w - pad_x
        bx1 = bx2 - tw - 36 * scale
        by1 = top_y + 4 * scale
        by2 = by1 + th + 20 * scale
        draw.rounded_rectangle(
            [bx1, by1, bx2, by2],
            radius=999 * scale,
            fill=SOFT_SURFACE,
            outline=HAIRLINE,
            width=1 * scale,
        )
        draw.text(
            (bx1 + 18 * scale, by1 + 7 * scale),
            eyebrow,
            font=badge_font,
            fill=MUTED,
        )

    # Right-side original minimalist waveform & spatial acoustic arcs
    art_cx = int(895 * scale)
    art_cy = int(315 * scale)
    art_size = 360 * scale
    art_x1 = art_cx - art_size // 2
    art_y1 = art_cy - art_size // 2
    art_x2 = art_cx + art_size // 2
    art_y2 = art_cy + art_size // 2

    draw.rounded_rectangle(
        [art_x1, art_y1, art_x2, art_y2],
        radius=28 * scale,
        fill=SOFT_SURFACE,
        outline=HAIRLINE,
        width=2 * scale,
    )

    # Subtle spatial positioning rings
    for radius, stroke_color in [
        (146 * scale, (238, 238, 238, 255)),
        (106 * scale, (226, 226, 226, 255)),
    ]:
        draw.ellipse(
            [art_cx - radius, art_cy - radius, art_cx + radius, art_cy + radius],
            outline=stroke_color,
            width=2 * scale,
        )

    # Symmetric waveform bars derived from Pipiu's own waveforms.json
    sample_bars = bars[:24]
    bar_count = len(sample_bars)
    bar_w = 5 * scale
    bar_gap = 6 * scale
    total_bars_w = bar_count * bar_w + (bar_count - 1) * bar_gap
    start_bx = art_cx - total_bars_w / 2
    max_bar_h = 160 * scale

    for idx, peak in enumerate(sample_bars):
        norm = max(0.08, min(1.0, peak / 100.0))
        bh = norm * max_bar_h
        bx1 = start_bx + idx * (bar_w + bar_gap)
        by1 = art_cy - bh / 2
        bx2 = bx1 + bar_w
        by2 = art_cy + bh / 2
        # Emphasize central bars in crisp ink, outer tail in subtle gray
        dist_center = abs(idx - (bar_count - 1) / 2) / (bar_count / 2)
        bar_color = INK if dist_center < 0.55 else (115, 115, 115, 255)
        draw.rounded_rectangle([bx1, by1, bx2, by2], radius=bar_w / 2, fill=bar_color)

    # Left-side editorial typography (Geist Semibold 600 + Medium 500)
    title_font = load_geist(50 * scale, 600)
    sub_font = load_geist(27 * scale, 500)
    meta_font = load_geist(21 * scale, 500)

    max_text_w = 570 * scale
    # Simple word-wrap helper for headline
    words = headline.split()
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = f"{current} {word}".strip()
        bbox = draw.textbbox((0, 0), candidate, font=title_font)
        if bbox[2] - bbox[0] <= max_text_w or not current:
            current = candidate
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)

    text_y = 228 * scale if len(lines) == 1 else 206 * scale
    for line in lines:
        draw.text((pad_x, text_y), line, font=title_font, fill=INK)
        text_y += 62 * scale

    # Supporting line wrapped if needed
    sub_words = subline.split()
    sub_lines: list[str] = []
    sub_curr = ""
    for word in sub_words:
        candidate = f"{sub_curr} {word}".strip()
        bbox = draw.textbbox((0, 0), candidate, font=sub_font)
        if bbox[2] - bbox[0] <= max_text_w or not sub_curr:
            sub_curr = candidate
        else:
            sub_lines.append(sub_curr)
            sub_curr = word
    if sub_curr:
        sub_lines.append(sub_curr)

    sub_y = text_y + 12 * scale
    for line in sub_lines:
        draw.text((pad_x, sub_y), line, font=sub_font, fill=SECONDARY)
        sub_y += 38 * scale

    # Bottom metadata line
    draw.text((pad_x, h - 118 * scale), footer_meta, font=meta_font, fill=MUTED)

    final = img.resize((width, height), Image.Resampling.LANCZOS)
    final.save(BRAND_DIR / filename, format="PNG", optimize=True)


def main() -> None:
    BRAND_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Favicons and PWA/Apple icons
    ico_16 = render_icon(16)
    ico_32 = render_icon(32)
    ico_48 = render_icon(48)
    ico_16.save(BRAND_DIR / "favicon-16x16.png", format="PNG", optimize=True)
    ico_32.save(BRAND_DIR / "favicon-32x32.png", format="PNG", optimize=True)
    ico_48.save(
        BRAND_DIR / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )

    apple_icon = render_icon(180, background=WHITE, padding_ratio=0.1)
    apple_icon.save(BRAND_DIR / "apple-icon.png", format="PNG", optimize=True)

    icon_192 = render_icon(192, background=WHITE, padding_ratio=0.08)
    icon_192.save(BRAND_DIR / "icon-192.png", format="PNG", optimize=True)

    icon_512 = render_icon(512, background=WHITE, padding_ratio=0.08)
    icon_512.save(BRAND_DIR / "icon-512.png", format="PNG", optimize=True)

    icon_maskable = render_icon(512, background=WHITE, padding_ratio=0.2)
    icon_maskable.save(BRAND_DIR / "icon-maskable-512.png", format="PNG", optimize=True)

    # 2. Load real waveform data from Pipiu's static waveform cache
    wave_data = json.loads(WAVEFORMS_JSON.read_text(encoding="utf-8"))
    bubble_bars = wave_data["bubble"]["bars"]
    sparkle_bars = wave_data["sparkle"]["bars"]
    success_bars = wave_data["success"]["bars"]
    pop_bars = wave_data["pop"]["bars"]

    # 3. Social sharing images (1200x630)
    render_social_card(
        "og-image.png",
        eyebrow="Open-Source UI Sound Library",
        headline="Little sounds. Big feelings.",
        subline="Free and open-source UI sounds.",
        footer_meta="24 UI sounds · Native spatial audio · Animated icons",
        bars=bubble_bars,
    )
    render_social_card(
        "twitter-image.png",
        eyebrow="Open-Source UI Sound Library",
        headline="Little sounds. Big feelings.",
        subline="Free and open-source UI sounds.",
        footer_meta="24 UI sounds · Native spatial audio · Animated icons",
        bars=bubble_bars,
    )
    render_social_card(
        "og-sounds.png",
        eyebrow="Sound Library",
        headline="24 procedural UI sounds.",
        subline="Free and open-source UI sounds with native spatial audio.",
        footer_meta="Little sounds. Big feelings. · Audition & WAV export",
        bars=success_bars,
    )
    render_social_card(
        "og-playground.png",
        eyebrow="Playground",
        headline="Shape every cue live.",
        subline="Customize pitch, envelope, and 2D spatial audio.",
        footer_meta="Little sounds. Big feelings. · 16-bit PCM WAV export",
        bars=sparkle_bars,
    )
    render_social_card(
        "og-docs.png",
        eyebrow="Documentation",
        headline="Drop into any framework.",
        subline="React, Next.js, Vue, Nuxt, TypeScript, and plain HTML.",
        footer_meta="Little sounds. Big feelings. · Zero-dependency core",
        bars=pop_bars,
    )


if __name__ == "__main__":
    main()
