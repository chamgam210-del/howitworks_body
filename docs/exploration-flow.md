# Exploratory flow: Body, Part, System, How it works

One body. No layer tabs. A child explores by tapping, and every tap goes one level deeper.

```
Body            one rotatable 3D kid on the home screen (drag to spin, pinch to zoom, or the big turn buttons)
 └─ Part        BodyRegion: ARM, EYE, HEART       (tap a picture badge, a dock tile, or the part itself)
     │          camera flies into the part (850 ms), then the part's "inside" screen opens
     └─ System  SystemId: nested tappable regions drawn inside the part
         └─ How it works   the existing animated, narrated PartId scene (3 steps + "Did you know?")
```

Navigation is always visible: a big yellow Back arrow and a Home button on the inside and animation screens, the
Android back button steps animation -> inside -> body, and nothing relies on a hidden gesture.

## Hierarchy as shipped

| Part (BodyRegion) | System (tap it inside the part) | Opens animation (PartId) | Note |
|---|---|---|---|
| Arm | Muscles | ARM_MUSCLES | reused polished scene |
| Arm | Bones | ARM_BONES | reused polished scene |
| Arm | Blood (circulation) | HEART | placeholder: heart pumping blood, until a dedicated "arm blood" scene exists |
| Arm | Nerves | BRAIN | placeholder: signals travelling to the brain |
| Eye | Seeing | EYES | reused polished scene |
| Eye | Nerves | BRAIN | reused scene |
| Heart | Pump | HEART | reused polished scene |
| Heart | Lungs | LUNGS | reused polished scene |

Other body parts are not tappable. Tapping any other bit of the body shows a friendly "Coming soon!" bubble.

The source of truth is `content/Exploration.kt`. Adding a part means one `RegionInfo` (name, icon, colour, systems,
badge world positions, pick lines, camera focus) and one inside drawing in `scenes/InsideScenes.kt`.

## Pieces

- `ui/BodyViewer.kt`: draws only the body layer; picture badges are projected from 3D points; `ViewerCamera.flyTo` animates yaw, pitch, zoom and pan.
- `engine/SceneRenderer.kt`: `project(point)` and `partAt(px, py)` so UI can attach to the 3D body.
- `ui/InsideScreen.kt` + `scenes/InsideScenes.kt`: cartoon cut-away of the part. The picture itself is tappable
  (each system has hit shapes) and a system chip row repeats the same choices as big buttons. A friendly pulse
  highlights each system in turn so a child can see what is tappable.
- `ui/HomeScreen.kt`: body, dock of three big tiles (also the fallback for tiny fingers), turn buttons, top bar.

## Placeholder art and the Tripo plug-in

The body is the existing free-3d software-rendered kid (this branch merges `cursor/free-3d-body-upgrade`). It is a
placeholder for a Tripo glTF. To plug a mesh in, replace what `BodyModel` builds, keep `SceneRenderer.project/partAt`
working on it, and update the `badges`, `pickLines` and `focusFor` points in `Exploration.kt` so the badges and zoom
land on the new arm, eyes and chest. The inside screens do not depend on the body mesh.

## Tests

`ScreenshotTest` drives the real flow (home, zoom to the arm, inside, system chips, animation, Home, heart, eyes, coming soon)
and saves screenshots. `KidUiTest` checks 48dp targets, that no view tabs remain, and that every system of every part opens
and closes. `InsideSheetTest` renders contact sheets of the inside drawings for design review.
