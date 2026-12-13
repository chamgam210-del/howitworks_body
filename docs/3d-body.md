# The 3D body: what we use and why

## Decision

The body, organs, bones and muscles are **original work made in code for this project**. They are drawn by a
new **z-buffered software rasteriser** with cartoon shading and ink outlines. No third-party 3D model, texture
or 3D library is included, so **there is nothing to attribute and no licence to comply with** beyond the
Apache 2.0 licences of Compose and AndroidX.

| Piece | File | What it does |
| --- | --- | --- |
| Smooth kid body | `engine/SdfBody.kt` | Head, torso, arms and legs are blended as one distance field (smooth minimum), turned into a mesh with surface nets, then projected onto the true surface. Normals come from the field, so the skin is smooth with no creases. A baked "ambient occlusion" value per vertex darkens armpits and neck. Shorts, shirt, shoes and hair are cut from slightly inflated copies of the same field, so clothes hug the body instead of overlapping it. |
| Organs, bones, muscles | `engine/Shapes.kt`, `engine/BodyModel.kt` | A heart from a valentine-style implicit surface, notched lungs, a J-shaped stomach, a coiled small and a ridged large intestine, a wrinkled brain with a middle groove, knobbed bones with hands, feet and teeth, spindle-shaped muscles with pale tendons. |
| Renderer | `engine/Rasterizer.kt`, `engine/SceneRenderer.kt` | Per-pixel depth buffer (no more jagged intersections), a 3-band cartoon light with a rim light and a hard highlight, baked occlusion, a translucent skin "ghost" shell for the inside views, ink outlines found from depth and part-id edges, 2x supersampling. A quick picture is drawn while you drag and a fine one is rendered off the main thread a moment after you stop. Tapping uses the same per-pixel part-id buffer. |

## Why this and not a downloaded model

We looked at the free options carefully because a good scanned or sculpted model would look great.

| Option | Licence | Verdict |
| --- | --- | --- |
| **SceneView (Filament) with a glTF model** | SceneView Apache 2.0, Filament Apache 2.0 | Rejected for now. The current release needs a much newer toolchain (AGP 9.4, Kotlin 2.3, compileSdk 37, JVM 21) than this project, adds native libraries, and its output cannot be rendered or screenshot-tested on our build machine (no GPU or emulator), so we could not verify the result. |
| **Mint 3D human models** (CC0) | CC0 | Free to use commercially, but each is one fused ~19k-triangle mesh, so parts cannot be tapped separately without hand-segmenting it, and the assets are AI-generated (provenance and any future policy changes would need a human check). Not suitable as the tappable, four-layer body. |
| **MakeHuman base meshes** | CC0 (exported assets) | A good human base, but realistic proportions, not cartoon. It would need heavy retopology, rigging and cartoon work, and the internal organs, bones and muscles still would not exist. |
| **Sketchfab / Poly Pizza cartoon bodies** | Mostly CC-BY (attribution) or personal-use only | Licences vary per model and often forbid redistribution inside an app or require attribution screens; a consistent Me / Inside / Bones / Muscles set with matching style does not exist. |
| **Z-Anatomy, BodyParts3D** | CC BY-SA / CC BY 4.0 (some NC) | Realistic and scientific, not child-friendly, and the share-alike or non-commercial terms add risk for an APK. |

Building our own keeps the style consistent across all four views, keeps each of the 18 parts a separate tappable
object, keeps the APK small and fully offline, and avoids third-party licence terms.

## Costs and limits

- Rendering is on the CPU. The quick picture is drawn at about 560 px on its long side while dragging and the fine one at
  about 1000 px with 2x supersampling. On the build machine the fine picture takes roughly 100-200 ms. Slow phones will
  show the quick picture for longer. This has not been timed on a real device.
- Building the body (`BodyModel.build()`) takes a moment at start-up and runs on a background thread.
- If a hand-made model is wanted later, it can be dropped in as long as it is a set of separate meshes per part;
  the rasteriser and picking work on any triangle mesh.

## Developer tools

`./gradlew testDebugUnitTest --tests '*BodySheetTest' -PbodyYaws=0,0.9,1.57,3.1` renders each layer from several angles to
`app/build/screenshots/body/{body,inside,bones,muscles}.png`. Curated copies are in `docs/screenshots/body`.
