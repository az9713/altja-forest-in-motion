# Publication verification — 2 December 2026

This records checks performed while preparing the initial GitHub publication.

## Documentation

- The /dev-journey skill supplied the eight-section structure. The HTML was written from the build conversation, then checked against the actual source.
- 32 equations rendered with KaTeX in strict mode; four interactive labs and ten embedded source snapshots were present.
- Browser checks covered the default panel, 1440 × 900 desktop layout, and 390 × 844 phone viewport. No broken images or document-wide horizontal overflow were observed.
- The terrain slider changed the displayed cross-section. Fresnel at zero degrees was 0.02 and at grazing incidence approximately 1. The value-noise, octave-noise, and foam sanity samples were finite and within their expected ranges.
- The foam time control updated. The audio demo synthesized a 48000 Hz stereo buffer, changed its active state, and stopped. This verifies the API/state path, not an independent acoustic-quality evaluation.
- The source appendix expanded and collapsed. Screenshots are in journey-preview.jpg and journey-mobile.jpg.
- Exact prompts, native generated PNG originals, delivery maps, conversion settings, media credit, and licensing are bundled.

## Production and reproducibility

- npm run verify passed: image dimensions and alpha, original-photo SHA-1, seeded-generator behavior, bank/riverbed constraints, segment endpoint transforms, document structure, equations, local links, and corrected particle smoothstep ordering.
- npm run build passed. The expected large Three.js JavaScript bundle warning remains; the library bundle is approximately 610 kB raw / 153 kB gzip.
- The built HTML's local links passed the same check against dist, including review screenshots copied by the build plugin.
- A loopback-only static server served the production output below /altja-forest-in-motion/. The scene loaded all six 2048 × 2048 maps, reached ready state, and reported the expected scene counts without browser warnings/errors in that check.
- The production journey loaded 32 equations and no broken images below the same prefix. No runtime errors were reported.
- JavaScript syntax checks and git whitespace checks passed. npm audit --omit=dev --audit-level=high reported zero vulnerabilities at the time of this check.
- Text line endings are normalized through .gitattributes; asset conversion uses bundled originals rather than a local home-directory path.
- The public export excludes node_modules, dist, raw local notes, the supplied video transcript, .env files, and QA-server scratch files. Git uses the account's public noreply identity.
- artifacts/provenance.json provides SHA-256 hashes. Run node scripts/provenance.mjs --check to verify the publication set.

## Scope

Physical mobile GPUs, Firefox, Safari, sustained foreground frame-time percentiles, perceptual user studies, physical fluid accuracy, and independent acoustic evaluation remain unverified. This documentation does not reclassify the procedural scene as an exact photographic reconstruction.
