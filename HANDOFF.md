# Active wildlife work

The goal remains active: run the combined wildlife prompt, use a fresh reviewer at every milestone, and stop only at all six scores4 or five substantive complete-candidate iterations with no best-score improvement.

M00-M03 are reviewed. M03 full-local vector is [U,2,U,2,U,3]; publication/live verification was not independently available to that reviewer. Do not count prototypes toward plateau. M04 is the first publication candidate; its fresh review is pending. The ledger is artifacts/wildlife-quality-ledger.json. Keep unknowns as U.

Both new 1080p24 films are in public/media: summer12s/288frames and seasons40s/960frames. Hashes and decode evidence are in artifacts/wildlife/m03/media-audit.json. The full frame runs live under ignored artifacts/qa/wildlife-capture/m03-summer and m03-seasons. M03 captures are frozen; do not overwrite them. M04 fixes summer-after-winter export state and adds pending capture manifests. The order-test first frame differs from original by mean0.000018/255 at256x144 (max1), consistent with the same summer appearance.

Current animals: native tevy CC0 GLBs, roe antler-free adaptation and redfox. Idle/browse blending, actual terrain-triangle stance height, bounded24-pass CCD, wintercoatshader, nearby4-layer fur shells, quiet spatialrustle synthesis. No locomotion. Main defects: small/occluded film encounters, smooth/toy-like anatomy, unconstrained leg posing, no human audio audition.

New docs: public/DEVELOPMENT-JOURNEY-3.html generated from docs/wildlife/journey.html by scripts/build-wildlife-journey.mjs. It has10equations and11embeddedsourcefiles. public/wildlife-brief-and-rubric.html is the requested two-tab prompt/rubric. README and both video players link updated material. M04 live-runtime evidence: median6.9ms,p95 7.1ms on one RTX3050 laptop/1600x900buffer; season camera invariant,400msW movement1.27m, sound init, hide/restore and390x844controls checked. This is not a physical-phone or broad device certification.

Use npm run capture on127.0.0.1:5174; open /?capture=1&seasons=1. Controls or __ALTJA__.capture.start write local frames/audio/manifest through capture-only middleware. scripts/encode-wildlife.ps1 checks a complete run. npm run verify includes semantic GLB/map/hash checks and independent raycast test. npm run build includes both journeys and public players/assets. npm run provenance records portable hashes; run after final edits and verify with node scripts/provenance.mjs --check.

Main remote: github.com/az9713/altja-forest-in-motion. Pages uses gh-pages at isolated artifacts/qa/pages-site. Source and public deployment still need completion at this handoff write. Preserve unrelated work; do not force-push. Fresh M04 reviewer must inspect published candidate after deployment. Then continue evidence-directed complete iterations until stopping rule. Fresh reviewer each milestone; never replace all4 with a vague quality claim.
