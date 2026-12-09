#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Followup 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (247, 242, 232)
CARD = (255, 253, 247)
INK = (28, 24, 19)
INK2 = (42, 36, 28)
MUT = (77, 68, 56)
FAINT = (92, 83, 68)
RULE = (216, 205, 184)
BROWN = (59, 47, 34)
BROWN_2 = (90, 70, 50)
SEAL = (140, 47, 36)
GREEN = (54, 90, 63)
TRACK = (232, 223, 205)
CREAM = (250, 245, 236)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Followup">\n'
    '<rect width="64" height="64" rx="13" fill="#3b2f22"/>\n'
    '<rect x="14" y="10" width="30" height="40" rx="3" fill="#faf5ec"/>\n'
    '<path d="M20 20h18M20 26h18M20 32h12" stroke="#3b2f22" stroke-width="2.3" stroke-linecap="round"/>\n'
    '<circle cx="45" cy="45" r="12" fill="#8c2f24"/>\n'
    '<path d="M39 45l4.2 4.2L51 41" stroke="#faf5ec" stroke-width="2.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '</svg>\n'
)


def docket(d, s, cx, cy, paper, ink):
    """지적 조서 한 장 — s 배율, (cx, cy) 중심."""
    w, h = 30 * s, 40 * s
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=max(1, int(3 * s)), fill=paper)
    for i, ln in enumerate((18, 18, 12)):
        y = cy - h / 2 + (9 + i * 7) * s
        d.line([cx - 9 * s, y, cx - 9 * s + ln * s, y], fill=ink, width=max(1, int(2.2 * s)))


def seal(d, s, cx, cy, fill, paper):
    """인장 — 완료를 찍는 표식."""
    r = 11 * s
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)
    d.line([cx - 5 * s, cy, cx - 1.5 * s, cy + 3.6 * s], fill=paper, width=max(1, int(2.8 * s)))
    d.line([cx - 1.5 * s, cy + 3.6 * s, cx + 5 * s, cy - 3.4 * s], fill=paper, width=max(1, int(2.8 * s)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=BROWN)
        docket(d, s * 0.95, 29 * s, 30 * s, CREAM, BROWN)
        seal(d, s * 0.95, 46 * s, 46 * s, SEAL, CREAM)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 231, 217), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 231, 217), width=1)
    d.rectangle([0, 0, W, 10], fill=BROWN)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=BROWN)
    docket(d, 1.3, 88, 80, CREAM, BROWN)
    seal(d, 1.25, 104, 98, SEAL, CREAM)
    d.text((136, 50), "Followup", font=serif_b(40), fill=INK)
    d.text((138, 106), "감사 지적 조치 판정 · finding follow-through", font=sans(17), fill=MUT)

    d.text((64, 172), "지적은,", font=serif_b(52), fill=INK)
    d.text((64, 238), "실제로 고쳐졌나", font=serif_b(52), fill=INK)
    d.text((64, 334), "처분·기한·조치·증빙·재발·보고를", font=sans(21), fill=INK2)
    d.text((64, 370), "여덟 신호로 지적마다 짚습니다.", font=sans(21), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛구청 2026년 지적 대장", font=sans_b(17), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(246, 227, 221), outline=SEAL, width=2)
    d.text((798, 198), "C", font=serif_b(40), fill=SEAL)
    d.text((866, 190), "71.5", font=serif_b(50), fill=BROWN)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    bars = [("지적 식별", 1.00), ("처분 구분", 0.92), ("기한 준수", 0.58), ("담당 지정", 1.00),
            ("조치 내용", 0.50), ("증빙", 0.57), ("재발", 0.83), ("보고·공개", 0.71)]
    y = 292
    for name, ratio in bars:
        d.text((770, y - 2), name, font=sans(12), fill=MUT)
        L, R = 856, 1112
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = SEAL if ratio < 0.7 else (GREEN if ratio >= 0.9 else (118, 96, 74))
        d.rounded_rectangle([L, y, L + int((R - L) * ratio), y + 8], radius=4, fill=col)
        y += 23
    d.text((770, 482), "지적 12건 · 기한 경과 3건 · 전송 0", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/followup · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
