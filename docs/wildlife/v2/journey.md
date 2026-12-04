# Development journey 4 — making failure change the next action

The user authorized the implementation sequence on 3 December 2026, America/Los_Angeles. This is a new v2 run. The M11 grades, original rubric, original two films, native GLBs, forest geometry and authored camera remain the v1 baseline. The contract, reviews and candidate artifacts define the v2 outcome; delivery alone cannot pass it.

## 1. The brief became an executable protocol

The previous prompt asked for a lively forest, while the implementation supplied fixed-root idle/graze loops. The six-axis rubric correctly retained low grades but did not force a change of approach. The v2 response was to connect a six-step prompt, scoped encounter gates, explicit evidence roles and a bounded workflow through one contract.

The source is docs/wildlife/v2/contract.json. The generated prompt/rubric is wildlife-brief-and-rubric-v2.html. Review schema and policy code distinguish scored, unassessed and not applicable. Engagement and listening cannot be certified by a model or a byte check.

The local resource declaration is 180 minutes from the recorded start, no paid generation, at most nine short previews and at most six complete film pairs. Invalid captures consume reservations. A different method does not replenish the budget. Two failed attempts on a blocker/method force escalation. Historical reviews remain intact.

## 2. Independent review caught defects in the evaluation machinery

The first P0 reviewer found that parent grades could hide lower facets, unrelated blocker names could bypass escalation, and unregistered media could receive acceptance through well-shaped JSON. Additional probes exposed duplicate-review counting, concept-crossing blocker state and premature evidence waiting.

The fixes require registered completed artifacts and matching source/media identities; parent grades cannot exceed an assessed facet; a model cannot certify human engagement or listening. Attempts are deduplicated by candidate, concept, blocker and method. Resolutions cannot clear another concept's failure. Stage decisions use the latest complete version per concept. Duplicate artifact kinds are rejected.

Both rejection and positive synthetic fixtures are exercised: an entirely valid hypothetical all-4 record can pass, while frozen motion, slipping supports, absent listening, stale hashes and irrelevant improvements cannot manufacture acceptance. Synthetic fixtures are isolated and never enter the real ledger. A second P0 review confirmed the reported regressions were fixed.

Local HTTP integration tests also check a required v2 reservation, duplicate rejection, source mutation during capture, and artifact-byte mutation before review admission. These checks establish the protocol's mechanics; they do not establish visual quality.

## 3. Native walk clips already existed

The pinned native deer and fox assets include idle, graze, walk and trot. The previous implementation chose only idle and graze. The vendor describes the walk clips as in-place animations: deer at 1.2 m/s and fox at 1 m/s. These are authoring recipes, not validated biomechanical measurements.

The GLBs were decoded in a headless numerical audit without textures to inspect skeletons and foot trajectories. Rendering still uses the unchanged GLBs and their original KTX2 materials. A generated contact profile identifies approximate stance intervals and touchdown positions per hoof from native walk samples. No new animal image generation, paid service, mocap system or real-time animal AI was used.

Raw observations and scripts remain under artifacts/wildlife-v2 and scripts/audit-native-motion.mjs, build-v2-contacts.mjs and probe-v2-motion.mjs.

## 4. Travel, phases and support

For a straight approach, normalized time and a cubic easing function drive the root:

\[
u=\operatorname{clamp}\!\left(\frac{t-t_0}{t_1-t_0},0,1\right),\quad
s=3u^2-2u^3,\quad r(t)=a+s(b-a).
\]

Endpoint speed is zero. The path's distance and speed are explicit, so the native walk advances by travelled distance rather than by an unrelated wall clock:

\[
v(t)=\frac{\|b-a\|}{t_1-t_0}6u(1-u),\qquad
\tau(t)=\frac{d_{\rm gait}(t)}{v_{\rm author}},\qquad
\phi=\frac{\tau}{T_{\rm clip}}-\left\lfloor\frac{\tau}{T_{\rm clip}}\right\rfloor .
\]

A small authored virtual travel term advances footsteps while the body turns in place. It is an artistic approximation, not a solved turning gait. Approach, inspection, departure and rest use explicit phases. The exploratory sequence clamps at its end rather than teleporting back into an automatic loop. It is not yet a full seasonal behavior system.

The first rendered C01-a travelled 3.059 m and reached an inspection pose, but sampled stance slip reached 0.401 m. The model reviewer also found a 0.237 m adjacent-frame hoof displacement while the root was stationary, visible foreleg splay and a concealed early approach. It was rejected. Good root motion did not establish good support.

The revised method holds a foot at a world-space touchdown anchor during stance. A monotone inverse-distance search finds the root transform at touchdown. During swing, the foot moves between anchors with cubic horizontal easing and a raised sinusoidal arc:

\[
p_{\rm stance}=M_{\rm root}(t_{\rm contact})p_{\rm native,contact},\qquad
p_{\rm swing,xz}=(1-s)p_{0,xz}+sp_{1,xz},\qquad
h_{\rm swing}=H\sin^2(\pi u).
\]

Negative-time support anchors extrapolate the initial route. Forecasts for an approach stop are bounded to that approach, so a foot does not anticipate a much later body turn. Contact bands are sampled approximations. They are not force sensors or anatomical truth.

A terrain frame projects the heading onto a smoothed ground tangent:

\[
n\propto(-\partial_x h,1,-\partial_z h),\quad
f=\operatorname{normalize}[f_0-(f_0\cdot n)n],\quad
R=(n\times f,\ n,\ f).
\]

The native pose is blended first; bounded CCD then corrects targets on the actual terrain triangles. Swing clearance corrections use the intended lift, not merely a nonnegative sole height. Before the second solve, authored bone rotations are restored so another correction pass cannot silently expand its trust region. Root height calibration differs between the short-legged fox and deer; the original shared 35-mm crouch was a poor general rule for travelling animals.

Several partial body-tilt/root-height probes are retained, including rejected variants. Repeated-time probes remained stable. The revised deer capture reduced sampled stance slip to about 0.047 m and sampled penetration to about 0.00355 m, while residual adjacent-foot motion still required visual review. Low support error remains a narrow metric, not an anatomy, balance or interest certificate.

## 5. Staging is part of the experiment

The unchanged broad camera made upper-bank motion small and occluded. Diagnostic stills compared candidate positions before spending short-film reservations. Routes were moved into existing bank openings without changing forest geometry, shrinking animals, moving logs or changing the camera.

The three concepts test different action/staging hypotheses: a deer approach and browse; a fox investigation and withdrawal; and staggered attention across both banks. The wildlife-v2-review page uses neutral clip labels before revealing the intended actions. Native proportions and original texture dimensions remain unchanged. The models and forest can still look synthetic.

Each complete preview is eight seconds, 1280×720 and 24 fps. Silent motion studies isolate the visual behavior experiment. They carry no listening or audio-fidelity claim. The original full summer and four-season soundtracks remain in their preserved films.

## 6. Source-bound capture and review

The local capture endpoint reserves the candidate before rendering and records its concept, method, targeted blocker and source fingerprint. Per-frame traces record actor positions, action phases, foot samples and the camera matrix. Registration checks the trace against frozen source paths and the original camera, verifies all frames, encodes H.264/BT.709/yuv420p with fast-start MP4, fully decodes the result, and binds the actual output bytes to their SHA-256.

The encoder rejects source changes between reservation and encoding. A source archive preserves the relevant JavaScript/contract text. Native binary hashes refer to the unchanged shared assets. Raw frame folders remain ignored; final clips, source snapshots, traces, audits and reviews are durable repository artifacts.

A fresh model reviewer examines each milestone/candidate. Reports separate model judgments from numerical tool measurements. Credibility may be scored provisionally from the available evidence; engagement remains unassessed without the declared human evidence. An unrendered seasonal film cannot inherit a short-preview pass.

The local feedback form records candidate hashes and anonymous responses. Opening diagnostic notes is recorded. The form sends nothing and assigns no grades. Its downloadable observations require later review; it cannot invent three unfamiliar viewers or prove population preference.

## 7. What acceptance would require

\[
\operatorname{Accept}(A)=
\left(\bigwedge_j G_j(A)\right)
\land
\left(\bigwedge_{i\in\mathrm{applicable}}q_i(A)=4\right).
\]

Gates include readable action, purposeful travel, seasonal development, continuity, coupling and delivery at their applicable stages. A complete candidate also needs all applicable current grades at 4. U blocks acceptance; not applicable is distinct. Documentation quality cannot raise movie engagement. Different historical candidates cannot donate their best coordinates to one fictional passing result.

Missing evidence, a failed gate and exhausted resources produce different reasons to stop or wait. In particular, no complete replacement films may be rendered merely to bypass a missing preview gate. The current ledger and review page state the actual outcome and outstanding evidence.

## 8. Limits and next decision

The improvements are authored deterministic kinematics with sampled support correction. There is no force simulation, full collider/navigation system, validated joint-range model, field-calibrated ecology, recovered sound or learned animal policy. The seasonal appearance controls remain available, but distinct seasonal encounters must be assessed separately before any v2 four-season acceptance claim.

The remaining decision is based on the actual clips and their strongest counterexamples. A human readability/interest pilot and later listening cannot be supplied by a fresh model reviewer. A stopped or provisional result will be published with its reason; deployment cannot convert it into success.

## 9. Contact metrics can conceal a poor pose

C01-b's small target errors concealed a torso leaning 38–39 degrees from gravity and stretched supports. A hips/chest midpoint proxy lay 27–33 cm beyond the hoof-joint x extent; that proxy is not a measured center of mass. Aligning an animal with a steep terrain normal did not establish credible support.

Zero penetration also permits floating. C03-a contained a stationary sole minimum about 82 mm above terrain. The contract now declares 15-mm intended-stance clearance,50-mm stance slip and 30-mm penetration bounds. These are artistic screening tolerances, not biological constants.

C03-b moved to shallow banks, capped torso lean at 12 degrees, corrected both signs of sole-height error, and introduced sequential settling steps into native idle footprints:

\[
 q_k(t)=(1-s(u_k))q_{\rm walk}(t)+s(u_k)q_{\rm rest}(t),\qquad
 u_k=\operatorname{clamp}\!\left(\frac{t-(t_{\rm stop}-.35)-.10k}{.50},0,1\right),
 \quad \ell_k=H\sin^2(\pi u_k).
\]

The rest footprint is a native idle joint transformed into the world frame. Each settling step has a finite endpoint. Blend/lift derivatives vanish at endpoints; the walking target/root can still move at the early endpoint. Signed sole correction changes target height by desired clearance minus measured minimum clearance, restoring authored rotations before the second solve.

The trace now records intended stance. Slip is measured within continuous intended stance that also meets the geometric contact band. Swing endpoints are not automatically planted because they pass close to the ground. **The metric changed:** new slip values cannot be advertised as like-for-like reductions against the earlier geometric-only metric. Positive clearance, reach and visible posture remain separate checks.

<h2 id="three-clip-feedback-study">10. The three-clip wildlife study and your feedback</h2>

This was the human review session in which Codex asked you to watch **three silent, eight-second clips** and describe what you noticed. It was a decision point in development, not simply a request to approve a finished render. The earlier version of this journey compressed it into one paragraph; this section records the actual study.

This retrospective is reconstructed from the invitation preserved in this conversation, your downloaded feedback JSON, the public feedback digest and the registered candidate/media records. The original local review page now tracks newer revisions. **The players below preserve the original study clips and their original A/B/C labels**, rather than substituting the latest C03-c video.

### 10.1. What Codex asked you to do

The invitation said:

> Before opening its intended-action notes, what action do you notice in each clip, and which would you most want to keep watching? Your feedback can guide the next experiment while the technical reviews continue.

The review interface was served locally at <code>http://127.0.0.1:5174/wildlife-v2-review.html</code> during the session. It used neutral Clip A, Clip B and Clip C labels, with intended actions behind expandable notes. Its feedback form asked:

1. **Where did you first notice an animal?**
2. **What did it do, and what changed?**
3. **Would you keep watching?** — Yes, Unsure or No.

It also recorded declared unfamiliarity, whether diagnostic notes had been opened, and whether playback reached the end. Responses stayed in the browser until downloaded; the form did not transmit them or assign rubric scores.

The purpose was to separate **action discoverability** from **interest**. A technically moving animal can be missed; a correctly recognized action can still be boring. Neither source code nor a model describing its intended action answers those questions.

### 10.2. Replay the original three clips

These are the exact original MP4s: 1280 × 720, 24 fps, eight seconds each, without sound. This is an archival replay, not a new blind test.

<div class="study-clips">
<figure id="feedback-study-clip-a">
<figcaption><strong>Original Clip A</strong> · <code>v2-c03-a</code></figcaption>
<video controls playsinline preload="metadata" poster="./media/wildlife-v2/v2-c03-a.jpg" aria-label="Original feedback study Clip A">
<source src="./media/wildlife-v2/v2-c03-a.mp4" type="video/mp4">
<a href="./media/wildlife-v2/v2-c03-a.mp4">Open original Clip A MP4</a>
</video>
<p><a href="./media/wildlife-v2/v2-c03-a.mp4">Open or download original Clip A</a></p>
</figure>
<figure id="feedback-study-clip-b">
<figcaption><strong>Original Clip B</strong> · <code>v2-c01-b</code></figcaption>
<video controls playsinline preload="metadata" poster="./media/wildlife-v2/v2-c01-b.jpg" aria-label="Original feedback study Clip B">
<source src="./media/wildlife-v2/v2-c01-b.mp4" type="video/mp4">
<a href="./media/wildlife-v2/v2-c01-b.mp4">Open original Clip B MP4</a>
</video>
<p><a href="./media/wildlife-v2/v2-c01-b.mp4">Open or download original Clip B</a></p>
</figure>
<figure id="feedback-study-clip-c">
<figcaption><strong>Original Clip C</strong> · <code>v2-c02-a</code></figcaption>
<video controls playsinline preload="metadata" poster="./media/wildlife-v2/v2-c02-a.jpg" aria-label="Original feedback study Clip C">
<source src="./media/wildlife-v2/v2-c02-a.mp4" type="video/mp4">
<a href="./media/wildlife-v2/v2-c02-a.mp4">Open original Clip C MP4</a>
</video>
<p><a href="./media/wildlife-v2/v2-c02-a.mp4">Open or download original Clip C</a></p>
</figure>
</div>

<details>
<summary>Original clip mapping, intentions and immutable video identities</summary>

| Original label | Candidate | Intended encounter |
|---|---|---|
| A | <code>v2-c03-a</code> | Staggered deer and fox approaches on opposite banks |
| B | <code>v2-c01-b</code> | A left-bank deer approach and browse, with a secondary stationary fox |
| C | <code>v2-c02-a</code> | A fox investigation and withdrawal |

Intended actions are not evidence that a viewer perceived them. An eight-second preview can only establish what it actually shows.

Video SHA-256 identities, in A/B/C order:

- A: <code>ed0f3a866f6eff46cc8a05b37bd4b071adc2bec663952d556260f55595c2c8bf</code>
- B: <code>f926c77348b57d54bc138dcb99d67a53daefa078c8046d810daf32cd52b3e431</code>
- C: <code>3c060aafdf3ebd2468f7948904e978bc33609ab05e16c66ece0109cafe39c7c3</code>

All three belong to frozen source fingerprint <code>4b1e9b9f1e9458fa44d4fc971f29f0f81f3b66f8838fe2c0abd9869a59b42743</code>. The [candidate records and frozen source](https://github.com/az9713/altja-forest-in-motion/tree/main/artifacts/wildlife-v2) distinguish this study from later revisions.

</details>

### 10.3. What you reported

You downloaded the observations and told Codex that you had answered. Codex initially could not find the export, asked where it was saved, and then located it in the project folder you identified. The recovered file, <code>altja-wildlife-v2-observations.json</code>, contained three entries covering **two distinct clips from one participant**. The response order in the export was B, A, A.

**Clip B — location, quoted verbatim:**

> on the right standing in an opening between trees and fallen wood

**Clip B — action, quoted verbatim:**

> it stood there all 8 seconds. nothing changed except the flowing river

Your answer to “Would you keep watching?” was **No**. Codex interpreted the response as noticing the stationary right-bank fox rather than the intended travelling left-bank deer. The motion trace showed that the deer did move. Your report exposed a discoverability problem: motion in the implementation had not become the action you noticed. The feedback alone does not isolate whether size, occlusion, framing or another perceptual factor caused that miss.

**Clip A — location, quoted verbatim:**

> on the left bank

**Clip A — action, quoted verbatim:**

> near the left bank walking away from the viewer towards the river, then lowering its head as if eating grass

The export contains this same description twice: first with **No**, then with **Yes** for continued interest. We treated the later entry as superseding the earlier one, rather than counting two independent votes. This supported the interpretation that you recognized the deer's approach and lowered-head action and preferred continuing with that concept. It did **not** establish that the fox's action had been noticed.

**Clip C:** no response for this clip appears in the downloaded file. That is missing feedback, not a negative vote and not evidence that you did not watch it.

### 10.4. What changed because of this session

The later Yes for A made the two-animal C03 concept the **editorial development priority**. The result was recorded in the ledger as <code>editorialPreference</code>, not as a gate-passing <code>selection</code>.

The next C03 experiment combined your feedback with technical reviews: it moved routes onto shallower banks, limited torso tilt and added settling steps. The final C03 revision then changed approach orientations to expose more head/body silhouette while preserving the camera and forest. Those changes produced C03-b and C03-c; they do not replace the original clips above.

C01 and C02 were rejected for this run using the combined editorial and technical evidence. C02 did not receive a negative author vote: its rejection relied on its technical support finding and the decision to prioritize C03.

Static staging masks also proved insufficient. Their equal route endpoints produced yaw zero, unlike the actual travelling animals. The rendered sequence still hid important body regions behind trunks. Later revisions therefore used actual RGB motion samples and source-bound off-path views, not mask scores alone.

> Feedback changed which experiment came next; it did not change the passing rule.

### 10.5. What this study did not establish

“Watch three clips” and “obtain three unfamiliar viewers” are different requirements. This session supplied one project-author response set. The export records <code>unfamiliar: false</code> and <code>notesOpened: true</code>; the latter records that notes had been opened by submission, not proof of when they were read relative to first playback. The export therefore does not establish the declared blind/unfamiliar viewing condition.

No human engagement grade of 4 was inferred, and recognition or preference for C03-a was not transferred to C03-b or C03-c. There was no listening assessment because the studies were silent. The final result retained unassessed human evidence and stopped unresolved when C03 exhausted its three-preview allowance.

The [public feedback digest](https://github.com/az9713/altja-forest-in-motion/blob/main/artifacts/wildlife-v2/editorial-feedback.json) records counts, candidate/source hashes and interpretation. Its source-export SHA-256 is <code>40071e37e461440d77599c75d7e9295f1162e3452cd47a62b21e7676a62b79f2</code>. Only relevant response wording is quoted here; the full raw export, participant code and precise submission timestamps remain local.

## 11. Isolating a rendering defect

Close RGB views exposed thin white strips below/across the fox. In the same absolute-time pose, disabling optional skinned fur shells removed them; re-enabling shells reproduced them. This isolates the optional shell rendering/deformation path without proving the exact skinning/shader cause.

V2 disables those shells, retaining native 2K color maps and the textured strand shader. V1 is preserved. The final support-views record includes matched source-bound images, with shell-on explicitly a diagnostic override. Pose, camera and scene stay fixed.

## 12. Controller failures and fixes

A release reviewer sent simultaneous starts: both initially succeeded while one reservation disappeared. A legacy start could overwrite a v2 manifest. Cross-process exclusive locking now covers ledger read, authorization, source hashing and write. Exclusive manifest creation and existing-run rejection prevent overwrite. Every v2 frame/manifest write requires an active reservation; completed captures cannot reopen.

A later review caught another race: an encoder saving its old snapshot could erase a newer review. Encoding now reloads and merges under the same lock. CLI selection/settlement use locked transactions. A regression preserves the intervening review. Controller fixes after the final movie do not rewrite its source archive.

Integration checks cover concurrent admission, legacy overwrite, unreserved frames, forged manifests, source mutation and completed-write rejection. Release checks recompute registered media and frozen source/asset hashes. Synthetic acceptance and shortcut-rejection fixtures remain separate from real reviews.

These checks improve evidence reliability, not artistic quality. The controller enforces declared method identities, budgets and evidence records; reviewers must judge whether a method change is substantive.

## 13. Unknowns that remain

Kinematic contact is not dynamical balance. Small sole error can coexist with an implausible torso, invalid joint limits, skin deformation or a body intersecting timber. Sparse samples can miss collisions. Static visibility cannot certify animated visibility. Smooth seasonal appearance cannot establish seasonal behavior. Recognizing an action is distinct from wanting to keep watching.

Wide shots, close views, interrupted season changes, arbitrary-time seeks, slower devices and listening are separate experiments. None can donate a passing grade to an untested condition. A three-viewer pilot is a project gate, not a statistically powered population study.

## 14. Why generation stopped

Final C03-c improved staging and removed the shell strips. Its fresh review still grades credibility 2/4 and visual continuity 3/4. Complete visual coupling, human readability and engagement remain unassessed. The animals are small and their independent browsing actions develop weakly.

Six previews were captured overall: C01 initial plus revision, C02 initial, and C03 initial plus two revisions. C01/C02 were rejected for this run. C03 exhausted its three-preview allowance. No full v2 film pair was rendered: the declared preview gates did not pass, including the three-unfamiliar-viewer requirement. The familiar-author feedback concerns an earlier candidate and cannot certify the final one.

The stopping verdict is not success. The ledger records the exact gate states and resource use. The existing full summer/four-season films remain available. Publication delivers the experiment and evidence; it does not raise the rubric grades.

The v2 studies are silent. The live prototype inherits the baseline river synthesis and pose-driven rustle audio; it has no newly authored event-aligned footstep soundtrack, and that inherited wildlife audio has not been retimed or spatially validated for these moving routes. The original audio equations and preserved films are explained in Journey3. Listening quality stays unassessed.

| Final preview dimension | Recorded result |
|---|---|
| Sensory fidelity | Not applicable at this short motion-study stage; provisional model visual-fidelity observation2 is separate |
| Credibility |2/4 |
| Continuity | Unassessed combined; visual3/4, auditory unassessed |
| Human engagement | Unassessed; provisional model observation2 is not a human grade |
| Operation | Not applicable to preview grading; delivery checks are separate |
| Explanatory integrity | Applies to documentation, not this movie |

The generation loop closed after about127 minutes, before the180-minute ceiling: the operative limit was the C03 revision allowance and unresolved gates, not exhausted wall time. Release verification and publication continued within the remaining allocation.
