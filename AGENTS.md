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
Phase 31B: RC41 light stamina, fatigue, rain exposure and shelter rest, with persistent survival state and preserved walking; 69 local tests passed. Confirm RC41 CI (208 expected tests). Next: phase 32A authored supernatural anomalies with visible environmental effects and persistent encounters; then phase 33 spatial audio and music. Full campaign balance, visual motorcycle customization, more field missions, additional NPCs, art/audio fidelity and hardware performance remain open.
