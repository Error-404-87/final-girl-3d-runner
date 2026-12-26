# Final Girl 3D — Current status

## Known checkpoint
- Repository: `Error-404-87/final-girl-3d-runner`.
- Baseline commit: `51d426b4790b107bac0fe13228dfd8321e349fd5` (v3.0 Cinematic Edition).
- App ID: `com.horror80s.finalgirlrunner`; Android version 3.0 / versionCode 3.
- v3.0 APK path listed in baseline: `releases/FinalGirl3D-v3.0-S24Plus.apk`. v2.0 APK was committed earlier. Current APK installation, signature identity, and physical-device playtest are not independently verified.
- Source includes ten chapters, offline Three.js/WebView assets, procedural audio, touch/keyboard controls, three-lane runner, local saves, and live chapter previews. Some advertised mechanics need further verification/polish; do not assume every feature works.
- Static review identified pursuit proximity not triggering capture, camera-only turns, limited endless mechanic rotation, lifecycle/gesture and resource-lifetime risks.
- Any files modified after this checkpoint in a prior agent's unsynchronized workspace may not be in GitHub. Reconcile them before changing source; never overwrite working changes.

## Next action
Read `AGENTS.md` and `ROADMAP.md`. Select the next explicitly requested FG task, start a focused branch from the latest verified main, and record findings/tests/commit here. Do not rebuild unnecessarily. Save progress before the model usage limit. No access to external file libraries is needed for the baseline.

## Handoff format (append when working)
- Date / agent / task ID / branch / commit:
- Changed paths:
- Tests passed / failed / not run:
- Remaining blockers:
- Next smallest action:
- APK filename, version, checksum, signature verification and device-test status (if built):

### 2026-12-26 — v4.0 Grindhouse Gore & Photorealistic Stills Overhaul
- **Date / agent / task ID / branch / commit:** 2026-12-26 / Antigravity / User-requested UI & photorealistic death stills overhaul (`FG-10` + gore/stills framing) / `main`
- **Changed paths:** `app/build.gradle.kts`, `app/src/main/assets/index.html`, `app/src/main/assets/levels.js`, `app/src/main/assets/game.js`, `app/src/main/assets/stills/*` (22 photorealistic stills), `tools/build_murder_stills.py`, `tools/raw_murder_stills/*`, `releases/FinalGirl3D-v4.0-S24Plus.apk`, `AGENTS.md`, `README.md`, `STATUS.md`
- **Tests passed / failed / not run:** Passed `node --check` on all 4 ES modules (`audio.js`, `levels.js`, `models.js`, `game.js`), Python asset & ES module import-graph verification (all 22 `stills/*.jpg` and `jsm/*` references verified), and `./gradlew assembleDebug --no-daemon`. Physical Samsung S24 Plus playtest not run in remote VM.
- **Remaining blockers:** None.
- **Next smallest action:** Pick up `FG-01` (pursuit threshold catch behavior) or `FG-02` (navigable crossroads route turns) from `ROADMAP.md` on a dedicated feature branch.
- **APK filename, version, checksum, signature verification and device-test status:** `releases/FinalGirl3D-v4.0-S24Plus.apk` (`versionName = "4.0"`, `versionCode = 4`, preserved `releases/FinalGirl3D-v3.0-S24Plus.apk` alongside it), SHA-256 `8a8b6fb74723a50a0f2842a797e32dc4d39c80d162e7c2324720a28c63e4724b`, debug signing key unchanged from v2.0/v3.0 VM build environment, physical device test pending user install.
