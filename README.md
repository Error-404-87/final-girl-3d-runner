# Final Girl 3D: 1984 🔪🩸

A behind-the-back **3D 1980s Slasher Horror Endless & Campaign Runner** for Android (built and tuned for high-refresh AMOLED flagships like the **Samsung Galaxy S24 Plus**), inspired by *Temple Run* and classic 80s horror cinema.

---

## Features

* **Temple Run Third-Person 3D Gameplay**: Portrait one-handed swipe controls across a 3-lane 3D road with dynamic chase camera, body-lean physics, pursuing behind-the-back Chaser Slasher on stumbles, and close-up 3D Jumpscare camera cuts when caught.
* **PBR Lighting, Normal Maps & Real-Time Shadows**: Powered offline by Three.js WebGL 2 (`ACESFilmicToneMapping`, `PCFSoftShadowMap`), wet puddle specular reflections, seamless AI-generated PBR albedo + tangent-space normal + roughness maps, volumetric flashlight beam cone, 3D rain streaks, floating embers, ground fog, and lightning storms.
* **5 Iconic 1980s Slasher Archetypes**:
  * **Jason** (*Hockey mask & blood-stained machete*)
  * **Freddy** (*Battered fedora, red/green striped sweater & 4-bladed razor glove*)
  * **Chucky** (*Low fast-lunging killer doll in denim overalls & butcher knife — jump over him!*)
  * **Michael** (*Pale white Boogeyman mask, mechanic coveralls & chef's knife*)
  * **Leatherface** (*Blood-splattered butcher apron & roaring motorized chainsaw*)
* **10 Campaign Horror Levels + Endless Survival Mode**:
  1. *Camp Crystal Trail (1980)*
  2. *Elm Street Midnight (1984)*
  3. *Good Guys Back Alley (1988)*
  4. *Haddonfield Oct 31 (1981)*
  5. *Texas Slaughterhouse (1986)*
  6. *Foggy Harbor Pier (1980)*
  7. *Ward 13 Asylum Yard (1985)*
  8. *Starlight Drive-In (1983)*
  9. *Boiler Room Furnace (1987)*
  10. *Blood Moon Cemetery — The Final Reel (1989)*
* **Dark 1980s Horror Synth Soundtrack & Spatial SFX**: Real-time WebAudio synthesizer featuring a John Carpenter-inspired 5/4 minor horror piano/bell motif, dark cathedral convolution reverb, Moog sub-bass dread drone, stereo-delayed *"ki-ki-ki... ma-ma-ma..."* whispers, dynamic tension strings, heartbeat, and spatial weapon SFX.

---

## Controls

* **Swipe Left / Right**: Switch lanes (avoid grazing the outer guardrail or the Chaser surges behind you!)
* **Swipe Up**: Jump over bear traps, mossy fallen logs, and low Chucky knife lunges
* **Swipe Down**: Slide under overhead swinging meat hooks & saw barricades (or fast-drop mid-jump)
* **Double-Tap (or tap `⚡ FLASHLIGHT STROBE`)**: Unleash a 5-second invincible Adrenaline Sprint once charged by VHS tapes, batteries, and near-misses

---

## Building the Android APK

```bash
./gradlew assembleDebug
```
The installable APK is generated at:
`app/build/outputs/apk/debug/app-debug.apk`

 GitHub Actions (`.github/workflows/build-apk.yml`) also builds and uploads `FinalGirl3D-debug-apk` automatically on every push.

---

## For AI Agents & Developers

See **[AGENTS.md](./AGENTS.md)** for full architectural documentation, instant desktop browser preview commands, PBR texture upscaling (`tools/build_pbr_textures.py`), and instructions for scaling the game with `.glb` rigged meshes, branching 90° crossroads turns, post-processing shaders, and new levels.
