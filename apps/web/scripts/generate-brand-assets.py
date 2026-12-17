"""Generate deterministic monochrome Pipiu favicons and PWA/Apple icons.

The 1200x630 Open Graph and Twitter preview cards in `brand/` are maintained
directly as canonical raster masters and are intentionally not overwritten here.
"""

from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[3]
BRAND_DIR = ROOT / "brand"

INK = (15, 15, 15, 255)  # #0F0F0F
WHITE = (255, 255, 255, 255)  # #FFFFFF
TRANSPARENT = (255, 255, 255, 0)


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


def main() -> None:
    BRAND_DIR.mkdir(parents=True, exist_ok=True)

    ico_16 = render_icon(16)
    ico_32 = render_icon(32)
    ico_48 = render_icon(48)
    ico_16.convert("LA").save(
        BRAND_DIR / "favicon-16x16.png", format="PNG", optimize=True, compress_level=9
    )
    ico_32.convert("LA").save(
        BRAND_DIR / "favicon-32x32.png", format="PNG", optimize=True, compress_level=9
    )
    ico_48.save(
        BRAND_DIR / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )

    apple_icon = render_icon(180, background=WHITE, padding_ratio=0.1).convert("L")
    apple_icon.save(BRAND_DIR / "apple-icon.png", format="PNG", optimize=True, compress_level=9)

    icon_192 = render_icon(192, background=WHITE, padding_ratio=0.08).convert("L")
    icon_192.save(BRAND_DIR / "icon-192.png", format="PNG", optimize=True, compress_level=9)

    icon_512 = render_icon(512, background=WHITE, padding_ratio=0.08).convert("L")
    icon_512.save(BRAND_DIR / "icon-512.png", format="PNG", optimize=True, compress_level=9)

    icon_maskable = render_icon(512, background=WHITE, padding_ratio=0.2).convert("L")
    icon_maskable.save(
        BRAND_DIR / "icon-maskable-512.png", format="PNG", optimize=True, compress_level=9
    )


if __name__ == "__main__":
    main()
