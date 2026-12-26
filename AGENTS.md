# AGENTS.md — Architecture & Scaling Guide for AI Agents (v3.0 Cinematic Edition)

This document provides everything an autonomous coding agent or human developer needs to modify, extend, or scale **Final Girl 3D: 1984** (`com.horror80s.finalgirlrunner`).

## Start here for every agent

- Read [STATUS.md](STATUS.md), then [ROADMAP.md](ROADMAP.md). The roadmap is a backlog of **proposed** work, not authorization to implement every item. Work only on the requested task ID(s).
- Fetch the latest branch, preserve the known v3.0 checkpoint and any uncommitted work. Use a focused feature branch; avoid parallel edits to the same files. Keep documentation and source together; commit and push verified checkpoints regularly so another agent can resume.
- Prefer repository-relative assets and instructions. Do not search external drives or regenerate assets unless an actual missing dependency requires it and the owner approves. Do not use paid services without approval.
- Run targeted checks before full builds; preserve offline behavior, app ID, original signing identity, saved progress and previous APKs. Do not commit signing secrets. Update STATUS.md with exact tests, branch, commit and outstanding work; do not claim a physical-device test unless performed.
- See ROADMAP.md for task IDs, priorities, and acceptance criteria. Start with reliability and gameplay before adding levels.

---

## 1. High-Level Architecture (v3.0)

* **Native Android Shell (`app/src/main/java/com/horror80s/finalgirlrunner/MainActivity.kt`)**:
  * Portrait fullscreen edge-to-edge (`shortEdges` cutout mode, `FLAG_KEEP_SCREEN_ON`).
  * Serves `app/src/main/assets/` offline via `androidx.webkit.WebViewAssetLoader` over `https://appassets.androidplatform.net/assets/index.html`, enabling native ES Modules (`<script type="importmap">`), WebGL 2 HDR rendering, `.woff2` fonts, and zero network permissions.
  * Exposes `AndroidBridge.vibrate(ms, amplitude)` for Samsung linear-actuator haptics.
* **ES Module 3D HDR Engine (`app/src/main/assets/`)**:
  * `jsm/`: Bundled offline Three.js r160 (`three.module.js`) + `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `ShaderPass`, `MaskPass`, and `OutputPass`.
  * `fonts/`: Bundled offline `.woff2` display fonts (`CinzelBold.woff2`, `BebasNeue.woff2`, `RajdhaniSemiBold.woff2`, `RajdhaniBold.woff2`).
  * `textures/`: 6 HD `768x768` seamless PBR texture sets (`road`, `cobble`, `wood`, `stone`, `grate`, `bark` with `_norm.jpg` and `_rough.jpg`) + `sky_storm.jpg` panoramic storm sky dome + `poster.jpg`.
  * `audio.js`: 11-track procedural 1980s horror synthesizer (`HorrorAudio.tracks[0..10]`) with distinct instruments (`celesta`, `pizzicato`, `synth_arp`, `carpenter_piano`, `metallic_stab`, `harbor_bell`, `pipe_organ`, `goblin_lead`), distinct bass patches, percussion styles, cathedral convolution reverb, stereo tape delay, and spatial weapon/vehicle SFX.
  * `levels.js`: Declarative array `HORROR_LEVELS` mapping each of the 10 chapters to its `musicTrack`, `mechanic` ID, `groundTex`, `curbTex`, `bloomStrength`, sky/fog/lamp colors, weather, and active slasher roster.
  * `models.js`: High-detail PBR & HDR-emissive builders for the Final Girl heroine, 5 iconic slashers with weapon motion-arcs, and 3D set-pieces (`BEAR_TRAP`, `TOY_CRATE`, `PENDULUM_SAW`, `ABYSS_GAP`, `CROSSROADS_GATE`, `POSSESSED_CAR`, `STEAM_GEYSER`).
  * `game.js` & `index.html`: Boutique horror cinema UI (live 3D chapter spotlight selector, vector SVG HUD, turn prompts, battery gauge) + 120Hz WebGL2 post-processing loop implementing all 10 per-level gameplay mechanics.

---

## 2. Build & Fast Verification Commands

### Validate ES Module Syntax & Import Graph
```bash
node --check app/src/main/assets/audio.js
node --check app/src/main/assets/levels.js
node --check app/src/main/assets/models.js
node --check app/src/main/assets/game.js
```

### Instant Desktop / Headless Browser Preview
```bash
python3 -m http.server 8080 --directory app/src/main/assets
```

### Rebuild or Upscale PBR Textures (768px -> 1024px / 2048px)
Raw source textures live in `tools/raw_textures/`:
```bash
python3 tools/build_pbr_textures.py --size 1024
```

### Assemble Android APK
```bash
./gradlew assembleDebug --no-daemon
```
Output: `app/build/outputs/apk/debug/app-debug.apk`

---

## 3. Scaling Roadmap for Future Agents

1. **Rigged `.glb` Character Meshes**: Add `jsm/loaders/GLTFLoader.js` and load skeletal `.glb` character rigs in `models.js` with `THREE.AnimationMixer`.
2. **Chapters 11–20**: Append level specs in `levels.js` (e.g., *1985 Neon Shopping Mall*, *1982 Summer Carnival Funhouse*, *1984 Cornfield Scarecrow*) and add corresponding tracks `11..20` in `audio.js`.
3. **VHS Tape Upgrade Shop**: Spend `Save.data.totalVhs` in `index.html` / `game.js` on permanent upgrades (extra lives, extended Flashlight Strobe duration, battery capacity, alternate 1980s Final Girl jackets).
