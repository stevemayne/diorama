# Camden Town

An interactive night-time cutaway of Camden High Street and the Underground. The layout compresses the station into a floating architectural model so its four levels can be seen together.

## Run

From this directory, run:

```sh
npm start
```

Open **http://localhost:5177** in a WebGL 2 browser. Node.js and npm are the only prerequisites. Three.js is included in `vendor/`, so startup works offline without installing packages. To use another port, run `npm start -- --port 8080`.

## Build

Run `npm run build` from the project directory to generate the static site in `dist/`.

For sharing previews, set `SITE_URL` to the public directory URL when building, for example `SITE_URL=https://example.com/diorama/ npm run build`. Cloudflare Pages builds can also use the provided `CF_PAGES_URL`. With either URL, the build writes absolute page and image links into the HTML.

## Explore

- Drag with a mouse or one finger to orbit. Scroll or pinch to zoom. The slow orbit resumes after about five seconds without input.
- Select a section to focus its level. The cube button restores the overview.
- Pause the simulation to inspect a train exchange or camera angle. The camera remains interactive.
- With the canvas focused, use the arrow keys to orbit, + and − to zoom, Space to pause, and Home to reset the view.

## Scene

All geometry, signs, textures, lighting and animation are generated in JavaScript. The seed is fixed so each launch reconstructs the same street.

The street signal runs on a 32-second cycle. The upper train has a 48-second arrival, exchange and departure cycle. Pedestrians cross during the red phase, ticket gates respond to nearby travellers, and escalator riders move with their steps. A separate train crosses beneath the platform. The cyclic motion schedules align every 192 seconds.

The rendering pipeline combines procedural surface materials, shadow mapping, screen-space contact shadows and highlight bloom. Fixed geometry is batched by material. People and moving escalator steps use instancing.

Three.js is distributed under its MIT license in `vendor/THREE-LICENSE`.
