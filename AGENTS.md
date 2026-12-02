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

## Current acceptance priority
RC50 Ghost Frequencies: 30 catalogued CC BY 4.0 recordings in four optional FM stations, original soundtrack retained. RC49 passed Quality and Chromium before merge; RC48 deployment passed. The full radio build downloads licensed MP3s into radio-assets, records SHA-256, decodes and plays each track in native Chromium, tests the integrated UI, and deploys the exact tested audio artifact. No runtime third-party streaming. Do not merge a failed CI or claim a public RC50 deployment until verified. Physical listening, GPU and manual campaign acceptance remain open.
