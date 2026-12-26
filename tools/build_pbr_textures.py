#!/usr/bin/env python3
"""
Repeatable PBR Texture Pipeline for Final Girl 3D.

Reads raw source textures from tools/raw_textures/ (or custom input directory),
applies seamless edge cross-blending, computes tangent-space normal maps (_norm.jpg)
and surface roughness maps (_rough.jpg), and outputs optimized textures to
app/src/main/assets/textures/.

Usage:
    python3 tools/build_pbr_textures.py [--size 512]
"""
import argparse
import math
import os
from PIL import Image

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(ROOT_DIR, "tools", "raw_textures")
OUT_DIR = os.path.join(ROOT_DIR, "app", "src", "main", "assets", "textures")


def build_pbr(src_path: str, out_name: str, size: int = 512, strength: float = 3.6, wet_puddles: bool = False):
    img = Image.open(src_path).convert("RGB").resize((size, size), Image.Resampling.LANCZOS)
    px = img.load()
    margin = max(16, size // 16)

    # Seamless border cross-fade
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
                rv = max(25, min(245, int((0.18 + diff * 1.4) * 255.0)))
            else:
                lum = g[yc + x] / 255.0
                rv = max(70, min(250, int((0.58 + (0.5 - lum) * 0.42) * 255.0)))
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
    parser.add_argument("--size", type=int, default=512, help="Output PBR texture resolution (e.g. 512 or 1024)")
    args = parser.parse_args()

    os.makedirs(OUT_DIR, exist_ok=True)

    poster_src = os.path.join(RAW_DIR, "poster_raw.jpg")
    if os.path.exists(poster_src):
        poster = Image.open(poster_src).convert("RGB").resize((720, 1280), Image.Resampling.LANCZOS)
        poster.save(os.path.join(OUT_DIR, "poster.jpg"), quality=86, optimize=True)

    specs = [
        ("road_raw.jpg", "road", 3.6, True),
        ("wood_raw.jpg", "wood", 3.8, False),
        ("stone_raw.jpg", "stone", 4.0, True),
        ("bark_raw.jpg", "bark", 4.2, False),
    ]
    for raw_file, name, strength, wet in specs:
        src = os.path.join(RAW_DIR, raw_file)
        if os.path.exists(src):
            print(f"Building PBR set '{name}' ({args.size}x{args.size})...")
            build_pbr(src, name, size=args.size, strength=strength, wet_puddles=wet)


if __name__ == "__main__":
    main()
