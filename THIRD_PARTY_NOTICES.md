# Third-party notices

- Three.js: MIT; engine and rendering add-ons, including Water, OrbitControls,
  EffectComposer, UnrealBloomPass, and OutputPass. Its license is included by npm
  in `node_modules/three/LICENSE`.
- Prettier: MIT; development-time source formatting only.
- Vite and its build dependencies: their npm-distributed licenses apply.
- sharp: Apache-2.0; its native dependencies retain their distributed licenses.
- KaTeX: MIT; documentation equation typesetting only. A copy of its license is
  bundled in `public/docs/vendor/katex/LICENSE`; its distributed font notices
  are preserved in the same vendor directory.
- DM Sans and Italiana are requested from Google Fonts by the scene CSS. Their
  font files are not vendored here. Network-free use falls back to system fonts.

Exact installed versions and dependency integrity hashes are pinned by
`package-lock.json`. The original photograph and reference-derived media are
covered separately by `ATTRIBUTION.md`.

Static deployments also retain the Three.js license at licenses/three-LICENSE. FFmpeg is used as a local encoding tool and is not distributed with the application.
