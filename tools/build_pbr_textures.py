#!/usr/bin/env python3
"""
Repeatable PBR Texture Pipeline for Final Girl 3D (v3.0 Cinematic Edition).

Reads raw source textures from tools/raw_textures/, applies seamless edge
cross-blending, computes tangent-space normal maps (_norm.jpg) and surface
roughness maps (_rough.jpg), and outputs optimized HD textures to
app/src/main/assets/textures/.

Usage:
    python3 tools/build_pbr_textures.py [--size 768]
"""
import argparse
import math
import os
from PIL import Image

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(ROOT_DIR, "tools", "raw_textures")
OUT_DIR = os.path.join(ROOT_DIR, "app", "src", "main", "assets", "textures")


def build_pbr(src_path: str, out_name: str, size: int = 768, strength: float = 3.6, wet_puddles: bool = False):
    img = Image.open(src_path).convert("RGB").resize((size, size), Image.Resampling.LANCZOS)
    px = img.load()
    margin = max(16, size // 16)

    for y in range(size):
        for i in range(margin):
            a = i / float(margin)
            r1, g1, b1 = px[i, y]
            r2, g2, b2 = px[size - 1 - i, y]
            mr, mg, mb = (r1 + r2) * 0.5, (g1 + g2) * 0.5, (b1 + b2) * 0.5
            px[i, y] = (int(a * r1 + (1 - a) * mr), int(a * g1 + (1 - a) * mg), int(a * b1 + (1 - a) * mb))
            px[size - 1 - i, y] = (int(a * r2 + (1 - a) * mr), int(a * g2 + (1 - a) * mg), int(a * b2 + (1 - a) * mb))

    for x in range(size):
        for i in range(margin):
            a = i / float(margin)
            r1, g1, b1 = px[x, i]
            r2, g2, b2 = px[x, size - 1 - i]
            mr, mg, mb = (r1 + r2) * 0.5, (g1 + g2) * 0.5, (b1 + b2) * 0.5
            px[x, i] = (int(a * r1 + (1 - a) * mr), int(a * g1 + (1 - a) * mg), int(a * b1 + (1 - a) * mb))
            px[x, size - 1 - i] = (int(a * r2 + (1 - a) * mr), int(a * g2 + (1 - a) * mg), int(a * b2 + (1 - a) * mb))

    img.save(os.path.join(OUT_DIR, f"{out_name}.jpg"), quality=86, optimize=True)

    gray = img.convert("L")
    g = gray.tobytes()
    norm_bytes = bytearray(size * size * 3)
    rough_bytes = bytearray(size * size * 3)

    for y in range(size):
        ym = ((y - 1) % size) * size
        yp = ((y + 1) % size) * size
        yc = y * size
        for x in range(size):
            xm = (x - 1) % size
            xp = (x + 1) % size
            dx = ((g[yc + xp] - g[yc + xm]) / 255.0) * strength
            dy = ((g[yp + x] - g[ym + x]) / 255.0) * strength
            inv = 1.0 / math.sqrt(dx * dx + dy * dy + 1.0)
            idx = (yc + x) * 3
            norm_bytes[idx] = max(0, min(255, int((-dx * inv * 0.5 + 0.5) * 255.0)))
            norm_bytes[idx + 1] = max(0, min(255, int((-dy * inv * 0.5 + 0.5) * 255.0)))
            norm_bytes[idx + 2] = max(0, min(255, int((inv * 0.5 + 0.5) * 255.0)))

            if wet_puddles:
                diff = abs(dx) + abs(dy)
                rv = max(18, min(240, int((0.14 + diff * 1.45) * 255.0)))
            else:
                lum = g[yc + x] / 255.0
                rv = max(60, min(248, int((0.54 + (0.5 - lum) * 0.42) * 255.0)))
            rough_bytes[idx] = rv
            rough_bytes[idx + 1] = rv
            rough_bytes[idx + 2] = rv

    Image.frombytes("RGB", (size, size), bytes(norm_bytes)).save(
        os.path.join(OUT_DIR, f"{out_name}_norm.jpg"), quality=82, optimize=True
    )
    Image.frombytes("RGB", (size, size), bytes(rough_bytes)).save(
        os.path.join(OUT_DIR, f"{out_name}_rough.jpg"), quality=80, optimize=True
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--size", type=int, default=768, help="Output PBR texture resolution")
    args = parser.parse_args()

    os.makedirs(OUT_DIR, exist_ok=True)

    poster_src = os.path.join(RAW_DIR, "poster_raw.jpg")
    if os.path.exists(poster_src):
        poster = Image.open(poster_src).convert("RGB").resize((810, 1440), Image.Resampling.LANCZOS)
        poster.save(os.path.join(OUT_DIR, "poster.jpg"), quality=88, optimize=True)

    sky_src = os.path.join(RAW_DIR, "sky_storm_raw.jpg")
    if os.path.exists(sky_src):
        sky = Image.open(sky_src).convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS)
        px = sky.load()
        m = 64
        for y in range(720):
            for i in range(m):
                a = i / float(m)
                r1, g1, b1 = px[i, y]
                r2, g2, b2 = px[1279 - i, y]
                mr, mg, mb = (r1 + r2) * 0.5, (g1 + g2) * 0.5, (b1 + b2) * 0.5
                px[i, y] = (int(a * r1 + (1 - a) * mr), int(a * g1 + (1 - a) * mg), int(a * b1 + (1 - a) * mb))
                px[1279 - i, y] = (int(a * r2 + (1 - a) * mr), int(a * g2 + (1 - a) * mg), int(a * b2 + (1 - a) * mb))
        sky.save(os.path.join(OUT_DIR, "sky_storm.jpg"), quality=86, optimize=True)

    specs = [
        ("road_raw.jpg", "road", 3.8, True),
        ("wood_raw.jpg", "wood", 3.9, False),
        ("stone_raw.jpg", "stone", 4.1, True),
        ("bark_raw.jpg", "bark", 4.3, False),
        ("cobble_raw.jpg", "cobble", 4.2, True),
        ("grate_raw.jpg", "grate", 4.0, False),
    ]
    for raw_file, name, strength, wet in specs:
        src = os.path.join(RAW_DIR, raw_file)
        if os.path.exists(src):
            print(f"Building PBR set '{name}' ({args.size}x{args.size})...")
            build_pbr(src, name, size=args.size, strength=strength, wet_puddles=wet)


if __name__ == "__main__":
    main()
