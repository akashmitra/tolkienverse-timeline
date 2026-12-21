# Lessons Learnt

A living log of technical gotchas, performance insights, and environment notes discovered across phases.

---

## Environment & Tooling
- **OS / Shell:** Windows (`PowerShell 5.1`). Always use `;` instead of `&&` for command chaining in shell scripts/commands.
- **Sandbox Network Access:** `npm install` requires network access outside the sandbox (`BypassSandbox: true`). Build/typecheck/Vitest commands run cleanly inside the sandbox.

## Three.js & React Three Fiber (`@react-three/drei`)
- **NEVER pass `distanceFactor` to `<Html>` when using `OrthographicCamera`:** In `@react-three/drei`'s `Html.js`, `objectScale(el, camera)` returns `camera.zoom` for `OrthographicCamera`. Passing `distanceFactor={38}` with `zoom={26}` multiplies `38 * 26 = 988`, scaling a small floating badge to ~158,000 px wide and blanketing the entire WebGL viewport. Omit `distanceFactor` on orthographic scenes so `<Html>` renders at crisp 1:1 CSS pixels.
- **Orthographic `near` clipping:** Use a negative `near` plane (e.g. `near={-250}`, `far={500}`) on `<OrthographicCamera>` so elevated floating terraces or sky geometry near the camera never get sliced off.
- **Initialize `<Canvas orthographic>` directly when pairing with `<EffectComposer>`:** Mounting `<OrthographicCamera makeDefault>` inside a default `<Canvas>` (which starts as `PerspectiveCamera`) caused `@react-three/postprocessing`'s `EffectComposer` to bind the initial perspective camera on frame 0, leaving the initial Timeless Halls view blank on load until a re-render occurred. Passing `orthographic` and `camera={{ ... }}` directly on `<Canvas>` fixes frame-0 rendering cleanly.
- **Drawer-aware camera framing:** When `LoreDrawer` is open on the right (`390px` wide on desktop), shifting the camera focal point `+3.8` units along `screenRight` keeps eastern landmarks (like Barad-dûr and Mount Doom) comfortably centered in the unobstructed viewport.
- **Data-integrity tests catch lore graph typos early:** Automated Vitest validation of `causedBy`, `leadsTo`, `threadIds`, and spline-to-monument convergence immediately caught an invalid causal reference (`spring-of-lamps` vs `spring-of-arda`) before runtime.

## Chronicle Redesign (Phase 5)
- **`import.meta.glob` typing requires `src/vite-env.d.ts`:** Without `/// <reference types="vite/client" />`, strict `tsc --noEmit` fails with `Property 'glob' does not exist on type 'ImportMeta'`.
- **Inline SVG helper prop spreading:** Spreading `{...stroke}` containing `fill: 'none'` before an explicit `fill={color}` triggers TypeScript `TS2783` (overwritten attribute). Set `fill="none"` once on the root `<svg>` element instead.
- **Windows `FSWatcher` `EBUSY` crash on newly dropped images:** Dropping freshly saved `.png` files into `src/assets/images/` can trigger Node's `Error: EBUSY: resource busy or locked, watch ...` crash in Vite dev mode. Setting `server.watch` in `vite.config.ts` with `usePolling: true`, `interval: 500`, and `awaitWriteFinish` prevents crashes and hot-reloads new artwork safely.
- **Aniron font selection & vertical metrics (`src/assets/font/`):** Use the Unicode Western files (`Aniron-7BaP.ttf` for `400`, `AnironBold-mL9P.ttf` for `700`) and **not** `Anironc*` (legacy Cyrillic-duplicate builds that drop accented Western Tolkien letters like `ë`, `ä`, `ê`, `ú`). Aniron has unusually tall capitals (`capHeight: 1320`, `asc: 1462`, `desc: -576` on `upm: 1000`), so display headers need smaller `font-size` and generous `line-height` (~`1.35–1.42`) with `font-kerning: normal` (2,660 kerning pairs). Aniron lacks `–`, `—`, `→`, and `≈`, so keep `'Cinzel', Georgia, serif` as the fallback right after `'Aniron'` in `--font-display`.

## PWA & Asset Optimization
- **Avoid duplicating `favicon.svg` in `vite-plugin-pwa`:** If `workbox.globPatterns` includes `svg`, listing `'favicon.svg'` inside `includeAssets` emits it twice in `precacheAndRoute`. Only put assets *not* matched by `globPatterns` (e.g., `apple-touch-icon.png`, `pwa-*.png`) into `includeAssets`.
- **Replace (don't coexist with) raw PNGs when converting to WebP:** Because `src/data/artwork.ts` loads `/**/*.{png,jpg,jpeg,webp}` via Vite `import.meta.glob`, leaving both `.png` and `.webp` files in `src/assets/images/` bundles both into `dist/`. Replacing the 42 PNGs with WebP cut total artwork size from **374.1 MB to 11.49 MB (96.9% reduction)**.
- **Avoid slow Web Audio pitch glides + sub-octave sine waves in reverb:** Long `portamento` ramps (`~0.32s`) combined with slow vibrato, a `0.5×` sub-octave sine, and sweeping low-pass filters sound like whale song rather than legato strings or flute. Use **fixed-pitch overlapping crossfades** (`~0.45s` fade overlap), steady warm low-pass filtering, and keep lead cello notes above `G3`.
