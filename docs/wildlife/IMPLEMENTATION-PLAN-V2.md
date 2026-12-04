# Implementation plan — wildlife prompt, rubric and workflow v2

**Status: proposed implementation, not an active production run.** This page records the plan requested after the reflections. The original rubric, M00–M11 reviews, quality ledger and published films retain their historical meaning. Capturing and publishing this plan does not restart rendering, introduce locomotion or declare a new quality pass.

The change is to make a failed viewing experience change the next production decision. The prompt specifies the experience, the rubric assesses evidence, and the workflow enforces the consequences of that evidence.

## 1. Preserve the baseline and define the contract

Keep `public/wildlife-brief-and-rubric.html` as v1, including its original prompt and stopping rule. Keep the M11 results and `artifacts/wildlife-quality-ledger.json` unchanged. Create a new `public/wildlife-brief-and-rubric-v2.html` with a visible version label and links back to v1, the postmortem and these verbatim reflections. Add `docs/wildlife/v2/PLAN.md` as the active instructions for a future v2 run rather than silently replacing the historical plan.

Create `docs/wildlife/v2/contract.json` as the common source for the new prompt, rubric and workflow. It will declare the artifacts, preserved scene/camera constraints, encounter requirements, grading evidence, reviewer roles, render limits, and success/failure states. A generator will build the v2 HTML from that contract so that the three instruments cannot quietly disagree.

Before production, declare a wall-clock/compute budget in that contract. No additional paid generation or service spend is assumed by this plan. The render caps below are proposed defaults, not permission to run an unlimited sequence of CPU tests or repeatedly reset a failed render.

**Exit evidence:** v1 files and media match their baseline hashes; the proposed v2 contract validates; the prompt, rubric and workflow agree on the same requirements. A missing resource budget is reported as unconfigured, not invented.

## 2. Rewrite the prompt around encounters and give the rubric testable anchors

The new six-step execution prompt will require reference-backed actions, three different short encounter concepts, selection through explicit gates, seasonal staging, blocker-directed refinement, and separate acceptance/exhaustion outcomes. It will retain the fixed geography and agreed camera constraints. A camera change will be treated as a change of requirement rather than quietly introduced to rescue a weak placement.

Retain six project dimensions. Make behavioral and physical/ecological credibility explicit in dimension 2. Rename dimension 4 to encounter readability and engagement, with the 0–4 wildlife anchors preserved in the reflection tab. Keep appearance, continuity and operation distinct. Grade explanatory integrity on the documentation; its grade cannot improve the video's engagement grade.

Store visual and auditory evidence separately beneath the relevant dimensions. Use three distinct data states: a scored ordinal value, unassessed, or not applicable. Missing listening evidence remains unassessed. A documentation-only criterion is not applicable to the movie rather than an unexplained missing movie assessment. Never average away a weak artifact or combine best grades from different candidates into a fictional successful candidate.

The encounter gates will be scoped to both artifact and stage:

| Gate | Evidence | Where it must pass |
|---|---|---|
| Readable action | An unlabelled normal-speed clip lets an unfamiliar viewer locate the animal and describe the action; timestamped staging observations supplement this. | Short encounter preview, then both complete films. |
| Purposeful movement | One complete translating action, including starts, turns, pauses and support through travel; an idle/graze blend alone fails. | Summer encounter preview and final summer film; relevant live-world behavior. |
| Seasonal development | A reference-supported seasonal action timeline, then distinct observable situations in the complete seasonal film. | Timeline review before full rendering; rendered gate after the seasonal candidate exists. |
| Continuity and identity | Stable geography and identities, continuous routes and transitions, no unexplained jumps, including interrupted live season changes. | Every applicable stage, both films, and the live world. |
| Credible coupling | Motion-relative support, occlusion, shadow and relevant environmental interactions throughout the action. | Moving preview and final films; live off-path views. |

A five-second summer preview cannot establish a forty-second seasonal-film pass. Early storyboard/reference evidence can authorize the next experiment; it cannot certify an unrendered final artifact.

Required animals, modes, player links and scene invariants remain delivery gates. The final quality target remains all applicable dimensions at 4 with all required gates passed and no required unassessed evidence. This plan does not lower the target to 3 because v1 failed.

**Exit evidence:** the current fixed-bank prototype fails the locomotion/encounter requirements; a frozen, sliding, occluded or seasonally repetitive candidate cannot pass merely through smoothness or appearance. These checks validate the protocol's ability to reject shortcuts, not a new historical score for M11.

## 3. Make the review produce an experiment and an enforceable decision

Add a versioned review schema and `artifacts/wildlife-v2/ledger.json`. Each candidate records its ID, source/media hashes, concept and method IDs, artifact/stage, viewing conditions, gate states, per-artifact grades/facets, evidence locations and reviewer type. A review must explicitly distinguish model observations, tool measurements and human perceptual judgments.

Each blocking finding produces this record:

> Failure → hypothesis → proposed change → predicted observable effect → test → result → next action.

For example: “The fox's approach is hidden by timber. Move the route through the existing visible bank gap and retime its arrival. The body and head should remain readable during the turn. Compare the same camera at normal speed.” Adding fur would not answer that hypothesis.

Use a fresh model reviewer at each production milestone, as before. Ask it to report the blocking defect, timestamps, strongest counterexample and recommended next discriminating experiment, not only a grade. For engagement/readability, propose a small unfamiliar-viewer pilot with fixed questions before identifying the animals or showing the technical explanation. Declare its conditions and pass rule before collecting answers. A small convenience panel guides this project; it does not establish population-wide preference. If human evidence is unavailable, leave that requirement unassessed and label the candidate provisional.

Add negative controls: fixed actors, foot sliding during travel, foliage occlusion, repeated seasonal staging, broken identity, and absent audio assessment. Tool checks can verify data and geometry; they cannot author a human listening or engagement verdict.

**Exit evidence:** every failed gate has an evidence-linked next experiment; the review format cannot claim an all-4 pass with U; unrelated improvements cannot clear a blocker; all negative controls receive the intended rejection or unassessed result.

## 4. Enforce bounded exploration and a change of method

Implement a workflow validator/controller, planned as `scripts/check-wildlife-v2.mjs`, driven by the contract and v2 ledger. A future capture run will carry candidate/concept/method IDs so that its review and export cannot accidentally refer to different versions.

| Stage | Proposed limit | Rule when a gate fails |
|---|---|---|
| Encounter exploration | Three distinct concepts, each with one initial 5–8-second preview plus at most two revisions: at most nine previews. | Revise the named blocker. Reject or substantially change a concept after its allowance; a cosmetic variation does not create a new concept. |
| Selected full candidate | One baseline film pair plus at most five revised film pairs: at most six pairs, or twelve individual full-film exports. | Every revision targets the currently blocking criterion and must justify a different method after two consecutive failed attempts under one method. |
| Resource budget | A separate declared time/compute limit applies throughout. | Stop when any applicable hard limit is reached; do not invent extra phases to multiply the allowance. |

The limits are ceilings, not quotas. Stop early when the next attempt cannot resolve the blocker with available evidence or resources. If no short concept passes, do not spend the full-film budget.

Keep a failure counter for each blocker and method. Two unsuccessful attempts under one method require a substantive method change before another attempt. A different route, action structure or motion representation may qualify; extra polygons do not qualify for a readability failure. Changing methods does not replenish the total render or resource budget. A passed blocker clears its active failure state; unrelated grade gains do not.

Partial improvements remain recorded even when an ordinal grade does not change. They inform the next experiment but do not erase a gate failure or extend the fixed total budget. The old “any score gain resets the global plateau” rule is not carried forward as the controller for v2.

Use distinct outcomes: `accepted`, `stopped_unresolved`, and `awaiting_evidence`. None is inferred solely from a clean build, exported files or a completed review. Evidence waiting does not authorize indefinite work beyond the budget. The existing v1 record remains stopped at its original five-iteration plateau.

**Exit evidence:** meaningful controller checks cover two-failure escalation, unrelated improvements, concept changes, exhausted render/resource budgets, unassessed evidence, and false acceptance. Use small synthetic review fixtures to test policy enforcement before expensive captures.

## 5. Prove behavior before visual polish

Only after the new protocol is prepared would production begin. Author three genuinely different short encounter concepts within the agreed camera and geography. Assess current GLB motion clips and reference material rather than assuming suitable locomotion already exists. Identify whether additional animation authoring or retargeting is required before committing to an encounter.

Plan a deterministic action representation with phases such as approach, inspect, pause and depart. Separate the root's world-space path from the articulated pose. Match travel speed and turning to the clip, use motion-dependent planted/swing foot targets, and retain repeatable absolute-time evaluation for offline export. The current stance solver holds all feet at fixed targets; it cannot simply remain unchanged while the root moves through the world.

Likely responsibility boundaries are `src/wildlife-state.js` for authored action/timing data, `src/wildlife-actors.js` for pose and root-path evaluation, `src/wildlife-rig.js` for motion-aware support, and `src/wildlife-audio.js` for event-aligned sound. Exact implementation choices follow the probes. A path curve by itself would not establish believable walking, balance or ecological behavior.

Choose a concept through the gates, then construct a seasonal encounter timeline and apply it to the shared live scene and both exporters. Geography remains stable; animals can travel naturally through it. Season changes preserve ongoing action state. Reversal/interruption and arbitrary-time seeks must remain coherent. Seasonal behavior is an authored interpretation supported by references, not a claim to simulate a real year of ecology.

**Exit evidence:** a viewer can read the action without labels; locomotion is visible and physically plausible; repeated-time and off-path checks pass; full seasonal evidence is assessed at the appropriate stage. Surface polish follows this behavioral proof.

## 6. Produce, audit and publish with the actual verdict

Render the summer and four-season candidates from the same versioned world. Review the complete normal-speed films, season transitions and off-path live views. Assess sound through actual listening when available; signal metrics alone do not substitute. Compare against the preserved v1 films under matched viewing conditions.

At each refinement, act on the blocking gate or lowest relevant grade before optional embellishment. Keep a record of rejected concepts and changes of method. Retain hashes, technical verification and deployment checks as evidence of delivery, separately from perceptual acceptance.

Update the README with unmistakable v2 world/player links, a visible quality verdict and access to the historical versions. Add the development journey's v2 evidence, methods, rejected approaches and budget outcome. Commit/push source, assets, reviews and playable films only with accurate labels. Preserve licensing and provenance. Recheck the public players and served artifact identity after deployment.

**Exit evidence:** either every required gate and applicable all-4 assessment passes for the current candidate, or the published result is explicitly `stopped_unresolved` / `awaiting_evidence`, with its blockers and consumed budget. A successful publication cannot convert the latter into acceptance.

## Implementation order and boundary of this request

The next implementation pass would prepare phases 1–4 as one coherent protocol change: versioned contract, generated prompt/rubric, review schema, workflow controller and meaningful policy checks. Its reviewable result must show that the old shortcuts now block advancement. Phases 5–6 would then use that protocol to create and evaluate new animation.

This request implements only the durable verbatim capture, this plan, navigation links and publication. The proposed v2 contract, controller and new wildlife encounters are not yet implemented or activated.
