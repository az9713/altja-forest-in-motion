**Yes—the rubric should improve, but the larger change is to connect the prompt, evaluation, and production decisions.** The previous rubric could describe failure. It did not reliably force a different approach when failure persisted.

Think of three separate instruments:

- **Prompt:** specifies the experience to create.
- **Rubric:** determines whether that experience was achieved.
- **Creation process:** determines what to do when it was not achieved.

We improved the first two more than the third.

**Use the five failures as five corrective rules.**

| Failure | Change to the prompt | Change to evaluation | Consequence for production |
|---|---|---|---|
| Pose animation substituted for behavior | Require a complete, purposeful encounter with observable changes of action or attention. | Judge what the animal actually does; idle motion alone does not satisfy the encounter requirement. | Prove one encounter before adding more animals or polishing materials. |
| Poor staging concealed the action | Require the encounter to be readable within the agreed camera path. | Show an unlabelled clip: can a viewer locate the animal and describe its action? | Fix placement, timing, occlusion or route before fur detail. |
| Four seasonal appearances substituted for seasonal life | Specify distinct, reference-supported situations across the seasons while preserving the place. | Inspect a timestamped action timeline alongside the seasonal timeline. | Design seasonal encounters before rendering the complete year. |
| Low grades did not redirect the work | Require each failed criterion to produce a specific corrective experiment. | Reviewers must identify the blocking defect, evidence, and next discriminating test. | Persistent failure triggers a different approach. |
| Refinement stayed inside a weak design | Require alternative encounter concepts and an escalation rule. | Compare alternatives against the same viewing conditions. | Limit repeated attempts on one approach; do not spend the remaining budget on unrelated polish. |

**Keep the six dimensions, but make their evidence concrete.**

I would retain the existing categories, with two clarifications:

- Expand **physical/ecological credibility** explicitly to cover purposeful behavior, plausible locomotion, environmental responses and seasonal appropriateness.
- Rename **artistic fitness** to **encounter readability and engagement**, with explicit attention to composition and pacing.

Keep explanatory integrity as a separate assessment of the documentation. A well-explained film should receive no extra credit for being interesting.

Under engagement, the grading anchors could become:

| Grade | Wildlife-specific interpretation |
|---|---|
| **0** | Required encounter absent. |
| **1** | Animal is difficult to notice, or movement reads mainly as a decorative loop. |
| **2** | Action is readable, but repetitive, weakly motivated or poorly staged. |
| **3** | A convincing encounter develops; viewers can describe meaningful changes without prompting. |
| **4** | The encounter remains convincing and engaging across repeated inspection, with negligible distracting defects under the declared conditions. |

These anchors still require judgment. They are more actionable than “excellent artistic fitness,” but they do not turn taste into an objective physical measurement.

We should also explicitly separate **continuity, activity, and engagement**. VBench makes a related distinction: static video can score well on temporal-consistency measures, which is why it separately evaluates dynamic degree. However, greater motion alone does not establish engagement. [VBench, CVPR 2024](https://openaccess.thecvf.com/content/CVPR2024/papers/Huang_VBench_Comprehensive_Benchmark_Suite_for_Video_Generative_Models_CVPR_2024_paper.pdf)

**Add encounter gates before the quality scores.**

For this project, a candidate should not advance to final production until it demonstrates:

1. **Readable action:** an unfamiliar viewer can identify the animal and describe what changes.
2. **Purposeful movement:** at least one complete locomotion episode in the summer film; appropriate pauses and attention changes accompany it.
3. **Seasonal development:** the seasonal film contains distinct, plausible situations rather than carrying the same fixed arrangement through four treatments.
4. **Preserved continuity:** landmarks remain consistent, animals retain identity, and actions and seasonal transitions contain no unexplained jumps.
5. **Credible coupling:** moving animals maintain plausible support, occlusion, shadows and relevant environmental interactions.

These are project requirements, not universal laws for nature filmmaking. They address the specific shortcuts that weakened our result.

Formally:

\[
\text{Accept}(A)=
\underbrace{\bigwedge_j G_j(A)}_{\text{required encounters and constraints}}
\;\land\;
\underbrace{\bigwedge_{i\in\mathrm{applicable}}[q_i(A)=4]}_{\text{your exceptional-quality target}}.
\]

A failed gate cannot be compensated for by excellent textures, documentation or playback.

**Change the iteration policy from “keep refining” to “test, compare, and escalate.”**

I recommend these initial limits:

- **Explore three genuinely different encounter concepts** as inexpensive 5–8-second previews. Different routes, actions or staging count; different fur settings do not.
- Allow **at most two targeted revisions per concept** before rejecting or substantially changing it. That gives a maximum of nine short previews.
- Advance only a concept that passes the encounter gates.
- Allow **up to five full-candidate refinements** after that, each targeting the current blocking criterion.
- After **two consecutive unsuccessful attempts on the same blocker**, require a change of method before another attempt.
- Set a separate overall time or compute budget. Budget exhaustion produces **“stopped with unresolved failures,”** never a quality pass.

Those numbers are proposed operating limits, not research-established optima. Their purpose is to prevent expensive persistence inside one inadequate representation.

Crucially, **an improvement elsewhere must not reset a failed encounter’s counter**. Better snow cannot erase two failed attempts to make the fox’s action readable.

**The replacement execution prompt should enforce this sequence:**

> Create a convincing wildlife encounter in the existing Altja world. Preserve the agreed scenery, camera constraints and continuous seasonal transitions.
>
> 1. Define the observable encounter requirements and obtain suitable motion and seasonal references.
> 2. Produce three inexpensive, genuinely different encounter previews before polishing materials.
> 3. Evaluate unlabelled normal-speed clips for readability, purposeful action, credibility and interest. Use fresh milestone reviewers; retain human-perception assessments as unassessed when unavailable.
> 4. Develop only a concept that passes the encounter gates. Permit two targeted revisions per concept before changing or rejecting it.
> 5. Build the seasonal action timeline and shared live-world behavior, then refine the current blocking criterion. Two failed attempts require a different method.
> 6. Accept only when the gates and agreed quality target pass. Otherwise stop at the declared budget, publish the unresolved defects, and distinguish delivery from acceptance.

The most important change is **giving negative evidence authority over the next action**. Our previous process repeatedly recorded that the film was weak. The revised process must make that observation change what gets built next.