# Wildlife implementation and independent quality reviews

Goal: run the six-step Combined prompt in `public/wildlife-brief-and-rubric.html`.
The user requires a fresh reviewer agent at every milestone and a stopping
condition of either all six quality dimensions scoring 4, or no improvement
in any dimension across five successive complete evaluation iterations.

## Required delivery

- Wildlife appears in both the 12-second original film and 40-second seasonal film.
- Shared native 3D wildlife works in the explorable forest, including off-camera views.
- Existing forest landmarks, camera paths, and continuous seasonal changes remain coherent.
- Movement, contacts, visibility, sound, ecology, and performance have explicit checks.
- Both README video thumbnails open working players with updated films.
- Mathematical and programming documentation, asset provenance, licensing and export reproduction are updated.
- Verified source and artifacts are committed, pushed and publicly deployed.

## Milestones

M00: independent baseline audit of current outputs and missing wildlife.
M01: short one-animal encounter in the actual forest; asset/license/ecology validation.
M02: shared wildlife behavior, season changes, scene contacts and sound integration.
M03: complete updated films and live scene, with delivery diagnostics.
M04: full documentation/publication candidate and complete six-axis review.
M05+: evidence-directed refinement iterations until the user's stopping condition.

Each milestone gets a newly spawned reviewer. Scores are ordinal 0–4 or U,
with per-deliverable evidence. An unassessed required dimension cannot pass.
The aggregate is the minimum applicable score across films/live/docs, not
an average. The ledger retains regressions as well as best scores.

The five-iteration plateau counter starts with complete full-scope candidates;
planning/prototype gaps do not manufacture a plateau. It increments only after
a substantive attempted refinement and a new independent review. Any increase
in any dimension's best evidenced score resets it to zero. Repeating the same
artifact or obtaining another opinion without an attempted improvement does
not count as an iteration. A plateau is reported honestly, including the
remaining gaps; it never implies that every dimension achieved 4.

Track independently scored facets beneath each axis as well as the aggregate.
Retain per-artifact facets: a film's continuity grade must not conceal a live
pause defect or its repair. When later independent evidence disproves an older
assumption, preserve the historical review and record an explicit adjudication
in the ledger. Compare progress with the corrected evidenced baseline.
Track all six axes per artifact as well: a shared minimum can conceal a real
gain in just one film. Historical coordinate maxima can come from different
candidates; only the complete current vector can establish all-4 success.
An unknown auditory assessment must not hide an actual increase in the
reviewer's visual-fidelity score. Such a facet gain resets the plateau counter
even if the combined axis remains U. Raw engineering metrics alone
(millimetres, polygons, bitrate) do not count as quality-score improvement.
All-4 success still requires every complete current axis to score4.

Reviews by another model agent are independent executions, not independent
human validation. Their perceptual and ecological limits remain explicit.
