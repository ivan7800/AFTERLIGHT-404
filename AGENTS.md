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
The owner has approved Complete Edition 1.0.0 GOLD as the final content scope. RC56 main c50d278 passed Quality (254/254), Chromium (60 recordings and 35 graphical checks), and Pages deployment in run 46982404748. The GOLD promotion is strictly version metadata and release documentation; retain the existing CI and deployment gates. All source modules, assets, controls, campaign, tests and save format remain unchanged. Future work is maintenance and bug fixes, not scope expansion. Do not equate automated results with physical GPU/controller, human listening or full manual playthrough acceptance. Verify the 1.0.0 push workflow before claiming successful public deployment.
