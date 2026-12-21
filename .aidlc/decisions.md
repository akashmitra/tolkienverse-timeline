# Architecture Decision Records (ADRs)

## ADR-001: Atmospheric Painterly Diorama via Procedural Geometry + Custom Shaders
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** The user wanted a cinematic atmospheric painterly aesthetic, balanced with high interactivity and smooth browser performance (Monument Valley-like clarity without heavy external 3D asset pipelines).
- **Decision:** Build clean, sculptural procedural Three.js geometry (stepped floating terraces, faceted landforms, iconic miniature monuments) and achieve the painterly cinematic feel through custom GLSL stepped-gradient/grain shaders, layered mist, bloom post-processing, and dynamic per-Age sky/fog color grading.
- **Consequences:** Zero external `.glb`/texture download latency, 100% version-controllable visuals, easy dynamic world-state morphing (Beleriand sinking, Númenor falling), fast 60fps rendering.

---

## ADR-002: Stepped Elevated Terraces Connected by Bridges & Cataclysm Rifts
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** Tolkien's history is punctuated by world-remaking transitions (Eä creation, Shattering of the Lamps, Crossing of the Helcaraxë, War of Wrath sinking Beleriand, Downfall of Númenor, Straight Road).
- **Decision:** Model each of the 7 eras as a distinct stepped floating island terrace at descending/winding elevations connected by thematic bridges/chasms rather than a flat single ribbon.
- **Consequences:** Immediately communicates epochal scale and dramatic transitions while keeping each era spatially cohesive.

---

## ADR-003: Orthographic Isometric Camera on a Spline with Constrained Micro-Orbit
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** Pure free-fly cameras cause users to get lost in 3D space; rigid locked cameras feel flat and non-tactile.
- **Decision:** Use an `OrthographicCamera` driven along a `CatmullRomCurve3` timeline spline via `timelineProgress` (`0..1`), augmented with bounded drag-orbit and scroll-zoom so users can inspect dioramas from slightly different isometric angles without losing orientation.
- **Consequences:** Predictable, cinematic navigation with tactile depth. Note: Scroll wheel moves timeline progress by default, while `Ctrl+Scroll` or pinch/HUD buttons control zoom (or drag-orbit with mouse drag on empty canvas).

---

## ADR-004: Dual-Theme Architecture (Obsidian & Gold vs. Illuminated Parchment & Ink)
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** User requested Dark Mode as obsidian/gold and Light Mode as illuminated parchment/ink (Red Book of Westmarch aesthetic).
- **Decision:** Synchronize a single `theme` state across CSS custom properties (`[data-theme]`) and Three.js `AtmosphericSky` / lighting palettes so toggling theme transforms both the UI chrome and the 3D atmosphere cohesively.

---

## ADR-005: Curated Phase-Wise Lore Dataset (~40 Milestones in v1)
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** Exhaustive Tolkien chronology has hundreds of minor entries that would clutter the initial 3D spatial layout.
- **Decision:** Launch v1 with ~40 canonical, interconnected milestones across all 7 Ages stored in structured TypeScript modules (`ages.ts`, `events.ts`, `threads.ts`) using terrace-relative offsets (`localOffset`) so future expansion is purely additive.
- **Consequences:** Clean spatial pacing, rich monument individuality, and extensible schema validated by automated unit tests.

---

## ADR-006: Valian Years Convention
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** Tolkien's Valian Years (Years of the Lamps & Trees) have two scholarly conversion ratios in *History of Middle-earth* (~9.582 Sun Years in *Morgoth's Ring* / late Annals vs. ~10 in earlier writings).
- **Decision:** Display canonical `V.Y.` labels primarily for Lamps/Trees events and provide the standard ~9.582× Sun-Year approximation note in UI metadata/tooltips.

---

## ADR-007: Zero-Dependency Web Audio Procedural Soundscape
- **Date:** 2026-12-16
- **Status:** Accepted
- **Context:** Ambient audio enriches each Age's atmosphere without bundling multi-megabyte MP3 assets or hitting network/licensing friction.
- **Decision:** Synthesize harmonic pad oscillators, filtered wind/sea noise buffers, and periodic chime scales natively via `AudioContext` in `src/audio/AmbientEngine.ts`, strictly initialized on explicit user toggle to satisfy browser autoplay policies.

---

## ADR-008: Pivot from 3D Isometric Terraces to Knight Lab TimelineJS Horizontal Chronicle
- **Date:** 2026-12-21
- **Status:** Accepted (supersedes ADR-001, ADR-002, ADR-003)
- **Context:** The Monument Valley 3D isometric terrace layout looked striking but became visually difficult to interpret chronologically. The user requested a clear, story-forward horizontal timeline modeled on Knight Lab's TimelineJS with stronger Tolkien/Red Book flavor and custom Gemini-generated illustrations.
- **Decision:** Replace the Three.js / R3F 3D scene (`src/scene/`) and its 76 packages with a crisp two-band horizontal React chronicle:
  1. **Upper Story Stage (`ChronicleStage.tsx`):** Cover + 7 Age chapter banners + 34 two-column event plates (42 slides total), featuring double-rule brass mat frames, illuminated drop-caps, pull-quotes, Valian converter, causal jumps, and subtle Age-tinted ambient glow.
  2. **Lower TimeNav Strip (`TimeNav.tsx`):** Horizontal scrollable/zoomable axis with 7 color-coded Age bands, 3 staggered flag lanes, active vertical playhead, and curved SVG Threads of Fate arcs.
- **Consequences:** Vastly improved readability and chronology comprehension, dramatically smaller bundle, zero WebGL overhead, and an effortless plate-by-plate artwork pipeline. Old 3D v1 remains preserved in git history (`e1269ce`).

---

## ADR-009: Zero-404 Drop-In Artwork Pipeline (`import.meta.glob`)
- **Date:** 2026-12-21
- **Status:** Accepted
- **Context:** The user plans to generate all 42 illustrations manually one by one in Gemini and drop them into the repo over time. Runtime `fetch`/`onError` probing against `public/` produces noisy 404 console errors for ungenerated images.
- **Decision:** Store user-generated plates in `src/assets/images/` (`cover.*`, `ages/<id>.*`, `events/<id>.*`) and resolve them via Vite's eager `import.meta.glob` in `src/data/artwork.ts`, displaying a tailored illuminated SVG emblem placeholder card with the exact expected file path until each image arrives.
- **Consequences:** Zero 404 console errors, instant HMR updates when a file is dropped in, automatic support for `.png`/`.jpg`/`.jpeg`/`.webp`, and automatic thumbnail rendering on the TimeNav track.

---

## ADR-010: Dual Grouped / Proportional TimeNav Scale
- **Date:** 2026-12-21
- **Status:** Accepted
- **Context:** Tolkien's history mixes *Before Time*, millennia-long Valian eras (~33,537 and ~14,373 Sun Years), and days-long climaxes in T.A. 3019. Strict proportional scaling clusters the War of the Ring together until zoomed deeply, while equal spacing obscures true era durations.
- **Decision:** Default to `Grouped` (evenly readable Age bands matching curated `progressRange` values) and provide a compact `Proportional` toggle in `TimeNav` backed by canonical Sun-Year calculations (`9.582×` per V.Y.) in `src/data/timelineScale.ts`.

---

## ADR-011: Lightweight Standard PWA & WebP Artwork Compression
- **Date:** 2026-12-21
- **Status:** Accepted
- **Context:** The user wanted Arda Chronicles installable as a PWA with standard caching, keeping the existing UI untouched and without requiring full offline reading. The 42 raw PNG illustrations in `src/assets/images/` totaled **374.1 MB** (~8–10 MB each), which is unsuitable for web delivery or service worker caching.
- **Decision:**
  1. Convert all 42 illustrations in `src/assets/images/` to WebP (`maxWidth`: `1600px` for `16:9` cover/ages, `1400px` for `4:3` events, `quality: 82`, `effort: 5`), replacing the PNGs in place (**374.1 MB → 11.49 MB**, 96.9% reduction). Original PNGs remain recoverable from git history.
  2. Configure `vite-plugin-pwa` (`registerType: 'autoUpdate'`, `injectRegister: 'auto'`) with a Red Book compass-rose icon set in `public/` (`favicon.svg`, `apple-touch-icon.png`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`) and `manifest.webmanifest`.
  3. Precache only the app shell (`**/*.{js,css,html,svg,ttf,woff2}` + PNG icons: 12 entries, `525.30 KiB`) and use standard Workbox runtime caching (`CacheFirst` `arda-artwork` with `maxEntries: 60` / 30d for images; `StaleWhileRevalidate` / `CacheFirst` for Google Fonts).
  4. Apply invisible standalone polish only: `viewport-fit=cover`, `100dvh` fallbacks, `env(safe-area-inset-*)` padding on `.topbar` and `.timenav-dock`, and dynamic `<meta name="theme-color">` sync (`#f2e8d4` light / `#0b0d14` dark).
- **Consequences:** Zero visual or UI chrome changes, fast installs (~0.5 MB shell), dramatically smaller builds/downloads, and clean runtime caching of WebP artwork as plates load.

---

## ADR-012: Collapsible TimeNav with Reading-First Default & Roomier Expanded Track
- **Date:** 2026-12-21
- **Status:** Accepted
- **Context:** Keeping the `TimeNav` track permanently open consumed ~`222px` vertically, squeezing plates and prose on laptop/tablet/PWA screens while still leaving the 3 staggered flag lanes tight.
- **Decision:** Default `isTimeNavOpen` to `false` (showing only the compact toolbar + a `2px` Age-tinted progress hairline at the bottom). Opening via the `Timeline` button or `T` shortcut smoothly expands a taller **`236px`** track (`28px` thumbnails, taller stems/lanes, roomier cards) and reveals scale, filter, and zoom controls. Selecting an event flag keeps the timeline open until manually collapsed.
- **Consequences:** Unobstructed reading view by default (`calc(100dvh - 122px)` copy column), much clearer chronology navigation when expanded, and predictable browsing without jumpy auto-collapsing.

---

## ADR-013: Howard Shore–Inspired Procedural Orchestral Web Audio Engine
- **Date:** 2026-12-21
- **Status:** Accepted
- **Context:** The original `AmbientEngine` played a single static 3-oscillator chord, loud brown-noise wind, and a bare sine wave stepping mechanically through a 3–4 note scale. The user asked for richer music inspired by Howard Shore's Middle-earth orchestral palette while preserving zero-dependency procedural audio (no external MP3s or copyrighted melodies).
- **Decision:** Separate musical score data (`src/audio/scores.ts`) from the synthesizer (`src/audio/AmbientEngine.ts`). Compose 7 original modal 4-chord progressions with distinct instrumentation weights, tempos, vowel-formant choir frequencies, flute/whistle leitmotif phrases, and solemn French horn calls. Route all voices through stereo panning, a lush procedural `3.6s` stone-hall `ConvolverNode` reverb, and a gentle master `DynamicsCompressorNode`.
- **Consequences:** Expressive, breathing film-score atmosphere tailored to each Age in only ~`3.5 kB` gzipped with zero audio downloads and 100% original compositions.

---

## ADR-014: Shift from Synth-Pad Orchestra to Acoustic Chamber Physical Modeling
- **Date:** 2026-12-21
- **Status:** Accepted (supersedes synthesis architecture of ADR-013 while retaining `src/audio/scores.ts`)
- **Context:** The user preferred less electronic/Monument Valley–style pad wash and more genuine **string instrument and flute** timbres, choosing zero-dependency physical modeling (Option B) over external CC0 audio samples.
- **Decision:** Remove sustained synth pads, vowel-formant choir, synthetic wind hiss, and the `3.6s` cavernous reverb. Replace with an intimate chamber ensemble seated in a short `1.15s` wooden room:
  - Karplus-Strong plucked Celtic harp/lute (`synthesizePluckedStringSamples`, cached per note, warm soundboard EQ).
  - Bowed solo cello & viola notes (no frozen drones) sculpted with woody body peaking resonances, subtle bow-rosin friction onsets, legato glides, delayed vibrato, and cello pizzicato in somber Ages.
  - Wooden flute / Irish low-whistle phrases with hollow bore harmonics, air-jet chiff + gentle steady breath, subtle lip scoop, and natural resting silences.
- **Consequences:** Far warmer, woodier, and more organic chamber-music soundscape with zero bundled audio files.

---

## ADR-015: Soft, Mellow, Minimal Reading Score (Zero Sawtooths)
- **Date:** 2026-12-21
- **Status:** Accepted (refines ADR-014)
- **Context:** Exposed sawtooth oscillators (even filtered with body formants), bow/breath noise bursts, and overlapping counter-melodies still read slightly electronic and busy when reading.
- **Decision:** Remove all `sawtooth` waveforms, noise bursts, bass pizzicato, and dense arpeggios. Keep only 3 gentle, heavily warmed layers (~`0.76×` tempo): sparse felt-soft Karplus-Strong harp notes (`3–4` per bar), a pure sine + muted triangle low cello bed (`< 260 Hz`), and short whispered 4-note wooden flute fragments spaced by long calm pauses (`8–14s`), routed through a global `2050 Hz` silk low-pass filter and warm `1.75s` damped room.
- **Consequences:** Calm, unhurried, non-fatiguing background reading atmosphere with zero buzzy or metallic digital artifacts.

---

## ADR-016: Melancholic Minor Harmony & Pure Legato Playback (Zero Staccato)
- **Date:** 2026-12-21
- **Status:** Accepted (refines ADR-015)
- **Context:** Even softened Karplus-Strong plucks created separated staccato impulses, and major-key progressions in the Lamps/Second/Fourth Ages felt brighter than the user wanted.
- **Decision:** Remove all plucked attacks from live playback. Revoice all 7 Age scores (`src/audio/scores.ts`) into slow (`42–46 BPM`) melancholic minor/suspended progressions (`Am`, `Em`, `Dm`, `Cm`, quiet farewell `Am7`) with weeping descending motifs. Render every voice with seamless overlapping `sine`/`triangle` swells (`+46%` crossfade) and a single continuous-breath `portamento` glide envelope across each flute/cello phrase, warmed through a `1650 Hz` silk low-pass and `2.8s` damped room.
- **Consequences:** Seamless, mournful, uninterrupted legato flow tailored for reflective Tolkien reading.
