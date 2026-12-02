# AFTERLIGHT-404 — development guidelines

Repository: `ivan7800/AFTERLIGHT-404`. Source of truth: `main`.

## Import status
The complete RC14 source, assets, documentation and tests were imported in commit `71e1bb80eb609e06a7d4cdfa3f8ceddb56b9320a`. The Git tree was verified against the original ZIP and all 97 local tests passed. Browser CI and public Pages deployment still require independent verification.

## Workflow
- Inspect the current `main` commit, README, CHANGELOG, QA, tests and workflows before editing.
- Preserve campaign, saves, controls, map and existing functionality. Never force-push or overwrite unrelated changes.
- Run `npm test` (Node 18+, CI uses 22), JS syntax checks, and `python tools/build-site.py` with an empty output directory.
- Run the Chromium/Playwright smoke test and inspect GitHub Actions before claiming a successful deployment.
- Keep GitHub Pages deployment gated on both quality and browser checks. Use relative asset URLs.
- Distinguish automated simulation, native rendering, real browser runs and physical hardware tests. Do not claim FPS, artistic quality or stability without evidence.
- Update CHANGELOG.md and QA.md for every substantive release. Use original or license-compatible assets and document provenance.

## Next priority
Phase 33A: RC44 procedural stereo environmental sources, animal motion and anomaly radio interference, indoor attenuation, three persistent buses; 65 selected local tests passed. RC43 Quality passed but Chromium footstep smoke failed. RC44 strengthens native footstep and stereo-panner assertions and adds diagnostic state and a 90s step timeout; cause remains unconfirmed. Verify RC44 CI (219 expected tests) and Pages before claiming deployment. Next: phase 33B original adaptive soundtrack and mix controls, subject to successful browser QA. HRTF, geometric reverb, physical rendering, art/audio fidelity, manual campaign and hardware performance remain open.
