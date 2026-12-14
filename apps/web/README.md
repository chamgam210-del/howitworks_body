# How It Works: My Body (web)

A living, breathing 3D kid you can look inside, in the browser. Built with Vite, React, Three.js and react-three-fiber. Everything is procedural (no downloaded models), free and works on phones.

## Run it

```bash
cd apps/web
npm install
npm run dev        # http://localhost:5173 (also on your LAN for phone testing)
npm run build      # static site in apps/web/dist, host anywhere
```

## What you can do

- The kid breathes, has a heartbeat, blinks and looks around.
- Press **Look inside**: the skin peels away in place on the same body (it always cuts away the half facing you). Drag to spin it, pinch or scroll to zoom.
- Tap the glowing dots or the body itself: **Arm**, **Eyes**, **Heart**, plus **Lungs**, **Brain** and **Tummy** once you are looking inside. The camera flies in and the other systems fade back.
- Each part has nested things to tap (heart chambers and pipes, eye pupil/lens/retina, arm bones/muscles/blood/nerves, windpipe and air sacs).
- **Jump!** makes the kid run on the spot so breathing and heartbeat speed up.
- **Read aloud** uses the browser Web Speech API (free, no key).

## Notes

This web app supersedes the Android prototype PRs for this direction (a living 3D body you look inside). Do not continue those.

`scripts/shoot.mjs` takes headless screenshots through system Chrome (`node scripts/shoot.mjs <outDir> [url] [mobile]`).
