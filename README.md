# Final Girl 3D: 1984 — Grindhouse Gore Edition (v4.0) 🔪🩸

A behind-the-back **3D 1980s Slasher Horror Campaign & Endless Runner** for Android (built and tuned for high-refresh Dynamic AMOLED 2X flagships like the **Samsung Galaxy S24 Plus**), inspired by *Temple Run* and 1980s practical-effects splatter cinema.

---

## 📥 1-Tap Android APK Download
* **[Download FinalGirl3D-v4.0-S24Plus.apk](https://github.com/Error-404-87/final-girl-3d-runner/raw/main/releases/FinalGirl3D-v4.0-S24Plus.apk)**

---

## What's New in v4.0 (Grindhouse Gore & Photorealistic Stills Overhaul)

* **10 Bespoke Photorealistic Level-Specific Murder Stills (`assets/stills/death_1..10.jpg`)**:
  * Every time you die on Reel 1–10, the screen splatters with arterial crimson blood and reveals a **full-bleed 9:16 photorealistic 35mm slasher murder still** specific to that exact level and its killer(s)—complete with glossy dark pools of blood, severed prosthetic limbs/hands, dropped glowing flashlight, slow Ken Burns cinema zoom, and level-specific slasher epitaphs.
  * Surviving a reel (or conquering Reel 10) reveals a full-screen photorealistic 35mm survivor still (`stills/survived.jpg`) of the blood-splattered Final Girl on a misty pre-dawn highway.
* **Bloody Grindhouse Horror Game UI Wrappers (`stills/gore_ui.jpg`)**:
  * Replaced all clean flat cards with **jagged slash-cut rusted iron plaques bordered by photorealistic skulls, heavy rusted chains, severed bloody fingers, bones, and coagulated pools of blood** (`gore_ui.jpg`).
  * **Blood-Stained 35mm Polaroid Reel Strip**: Every level selector card is now a jagged, blood-splattered photorealistic slasher film card (`stills/thumb_1..10.jpg`) paired with a rotated Torn Crime-Scene Evidence Photo inside the main gore plaque, oozing SVG blood pools dripping down from the top screen bezel, arterial blood-reservoir HUD progress troughs, and dripping bloody heart vitals.
* **HDR Post-Processing, 11 Unique Soundtracks & 10 Per-Level Gameplay Twists**:
  * Real-time Three.js `EffectComposer` + `UnrealBloomPass`, 3D storm-cloud sky dome, 6 HD `768x768` PBR texture sets, 11 unique 1980s horror musical compositions (one per level + menu), and 10 distinct per-level gameplay mechanics (snapping bear traps, Elm Street dream teleports, bursting ambush toy crates, Haddonfield blackouts, swinging pendulum saws, collapsed pier chasms, 90° crossroads gate turns, oncoming possessed 1980s muscle cars, erupting boiler steam geysers, and the Blood Moon finale gauntlet).

---

## Building from Source

```bash
./gradlew assembleDebug
```
Output APK: `app/build/outputs/apk/debug/app-debug.apk`

See **[AGENTS.md](./AGENTS.md)** for full architectural documentation, instant browser previewing, PBR & murder-still build scripts (`tools/build_pbr_textures.py`, `tools/build_murder_stills.py`), and instructions for scaling the game further.
