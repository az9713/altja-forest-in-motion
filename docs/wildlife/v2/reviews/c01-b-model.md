# C01-b independent model review

Date: 3 December 2026 (America/Los_Angeles). Reviewer: /root/review_v2_c01_b.

Frozen source: 4b1e9b9f1e9458fa44d4fc971f29f0f81f3b66f8838fe2c0abd9869a59b42743. Video: f926c77348b57d54bc138dcb99d67a53daefa078c8046d810daf32cd52b3e431.

The revision materially improves support: sampled stance slip drops from40.14cm to4.73cm, maximum target mismatch from21.47cm to0.032cm, and the largest post-stop adjacent hoof displacement from23.67cm to1.60cm. Independent full192-frame decode,28 frozen-file hashes and frozen-rig reconstruction agree with the retained capture.100 repeated poses and1→7→3 seeking produce zero Float32 matrix difference; captured joints match the reconstruction within3.14e−11m.

## Important counterexample to the maximum-jump concern

At2.375s the hind-right hoof moves14.82cm, mainly forward, with its lowest sole sample7.25cm above terrain. Neighboring frame displacements are14.37cm and14.32cm. This is a smooth airborne swing-speed peak, not an isolated planted-foot teleport or the former stationary-root browse pop. It should not by itself force another motion-method change. The browse transition now has at most1.60cm adjacent hoof displacement after4.625s, and decoded crops no longer show the prior major foreleg relocation.

## Verdict

- Credibility:2/4. The action works but terrain-normal posture/anatomy remain constructed and uncalibrated.
- Visual continuity facet:3/4; combined continuityU because auditory assessment is absent.
- Locomotion gate:pass; sampled visual/source continuity gate:pass.
- Coupling gate:U. Numerical guards pass, but diagonal timber/vegetation obscure too much of the support for a complete independent visual verdict. No clear new planted-foot failure was identified in the inspected visible segments.
- Human readability/engagement:U. Provisional model engagement2/4. Sensory/operation/explanationN/A under the preview contract.

## Next discriminating tests

1. Render matched off-path foot-level diagnostics at1.5–2.5s and4.8–5.6s from the frozen candidate. Keep these distinct from the unchanged final camera. This resolves support visibility without chasing a benign swing maximum.
2. Use the declared unlabelled unfamiliar-viewer pilot. Early movement remains concealed and the animal peripheral; support corrections did not fix staging.

This review used offline native frame/crop sampling, raw trace analysis and source reconstruction. It did not use the parent's shared browser, uninterrupted normal-speed perceptual playback, human judgment or listening. All evidence and schema-valid findings are in c01-b-model.json. No runtime, ledger or other agent files were changed.
