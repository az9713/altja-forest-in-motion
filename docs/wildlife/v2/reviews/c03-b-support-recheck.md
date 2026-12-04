# C03-b source-bound support recheck

Date: 3 December 2026(Pacific). Reviewer: `/root/review_v2_c03_b/support-recheck`.

**Confirmed visible defect:** source-bound fox support views 3 and 4 contain conspicuous thin white triangles/strips under and across the torso/legs. These are rendering/deformation artifacts, distinct from sole clearance or target error. Fur-shell skinning is a useful diagnostic hypothesis; the cause is not established by the pictures.

All six JPEG hashes match `artifacts/wildlife-v2/v2-c03-b/support-views.json`. The manifest binds them to frozen source `9fa52c527fd26be4aef27501529b472a1460f34f7c5cfc9d712914850014810c` and unchanged video `2d76230b32dff887b93cb46ab9c220be2ffdba7bbf609e7cedb29a5d5ec90436`. The original review and film are retained. These are supplemental off-path static images from a separate headless renderer, not a new film or human assessment.

| View | Time | Observation |
| --- | ---: | --- |
| 0 | 2 s | Deer travelling: much more level torso than the previous steep-bank version, sensible raised forelimb, near-ground other supports. |
| 1 | 4 s | Deer inspection: near-ground feet, lowered head, no previous extreme whole-body slope. |
| 2 | 4 s | Opposite deer angle is heavily obscured by foliage; it cannot establish hidden support. |
| 3 | 4.125 s | Fox target-error neighborhood: raised forefoot and swing limb; conspicuous invalid white strips beneath/across body. |
| 4 | 7 s | Fox settled inspection: feet appear close to ground, but invalid white strip/triangle remains conspicuous. |
| 5 | 7 s | Opposite fox angle: near-ground front supports visible; torso/rear supports partly leaf-occluded. |

The level-bank posture and completed resting-foot placement are real improvements. A few partly occluded stills do not establish sustained support throughout the moving interval. At4.125s the reported right-front sole minimum is about1.43cm and target error about5cm; that single pose is not a contact-force or validated-anatomy certificate. **Model coupling remains U.** Credibility remains2/4 because visible deformation is distracting. No locomotion/continuity, audience or audio regrade is made in this supplement.

Next diagnostic: keep4.125/7s pose, camera and base mesh fixed; disable fur shells, then test individual layers. Compare bind transforms, skinning and shader-discard behavior. Retain before/after RGB and near/far-camera regression. Repairing this render artifact does not by itself resolve wide-film staging or physical coupling.

The machine-readable report contains one explicit high-priority `render_geometry` finding and preserves the distinction between observed failure and unknown cause.
