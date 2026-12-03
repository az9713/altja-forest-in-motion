# Attribution and media licensing

## Original reference photograph

**Altja jõgi Lahemaal.jpg**, by **Margus Opp** (Wikimedia user Margus6), dated
27 November 2014. Altja River, Lahemaa National Park, Estonia.

- [Canonical Wikimedia Commons source and licensing record](https://commons.wikimedia.org/wiki/File:Altja_j%C3%B5gi_Lahemaal.jpg)
- [Wikipedia page / media viewer supplied by the project author](https://en.wikipedia.org/wiki/Nature_photography#/media/File:Altja_j%C3%B5gi_Lahemaal.jpg)
- [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/)

The bundled original is unchanged. Its SHA-1 is
`d5edaef9f3efec31ccd607b122df2ad717bd7a9e`, matching the Commons record.
The photo was supplied to imagegen as a visual/material reference. Generated
textures, a generated visual target, procedural 3D geometry, animation, and
screenshots are adaptations/interpretations; they are not photographs by
Margus Opp. Nothing implies the photographer's endorsement.

As a conservative policy for this reference-based project, the visual media in
`public/assets/`, `artifacts/generated-originals/`, the visual target, and scene
screenshots and recorded video previews are distributed under CC BY-SA 4.0 to the extent licensing rights
are available. Retain the original photo credit, identify subsequent changes,
and retain the applicable share-alike license. This policy does not assert that
every AI-generated output is independently copyrightable.

The code and original explanatory documentation use the ISC license specified
by the project's package metadata. Embedded media retain the media license.

The four-season film and its poster extend the same procedural scene with
seasonal material colors, foliage loss, leaf litter, snow, lighting, and
synthesized ambience. They are artistic adaptations under the same media policy,
not photographs or recorded yearly observations of the real Altja River.

## Creative inspiration

[The YouTube video supplied by the project author](https://www.youtube.com/watch?v=NXDwvNO4_HI)
inspired the experiment: use a still nature image, generated textures, and an
iterative coding workflow to create a navigable browser scene. The locally
supplied transcript places the forest demonstration around 1:30–2:16. The
video's footage, audio, and full transcript are not redistributed here.

## Generated material provenance

Six material images and one visual target were produced with the built-in
imagegen tool. Exact prompts are in `artifacts/generation-prompts.md`. The six
1254 × 1254 original material outputs are preserved under
`artifacts/generated-originals/`; the scene consumes 2048 × 2048 WebP delivery
maps. `artifacts/asset-manifest.json` records the dimensions and conversion
settings, and `artifacts/provenance.json` records SHA-256 file hashes.

## Wildlife additions

Native Roe Deer v1 and Red Fox v1 models are by [tevy](https://tevy.dev/), released under CC0 1.0. Their original binaries and embedded maps retain that status as an exception to the reference-derived media policy. The deer is adapted at runtime to a doe by removing its antlers. Poses, leg supports, seasonal fur color, placement and sound design are project additions. [Wildlife provenance](docs/wildlife/SOURCES.md) records sources and limitations. Composite forest films and screenshots retain the project's CC BY-SA 4.0 policy and Margus Opp credit.
