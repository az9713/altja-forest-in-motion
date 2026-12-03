# M09 foliage and shadow candidate

Curved alpha-textured sprays and folded fern sections retain the existing forest
placement. They remain texture-bearing patches rather than individual leaves.

- `foliage-before.jpg` and `foliage-after.jpg`: native1080p, time5s/summer,
  identical film camera. The former is M08; the latter is the production M09
  geometry with matching wind/seasonal shadow shader.
- `foliage-prototype.jpg` / `geometry-prototype.json`: earlier geometry-only
  probe, before the matching shadow material was added. Not the final candidate.
- `instance-transforms.json`: all14 textured instanced forest matrix groups
  match frozen M08 exactly. Excludes non-instanced wildlife and untextured
  seasonal particles; does not assert unchanged vertex geometry.
- `compiled-shadow.json`: actual compiled depth program has wind displacement,
  displaced world position and winter discard; winter uniform1; GL error0.
- `winter.jpg`: winter film-camera view, sampled before complete-film export.
- `source/`: exact geometry/world/season sources used by both full exports.

Summer rendering work is4,521,127 triangles/162calls across all passes in one
sample, versus about3.68million/162 before. These are not unique visible
triangles, portable speed measurements or quality scores.

Raw complete runs are local capture folders `m09-summer` and `m09-seasons`.
Full encoded-file checks belong in `media-audit.json`, anonymous delivery checks
in `publication.json`, and independent judgment in the M09 review.
