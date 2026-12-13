# Body art v2: realistic outside, low-poly inside

The art direction is split on purpose.

| Where | Look | Code |
| --- | --- | --- |
| Home body (outside) | A proportioned, soft-shaded child. Colourful clothes, not clinical. | `engine/ChildBody.kt`, `ShadeStyle.SOFT` |
| Inside a part (arm, eye, heart) | Bright, flat-shaded low-poly models with an ink outline. Tap a bone, muscle, vessel or lung and that system opens. | `scenes/InsideModels.kt`, `engine/LowPoly.kt`, `ui/InsideViewer.kt`, `ShadeStyle.FACET` |
| "How it works" steps | Unchanged 2D cartoon animations. | `content/PartCatalog` |

Everything is made in code with the existing software renderer, so there are no new dependencies, no network and no paid tools.

![before](body-art-v2/before-home-body.png) ![after](body-art-v2/after-home-body.png)
![arm](body-art-v2/after-arm-inside.png) ![heart](body-art-v2/after-heart-inside.png) ![eye](body-art-v2/after-eye-inside.png)

## How the outside is made

`ChildBody` blends signed distance fields (head, neck, trunk, arms, legs) and turns them into meshes with surface nets. The clothes and hair are offset copies of the skin surface, clipped by simple functions. Face parts keep the `PartId`s `EYES`, `EARS`, `NOSE` and `MOUTH`, so taps and badges still work.

## How the insides are made

`Meshes.lowPoly { }` builds a coarse mesh, `LowPoly.jitter` nudges it a little so it looks hand-modelled, and `LowPoly.faceted` unwelds it so every triangle gets a flat normal. Each part carries a `tag` (the `SystemId` ordinal). `InsideViewer` picks the part under the finger (`SceneRenderer.tagAt` / `tagNear`) and calls `open(system)`. The active system glows, the heart beats and the lungs breathe (pulse channels 0 and 1).

## Swap in a real model (GLB hook)

Put binary glTF files in `app/src/main/assets/models/`. A file that is present replaces the code-built model, and a missing file falls back to the code version. Nothing else needs to change.

| File | Replaces | Mesh (node) names |
| --- | --- | --- |
| `child.glb` | home body | Any name. Names containing `eye`, `ear`, `nose` or `mouth`/`lip` stay tappable; a name containing `skin` is the skin. The rest is skin or clothing. |
| `arm.glb` | arm inside | Contains `muscle`, `bone`/`skeleton`, `blood`/`vessel`/`artery`/`vein` or `nerve`/`brain` |
| `eye.glb` | eye inside | `see`/`eye`/`lens`/`retina` for Seeing, `nerve`/`brain` for Nerves |
| `heart.glb` | heart inside | `pump`/`heart` for Pump, `lung`/`trachea` for Lungs |

Names are matched case-insensitively. A mesh with no match is shown but is not tappable. The model is scaled and centred automatically (`Glb.fit`). Colours come from the material `baseColorFactor`. Textures are not used, so the shading stays flat and cartoony. `ModelAssetsTest` shows a minimal GLB and the matching rules. See `engine/ModelAssets.kt` and `InsideModels.systemFor`.
