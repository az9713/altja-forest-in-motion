# M10 conforming snow candidate

The cover copies five actual rock geometry families and159 instance matrices.
Original rock positions and base vertices remain unchanged. Winter weight
controls local-Y growth, interpolated normals and alpha-hashed sample coverage.
Moss strands share a winter disappearance rule; this is artistic burial rather
than a calculated snow depth at each blade.

- `snow-before.jpg`: M09 winter, time35s, before the new cover.
- `snow-after.jpg`: production M10 at the identical camera/time.
- `snow-prototype.jpg` / `geometry-prototype.json`: earlier fixed-offset cover,
  before seasonal normal/growth interpolation and moss burial were added.
- `snow-geometry-check.json`: allfive matrix groups match their source,
  base vertexY unchanged, maximum local offset<0.045, sampled winter weight,
  material coverage and GLerror0. These are not perceptual quality grades.
- `summer.jpg` / `winter.jpg`: exact current film-camera samples.
- `source/`: runtime sources frozen before both complete exports.

The local-Y thickness varies in world units with rock scale/tilt. Upper-face
selection and a0.035m original-world-height cutoff are authored masks, not a
snowpack, wetting, melting or gravity solver. Ground snow remains a separate
material approximation. No calibrated snowfall/weather record is claimed.

Complete raw runs are ignored local `m10-summer` and `m10-seasons` capture
folders. Final media hashes and full decode checks belong in `media-audit.json`;
anonymous publication in `publication.json`, judgment in the fresh M10 review.
