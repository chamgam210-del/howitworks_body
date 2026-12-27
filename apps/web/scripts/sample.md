# Public Milo body preview

Run `npm run typecheck` and `npm run build:sample` in apps/web. The normal app build remains independent. Run the sample build last because the normal Vite build clears dist.

Copy the contents of dist/sample into the static root of the Milo landing site. The host supplies Fredoka as /400.woff2, /600.woff2 and /700.woff2. The model, sky and voice URLs resolve from that same origin. Those references remain external to the CSS build. Keep the hashed chunks with milo.js and milo.css.

Use a same-origin iframe with a root div, the stylesheet /try3d/milo.css, and the module /try3d/milo.js. Give the frame a descriptive title. The controller should verify both event origin and source for every window message. Messages contain only a milo field, never a user ID, body part or personal detail.

* ready means the model rendered. turn means a side or rear orientation was reached.
* part opens a zoom level. Expand the existing frame in place to avoid losing the canvas or voice playback. deeper means the next level opened.
* exit requests a return to the page. failed requests a non-WebGL alternative.
* The host can send reset to return to the whole body, idle to suspend offscreen rendering, or resume to wake the body.

Sample mode includes self-directed exploration, movement controls and a single narrated voice. Guided tours, alternate voices, games on system maps and the legacy peel view stay in the full build. The sample build checks for a recording for every narration key. Test front and rear labels, nested zoom, sound, Done and keyboard navigation on both small and large screens. Use the demo campaign for QA. No survey or waitlist submission is required.
