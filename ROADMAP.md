# Final Girl 3D — Development backlog

These are proposed improvements, not implemented features. Start with one work package, use a separate branch, and preserve the v3.0 baseline. Do not expand scope unless requested.

## P0 — v3.1: gameplay reliability and polish

- [ ] **FG-01: Genuine pursuit.** `app/src/main/assets/game.js`: pursuit distance currently changes on stumbles but does not itself cause a catch. Add a fair pursuit threshold, clear warning, recoverable near-catch window, and damage/catch behavior respecting invulnerability. Test lane-edge stumbles, fast escape, damage cooldown and retries.
- [ ] **FG-02: Actual crossroads.** `game.js`, `models.js`: current junction success provides temporary camera feedback, not a real navigable bend. Implement visible route turns with consistent camera, lane and world orientation; telegraph the direction early. Test both directions, missed turns, adjacent obstacles and endless mode.
- [ ] **FG-03: Fair, readable hazards.** Seed obstacle generation for repeatable tests. Ensure a reachable safe lane/action each wave, with reaction time at peak speed; test combinations of moving enemies, cars, gates, gaps and pickup placement. Teach each new mechanic briefly before increasing difficulty.
- [ ] **FG-04: Input & lifecycle.** Fix gesture ownership on menu/HUD controls; test rapid swipes, tap/strobe, pause, background/foreground, back button, interruption and resume. Preserve unlocks and legacy saves. Add adjustable sensitivity, haptic toggle, reduced flashes and optional camera-shake reduction.
- [ ] **FG-05: Samsung performance.** Offer 60/120 FPS targets and quality presets with adaptive render scaling, bloom/shadow controls and efficient idle/paused rendering. Reuse or properly dispose of scenery, chaser and obstacle assets; avoid excessive per-frame DOM updates. Profile frame time, GPU/memory and heat over a 15-minute run. Do not claim 120 FPS until measured.
- [ ] **FG-06: Regression and release.** Add deterministic tests for controls, 10 level transitions, collision avoidance, pursuit, turns, progression and saves. Verify offline assets, pause/resume and APK signing continuity. Run inexpensive checks before a single packaging pass; preserve v2.0/v3.0 APKs and attach versioned builds plus SHA-256 to GitHub Releases.

## P1 — v3.2: visual and audio polish

- [ ] **FG-07: Rigged characters.** Use original/licensed lightweight rigged GLB meshes with coherent silhouettes, smooth running/jumping/sliding/stumble animations, and distinctive pursuer behaviors. Keep existing procedural fallback and budget draw calls. No asset generation or paid service without authorization.
- [ ] **FG-08: Cinematic direction.** Make each chapter visually identifiable through landmarks, original signage, lighting, silhouettes, scenery and environmental storytelling. Improve depth and legibility rather than simply increasing darkness or glow. Preview locked chapters without introducing a free-play exploit.
- [ ] **FG-09: Better sound.** Review existing audio for mix, clarity and loop transitions; emphasize spatial pursuit cues, footsteps and environmental sound. Use original or authorized audio only; do not recreate recognizable film themes. Add music/SFX separate volume controls and persist preferences. No regeneration by default.
- [ ] **FG-10: Better UI.** Preserve the dark cinematic character; refine legibility, contrast, safe areas, chapter navigation, retry speed and compact HUD. Offer a clear practice/tutorial mode for mechanics.

## P2 — v3.3+ replay and expansion

- [ ] **FG-11: Meaningful VHS progression.** Spend saved tapes on cosmetic jackets, flashlight upgrades and carefully balanced survival options. Maintain save migration, avoid double-spend, and keep a playable no-upgrade path.
- [ ] **FG-12: Score and replay.** Chapter times/best scores, difficulty settings, seeded replay challenges, achievements and local-only records. Keep campaign and endless record tracking distinct.
- [ ] **FG-13: Endless mode variety.** Validate every advertised mechanic; account for the current six-mechanic rotation and level-dependent dream/battery logic. Rotate distinct environments and soundscapes at safe transition points.
- [ ] **FG-14: More chapters after P0/P1 are stable.** Original 1980s-inspired mall, carnival funhouse, cornfield, abandoned video store, roadside motel. Each chapter needs one unique readable mechanic, distinct scenery and a tested route before adding more.

## Public repository hygiene

- Confirm rights to any third-party likenesses, music, fonts, textures and other assets before distributing. Prefer original characters and licensed assets for a public build. Never commit credentials, signing keys, private family material or personal identifiers. Document asset provenance and license terms.
