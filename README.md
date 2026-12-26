# Final Girl 3D: 1984 — Cinematic Edition (v3.0) 🔪🩸

A behind-the-back **3D 1980s Slasher Horror Campaign & Endless Runner** for Android (built and tuned for high-refresh Dynamic AMOLED 2X flagships like the **Samsung Galaxy S24 Plus**), inspired by *Temple Run* and classic 80s horror cinema.

---

## 📥 1-Tap Android APK Download
* **[Download FinalGirl3D-v3.0-S24Plus.apk](https://github.com/Error-404-87/final-girl-3d-runner/raw/main/releases/FinalGirl3D-v3.0-S24Plus.apk)**

---

## What's New in v3.0 (Cinematic Edition)

* **HDR Post-Processing & Volumetric Storm Sky**:
  * Real-time Three.js **`EffectComposer` + `UnrealBloomPass` + `ACESFilmicToneMapping` + `PCFSoftShadowMap`** so neon signs, car headlights, carved jack-o'-lanterns, Blood Moon halos, furnace vents, weapon slash trails, and sky lightning bolts radiate true HDR glow on OLED screens.
  * Panoramic **3D Volumetric Storm Cloud Sky Dome** (`sky_storm.jpg`), sculpted raised 3D curbs, specular wet puddle mirror decals, 6 HD `768x768` PBR material sets (`road`, `cobble`, `wood`, `stone`, `grate`, `bark`), spring-animated 80s hair & swinging jacket tails, and glowing slasher weapon motion-arcs.
* **Boutique Horror Cinema UI & Live 3D Chapter Spotlight**:
  * Bundled offline display typography (**Cinzel**, **Bebas Neue**, and **Rajdhani** `.woff2` fonts), frosted glassmorphism, anamorphic 35mm scanline vignette, crisp custom vector SVG icons (zero system emojis), and a **Live 3D Chapter Spotlight Carousel** that previews each level's lighting, sky, and road live behind the menu.
* **11 Distinct Musical Scores (Unique Music for Every Level + Menu!)**:
  * Menu: *Midnight VHS* (Haunted Music Box in D Minor)
  * Ch 1: *Crystal Fog* (Sparse Pizzicato & *"ki-ki-ki ma-ma-ma"* Whispers)
  * Ch 2: *1428 Elm Lullaby* (Detuned Nursery Chimes & Boiling Oberheim Brass)
  * Ch 3: *Neon Darkwave* (1988 Outrun Synth Arpeggiator & Gated Snare)
  * Ch 4: *October 31st* (Urgent 5/4 Staccato Horror Piano & Moog Bass)
  * Ch 5: *Butcher's Hook* (Industrial Anvil Clangs & Tribal Chase Toms)
  * Ch 6: *Ghost Foghorn* (Harbor Ship Bells & Mournful Brass Drones)
  * Ch 7: *Asylum Organ* (Gothic Baroque Pipe Organ & Clockwork Ticks)
  * Ch 8: *Midnight Feature* (1983 Slasher Synth-Rock & LinnDrum Drive)
  * Ch 9: *Furnace Pressure* (Locrian Steam-Techno & Sub-Bass Throbs)
  * Ch 10: *Blood Moon Requiem* (Apocalyptic Gothic Organ Finale)
* **10 Unique Per-Level Gameplay Mechanics**:
  1. **Camp Crystal Trail (1980)** — *Snapping Bear Traps*: Steel jaws clamp shut violently as you close in.
  2. **Elm Street Midnight (1984)** — *Dream Realm Teleports*: Crimson dream-boil waves warp the street while Freddy teleports across lanes.
  3. **Good Guys Back Alley (1988)** — *Ambush Toy Crates*: Shaking retail toy boxes explode open with leaping Chucky dolls.
  4. **Haddonfield Blackout (1981)** — *Power Grid Blackout*: Your flashlight battery drains in the dark — collect glowing carved Jack-o'-Lanterns while Michael stalks silently.
  5. **Texas Slaughterhouse (1986)** — *Swinging Pendulum Saws*: Giant overhead butcher saws sweep horizontally across all 3 lanes.
  6. **Foggy Harbor Pier (1980)** — *Collapsed Pier Gaps*: Leap across shattered boardwalk ocean chasms.
  7. **Ward 13 Asylum Maze (1985)** — *90° Crossroads Turns*: Swipe Left or Right at iron gate T-junctions to whip 90° around corners.
  8. **Starlight Drive-In (1983)** — *Oncoming Demon Cars*: Possessed 1980s muscle cars blare their horns and charge straight down lanes with blinding HDR headlights.
  9. **Boiler Room Furnace (1987)** — *Erupting Steam Vents*: Molten floor grates erupt scalding vertical steam geysers.
  10. **Blood Moon Cemetery (1989)** — *The Final Gauntlet*: Combines 90° Cemetery Gate Turns, Swinging Pendulums, Open Grave Chasms, and all 5 Slashers.

---

## Building from Source

```bash
./gradlew assembleDebug
```
Output APK: `app/build/outputs/apk/debug/app-debug.apk`

See **[AGENTS.md](./AGENTS.md)** for full architectural documentation, instant browser previewing, PBR texture upscaling (`tools/build_pbr_textures.py`), and instructions for scaling the game further.
