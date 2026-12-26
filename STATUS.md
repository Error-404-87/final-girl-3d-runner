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
