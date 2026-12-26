#!/usr/bin/env python3
"""
Repeatable Photorealistic Murder Stills & Gore UI Frame Pipeline (v4.0).

Reads raw 35mm horror photographs from tools/raw_murder_stills/ and outputs
optimized full-screen 9:16 death stills (death_1..10.jpg), 16:9 reel Polaroid
crops (thumb_1..10.jpg), the skulls/chains/severed-fingers iron UI plaque
(gore_ui.jpg), and the blood-splattered survivor still (survived.jpg) into
app/src/main/assets/stills/.
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "tools", "raw_murder_stills")
OUT = os.path.join(ROOT, "app", "src", "main", "assets", "stills")


def main():
    os.makedirs(OUT, exist_ok=True)
    for lvl in range(1, 11):
        src = os.path.join(RAW, f"death_{lvl}_raw.jpg")
        if not os.path.exists(src):
            continue
        img = Image.open(src).convert("RGB")
        img.resize((720, 1280), Image.Resampling.LANCZOS).save(
            os.path.join(OUT, f"death_{lvl}.jpg"), quality=84, optimize=True
        )
        w, h = img.size
        crop_h = int(w * 9 / 16)
        top = int(h * 0.14)
        img.crop((0, top, w, min(h, top + crop_h))).resize((480, 270), Image.Resampling.LANCZOS).save(
            os.path.join(OUT, f"thumb_{lvl}.jpg"), quality=83, optimize=True
        )

    gore = os.path.join(RAW, "gore_ui_raw.jpg")
    if os.path.exists(gore):
        Image.open(gore).convert("RGB").resize((960, 540), Image.Resampling.LANCZOS).save(
            os.path.join(OUT, "gore_ui.jpg"), quality=86, optimize=True
        )

    surv = os.path.join(RAW, "survived_raw.jpg")
    if os.path.exists(surv):
        Image.open(surv).convert("RGB").resize((720, 1280), Image.Resampling.LANCZOS).save(
            os.path.join(OUT, "survived.jpg"), quality=85, optimize=True
        )
    print("Rebuilt all photorealistic stills in", OUT)


if __name__ == "__main__":
    main()
