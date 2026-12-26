# AGENTS.md — Architecture & Scaling Guide for AI Agents

This document provides everything an autonomous coding agent or human developer needs to modify, extend, or scale **Final Girl 3D: 1984** (`com.horror80s.finalgirlrunner`).

---

## 1. High-Level Architecture

The game uses a **Hybrid Native Android + Offline WebGL 2 (Three.js PBR)** architecture engineered specifically for high-refresh flagship OLED Android phones (e.g., Samsung Galaxy S24 Plus):

* **Native Android Shell (`app/src/main/java/com/horror80s/finalgirlrunner/MainActivity.kt`)**:
  * Configures edge-to-edge portrait fullscreen (`WindowCompat.setDecorFitsSystemWindows(window, false)`, `shortEdges` cutout mode, `FLAG_KEEP_SCREEN_ON`).
  * Uses `androidx.webkit.WebViewAssetLoader` to serve `app/src/main/assets/` offline over `https://appassets.androidplatform.net/assets/index.html` (avoiding `file://` CORS restrictions for WebGL texture loaders while requiring **zero** internet permissions or connectivity).
  * Exposes `@JavascriptInterface` `AndroidBridge.vibrate(ms, amplitude)` for native `VibrationEffect` haptics and forwards Android lifecycle (`onPause`, `onResume`, hardware Back button) into the JS engine.
* **3D WebGL 2 Engine (`app/src/main/assets/`)**:
  * `three.min.js`: Bundled offline Three.js r160 engine.
  * `levels.js`: Declarative configuration array (`window.HORROR_LEVELS`) for all 10 campaign environments (ground PBR texture set, roadside architectural theme, fog color/density, moon color, streetlamp color, speed curve, target distance, active slasher roster, rain/lightning/ember weather).
  * `models.js`: Procedural & PBR 3D builders (`window.HorrorModels`) for the articulated Final Girl heroine (with real-time volumetric flashlight beam cone), all 5 iconic 1980s slashers (`JASON`, `FREDDY`, `CHUCKY`, `MICHAEL`, `LEATHERFACE`), lane hazards (`BEAR_TRAP`, `FALLEN_LOG`, `OVERHEAD_HOOKS`, `TOMBSTONE_CRYPT`), collectibles (`VHS`, `BATTERY`), and roadside 3D scenery chunks.
  * `audio.js`: Real-time WebAudio synthesizer (`window.HorrorAudio`) generating a dark John Carpenter-inspired 5/4 minor horror piano/bell score, cathedral convolution reverb, sub-bass dread drone, stereo-delayed *"ki-ki-ki ma-ma-ma"* whispers, dynamic tension strings, and spatial slasher weapon SFX (chainsaw rev, razor-glove scrape, thunder, jumpscare shriek).
  * `game.js`: Behind-the-back **Temple Run** third-person chase loop, 3-lane lateral physics, jump/slide collision rules, pursuing Chaser Slasher mechanic (surges behind the heroine on stumbles), 3D Jumpscare camera sequence, persistent `localStorage` progression, and touch/keyboard input.
  * `index.html`: Responsive portrait AMOLED UI & HUD (`env(safe-area-inset-top)` aware for punch-hole cameras).

---

## 2. Build & Verification Commands

### Build Debug APK
```bash
./gradlew assembleDebug --no-daemon
```
Output APK: `app/build/outputs/apk/debug/app-debug.apk`

### Validate JavaScript Syntax Fast (Before Building APK)
```bash
node --check app/src/main/assets/audio.js
node --check app/src/main/assets/levels.js
node --check app/src/main/assets/models.js
node --check app/src/main/assets/game.js
```

### Browser Preview During Development
Because the entire 3D engine lives in `app/src/main/assets/`, any agent can test gameplay & WebGL rendering instantaneously in a desktop/headless browser without waiting for an Android emulator:
```bash
python3 -m http.server 8080 --directory app/src/main/assets
```

### Rebuild / Upscale PBR Textures (512px -> 1024px or 2048px)
Raw 1024x1024 source images live in `tools/raw_textures/`. Run:
```bash
python3 tools/build_pbr_textures.py --size 1024
```
This regenerates seamless tileable albedo (`.jpg`), tangent-space normal maps (`_norm.jpg`), and surface roughness maps (`_rough.jpg`) in `app/src/main/assets/textures/`.

---

## 3. How to Scale & Extend the Game

### A. Adding More Levels (e.g., Levels 11–30)
1. Open `app/src/main/assets/levels.js` and append new level objects to `window.HORROR_LEVELS`.
2. Update any hardcoded `"OF 10"` / `"/10"` strings in `game.js` (`showLevelBanner`, `renderMenuGrid`, `updateHud`) to use `window.HORROR_LEVELS.length` dynamically.
3. Add new `sideTheme` branches in `HorrorModels.populateSideScenery(group, theme, mats)` inside `models.js` (e.g., `"summer_camp_lake"`, `"shopping_mall_1985"`, `"carnival_funhouse"`, `"cornfield"`).

### B. Upgrading Procedural 3D Characters to Rigged `.glb` / Mixamo Models
1. Bundle `GLTFLoader.js` (from `three@0.160.0/examples/jsm/loaders/GLTFLoader.js` or UMD `examples/js/loaders/GLTFLoader.js`) into `app/src/main/assets/`.
2. Drop `.glb` rigged character meshes (e.g., `final_girl.glb`, `jason.glb`, `freddy.glb`) into `app/src/main/assets/models/`.
3. Load them via `https://appassets.androidplatform.net/assets/models/<name>.glb` (already supported automatically by `WebViewAssetLoader` in `MainActivity.kt`!) and drive skeletal animations with `THREE.AnimationMixer`.

### C. Adding Temple-Run 90° Crossroads Turns & Branching Paths
* Currently `roadChunks` recycle linearly along `-Z`. To add 90° T-junction turns:
  * Track a world heading vector or rotate a pivot group by `±Math.PI / 2` when the player swipes left/right inside a `TURN_ZONE` chunk (`z in [-3.5, +1.5]`), then realign recycled chunks along `-Z`.

### D. Adding Post-Processing Shaders (Bloom, VHS Scanlines, Chromatic Aberration)
* Add Three.js `EffectComposer`, `RenderPass`, and `UnrealBloomPass` to make neon signs (`Level 3`), blood moon halos (`Level 10`), streetlamps, and flashlight strobes bloom on flagship GPUs.

### E. Adding Meta-Progression & Upgrade Shop
* `Save.data.totalVhs` in `game.js` already tracks collected VHS tapes. Persist `Save.data.totalVhs` on run end and add an Upgrade Shop modal in `index.html` to upgrade:
  * Flashlight Strobe duration (`state.adrenActiveTimer`)
  * Starting Lives (`state.lives`)
  * Alternate 1980s Final Girl outfits (denim vest, prom dress, varsity jacket, hospital gown).
