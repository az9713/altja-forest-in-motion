# Image generation record

Provider: built-in imagegen; no CLI/API fallback. All calls used the supplied `Altja_jõgi_Lahemaal.jpg` as their reference image. The original photo was used for composition, atmosphere, species, and materials, not as a background plane in the scene.

The six generated materials were delivered at 1254 × 1254 by the tool, despite the requested 2048 × 2048. The bundled conversion script resamples to 2048 × 2048 using Lanczos3, encodes WebP, and preserves generated transparency. See `asset-manifest.json` for per-file provenance.

## Bark

Create a single seamless tileable photorealistic albedo texture of old Estonian spruce and alder bark based on the supplied forest reference. 2048 by 2048 pixels square 2K. Flat orthographic macro scan, straight vertical bark fissures, weathered gray brown wood, minute pale lichen, occasional dark green moss in cracks. Full frame surface, no tree silhouette, no perspective, no lighting shadows, no borders, no lettering. Production PBR basecolor texture. Reference image is mood and material reference only.

## Moss and granite

Create a single seamless tileable photorealistic material texture of damp moss-covered granite based on the stream boulders in the supplied forest reference. 2048 by 2048 pixels square 2K. Flat orthographic macro scan with exquisitely fine green bryophyte fronds, olive and emerald moss, exposed dark wet charcoal granite in irregular patches occupying about 25 percent, tiny brown forest litter. Diffuse even lighting no cast shadows, no round boulder silhouette, no perspective, no text or borders. Production PBR basecolor texture. Reference image is mood and material reference only.

## Fern

Create a single photorealistic botanical texture asset for a 3D forest, based on the delicate ferns in the attached reference. 2048 by 2048 pixels square 2K. One beautifully detailed elongated fresh green fern frond, entire frond including stem visible, stem bottom center, tapering pointed tip top center, individual fine serrated pinnate leaflets clearly separated. Flat facing camera, occupies 90 percent height and 75 percent width. True transparent background, isolated, no ground, no shadow, no vase, no text. Soft diffuse natural lighting, botanical accuracy. Reference is material and species reference only.

## Alder leaves

Create a single photorealistic botanical texture asset for 3D forest tree canopies based on the supplied Estonian woodland photograph. 2048 by 2048 pixels square 2K. An airy horizontal alder branch spray with dozens of small individual oval serrated green leaves and fine branching twigs, irregular natural silhouette, gaps between leaves. Entire cluster visible centered, fills most of square. True transparent background, no ground or shadows, no text. Soft natural leaf translucency, varied fresh and dark forest greens, photographic leaf veins. Reference image is mood and material reference only.

## Split wood

Create a seamless 2048 by 2048 pixel 2K photorealistic PBR albedo texture of pale splintered exposed interior wood from the broken fallen trunk in the attached Estonian stream photograph. Input image is material reference only. Full frame flat orthographic macro scan of weathered pale straw beige wood fibers oriented vertically, long fine natural grain, a few long thin dark hairline cracks, no bark, no green moss, no lighting shadows, no object silhouette, no text. Finely resolved fibrous grain, neutral diffuse lighting. Tileable texture map for a browser 3D scene.

## Spruce bough

Create a photorealistic botanical 2K 2048 by 2048 square transparent texture asset for a real-time 3D forest. A wide drooping Norway spruce branch with many finely detailed dark green needle-covered branchlets, delicate individual needles, fine brown twigs, natural irregular feathery silhouette with many transparent gaps, entire branch visible and centered, tip extends downward, no trunk. Match the Norway spruce foliage at the right of the supplied northern European forest reference. Soft overcast lighting, no cast shadow, isolated on true transparent alpha background, no lettering. Input photograph is species and materials reference only.

## Visual target

Use case: stylized-concept. Create a photorealistic visual target for a full-bleed browser-based 3D recreation of the attached Altja woodland river photograph. Reference is composition and materials reference. Wide landscape 16:9 camera low over water, lush dense northern European forest with tall gray-brown trunks, thousands of tiny delicate leaves and ferns, large mossy irregular granite boulders in foreground, long diagonal fallen rough dark trunk from upper left bank to stream at center, silky white flowing water around stones with restrained luminous highlights, dark green natural reflections. Atmospheric depth, soft cool forest light with a few subtle diagonal shafts through canopy from upper right, minute floating pollen, detailed dark moist ground and roots. Keep photographic natural realism, avoid stylization, fantasy colors, excessive orange sun, artificial smooth spheres, low-poly surfaces. No text, no UI. This is an art-direction target for a real WebGL scene, not a background substitute.
