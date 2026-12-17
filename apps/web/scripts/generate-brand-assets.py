"""Generate deterministic monochrome Pipiu brand icons, favicons, and 1200x630 social images."""

from __future__ import annotations

import json
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[3]
BRAND_DIR = ROOT / "brand"
GEIST_FONT = ROOT / "docs" / "components" / "fonts" / "Geist.woff2"
WAVEFORMS_JSON = ROOT / "apps" / "web" / "lib" / "waveforms.json"

INK = (15, 15, 15, 255)          # #0F0F0F
SECONDARY = (82, 82, 82, 255)    # #525252
MUTED = (102, 102, 102, 255)     # #666666
SUBTLE = (134, 134, 134, 255)    # #868686
MIDDOT = (180, 180, 180, 255)    # #B4B4B4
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


def draw_tracked_text(
    draw: ImageDraw.ImageDraw,
    xy: tuple[float, float],
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int, int],
    tracking: float = 0.0,
) -> float:
    """Draw kerning-preserving text with optional subtle optical tracking."""
    x, y = xy
    if not text:
        return 0.0
    if tracking == 0.0:
        draw.text((x, y), text, font=font, fill=fill)
        return float(font.getlength(text))
    for idx, ch in enumerate(text):
        pen_x = x + font.getlength(text[:idx]) + idx * tracking
        draw.text((pen_x, y), ch, font=font, fill=fill)
    return float(font.getlength(text)) + tracking * max(0, len(text) - 1)


def draw_pipiu_lockup(
    draw: ImageDraw.ImageDraw,
    x: float,
    y: float,
    mark_size: float,
    color: tuple[int, int, int, int] = INK,
    mark_fg: tuple[int, int, int, int] = WHITE,
) -> None:
    """Draw the canonical modern Pipiu lockup: rounded sound mark + Geist Semibold wordmark."""
    draw_pipiu_mark(draw, x, y, mark_size, bg_color=color, fg_color=mark_fg)

    # Matches brand/pipiu-logo.svg proportions (mark=72, wordmark=54px Geist Semibold 600, gap=24)
    font_size = round(mark_size * 0.75)
    brand_font = load_geist(font_size, 600)
    gap = round(mark_size * (24.0 / 72.0))

    # Optically align the capital-P body center with the mark center (+1px balance for descender)
    cap_bbox = draw.textbbox((0, 0), "P", font=brand_font)
    cap_center_offset = (cap_bbox[1] + cap_bbox[3]) / 2.0
    text_x = x + mark_size + gap - cap_bbox[0]
    text_y = y + mark_size / 2.0 - cap_center_offset + mark_size * (1.0 / 72.0)

    draw_tracked_text(draw, (text_x, text_y), "Pipiu", brand_font, color, 0.0)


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


def resample_bars(bars: list[int], count: int) -> list[float]:
    """Resample waveform peaks smoothly to `count` normalized bars in [0, 1]."""
    if not bars:
        return [0.2] * count
    n = len(bars)
    out: list[float] = []
    for i in range(count):
        pos = i * (n - 1) / max(1, count - 1)
        lo = int(math.floor(pos))
        hi = min(n - 1, lo + 1)
        frac = pos - lo
        val = bars[lo] * (1.0 - frac) + bars[hi] * frac
        out.append(max(0.08, min(1.0, val / 100.0)))
    return out


def render_social_card(
    filename: str,
    *,
    section_label: str | None,
    headline_lines: tuple[str, ...],
    subline: str,
    features: tuple[str, ...],
    bars: list[int],
    spatial_angle_deg: float = -38.0,
) -> None:
    scale = 2
    width, height = 1200, 630
    w, h = width * scale, height * scale
    img = Image.new("RGBA", (w, h), WHITE)
    draw = ImageDraw.Draw(img)

    pad_x = 92 * scale
    top_y = 76 * scale

    # 1. Top-left clean modern Pipiu lockup (rounded sound mark + Geist Semibold wordmark)
    mark_size = 44 * scale
    draw_pipiu_lockup(draw, pad_x, top_y, mark_size)

    # 2. Optional understated top-right section label (subpage cards only; open canvas on main card)
    if section_label:
        label_font = load_geist(20 * scale, 500)
        lw = float(label_font.getlength(section_label))
        lx = w - pad_x - lw
        ly = top_y + 10 * scale
        draw.text((lx, ly), section_label, font=label_font, fill=SUBTLE)

    # 3. Right-side open-air spatial acoustic field & real waveform (no heavy box or card chrome)
    art_cx = int(924 * scale)
    art_cy = int(328 * scale)

    # Delicate concentric monochrome spatial rings
    outer_r = 194 * scale
    mid_r = 144 * scale
    inner_r = 96 * scale
    for radius, stroke_color in [
        (outer_r, (242, 242, 242, 255)),
        (mid_r, (235, 235, 235, 255)),
        (inner_r, (225, 225, 225, 255)),
    ]:
        draw.ellipse(
            [art_cx - radius, art_cy - radius, art_cx + radius, art_cy + radius],
            outline=stroke_color,
            width=int(1.5 * scale),
        )

    # Subtle cardinal hairline ticks on the outer spatial field ring
    tick_len = 6 * scale
    tick_color = (224, 224, 224, 255)
    for angle in (0, 90, 180, 270):
        rad = math.radians(angle)
        x0 = art_cx + math.cos(rad) * (outer_r - tick_len / 2.0)
        y0 = art_cy + math.sin(rad) * (outer_r - tick_len / 2.0)
        x1 = art_cx + math.cos(rad) * (outer_r + tick_len / 2.0)
        y1 = art_cy + math.sin(rad) * (outer_r + tick_len / 2.0)
        draw.line([(x0, y0), (x1, y1)], fill=tick_color, width=int(1.5 * scale))

    # Subtle spatial source marker resting on the middle ring
    angle_rad = math.radians(spatial_angle_deg)
    dot_x = art_cx + math.cos(angle_rad) * mid_r
    dot_y = art_cy + math.sin(angle_rad) * mid_r
    halo_r = 11 * scale
    core_r = 4.2 * scale
    draw.ellipse(
        [dot_x - halo_r, dot_y - halo_r, dot_x + halo_r, dot_y + halo_r],
        fill=(242, 242, 242, 255),
    )
    draw.ellipse(
        [dot_x - core_r, dot_y - core_r, dot_x + core_r, dot_y + core_r],
        fill=INK,
    )

    # Smoothly shaded monochrome waveform bars from Pipiu's waveforms.json
    sampled = resample_bars(bars[:30], 19)
    bar_count = len(sampled)
    bar_w = 6 * scale
    bar_gap = 7.5 * scale
    total_bars_w = bar_count * bar_w + (bar_count - 1) * bar_gap
    start_bx = art_cx - total_bars_w / 2.0
    max_bar_h = 144 * scale
    min_bar_h = 14 * scale

    for idx, norm in enumerate(sampled):
        bh = max(min_bar_h, norm * max_bar_h)
        bx1 = start_bx + idx * (bar_w + bar_gap)
        by1 = art_cy - bh / 2.0
        bx2 = bx1 + bar_w
        by2 = art_cy + bh / 2.0

        # Higher acoustic amplitude = crisp dark ink; quiet tail = soft neutral gray
        energy = min(1.0, max(0.0, (norm - 0.08) / 0.92))
        t = (1.0 - energy) ** 1.15
        tone = int(round(15 + t * (196 - 15)))
        draw.rounded_rectangle(
            [bx1, by1, bx2, by2],
            radius=bar_w / 2.0,
            fill=(tone, tone, tone, 255),
        )

    # 4. Left-side minimalist editorial typography (Geist SemiBold 600 + Medium 500)
    headline_size = 66 * scale
    headline_font = load_geist(headline_size, 600)
    headline_tracking = -0.025 * headline_size
    headline_step = 75 * scale

    sub_size = 26 * scale
    sub_font = load_geist(sub_size, 500)

    meta_size = 20 * scale
    meta_font = load_geist(meta_size, 500)

    text_y = (218 if len(headline_lines) == 2 else 254) * scale
    for line in headline_lines:
        draw_tracked_text(draw, (pad_x, text_y), line, headline_font, INK, headline_tracking)
        text_y += headline_step

    sub_y = text_y + 20 * scale
    draw.text((pad_x, sub_y), subline, font=sub_font, fill=SECONDARY)

    # 5. Bottom-left concise feature line with refined light middots
    meta_y = h - 94 * scale
    cursor_x = float(pad_x)
    sep = "  ·  "
    for idx, item in enumerate(features):
        cursor_x += draw_tracked_text(draw, (cursor_x, meta_y), item, meta_font, MUTED, 0.0)
        if idx + 1 < len(features):
            cursor_x += draw_tracked_text(draw, (cursor_x, meta_y), sep, meta_font, MIDDOT, 0.0)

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

    # 3. Minimalist social sharing images (1200x630)
    main_card = dict(
        section_label=None,
        headline_lines=("Little sounds.", "Big feelings."),
        subline="Open-source UI sound library.",
        features=("24 UI sounds", "Native spatial audio", "WAV export"),
        bars=bubble_bars,
        spatial_angle_deg=-38.0,
    )
    render_social_card("og-image.png", **main_card)
    render_social_card("twitter-image.png", **main_card)

    render_social_card(
        "og-sounds.png",
        section_label="Sound Library",
        headline_lines=("24 procedural", "UI sounds."),
        subline="Audition and export spatial cues.",
        features=("6 categories", "Native spatial audio", "WAV export"),
        bars=success_bars,
        spatial_angle_deg=-26.0,
    )
    render_social_card(
        "og-playground.png",
        section_label="Playground",
        headline_lines=("Shape every", "cue live."),
        subline="Tune pitch, envelope, and 2D space.",
        features=("Pitch & ADSR", "2D spatial pad", "16-bit PCM WAV"),
        bars=sparkle_bars,
        spatial_angle_deg=-48.0,
    )
    render_social_card(
        "og-docs.png",
        section_label="Documentation",
        headline_lines=("Drop into any", "framework."),
        subline="React, Next.js, Vue, Nuxt, TS & HTML.",
        features=("Zero dependencies", "Tree-shakeable", "MIT licensed"),
        bars=pop_bars,
        spatial_angle_deg=-32.0,
    )


if __name__ == "__main__":
    main()
