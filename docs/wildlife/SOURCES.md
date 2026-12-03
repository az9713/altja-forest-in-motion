# Wildlife references and provenance

## Ecology

- Estonian Environmental Board / Lahemaa National Park: [Nature](https://kaitsealad.ee/en/protected-areas/lahemaa-national-park/about-protected-area/nature-6), [Meeting the Mammals](https://www.kaitsealad.ee/sites/default/files/uploads/Lahemaa%20rahvuspark/Infomaterjalid/lahemaa_loomad_ENG.pdf). Roe deer and red fox are regionally plausible. This does not establish that either visited this photographed river reach.
- Woodland Trust: [Roe deer](https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/animals/mammals/roe-deer/). Browsing woodland herbivore; red-brown summer coat becomes duller in winter. Bucks shed and regrow antlers. The scene adapts the imported buck to a doe by removing two disconnected antler components.
- Woodland Trust: [Fox](https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/animals/mammals/fox/), [Fox diet](https://www.woodlandtrust.org.uk/blog/what-foxes-eat/). Small, largely crepuscular omnivore; quiet bank investigation is plausible. This artistic encounter is not a population survey, seasonal behavior schedule, or witnessed predator/prey interaction. The animals remain on opposite banks.

## Pinned native 3D assets

| Asset | Author page / pinned binary | Original structure | Use here |
| --- | --- | --- | --- |
| Roe Deer v1 | [tevy](https://tevy.dev/models/roe-deer), https://tevy.dev/models/roe-deer/v1/lod0.glb | 12,400 triangles, 29 bones | Native metre scale; runtime antler removal leaves 11,000 triangles; idle and graze blended into a stationary browsing doe |
| Red Fox v1 | [tevy](https://tevy.dev/models/red-fox), https://tevy.dev/models/red-fox/v1/lod0.glb | 11,000 triangles, 32 bones | Native metre scale; idle and lowered-head poses; jaw channels removed from reused graze clip to suggest sniffing |

Both author records, embedded glTF copyright and preserved vendor metadata declare **CC0 1.0**. Original binaries remain unchanged. Author metadata with SHA-256 is preserved in sources/roe-deer-v1.json and sources/red-fox-v1.json. Each model has a native **2048-square color map, 1024-square normal map, and 512-square roughness map**, compressed in KTX2. This is not an all-2K material set. No animal is a photo, billboard, or output of the project's imagegen calls.

Meshopt and KTX2 decoders come from the pinned Three.js distribution. The copied Basis Universal JS/WASM transcoder has its Apache 2.0 license beside it in public/assets/basis/. See THIRD_PARTY_NOTICES.md.

## Implementation and interpretation

Native skeletons use absolute animation time. Smooth idle/browse weights run at different periods and rates without rebuilding the forest. A bounded CCD inverse-kinematics correction fixes four world-space supports per stationary animal. Root settling leaves reach for the legs on sloping terrain. Diagnostics sample skinned sole vertices; joint heights alone do not prove contact. This is pose correction, not a muscle, force, gait, or fluid simulation.

The first water-edge placement failed: vegetation concealed the deer and the bank broke contact. Current openings permanently shorten selected understory instances. Trees, rocks and timber retain their original transforms; all seasons share the revised planting. Foreground timber still occludes lower limbs. Seasonal shader changes mute warm fur; fur growth/shedding is not simulated.

Sound combines existing synthetic river/wind/bird-like ambience with quiet filtered, spatially panned noise representing vegetation rustle during browsing/sniffing. No fox bark or deer call is asserted. These are illustrative synthesis recipes, not field recordings or a recovered soundtrack. No new paid generation service has been used.

## Milestone record

M01: five-second single-buck idle probe, poor visibility and incomplete contact checks. M02: both species, antler-free doe, continuous seasonal coat treatment, blended behavior, fixed supports and shared sound synthesis. Preserved M01 source/evidence describe that earlier state. Reviews and the quality ledger distinguish prototypes from complete candidates.

M04 is the first complete published baseline, independently reviewed at [U,2,U,2,3,3]. M05 tests revised upper-bank anchors and terrain-aligned foot orientation after a conservative capsule/sight-line audit. The final deer anchor is x=-8.65,z=-0.25; fox x=8.55,z=-1. A 401-time sweep found maximum joint errors 0.114mm/0.0316mm and minimum sole heights -0.113mm/+0.153mm for deer/fox. These are sampled support metrics, not proof of anatomical realism or a whole-body collision certificate. Source and candidate-specific evidence remain under artifacts/wildlife/m05.

M05 retained the baseline quality vector and counts as the first non-improving complete refinement. Its reviewer independently reproduced a repeated-time head-drift defect that predates the milestone. M06 restores the cached authored quaternions before mixing and procedural corrections; repeated-time and actual Pause checks now hold the pose unchanged. A separate body support-plane experiment reduced source-pose deviation but worsened deer penetration to about4.62mm, so it was rejected and is not loaded by the application. Experimental and invalid diagnostic results are explicitly labeled under artifacts/wildlife/m06.
