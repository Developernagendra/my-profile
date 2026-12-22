#!/usr/bin/env python3
"""Reproducible builder for Nagendra Kumar Sharma's animated GitHub Profile README.

Generates teal & dark-navy animated SVGs (including a dot-particle portrait from
a local, gitignored `me.jpg`) and a responsive README.md powered by real public
GitHub data.

Usage:
  python3 build.py            # Uses cached data in .cache/ if present, else fetches
  python3 build.py --refresh  # Always fetches fresh GitHub data (used in CI)
  python3 build.py --offline  # Only use .cache/ files (never hit the network)
"""

from __future__ import annotations

import argparse
import html
import json
import math
import re
import sys
import urllib.error
import urllib.request
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

# ---------------------------------------------------------------------------
# Profile Configuration (only verified user-provided details)
# ---------------------------------------------------------------------------
PROFILE = {
    "name": "Nagendra Kumar Sharma",
    "short_name": "Nagendra",
    "username": "Developernagendra",
    "role": "Software Developer  |  Java Backend Developer",
    "education": "B.Tech Computer Science, 2024",
    "tagline": "Turning ideas into meaningful digital solutions.",
    "phrases": [
        "Building Real-World Solutions",
        "Learning New Technologies",
        "Developing Useful Products",
    ],
    "skills": [
        "Java",
        "Spring Boot",
        "Hibernate",
        "React",
        "JavaScript",
        "SQL",
        "MongoDB",
        "Git",
    ],
    "github_url": "https://github.com/Developernagendra",
    "linkedin_url": "https://www.linkedin.com/in/nagendra-sharma-072201208/",
}

# Teal & Dark Navy Theme Palette
THEME = {
    "bg_deep": "#040d18",
    "bg_card": "#071525",
    "bg_card_alt": "#0b1f33",
    "border": "#13344d",
    "border_glow": "#14b8a6",
    "teal_dark": "#0f3d4c",
    "teal_mid": "#0d9488",
    "teal": "#14b8a6",
    "teal_bright": "#2dd4bf",
    "aqua": "#5eead4",
    "mint": "#99f6e4",
    "sky": "#38bdf8",
    "text": "#e6f4f7",
    "text_muted": "#8bb1c3",
    "text_dim": "#527a8e",
}

LANG_COLORS = {
    "JavaScript": "#2dd4bf",
    "TypeScript": "#38bdf8",
    "Java": "#f59e0b",
    "HTML": "#fb7185",
    "CSS": "#60a5fa",
    "C++": "#a78bfa",
    "C": "#818cf8",
    "Python": "#34d399",
    "Shell": "#4ade80",
    "SQL": "#06b6d4",
    "Other": "#64748b",
}

FONT_SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif"
FONT_MONO = "'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace"

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
CACHE = ROOT / ".cache"
PHOTO_CANDIDATES = [ROOT / "me.jpg", ROOT / "me.jpeg", ROOT / "me.png"]

PORTRAIT_DATA_START = "<!-- PORTRAIT_PARTICLES_START -->"
PORTRAIT_DATA_END = "<!-- PORTRAIT_PARTICLES_END -->"


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def esc(text: Any) -> str:
    return html.escape(str(text), quote=True)


def truncate(text: str, max_chars: int) -> str:
    text = " ".join(str(text or "").split())
    if len(text) <= max_chars:
        return text
    return text[: max(1, max_chars - 1)].rstrip() + "…"


def fetch_url(url: str, timeout: int = 20) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Developernagendra-Profile-Builder/1.0",
            "Accept": "application/vnd.github+json",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8")


def load_github_data(username: str, refresh: bool = False, offline: bool = False) -> dict[str, Any]:
    CACHE.mkdir(parents=True, exist_ok=True)
    user_cache = CACHE / "user.json"
    repos_cache = CACHE / "repos.json"
    contrib_cache = CACHE / "contributions.html"

    def get_resource(url: str, path: Path) -> str:
        if path.exists() and not refresh:
            return path.read_text(encoding="utf-8")
        if offline:
            if path.exists():
                return path.read_text(encoding="utf-8")
            raise FileNotFoundError(f"Offline mode: missing cache file {path}")
        try:
            data = fetch_url(url)
            path.write_text(data, encoding="utf-8")
            return data
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            if path.exists():
                print(f"[warn] Network fetch failed for {url} ({exc}); using cached copy.")
                return path.read_text(encoding="utf-8")
            raise

    user = json.loads(get_resource(f"https://api.github.com/users/{username}", user_cache))
    repos = json.loads(
        get_resource(
            f"https://api.github.com/users/{username}/repos?per_page=100&sort=updated",
            repos_cache,
        )
    )
    contrib_html = get_resource(
        f"https://github.com/users/{username}/contributions",
        contrib_cache,
    )

    own_repos = [r for r in repos if not r.get("fork")]
    total_stars = sum(int(r.get("stargazers_count", 0)) for r in own_repos)
    total_forks = sum(int(r.get("forks_count", 0)) for r in own_repos)

    # Language breakdown by primary repository language (real GitHub data)
    lang_counter: Counter[str] = Counter()
    for r in own_repos:
        lang = r.get("language")
        if lang:
            lang_counter[lang] += 1
    lang_total = sum(lang_counter.values()) or 1
    languages = [
        {
            "name": name,
            "count": count,
            "pct": round(count * 100.0 / lang_total, 1),
            "color": LANG_COLORS.get(name, LANG_COLORS["Other"]),
        }
        for name, count in lang_counter.most_common()
    ]

    # Parse real contribution calendar HTML
    total_contribs = 0
    m = re.search(r"(\d[\d,]*)\s+contributions?\s+in\s+the\s+last\s+year", contrib_html)
    if m:
        total_contribs = int(m.group(1).replace(",", ""))

    # Extract cells sorted by date
    cell_pattern = re.compile(r'data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"')
    day_map: dict[str, int] = {}
    for date_str, lvl_str in cell_pattern.findall(contrib_html):
        day_map[date_str] = int(lvl_str)
    # Also handle reversed attribute order just in case
    cell_pattern_rev = re.compile(r'data-level="(\d)"[^>]*data-date="(\d{4}-\d{2}-\d{2})"')
    for lvl_str, date_str in cell_pattern_rev.findall(contrib_html):
        day_map[date_str] = int(lvl_str)

    sorted_days = sorted(day_map.items(), key=lambda item: item[0])
    active_days = sum(1 for _, lvl in sorted_days if lvl > 0)

    # Compute longest streak from real day levels
    longest_streak = 0
    current = 0
    for _, lvl in sorted_days:
        if lvl > 0:
            current += 1
            if current > longest_streak:
                longest_streak = current
        else:
            current = 0

    # Pick 6 real featured repositories (exclude profile README repo)
    excluded = {username.lower()}
    candidates = [r for r in own_repos if r.get("name", "").lower() not in excluded]
    # Prefer starred repos first, then non-empty language, then most recently updated
    candidates.sort(
        key=lambda r: (
            int(r.get("stargazers_count", 0)),
            1 if r.get("language") else 0,
            r.get("updated_at", ""),
        ),
        reverse=True,
    )
    featured_repos = candidates[:6]

    created_year = (user.get("created_at") or "")[:4] or "—"
    location = (user.get("location") or "").strip()

    return {
        "user": user,
        "own_repos": own_repos,
        "featured_repos": featured_repos,
        "public_repos": int(user.get("public_repos", len(own_repos))),
        "total_stars": total_stars,
        "total_forks": total_forks,
        "followers": int(user.get("followers", 0)),
        "following": int(user.get("following", 0)),
        "created_year": created_year,
        "location": location,
        "languages": languages,
        "total_contribs": total_contribs,
        "days": sorted_days,
        "active_days": active_days,
        "longest_streak": longest_streak,
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
    }


# ---------------------------------------------------------------------------
# Dot-Particle Portrait Generator (Pillow + NumPy)
# ---------------------------------------------------------------------------
def find_photo() -> Path | None:
    for p in PHOTO_CANDIDATES:
        if p.exists():
            return p
    return None


def lerp_color(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    t = max(0.0, min(1.0, t))
    return (
        int(c1[0] + (c2[0] - c1[0]) * t),
        int(c1[1] + (c2[1] - c1[1]) * t),
        int(c1[2] + (c2[2] - c1[2]) * t),
    )


def portrait_palette(value: float) -> str:
    """Map luminance [0, 1] onto a rich dark-navy -> teal -> aqua -> ice-mint ramp."""
    stops = [
        (0.00, (12, 39, 64)),      # deep navy-slate
        (0.28, (14, 92, 108)),     # dark cyan-teal
        (0.55, (20, 184, 166)),    # primary teal
        (0.78, (45, 212, 191)),    # bright teal
        (0.92, (110, 240, 224)),   # aqua glow
        (1.00, (204, 251, 241)),   # ice mint highlight
    ]
    v = max(0.0, min(1.0, value))
    for i in range(len(stops) - 1):
        t0, c0 = stops[i]
        t1, c1 = stops[i + 1]
        if t0 <= v <= t1:
            local_t = (v - t0) / max(1e-6, (t1 - t0))
            r, g, b = lerp_color(c0, c1, local_t)
            return f"#{r:02x}{g:02x}{b:02x}"
    return "#ccfbf1"


def generate_portrait_particles(
    photo_path: Path,
    cols: int = 58,
    rows: int = 62,
    box_w: float = 340.0,
    box_h: float = 365.0,
    offset_x: float = 0.0,
    offset_y: float = 0.0,
) -> list[dict[str, Any]]:
    """Convert a portrait photo into styled hexagonal dot-particle coordinates."""
    img = Image.open(photo_path).convert("RGB")
    w, h = img.size

    # Crop nicely around the head and shoulders (slightly narrower than full landscape frame)
    target_aspect = box_w / box_h
    src_aspect = w / h
    if src_aspect > target_aspect:
        crop_w = int(h * target_aspect * 1.02)
        left = max(0, (w - crop_w) // 2)
        top = 0
        right = min(w, left + crop_w)
        bottom = h
    else:
        crop_h = int(w / target_aspect)
        left, right = 0, w
        top = max(0, int((h - crop_h) * 0.2))
        bottom = min(h, top + crop_h)

    cropped = img.crop((left, top, right, bottom))
    # Resize to a working resolution for clean segmentation & edge detection
    work_w, work_h = 320, int(320 / target_aspect)
    work = cropped.resize((work_w, work_h), Image.Resampling.LANCZOS)

    arr = np.asarray(work, dtype=np.float32) / 255.0
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # Segment bright blue sky and green blurred foliage out cleanly
    is_sky = (b > r + 0.10) & (b > g + 0.03) & (b > 0.45)
    is_foliage = (g > r + 0.05) & (g > b + 0.08) & (g > 0.25)
    is_bright_bg = ((r + g + b) / 3.0 > 0.72) & (np.abs(r - g) < 0.18) & (b > g * 0.9)

    bg_score = np.where(is_sky | is_foliage | is_bright_bg, 1.0, 0.0).astype(np.float32)

    # Smooth spatial prior protecting central head, neck, and shoulders silhouette
    yy, xx = np.mgrid[0:work_h, 0:work_w]
    nx = (xx / work_w - 0.5) * 2.0
    ny = (yy / work_h - 0.5) * 2.0

    # Head ellipse + shoulders trapezoid guard
    head_mask = ((nx / 0.44) ** 2 + ((ny + 0.14) / 0.52) ** 2) < 1.0
    shoulder_mask = (ny > 0.30) & (np.abs(nx) < (0.55 + (ny - 0.30) * 0.78))
    core_guard = (head_mask | shoulder_mask).astype(np.float32)

    # Only suppress background strongly outside the core silhouette
    # Keep dark shirt/hair near edges even if slightly surrounded
    fg_raw = 1.0 - bg_score
    fg_raw = np.clip(np.maximum(fg_raw, core_guard * 0.85), 0.0, 1.0)
    # Remove any stray bright sky/green even inside top corners of the loose head box
    outer_head = ((nx / 0.30) ** 2 + ((ny + 0.12) / 0.38) ** 2) < 1.0
    fg_raw = np.where((is_sky | is_foliage) & (~outer_head) & (ny < 0.55), 0.0, fg_raw)
    # Clean away tiny isolated bokeh flecks in the upper corners
    upper_outside = (ny < 0.15) & (np.abs(nx) > 0.42)
    fg_raw = np.where(upper_outside, 0.0, fg_raw)

    # Soften mask edges smoothly with Pillow GaussianBlur
    fg_img = Image.fromarray((fg_raw * 255).astype(np.uint8))
    fg_img = fg_img.filter(ImageFilter.GaussianBlur(radius=3.5))
    fg_mask = np.asarray(fg_img, dtype=np.float32) / 255.0

    # Luminance & local contrast enhancement
    gray_img = ImageEnhance.Contrast(work.convert("L")).enhance(1.38)
    lum = np.asarray(gray_img, dtype=np.float32) / 255.0

    # Sobel edge magnitude so sunglasses frame, nose, beard, hair & collar pop crisply
    gx = np.zeros_like(lum)
    gy = np.zeros_like(lum)
    gx[:, 1:-1] = (lum[:, 2:] - lum[:, :-2]) * 0.5
    gy[1:-1, :] = (lum[2:, :] - lum[:-2, :]) * 0.5
    edge = np.clip(np.sqrt(gx * gx + gy * gy) * 3.8, 0.0, 1.0)

    # Combine tonal luminance + edge pop, slightly lifting dark hair/shirt structure
    tone = np.clip(0.18 + lum * 0.72 + edge * 0.36, 0.0, 1.0)
    # Gamma lift slightly so midtones glow teal while dark shirt stays textured
    tone = np.power(tone, 0.88)

    # Sample on a staggered hexagonal dot grid
    step_x = box_w / cols
    step_y = box_h / rows
    max_r = min(step_x, step_y) * 0.44

    particles: list[dict[str, Any]] = []
    for row in range(rows):
        row_shift = step_x * 0.5 if (row % 2 == 1) else 0.0
        cy = offset_y + (row + 0.5) * step_y
        sample_y = int(np.clip((row + 0.5) / rows * (work_h - 1), 0, work_h - 1))

        for col in range(cols):
            cx = offset_x + (col + 0.5) * step_x + row_shift
            if cx > offset_x + box_w - 1:
                continue
            sample_x = int(np.clip(((cx - offset_x) / box_w) * (work_w - 1), 0, work_w - 1))

            alpha = float(fg_mask[sample_y, sample_x])
            if alpha < 0.22:
                continue

            t = float(tone[sample_y, sample_x])
            e = float(edge[sample_y, sample_x])
            l = float(lum[sample_y, sample_x])

            # Soft bottom & edge vignette fade
            ny_local = (row + 0.5) / rows
            bottom_fade = 1.0 - max(0.0, (ny_local - 0.88) / 0.12) * 0.55
            # Radius emphasizes facial features, edges, and lit skin; dark clothing gets smaller dots
            rad_factor = 0.28 + t * 0.62 + e * 0.16
            rad = max_r * rad_factor * (0.55 + 0.45 * alpha) * bottom_fade
            if rad < 0.58:
                continue

            color_val = np.clip(t * 0.92 + e * 0.18 + (0.08 if l > 0.55 else 0.0), 0.0, 1.0)
            opacity = float(np.clip((0.30 + t * 0.66) * alpha * bottom_fade, 0.18, 0.98))
            # Band index (0..7) for staggered CSS shimmer animation
            band = int(((row * 0.65 + col * 0.28) % 8))

            particles.append(
                {
                    "cx": round(cx, 1),
                    "cy": round(cy, 1),
                    "r": round(rad, 2),
                    "fill": portrait_palette(float(color_val)),
                    "op": round(opacity, 2),
                    "band": band,
                }
            )

    return particles


def render_particle_groups(particles: list[dict[str, Any]], id_prefix: str = "p") -> str:
    """Group circles by animation band so SVG stays lightweight and silky smooth."""
    bands: dict[int, list[str]] = {i: [] for i in range(8)}
    for p in particles:
        bands[p["band"]].append(
            f'<circle cx="{p["cx"]}" cy="{p["cy"]}" r="{p["r"]}" fill="{p["fill"]}" fill-opacity="{p["op"]}"/>'
        )
    parts: list[str] = [PORTRAIT_DATA_START]
    for b in range(8):
        if bands[b]:
            parts.append(f'<g class="{id_prefix}-b{b}">')
            parts.extend(bands[b])
            parts.append("</g>")
    parts.append(PORTRAIT_DATA_END)
    return "\n".join(parts)


def extract_cached_particle_groups(svg_path: Path, target_prefix: str) -> str | None:
    """Preserve previously generated portrait particles when running in CI without me.jpg."""
    if not svg_path.exists():
        return None
    text = svg_path.read_text(encoding="utf-8")
    start = text.find(PORTRAIT_DATA_START)
    end = text.find(PORTRAIT_DATA_END)
    if start == -1 or end == -1:
        return None
    block = text[start : end + len(PORTRAIT_DATA_END)]
    if target_prefix != "p":
        block = re.sub(r'class="p-b(\d)"', rf'class="{target_prefix}-b\1"', block)
    return block


def build_portrait_svg(photo_path: Path | None) -> tuple[str, str]:
    """Generate standalone assets/portrait.svg and return (svg_text, hero_particles_block)."""
    w, h = 420, 460
    portrait_path = ASSETS / "portrait.svg"

    if photo_path is not None:
        standalone_particles = generate_portrait_particles(
            photo_path, cols=56, rows=60, box_w=348, box_h=372, offset_x=36, offset_y=40
        )
        standalone_block = render_particle_groups(standalone_particles, id_prefix="p")
        hero_particles = generate_portrait_particles(
            photo_path, cols=50, rows=52, box_w=296, box_h=308, offset_x=632, offset_y=46
        )
        hero_block = render_particle_groups(hero_particles, id_prefix="hp")
    else:
        cached_standalone = extract_cached_particle_groups(portrait_path, "p")
        cached_hero = extract_cached_particle_groups(ASSETS / "hero.svg", "hp")
        if cached_standalone is None:
            raise FileNotFoundError(
                "me.jpg not found and no existing assets/portrait.svg available to preserve."
            )
        print("[info] me.jpg not present; preserving existing generated portrait particles.")
        return portrait_path.read_text(encoding="utf-8"), (cached_hero or "")

    css = "\n".join(
        [
            f".p-b{i} {{ animation: dotPulse 4.6s ease-in-out {i * 0.42:.2f}s infinite; }}"
            for i in range(8)
        ]
    )

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="Animated dot-particle portrait of {esc(PROFILE['name'])}">
  <defs>
    <linearGradient id="pBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#051120"/>
      <stop offset="55%" stop-color="#081b2e"/>
      <stop offset="100%" stop-color="#06222c"/>
    </linearGradient>
    <radialGradient id="pGlow" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#14b8a6" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#0e7490" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#040d18" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="pScan" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0"/>
      <stop offset="50%" stop-color="#5eead4" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="pBorder" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.75"/>
      <stop offset="50%" stop-color="#13344d" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.65"/>
    </linearGradient>
    <clipPath id="pClip">
      <rect x="20" y="20" width="{w - 40}" height="{h - 40}" rx="20"/>
    </clipPath>
  </defs>
  <style>
    @keyframes dotPulse {{
      0%, 100% {{ opacity: 0.90; }}
      50% {{ opacity: 1.0; }}
    }}
    @keyframes scanMove {{
      0% {{ transform: translateY(-60px); opacity: 0; }}
      15% {{ opacity: 0.9; }}
      85% {{ opacity: 0.9; }}
      100% {{ transform: translateY({h - 40}px); opacity: 0; }}
    }}
    @keyframes ringSpin {{
      from {{ transform: rotate(0deg); }}
      to {{ transform: rotate(360deg); }}
    }}
    @keyframes ringSpinRev {{
      from {{ transform: rotate(360deg); }}
      to {{ transform: rotate(0deg); }}
    }}
    {css}
    .p-scan {{ animation: scanMove 6.5s linear infinite; }}
    .p-ring {{ transform-origin: 210px 218px; animation: ringSpin 28s linear infinite; }}
    .p-ring-rev {{ transform-origin: 210px 218px; animation: ringSpinRev 36s linear infinite; }}
  </style>

  <!-- Card Frame -->
  <rect x="2" y="2" width="{w - 4}" height="{h - 4}" rx="24" fill="url(#pBg)" stroke="url(#pBorder)" stroke-width="1.5"/>
  <rect x="20" y="20" width="{w - 40}" height="{h - 40}" rx="20" fill="#040d18" fill-opacity="0.55" stroke="#13344d" stroke-width="1"/>

  <g clip-path="url(#pClip)">
    <ellipse cx="210" cy="212" rx="185" ry="188" fill="url(#pGlow)"/>

    <!-- Subtle tech grid -->
    <g stroke="#14b8a6" stroke-opacity="0.06" stroke-width="1">
      <line x1="20" y1="110" x2="{w - 20}" y2="110"/>
      <line x1="20" y1="210" x2="{w - 20}" y2="210"/>
      <line x1="20" y1="310" x2="{w - 20}" y2="310"/>
      <line x1="120" y1="20" x2="120" y2="{h - 20}"/>
      <line x1="210" y1="20" x2="210" y2="{h - 20}"/>
      <line x1="300" y1="20" x2="300" y2="{h - 20}"/>
    </g>

    <!-- Orbital Rings -->
    <circle class="p-ring" cx="210" cy="218" r="168" fill="none" stroke="#14b8a6" stroke-opacity="0.18" stroke-width="1.2" stroke-dasharray="10 14 2 14"/>
    <circle class="p-ring-rev" cx="210" cy="218" r="180" fill="none" stroke="#38bdf8" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="4 18"/>

    <!-- Dot-Particle Portrait -->
    {standalone_block}

    <!-- Subtle Scan Sweep -->
    <rect class="p-scan" x="20" y="20" width="{w - 40}" height="52" fill="url(#pScan)"/>

    <!-- Bottom Fade Bar -->
    <rect x="20" y="388" width="{w - 40}" height="52" fill="#040d18" fill-opacity="0.72"/>
  </g>

  <!-- Corner Brackets -->
  <g stroke="#2dd4bf" stroke-width="2" fill="none" stroke-linecap="round">
    <path d="M 32 48 L 32 32 L 48 32"/>
    <path d="M {w - 48} 32 L {w - 32} 32 L {w - 32} 48"/>
    <path d="M 32 {h - 48} L 32 {h - 32} L 48 {h - 32}"/>
    <path d="M {w - 48} {h - 32} L {w - 32} {h - 32} L {w - 32} {h - 48}"/>
  </g>

  <!-- Caption -->
  <circle cx="48" cy="414" r="4" fill="#2dd4bf">
    <animate attributeName="opacity" values="1;0.35;1" dur="2.2s" repeatCount="indefinite"/>
  </circle>
  <text x="60" y="418" font-family="{FONT_MONO}" font-size="11" letter-spacing="1.2" fill="#5eead4">{esc(PROFILE['username'].upper())}</text>
  <text x="{w - 44}" y="418" text-anchor="end" font-family="{FONT_MONO}" font-size="10" fill="#527a8e">PARTICLE RENDER</text>
</svg>
"""
    return svg, hero_block


# ---------------------------------------------------------------------------
# Hero Banner SVG (with embedded dot-particle portrait)
# ---------------------------------------------------------------------------
def build_hero_svg(hero_particles_block: str, data: dict[str, Any]) -> str:
    w, h = 960, 400
    css = "\n".join(
        [
            f".hp-b{i} {{ animation: hpPulse 4.4s ease-in-out {i * 0.38:.2f}s infinite; }}"
            for i in range(8)
        ]
    )
    p0, p1, p2 = PROFILE["phrases"]

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{esc(PROFILE['name'])} - {esc(PROFILE['role'])}">
  <defs>
    <linearGradient id="heroBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#040d18"/>
      <stop offset="48%" stop-color="#081a2c"/>
      <stop offset="100%" stop-color="#06222c"/>
    </linearGradient>
    <radialGradient id="heroGlowL" cx="18%" cy="22%" r="48%">
      <stop offset="0%" stop-color="#14b8a6" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#040d18" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="heroGlowR" cx="81%" cy="50%" r="36%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#0e7490" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#040d18" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="nameGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f0fdfa"/>
      <stop offset="48%" stop-color="#5eead4"/>
      <stop offset="100%" stop-color="#38bdf8"/>
    </linearGradient>
    <linearGradient id="heroBorder" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.72"/>
      <stop offset="50%" stop-color="#13344d" stop-opacity="0.50"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.65"/>
    </linearGradient>
    <linearGradient id="accentLine" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#14b8a6"/>
      <stop offset="65%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#14b8a6" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="heroScan" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0"/>
      <stop offset="50%" stop-color="#5eead4" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="heroClip">
      <rect x="2" y="2" width="{w - 4}" height="{h - 4}" rx="22"/>
    </clipPath>
    <clipPath id="hpFrame">
      <rect x="626" y="40" width="308" height="320" rx="18"/>
    </clipPath>
  </defs>
  <style>
    @keyframes hpPulse {{
      0%, 100% {{ opacity: 0.88; }}
      50% {{ opacity: 1.0; }}
    }}
    @keyframes phrase1 {{
      0%, 28% {{ opacity: 1; transform: translateY(0px); }}
      33%, 95% {{ opacity: 0; transform: translateY(-6px); }}
      100% {{ opacity: 1; transform: translateY(0px); }}
    }}
    @keyframes phrase2 {{
      0%, 30% {{ opacity: 0; transform: translateY(6px); }}
      34%, 61% {{ opacity: 1; transform: translateY(0px); }}
      66%, 100% {{ opacity: 0; transform: translateY(-6px); }}
    }}
    @keyframes phrase3 {{
      0%, 63% {{ opacity: 0; transform: translateY(6px); }}
      67%, 94% {{ opacity: 1; transform: translateY(0px); }}
      100% {{ opacity: 0; transform: translateY(-6px); }}
    }}
    @keyframes heroScanAnim {{
      0% {{ transform: translateY(-50px); opacity: 0; }}
      18% {{ opacity: 0.9; }}
      82% {{ opacity: 0.9; }}
      100% {{ transform: translateY(330px); opacity: 0; }}
    }}
    @keyframes driftA {{
      0%, 100% {{ transform: translate(0px, 0px); opacity: 0.45; }}
      50% {{ transform: translate(6px, -10px); opacity: 0.9; }}
    }}
    @keyframes driftB {{
      0%, 100% {{ transform: translate(0px, 0px); opacity: 0.35; }}
      50% {{ transform: translate(-8px, -8px); opacity: 0.8; }}
    }}
    @keyframes spinSlow {{
      from {{ transform: rotate(0deg); }}
      to {{ transform: rotate(360deg); }}
    }}
    {css}
    .ph1 {{ animation: phrase1 9s ease-in-out infinite; }}
    .ph2 {{ animation: phrase2 9s ease-in-out infinite; }}
    .ph3 {{ animation: phrase3 9s ease-in-out infinite; }}
    .h-scan {{ animation: heroScanAnim 6s linear infinite; }}
    .dust-a {{ animation: driftA 5.8s ease-in-out infinite; }}
    .dust-b {{ animation: driftB 7.2s ease-in-out infinite; }}
    .h-ring {{ transform-origin: 780px 200px; animation: spinSlow 34s linear infinite; }}
  </style>

  <!-- Main Card -->
  <rect x="2" y="2" width="{w - 4}" height="{h - 4}" rx="22" fill="url(#heroBg)" stroke="url(#heroBorder)" stroke-width="1.5"/>

  <g clip-path="url(#heroClip)">
    <rect x="0" y="0" width="{w}" height="{h}" fill="url(#heroGlowL)"/>
    <rect x="0" y="0" width="{w}" height="{h}" fill="url(#heroGlowR)"/>

    <!-- Subtle Ambient Dot Grid -->
    <g fill="#14b8a6" fill-opacity="0.10">
      <circle cx="52" cy="48" r="1.4"/><circle cx="112" cy="48" r="1.4"/><circle cx="172" cy="48" r="1.4"/><circle cx="232" cy="48" r="1.4"/><circle cx="292" cy="48" r="1.4"/><circle cx="352" cy="48" r="1.4"/><circle cx="412" cy="48" r="1.4"/><circle cx="472" cy="48" r="1.4"/><circle cx="532" cy="48" r="1.4"/>
      <circle cx="52" cy="352" r="1.4"/><circle cx="112" cy="352" r="1.4"/><circle cx="172" cy="352" r="1.4"/><circle cx="232" cy="352" r="1.4"/><circle cx="292" cy="352" r="1.4"/><circle cx="352" cy="352" r="1.4"/><circle cx="412" cy="352" r="1.4"/><circle cx="472" cy="352" r="1.4"/><circle cx="532" cy="352" r="1.4"/>
    </g>

    <!-- Floating Accent Particles -->
    <circle class="dust-a" cx="565" cy="96" r="2.2" fill="#2dd4bf"/>
    <circle class="dust-b" cx="595" cy="285" r="2.6" fill="#38bdf8"/>
    <circle class="dust-a" cx="520" cy="322" r="1.8" fill="#5eead4"/>
    <circle class="dust-b" cx="448" cy="72" r="2.0" fill="#14b8a6"/>

    <!-- Top Status Pill -->
    <g transform="translate(48, 46)">
      <rect x="0" y="0" width="222" height="28" rx="14" fill="#0b2436" stroke="#14b8a6" stroke-opacity="0.45" stroke-width="1"/>
      <circle cx="16" cy="14" r="4" fill="#2dd4bf">
        <animate attributeName="opacity" values="1;0.35;1" dur="2s" repeatCount="indefinite"/>
      </circle>
      <text x="29" y="18" font-family="{FONT_MONO}" font-size="11" letter-spacing="0.8" fill="#99f6e4">OPEN TO BUILD &amp; COLLAB</text>
    </g>

    <!-- Name & Role -->
    <text x="48" y="122" font-family="{FONT_MONO}" font-size="13" letter-spacing="2" fill="#2dd4bf">HELLO, I&apos;M</text>
    <text x="48" y="169" font-family="{FONT_SANS}" font-size="40" font-weight="800" fill="url(#nameGrad)">{esc(PROFILE['name'])}</text>
    <text x="48" y="203" font-family="{FONT_SANS}" font-size="16" font-weight="600" fill="#a8d1de">{esc(PROFILE['role'])}</text>

    <!-- Accent Divider -->
    <rect x="48" y="220" width="380" height="2.5" rx="1.25" fill="url(#accentLine)"/>

    <!-- Animated Cycling 3 Phrases -->
    <g transform="translate(48, 256)">
      <text x="0" y="0" font-family="{FONT_MONO}" font-size="14" font-weight="600" fill="#2dd4bf">&gt;</text>
      <text class="ph1" x="18" y="0" font-family="{FONT_MONO}" font-size="14.5" font-weight="600" fill="#5eead4">{esc(p0)}</text>
      <text class="ph2" x="18" y="0" font-family="{FONT_MONO}" font-size="14.5" font-weight="600" fill="#38bdf8">{esc(p1)}</text>
      <text class="ph3" x="18" y="0" font-family="{FONT_MONO}" font-size="14.5" font-weight="600" fill="#99f6e4">{esc(p2)}</text>
    </g>

    <!-- Tagline -->
    <text x="48" y="289" font-family="{FONT_SANS}" font-size="14" fill="#8bb1c3">{esc(PROFILE['tagline'])}</text>

    <!-- Quick Verified Meta Pills -->
    <g transform="translate(48, 316)">
      <rect x="0" y="0" width="166" height="30" rx="8" fill="#091d30" stroke="#13344d" stroke-width="1"/>
      <text x="14" y="19" font-family="{FONT_MONO}" font-size="11" fill="#8bb1c3"><tspan fill="#2dd4bf" font-weight="700">{data['public_repos']}</tspan> Public Repos</text>

      <rect x="178" y="0" width="128" height="30" rx="8" fill="#091d30" stroke="#13344d" stroke-width="1"/>
      <text x="192" y="19" font-family="{FONT_MONO}" font-size="11" fill="#8bb1c3"><tspan fill="#5eead4" font-weight="700">{data['total_stars']}</tspan> Total Stars</text>

      <rect x="318" y="0" width="180" height="30" rx="8" fill="#091d30" stroke="#13344d" stroke-width="1"/>
      <text x="332" y="19" font-family="{FONT_MONO}" font-size="11" fill="#8bb1c3"><tspan fill="#38bdf8" font-weight="700">B.Tech CS</tspan> &apos;24 Grad</text>
    </g>

    <!-- Right Portrait Frame -->
    <rect x="626" y="40" width="308" height="320" rx="18" fill="#040d18" fill-opacity="0.72" stroke="#14b8a6" stroke-opacity="0.38" stroke-width="1.2"/>
    <g clip-path="url(#hpFrame)">
      <circle class="h-ring" cx="780" cy="200" r="142" fill="none" stroke="#14b8a6" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="8 12"/>
      {hero_particles_block}
      <rect class="h-scan" x="626" y="40" width="308" height="44" fill="url(#heroScan)"/>
    </g>

    <!-- Portrait Corner Ticks -->
    <g stroke="#2dd4bf" stroke-width="1.8" fill="none" stroke-linecap="round">
      <path d="M 636 56 L 636 48 L 644 48"/>
      <path d="M 916 48 L 924 48 L 924 56"/>
      <path d="M 636 344 L 636 352 L 644 352"/>
      <path d="M 916 352 L 924 352 L 924 344"/>
    </g>
  </g>
</svg>
"""
    return svg


# ---------------------------------------------------------------------------
# About Me SVG
# ---------------------------------------------------------------------------
def build_about_svg(data: dict[str, Any]) -> str:
    w, h = 960, 292
    location_line = data["location"] or "India"

    # Build skill pill elements in two balanced rows inside right panel
    pills: list[str] = []
    px, py = 0, 0
    for skill in PROFILE["skills"]:
        pw = max(66, len(skill) * 8.4 + 28)
        if px + pw > 392:
            px = 0
            py += 38
        pills.append(
            f'<g transform="translate({px:.0f}, {py})">'
            f'<rect x="0" y="0" width="{pw:.0f}" height="29" rx="7" fill="#092133" stroke="#14b8a6" stroke-opacity="0.45" stroke-width="1"/>'
            f'<text x="{pw / 2:.1f}" y="18.5" text-anchor="middle" font-family="{FONT_MONO}" font-size="11.5" font-weight="600" fill="#99f6e4">{esc(skill)}</text>'
            f'</g>'
        )
        px += pw + 10

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="About {esc(PROFILE['name'])}">
  <defs>
    <linearGradient id="abBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061221"/>
      <stop offset="100%" stop-color="#091f31"/>
    </linearGradient>
    <linearGradient id="abBorder" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#14b8a6" stop-opacity="0.58"/>
      <stop offset="50%" stop-color="#13344d" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <style>
    @keyframes blinkCursor {{
      0%, 49% {{ opacity: 1; }}
      50%, 100% {{ opacity: 0; }}
    }}
    .cursor {{ animation: blinkCursor 1.1s step-end infinite; }}
  </style>

  <rect x="2" y="2" width="{w - 4}" height="{h - 4}" rx="18" fill="url(#abBg)" stroke="url(#abBorder)" stroke-width="1.3"/>

  <!-- Window Header -->
  <rect x="2" y="2" width="{w - 4}" height="40" rx="18" fill="#081a2b"/>
  <rect x="2" y="24" width="{w - 4}" height="18" fill="#081a2b"/>
  <line x1="2" y1="42" x2="{w - 2}" y2="42" stroke="#13344d" stroke-width="1"/>
  <circle cx="24" cy="22" r="5" fill="#fb7185" fill-opacity="0.85"/>
  <circle cx="42" cy="22" r="5" fill="#fbbf24" fill-opacity="0.85"/>
  <circle cx="60" cy="22" r="5" fill="#2dd4bf" fill-opacity="0.9"/>
  <text x="82" y="26" font-family="{FONT_MONO}" font-size="11.5" fill="#7ea6b8">about@developernagendra:~$</text>
  <text x="932" y="26" text-anchor="end" font-family="{FONT_MONO}" font-size="11" fill="#2dd4bf">profile.java</text>

  <!-- Left Code Card -->
  <g transform="translate(30, 64)" font-family="{FONT_MONO}" font-size="12.5">
    <text x="0" y="16" fill="#38bdf8">public class <tspan fill="#5eead4" font-weight="700">Developer</tspan> <tspan fill="#8bb1c3">{{</tspan></text>
    <text x="18" y="44" fill="#8bb1c3">String name      = <tspan fill="#99f6e4">&quot;{esc(PROFILE['name'])}&quot;</tspan>;</text>
    <text x="18" y="70" fill="#8bb1c3">String role      = <tspan fill="#99f6e4">&quot;Software &amp; Java Backend Dev&quot;</tspan>;</text>
    <text x="18" y="96" fill="#8bb1c3">String education = <tspan fill="#99f6e4">&quot;{esc(PROFILE['education'])}&quot;</tspan>;</text>
    <text x="18" y="122" fill="#8bb1c3">String location  = <tspan fill="#99f6e4">&quot;{esc(location_line)}&quot;</tspan>;</text>
    <text x="18" y="148" fill="#8bb1c3">String mission   = <tspan fill="#5eead4">&quot;Turning ideas into solutions&quot;</tspan>;</text>
    <text x="0" y="176" fill="#8bb1c3">}}</text>
    <rect class="cursor" x="18" y="164" width="7" height="14" rx="1" fill="#2dd4bf"/>
  </g>

  <!-- Vertical Divider -->
  <line x1="510" y1="62" x2="510" y2="{h - 24}" stroke="#13344d" stroke-width="1"/>

  <!-- Right Panel: Core Stack & Focus -->
  <g transform="translate(538, 64)">
    <text x="0" y="14" font-family="{FONT_MONO}" font-size="11.5" letter-spacing="1.4" fill="#2dd4bf">CORE TECH STACK</text>
    <g transform="translate(0, 30)">
      {''.join(pills)}
    </g>

    <text x="0" y="126" font-family="{FONT_MONO}" font-size="11.5" letter-spacing="1.4" fill="#38bdf8">WHAT DRIVES ME</text>
    <g transform="translate(0, 146)" font-family="{FONT_SANS}" font-size="13" fill="#c7e2ea">
      <circle cx="5" cy="-4" r="3" fill="#2dd4bf"/>
      <text x="16" y="0">{esc(PROFILE['phrases'][0])}</text>
      <circle cx="5" cy="22" r="3" fill="#38bdf8"/>
      <text x="16" y="26">{esc(PROFILE['phrases'][1])}</text>
      <circle cx="5" cy="48" r="3" fill="#5eead4"/>
      <text x="16" y="52">{esc(PROFILE['phrases'][2])}</text>
    </g>
  </g>
</svg>
"""
    return svg


# ---------------------------------------------------------------------------
# GitHub Stats SVG
# ---------------------------------------------------------------------------
def build_stats_svg(data: dict[str, Any]) -> str:
    w, h = 470, 270
    metrics = [
        ("Public Repos", str(data["public_repos"]), "#2dd4bf", "M 8 10 h 12 v 10 h -12 z M 11 10 v -3 h 6 v 3"),
        ("Total Stars", str(data["total_stars"]), "#5eead4", "M 14 5 l 2.4 5 5.6.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.6-.8z"),
        ("Contributions (1Y)", str(data["total_contribs"]), "#38bdf8", "M 6 16 l 4 -4 l 3 3 l 6 -7"),
        ("Followers", str(data["followers"]), "#99f6e4", "M 14 12 a 3.5 3.5 0 1 0 0 -7 a 3.5 3.5 0 0 0 0 7 M 8 20 c 0 -3.5 2.7 -5.5 6 -5.5 s 6 2 6 5.5"),
        ("Following", str(data["following"]), "#14b8a6", "M 9 13 h 10 m -3 -3 l 3 3 l -3 3"),
        ("Member Since", str(data["created_year"]), "#7dd3fc", "M 7 8 h 14 v 12 h -14 z M 10 6 v 4 M 18 6 v 4 M 7 12 h 14"),
    ]

    cards: list[str] = []
    for idx, (label, value, color, icon_path) in enumerate(metrics):
        col = idx % 2
        row = idx // 2
        x = 24 + col * 216
        y = 66 + row * 60
        cards.append(
            f'<g transform="translate({x}, {y})">'
            f'<rect x="0" y="0" width="206" height="50" rx="10" fill="#091d30" stroke="#13344d" stroke-width="1"/>'
            f'<rect x="0" y="10" width="3" height="30" rx="1.5" fill="{color}"/>'
            f'<path d="{icon_path}" fill="none" stroke="{color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(8, 12)"/>'
            f'<text x="40" y="21" font-family="{FONT_SANS}" font-size="11" fill="#7ea6b8">{esc(label)}</text>'
            f'<text x="40" y="40" font-family="{FONT_MONO}" font-size="17" font-weight="700" fill="#e6f4f7">{esc(value)}</text>'
            f'</g>'
        )

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="GitHub Statistics for {esc(PROFILE['username'])}">
  <defs>
    <linearGradient id="stBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061221"/>
      <stop offset="100%" stop-color="#091f31"/>
    </linearGradient>
    <linearGradient id="stBorder" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.58"/>
      <stop offset="100%" stop-color="#13344d" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="{w - 4}" height="{h - 4}" rx="18" fill="url(#stBg)" stroke="url(#stBorder)" stroke-width="1.3"/>
  <circle cx="30" cy="34" r="4" fill="#2dd4bf">
    <animate attributeName="opacity" values="1;0.35;1" dur="2.4s" repeatCount="indefinite"/>
  </circle>
  <text x="42" y="39" font-family="{FONT_SANS}" font-size="16" font-weight="700" fill="#e6f4f7">GitHub Statistics</text>
  <text x="{w - 24}" y="38" text-anchor="end" font-family="{FONT_MONO}" font-size="11" fill="#527a8e">@{esc(PROFILE['username'])}</text>
  {''.join(cards)}
  <text x="24" y="{h - 14}" font-family="{FONT_MONO}" font-size="9.5" fill="#4e768a">Live public data · Total forks: {data['total_forks']}</text>
</svg>
"""
    return svg


# ---------------------------------------------------------------------------
# Languages SVG (Real GitHub Repo Primary Languages)
# ---------------------------------------------------------------------------
def build_languages_svg(data: dict[str, Any]) -> str:
    w, h = 470, 270
    langs = data["languages"][:5]
    if not langs:
        langs = [{"name": "No data", "count": 0, "pct": 0.0, "color": "#64748b"}]

    # Donut ring segments
    cx, cy, radius = 92, 148, 56
    circumference = 2 * math.pi * radius
    offset = 0.0
    donut_arcs: list[str] = []
    for lang in langs:
        seg_len = circumference * (lang["pct"] / 100.0)
        if seg_len <= 0:
            continue
        donut_arcs.append(
            f'<circle cx="{cx}" cy="{cy}" r="{radius}" fill="none" stroke="{lang["color"]}" '
            f'stroke-width="16" stroke-dasharray="{seg_len:.2f} {circumference:.2f}" '
            f'stroke-dashoffset="-{offset:.2f}" transform="rotate(-90 {cx} {cy})"/>'
        )
        offset += seg_len

    # Right-side horizontal bars
    bars: list[str] = []
    bar_max_w = 228
    for i, lang in enumerate(langs):
        y = 74 + i * 33
        bw = max(8.0, bar_max_w * (lang["pct"] / 100.0))
        bars.append(
            f'<g transform="translate(188, {y})">'
            f'<circle cx="5" cy="0" r="4" fill="{lang["color"]}"/>'
            f'<text x="15" y="4" font-family="{FONT_SANS}" font-size="12" font-weight="600" fill="#e6f4f7">{esc(lang["name"])}</text>'
            f'<text x="256" y="4" text-anchor="end" font-family="{FONT_MONO}" font-size="11" fill="#8bb1c3">{lang["pct"]:.1f}% ({lang["count"]})</text>'
            f'<rect x="0" y="10" width="256" height="6.5" rx="3.25" fill="#0d2538"/>'
            f'<rect x="0" y="10" width="{bw:.1f}" height="6.5" rx="3.25" fill="{lang["color"]}">'
            f'<animate attributeName="opacity" values="0.82;1;0.82" dur="3.2s" begin="{i * 0.28:.2f}s" repeatCount="indefinite"/>'
            f'</rect>'
            f'</g>'
        )

    top_lang = langs[0]["name"]
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="Programming Languages Breakdown for {esc(PROFILE['username'])}">
  <defs>
    <linearGradient id="lgBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061221"/>
      <stop offset="100%" stop-color="#091f31"/>
    </linearGradient>
    <linearGradient id="lgBorder" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.58"/>
      <stop offset="100%" stop-color="#13344d" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="{w - 4}" height="{h - 4}" rx="18" fill="url(#lgBg)" stroke="url(#lgBorder)" stroke-width="1.3"/>
  <circle cx="30" cy="34" r="4" fill="#38bdf8">
    <animate attributeName="opacity" values="1;0.35;1" dur="2.6s" repeatCount="indefinite"/>
  </circle>
  <text x="42" y="39" font-family="{FONT_SANS}" font-size="16" font-weight="700" fill="#e6f4f7">Repo Languages</text>
  <text x="{w - 24}" y="38" text-anchor="end" font-family="{FONT_MONO}" font-size="11" fill="#527a8e">by repo count</text>

  <!-- Donut Chart -->
  <circle cx="{cx}" cy="{cy}" r="{radius}" fill="none" stroke="#0d2538" stroke-width="16"/>
  {''.join(donut_arcs)}
  <text x="{cx}" y="{cy - 4}" text-anchor="middle" font-family="{FONT_SANS}" font-size="11" fill="#7ea6b8">Top Lang</text>
  <text x="{cx}" y="{cy + 14}" text-anchor="middle" font-family="{FONT_MONO}" font-size="12.5" font-weight="700" fill="#5eead4">{esc(truncate(top_lang, 11))}</text>

  <!-- Horizontal Bars -->
  {''.join(bars)}
  <text x="24" y="{h - 14}" font-family="{FONT_MONO}" font-size="9.5" fill="#4e768a">Computed from public non-fork repositories</text>
</svg>
"""
    return svg


# ---------------------------------------------------------------------------
# Contributions Heatmap SVG (Real 52-week GitHub Contribution Activity)
# ---------------------------------------------------------------------------
def build_contributions_svg(data: dict[str, Any]) -> str:
    w, h = 960, 232
    days = data["days"]
    level_colors = {
        0: "#0b2234",
        1: "#0f4f59",
        2: "#0d9488",
        3: "#2dd4bf",
        4: "#99f6e4",
    }

    # Build grid aligned to Sun..Sat columns (last 53 weeks)
    weeks: list[list[tuple[str, int]]] = []
    if days:
        parsed = []
        for ds, lvl in days:
            try:
                dt = datetime.strptime(ds, "%Y-%m-%d")
                parsed.append((dt, ds, lvl))
            except ValueError:
                continue
        parsed.sort(key=lambda item: item[0])

        # Group by calendar week starting Sunday
        current_week: list[tuple[str, int]] = []
        first_dow = (parsed[0][0].weekday() + 1) % 7  # Sun=0..Sat=6
        for _ in range(first_dow):
            current_week.append(("", -1))
        for dt, ds, lvl in parsed:
            current_week.append((ds, lvl))
            if len(current_week) == 7:
                weeks.append(current_week)
                current_week = []
        if current_week:
            while len(current_week) < 7:
                current_week.append(("", -1))
            weeks.append(current_week)
        weeks = weeks[-53:]

    start_x = 58
    start_y = 84
    cell = 12
    gap = 4.4

    cells_svg: list[str] = []
    month_labels: list[str] = []
    seen_months: set[tuple[int, int]] = set()

    for wi, week in enumerate(weeks):
        wx = start_x + wi * (cell + gap)
        # Month label if first valid date in week starts a new month
        for ds, lvl in week:
            if ds:
                dt = datetime.strptime(ds, "%Y-%m-%d")
                key = (dt.year, dt.month)
                if key not in seen_months and wi < len(weeks) - 1:
                    seen_months.add(key)
                    month_labels.append(
                        f'<text x="{wx:.1f}" y="{start_y - 10}" font-family="{FONT_MONO}" font-size="10" fill="#5d879b">{dt.strftime("%b")}</text>'
                    )
                break
        for di, (ds, lvl) in enumerate(week):
            if lvl < 0:
                continue
            wy = start_y + di * (cell + gap)
            fill = level_colors.get(lvl, level_colors[0])
            if lvl > 0:
                cells_svg.append(
                    f'<rect x="{wx:.1f}" y="{wy:.1f}" width="{cell}" height="{cell}" rx="3" fill="{fill}">'
                    f'<title>{ds}: level {lvl}</title>'
                    f'</rect>'
                )
            else:
                cells_svg.append(
                    f'<rect x="{wx:.1f}" y="{wy:.1f}" width="{cell}" height="{cell}" rx="3" fill="{fill}" stroke="#123047" stroke-width="0.6"/>'
                )

    day_labels = [(1, "Mon"), (3, "Wed"), (5, "Fri")]
    day_label_svg = "".join(
        f'<text x="46" y="{start_y + di * (cell + gap) + 9.5:.1f}" text-anchor="end" font-family="{FONT_MONO}" font-size="9.5" fill="#527a8e">{lbl}</text>'
        for di, lbl in day_labels
    )

    legend_x = w - 168
    legend_cells = "".join(
        f'<rect x="{legend_x + i * 15}" y="{h - 27}" width="11" height="11" rx="2.5" fill="{level_colors[i]}"/>'
        for i in range(5)
    )

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="Contribution Activity Heatmap for {esc(PROFILE['username'])}">
  <defs>
    <linearGradient id="ctBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061221"/>
      <stop offset="100%" stop-color="#091f31"/>
    </linearGradient>
    <linearGradient id="ctBorder" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#14b8a6" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.50"/>
    </linearGradient>
  </defs>

  <rect x="2" y="2" width="{w - 4}" height="{h - 4}" rx="18" fill="url(#ctBg)" stroke="url(#ctBorder)" stroke-width="1.3"/>
  <circle cx="30" cy="34" r="4" fill="#2dd4bf">
    <animate attributeName="opacity" values="1;0.35;1" dur="2.2s" repeatCount="indefinite"/>
  </circle>
  <text x="42" y="39" font-family="{FONT_SANS}" font-size="16" font-weight="700" fill="#e6f4f7">Contribution Activity</text>

  <!-- Real summary chips -->
  <g transform="translate(530, 20)" font-family="{FONT_MONO}" font-size="11">
    <rect x="0" y="0" width="142" height="26" rx="7" fill="#091d30" stroke="#13344d" stroke-width="1"/>
    <text x="71" y="17" text-anchor="middle" fill="#8bb1c3"><tspan fill="#2dd4bf" font-weight="700">{data['total_contribs']}</tspan> total (1Y)</text>
    <rect x="152" y="0" width="128" height="26" rx="7" fill="#091d30" stroke="#13344d" stroke-width="1"/>
    <text x="216" y="17" text-anchor="middle" fill="#8bb1c3"><tspan fill="#5eead4" font-weight="700">{data['active_days']}</tspan> active days</text>
    <rect x="290" y="0" width="116" height="26" rx="7" fill="#091d30" stroke="#13344d" stroke-width="1"/>
    <text x="348" y="17" text-anchor="middle" fill="#8bb1c3"><tspan fill="#38bdf8" font-weight="700">{data['longest_streak']}d</tspan> streak</text>
  </g>

  {''.join(month_labels)}
  {day_label_svg}
  {''.join(cells_svg)}

  <text x="58" y="{h - 17}" font-family="{FONT_MONO}" font-size="9.5" fill="#4e768a">Source: github.com/users/{esc(PROFILE['username'])}/contributions</text>
  <text x="{legend_x - 8}" y="{h - 17}" text-anchor="end" font-family="{FONT_MONO}" font-size="9.5" fill="#527a8e">Less</text>
  {legend_cells}
  <text x="{legend_x + 79}" y="{h - 17}" font-family="{FONT_MONO}" font-size="9.5" fill="#527a8e">More</text>
</svg>
"""
    return svg


# ---------------------------------------------------------------------------
# Featured Repositories SVG (6 real public repos)
# ---------------------------------------------------------------------------
def build_repositories_svg(data: dict[str, Any]) -> str:
    w, h = 960, 326
    repos = data["featured_repos"][:6]

    cards: list[str] = []
    card_w, card_h = 290, 108
    for idx, r in enumerate(repos):
        col = idx % 3
        row = idx // 3
        x = 28 + col * 307
        y = 70 + row * 124
        name = truncate(r.get("name", ""), 26)
        lang = r.get("language") or "Mixed"
        lang_color = LANG_COLORS.get(lang, LANG_COLORS["Other"])
        stars = int(r.get("stargazers_count", 0))
        forks = int(r.get("forks_count", 0))
        updated = (r.get("updated_at") or "")[:10]
        raw_desc = (r.get("description") or "").strip()
        desc_line = truncate(raw_desc if raw_desc else "Public GitHub repository", 36)

        cards.append(
            f'<g transform="translate({x}, {y})">'
            f'<rect x="0" y="0" width="{card_w}" height="{card_h}" rx="12" fill="#091d30" stroke="#13344d" stroke-width="1"/>'
            f'<rect x="14" y="0" width="{card_w - 28}" height="3" rx="1.5" fill="{lang_color}" fill-opacity="0.78"/>'
            f'<text x="16" y="30" font-family="{FONT_MONO}" font-size="13" font-weight="700" fill="#5eead4">{esc(name)}</text>'
            f'<text x="16" y="54" font-family="{FONT_SANS}" font-size="11.5" fill="#8bb1c3">{esc(desc_line)}</text>'
            f'<circle cx="21" cy="84" r="4.2" fill="{lang_color}"/>'
            f'<text x="31" y="88" font-family="{FONT_MONO}" font-size="11" fill="#c7e2ea">{esc(lang)}</text>'
            f'<text x="146" y="88" font-family="{FONT_MONO}" font-size="10.5" fill="#7ea6b8">★ {stars}  ⑂ {forks}</text>'
            f'<text x="{card_w - 14}" y="88" text-anchor="end" font-family="{FONT_MONO}" font-size="10" fill="#4e768a">{esc(updated)}</text>'
            f'</g>'
        )

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="Featured Public Repositories for {esc(PROFILE['username'])}">
  <defs>
    <linearGradient id="rpBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061221"/>
      <stop offset="100%" stop-color="#091f31"/>
    </linearGradient>
    <linearGradient id="rpBorder" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.50"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="{w - 4}" height="{h - 4}" rx="18" fill="url(#rpBg)" stroke="url(#rpBorder)" stroke-width="1.3"/>
  <circle cx="30" cy="34" r="4" fill="#5eead4">
    <animate attributeName="opacity" values="1;0.35;1" dur="2.5s" repeatCount="indefinite"/>
  </circle>
  <text x="42" y="39" font-family="{FONT_SANS}" font-size="16" font-weight="700" fill="#e6f4f7">Featured Public Repositories</text>
  <text x="{w - 28}" y="38" text-anchor="end" font-family="{FONT_MONO}" font-size="11" fill="#527a8e">{data['public_repos']} public repos total</text>
  {''.join(cards)}
</svg>
"""
    return svg


# ---------------------------------------------------------------------------
# README Generator
# ---------------------------------------------------------------------------
def build_readme(data: dict[str, Any]) -> str:
    rows = []
    for r in data["featured_repos"][:6]:
        name = r.get("name", "")
        url = r.get("html_url", f"https://github.com/{PROFILE['username']}/{name}")
        lang = r.get("language") or "—"
        stars = int(r.get("stargazers_count", 0))
        updated = (r.get("updated_at") or "")[:10]
        desc = (r.get("description") or "Public GitHub repository").replace("|", "\\|").strip()
        rows.append(f"| [**{name}**]({url}) | `{lang}` | ⭐ {stars} | {updated} | {desc} |")

    repo_table = "\n".join(rows)

    skill_badges = " ".join(
        [
            "![Java](https://img.shields.io/badge/Java-071525?style=for-the-badge&logo=openjdk&logoColor=2dd4bf)",
            "![Spring Boot](https://img.shields.io/badge/Spring_Boot-071525?style=for-the-badge&logo=springboot&logoColor=2dd4bf)",
            "![Hibernate](https://img.shields.io/badge/Hibernate-071525?style=for-the-badge&logo=hibernate&logoColor=5eead4)",
            "![React](https://img.shields.io/badge/React-071525?style=for-the-badge&logo=react&logoColor=38bdf8)",
            "![JavaScript](https://img.shields.io/badge/JavaScript-071525?style=for-the-badge&logo=javascript&logoColor=5eead4)",
            "![SQL](https://img.shields.io/badge/SQL-071525?style=for-the-badge&logo=mysql&logoColor=2dd4bf)",
            "![MongoDB](https://img.shields.io/badge/MongoDB-071525?style=for-the-badge&logo=mongodb&logoColor=2dd4bf)",
            "![Git](https://img.shields.io/badge/Git-071525?style=for-the-badge&logo=git&logoColor=38bdf8)",
        ]
    )

    readme = f"""<div align="center">

<img src="./assets/hero.svg" alt="{PROFILE['name']} - Animated Hero Banner" width="100%" />

<br />

<p>
  <a href="{PROFILE['github_url']}">
    <img src="https://img.shields.io/badge/GitHub-Developernagendra-071525?style=for-the-badge&logo=github&logoColor=2dd4bf" alt="GitHub" />
  </a>
  <a href="{PROFILE['linkedin_url']}">
    <img src="https://img.shields.io/badge/LinkedIn-Connect-071525?style=for-the-badge&logo=linkedin&logoColor=38bdf8" alt="LinkedIn" />
  </a>
</p>

<p>
  <sub><b>{PROFILE['phrases'][0]}</b> &nbsp;•&nbsp; <b>{PROFILE['phrases'][1]}</b> &nbsp;•&nbsp; <b>{PROFILE['phrases'][2]}</b></sub>
</p>

</div>

---

## 👨‍💻 About Me

<div align="center">
  <img src="./assets/about.svg" alt="About {PROFILE['name']}" width="100%" />
</div>

- **Role:** {PROFILE['role']}
- **Education:** {PROFILE['education']}
- **Tagline:** *{PROFILE['tagline']}*

---

## 🛠️ Skills & Technologies

<div align="center">

{skill_badges}

</div>

---

## 📊 GitHub Analytics

<div align="center">
  <table width="100%">
    <tr>
      <td width="50%" align="center" valign="top">
        <img src="./assets/stats.svg" alt="GitHub Statistics" width="100%" />
      </td>
      <td width="50%" align="center" valign="top">
        <img src="./assets/languages.svg" alt="Repository Languages" width="100%" />
      </td>
    </tr>
  </table>
</div>

---

## 📅 Contribution Activity

<div align="center">
  <img src="./assets/contributions.svg" alt="Contribution Activity Heatmap" width="100%" />
</div>

---

## 🚀 Featured Public Repositories

<div align="center">
  <img src="./assets/repositories.svg" alt="Featured Public Repositories" width="100%" />
</div>

<br />

| Repository | Language | Stars | Updated | Description |
| :--- | :---: | :---: | :---: | :--- |
{repo_table}

---

<div align="center">

<sub>Generated automatically with Python 3, Pillow &amp; NumPy via <code>build.py</code> · Refreshed daily by GitHub Actions</sub>
<br />
<sub>Last updated: <b>{data['generated_at']}</b> · All statistics fetched live from GitHub</sub>

</div>
"""
    return readme


# ---------------------------------------------------------------------------
# Entry Point
# ---------------------------------------------------------------------------
def main() -> int:
    parser = argparse.ArgumentParser(description="Build animated GitHub profile README & SVGs.")
    parser.add_argument("--refresh", action="store_true", help="Fetch fresh data from GitHub.")
    parser.add_argument("--offline", action="store_true", help="Use cached data only.")
    args = parser.parse_args()

    ASSETS.mkdir(parents=True, exist_ok=True)

    print(f"[build] Loading GitHub data for @{PROFILE['username']}...")
    data = load_github_data(PROFILE["username"], refresh=args.refresh, offline=args.offline)
    print(
        f"[build] Data loaded: {data['public_repos']} public repos, "
        f"{data['total_stars']} stars, {data['total_contribs']} contributions (1Y), "
        f"{len(data['languages'])} languages."
    )

    photo = find_photo()
    if photo:
        print(f"[build] Generating animated dot-particle portrait from {photo.name}...")
    else:
        print("[build] No local photo found; reusing existing generated portrait assets.")

    portrait_svg, hero_particles = build_portrait_svg(photo)
    (ASSETS / "portrait.svg").write_text(portrait_svg, encoding="utf-8")

    (ASSETS / "hero.svg").write_text(build_hero_svg(hero_particles, data), encoding="utf-8")
    (ASSETS / "about.svg").write_text(build_about_svg(data), encoding="utf-8")
    (ASSETS / "stats.svg").write_text(build_stats_svg(data), encoding="utf-8")
    (ASSETS / "languages.svg").write_text(build_languages_svg(data), encoding="utf-8")
    (ASSETS / "contributions.svg").write_text(build_contributions_svg(data), encoding="utf-8")
    (ASSETS / "repositories.svg").write_text(build_repositories_svg(data), encoding="utf-8")
    (ROOT / "README.md").write_text(build_readme(data), encoding="utf-8")

    print("[build] Successfully generated all assets in assets/ and README.md!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
