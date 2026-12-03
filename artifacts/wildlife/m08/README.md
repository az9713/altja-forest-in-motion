# M08 bounded stance candidate

Both complete films and the live scene use the same bounded CCD solver.
The doe includes a fourth shoulder link in each front chain; the fox retains
three links. Limits are authored-pose trust regions, not measured joint ranges.

- `contact-sweep.json`: canonical 401-time production probe. RMS compares the
  same three distal links per foot; maxima include every corrected link.
- `pose-reset.json`: five times,100 repeats each; no Float32 matrix change.
- `adjacent-frame-motion.json`: local joint differences across960 encoded times.
- `stance-experiments.json`: exploratory rejected/revised configurations.
  Prototype RMS denominators differ; use the canonical common-link comparison.
- `doe-before.jpg` / `doe-after.jpg`: frozen M07 versus M08 at time10s,
  camera(-6.4,2.65,2), target(-8.65,1.95,-0.25), field of view35degrees.
  Film cameras retain54degrees. Neither image proves anatomical realism.
- `blocked-camera-*.jpg`: rejected comparison viewpoint, obscured by a tree.
- `summer.jpg` / `winter.jpg`: actual film camera at time5/35seconds.
- `source/`: frozen runtime source. `media-audit.json` audits the encoded files.

Run the exported function in `scripts/probe-wildlife-stance.js` on an initialized
local capture page to repeat the numerical sweep. The development journey
embeds the script and explains its interpretation and uncontrolled timing.

Raw frame/audio runs are local ignored artifacts under the capture directory;
portable source, selected evidence, final films and hashes remain in Git.
