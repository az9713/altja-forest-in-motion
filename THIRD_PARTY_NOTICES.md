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

- tevy Roe Deer v1 and Red Fox v1: **CC0 1.0**, original compressed native GLB models under `public/assets/wildlife/`. [Wildlife provenance](docs/wildlife/SOURCES.md) records pinned URLs, metadata, hashes, modifications and map resolutions. These assets retain CC0 status as exceptions to the reference-derived media policy.
- Basis Universal transcoder JS/WASM: **Apache 2.0**; copied from installed Three.js examples, full license at `public/assets/basis/LICENSE`. Meshopt decoder comes through Three.js and retains its distributed MIT notice.
