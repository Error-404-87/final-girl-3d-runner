# AGENTS.md — Architecture & Scaling Guide for AI Agents (v4.0 Grindhouse Gore Edition)

This document provides everything an autonomous coding agent or human developer needs to modify, extend, or scale **Final Girl 3D: 1984** (`com.horror80s.finalgirlrunner`).

## Start here for every agent

- Read [STATUS.md](STATUS.md), then [ROADMAP.md](ROADMAP.md). The roadmap is a backlog of **proposed** work, not authorization to implement every item. Work only on the requested task ID(s) or explicit user requests.
- Fetch the latest branch, preserve known versioned checkpoints (`releases/FinalGirl3D-v3.0-S24Plus.apk`, `releases/FinalGirl3D-v4.0-S24Plus.apk`) and any uncommitted work. Keep documentation and source together; commit and push verified checkpoints regularly so another agent can resume.
- Prefer repository-relative assets and instructions. Do not search external drives or regenerate assets unless an actual missing dependency or explicit user request requires it. Do not use paid services without approval.
- Run targeted checks before full builds; preserve offline behavior, app ID, original signing identity, saved progress and previous APKs. Do not commit signing secrets. Update [STATUS.md](STATUS.md) with exact tests, branch, commit and outstanding work; do not claim a physical-device test unless performed.
- See [ROADMAP.md](ROADMAP.md) for task IDs, priorities, and acceptance criteria.

---

## 1. High-Level Architecture (v4.0)

* **Native Android Shell (`app/src/main/java/com/horror80s/finalgirlrunner/MainActivity.kt`)**:
  * Portrait fullscreen edge-to-edge (`shortEdges` cutout mode, `FLAG_KEEP_SCREEN_ON`).
  * Serves `app/src/main/assets/` offline via `androidx.webkit.WebViewAssetLoader` over `https://appassets.androidplatform.net/assets/index.html`.
  * Exposes `AndroidBridge.vibrate(ms, amplitude)` for native haptics.
* **Photorealistic Stills & Grindhouse Gore UI (`app/src/main/assets/stills/` & `index.html`)**:
  * `death_1.jpg` .. `death_10.jpg`: Full-screen `720x1280` 9:16 photorealistic 35mm slasher murder stills tied to each level's specific environment and killer roster, displayed with a Ken Burns zoom on Game Over.
  * `thumb_1.jpg` .. `thumb_10.jpg`: `480x270` photorealistic slasher film-reel cards used in the horizontal reel selector and the Torn Crime-Scene Evidence Polaroid.
  * `gore_ui.jpg`: Photorealistic rusted iron, skulls, heavy chains, severed fingers, bones, and blood-pool plaque texture skinning all game cards, HUD bars, banners, and buttons (paired with jagged `clip-path` polygon edges and dripping SVG arterial blood headers).
  * `survived.jpg`: Photorealistic 35mm blood-splattered Final Girl dawn highway survivor still shown on Chapter Clear and Victory screens.
  * Raw full-resolution originals are preserved in `tools/raw_murder_stills/` and processed via `python3 tools/build_murder_stills.py`.
* **ES Module 3D HDR Engine (`app/src/main/assets/`)**:
  * `jsm/`: Bundled offline Three.js r160 (`three.module.js`) + `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `ShaderPass`, `MaskPass`, and `OutputPass`.
  * `textures/`: 6 seamless PBR texture sets (`road`, `cobble`, `wood`, `stone`, `grate`, `bark` with `_norm.jpg` and `_rough.jpg`, built from `tools/raw_textures/` via `python3 tools/build_pbr_textures.py`) + `sky_storm.jpg` + `poster.jpg`.
  * `audio.js`: 11-track procedural 1980s horror synthesizer (unique score per level + menu) & spatial weapon/vehicle SFX.
  * `levels.js`: Declarative `HORROR_LEVELS` configuration (including `thumbPhoto`, `deathPhoto`, `deathTitle`, `deathEpitaph`, `musicTrack`, and `mechanic` per level).
  * `models.js` & `game.js`: 3D character/slasher/hazard builders and WebGL2 gameplay loop implementing all 10 per-level gameplay mechanics.

---

## 2. Build & Verification Commands

```bash
# Validate JS modules
node --check app/src/main/assets/audio.js
node --check app/src/main/assets/levels.js
node --check app/src/main/assets/models.js
node --check app/src/main/assets/game.js

# Rebuild PBR textures or photorealistic murder stills
python3 tools/build_pbr_textures.py --size 512
python3 tools/build_murder_stills.py

# Assemble Android APK
./gradlew assembleDebug --no-daemon
```
