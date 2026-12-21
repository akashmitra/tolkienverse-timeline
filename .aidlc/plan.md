# Project Plan — Tolkienverse 3D Isometric Interactive Timeline

**Vision:** An interactive, atmospheric painterly 3D isometric diorama timeline spanning the entire Tolkien Legendarium—from *Ainulindalë* (Before Time) across the Years of the Lamps, Years of the Trees, First, Second, Third, and Fourth Ages—featuring 7 elevated stepped island terraces, dual-theme UI & 3D atmosphere (**Dark: Obsidian & Burnished Gold** / **Light: Illuminated Parchment & Ink**), interactive 3D monuments, artifact/faction Threads of Fate, dynamic cataclysm geography shifts, and procedural Web Audio ambience.

---

## Phase 1 — Core Engine, 7 Stepped Terraces & Dual-Theme HUD
**Status:** `done`

### Deliverables
- [x] Initialize Vite + React + TypeScript + Three.js (`@react-three/fiber`, `@react-three/drei`, `three`, `zustand`, `lucide-react`, `vitest`).
- [x] Define dual-theme design system (`src/styles/themes.css`) supporting:
  - **Dark Mode:** Obsidian glass, burnished gold, starlight highlights.
  - **Light Mode:** Red Book of Westmarch illuminated parchment, iron-gall ink, crimson rubrics.
- [x] Author curated v1 dataset (~34 iconic milestones across all 7 Ages) in `src/data/` with:
  - Age metadata (`ages.ts`), events (`events.ts`), and artifact/faction thread definitions (`threads.ts`).
  - Valian Years & Sun Years metadata, quotes, actors, locations, and causal graph links (`causedBy` / `leadsTo`).
- [x] Build 3D Isometric World (`src/scene/`):
  - Orthographic isometric `CameraRig` following a continuous 3D Catmull-Rom spline across all 7 stepped terraces.
  - Smooth scroll-wheel / drag scrubbing, Age quick-jump camera flight, keyboard `←`/`→` stepping, and constrained subtle orbit/zoom.
  - 7 distinct stepped floating island terraces (`TerraceIsland.tsx`) with stylized multi-layered rock bases, Age-themed terrain surfaces, landmark silhouettes, and connecting bridges/chasms (`BridgeConnector.tsx`).
  - Interactive 3D Milestone Waystones/Monuments (`EventMonuments.tsx`) with hover elevation/glow and click-to-select.
  - Dynamic `AtmosphericSky.tsx` smoothly interpolating sky dome, fog, and directional/ambient lighting across both Age mood and Light/Dark theme.
- [x] Build React HUD (`src/components/`):
  - Top bar with title, Light/Dark theme switcher, Age indicator, and zoom/reset controls.
  - Bottom `TimelineScrubber` with 7 Age segments, clickable milestone pips, and active year/era readout.
  - `LoreDrawer` side panel showing selected milestone details, quote, actors, location, and clickable causal links.
- [x] Add Vitest unit & data-integrity tests (`src/data/__tests__/timelineData.test.ts`, `src/store/__tests__/timelineStore.test.ts`).
- [x] Verify `npm run typecheck`, `npm test`, `npm run build`, and live browser rendering.

### Phase 1 Acceptance Criteria
1. User can load the app in a browser and see all 7 stepped isometric terraces in smooth 3D with zero console errors.
2. Scrolling, dragging the scrubber, pressing `←`/`→`, or clicking Age tabs smoothly flies the isometric camera across Ages from *Timeless Halls* to *Fourth Age*.
3. Clicking any 3D monument opens the Lore Drawer with rich lore and working causal jump links.
4. Toggling Light/Dark mode transitions both the HUD chrome (Parchment ↔ Obsidian) and the 3D scene lighting/sky palette.

---

## Phase 2 — Painterly Atmosphere, Sculpted 3D Landmarks & Cataclysm Transitions
**Status:** `done`

### Deliverables
- [x] Custom GLSL painterly shaders (`toon/stepped gradient` + parchment/watercolor grain) for terrain and islands (`src/scene/shaders/painterlyShaders.ts`).
- [x] Animated custom shaders for stylized water (Almaren, Sirion, Sundering Sea, Grey Havens) and magma (Mount Doom, Thangorodrim, Lamp fissures).
- [x] Drifting layered mist/cloud planes floating between stepped terrace elevations (`src/scene/MistLayers.tsx`).
- [x] `@react-three/postprocessing` subtle bloom & vignette tuned for both Light and Dark themes (`src/scene/PostProcessingEffects.tsx`).
- [x] Bespoke procedural 3D miniature landmark vignettes per Age & milestone (`src/scene/AgeLandmarks.tsx`: Flame Imperishable, Twin Lamps Illuin & Ormal, Telperion & Laurelin, Thangorodrim, Gondolin spires, 5-pointed Star of Númenor, Orthanc, Minas Tirith tiers, Barad-dûr + Eye, Mount Doom, Grey Havens White Ship & Straight Road).
- [x] **Dynamic World-State Transformations** tied to timeline progress and toggleable via TopBar (`Dynamic` / `Unmarred`):
  - Lamps lit → shattered darkness + magma fissures
  - Two Trees glowing silver/gold → darkened by Ungoliant
  - Western Beleriand intact → fractured & sunken after War of Wrath
  - Númenor intact → submerged beneath wave surge at the Downfall
  - Barad-dûr standing → crumbled & Eye extinguished at end of Third Age
- [x] Phase 2 tests (`worldState.test.ts`, `timelineStore.test.ts`) & browser verification.

---

## Phase 3 — Threads of Fate, Deep Lore Exploration & Search
**Status:** `done`

### Deliverables
- [x] Toggleable glowing 3D trajectory arcs (`src/scene/ThreadsOfFate.tsx`) leaping across monuments and terraces with animated traveling beads for:
  - **The Three Silmarils** (Valinor → Beleriand → Sky/Earth/Sea)
  - **The One Ring & Great Rings** (Eregion → Mordor → Shire → Mount Doom → Grey Havens)
  - **Narsil → Andúril** (Númenor → Last Alliance → Rivendell → Pelennor → Coronation)
- [x] Faction filter pills (`Valar`, `Elves`, `Men`, `Dwarves`, `Hobbits`, `Shadow`) in `src/components/ExplorationBar.tsx` that highlight matching monuments and dim others in 3D + scrubber pips.
- [x] Instant Search modal/command bar (`Ctrl+K` / `/`) across events, characters, and locations with instant camera flight (`src/components/SearchModal.tsx`, `src/data/search.ts`).
- [x] Valian Year ↔ Years of the Sun interactive calendar converter (`src/components/CalendarConverter.tsx`, `src/data/calendar.ts`) inside `LoreDrawer`.
- [x] Phase 3 tests (`searchAndCalendar.test.ts`, `timelineStore.test.ts`) & browser verification.

---

## Phase 4 — Procedural Web Audio Soundscape & Polish
**Status:** `done`

### Deliverables
- [x] Zero-dependency Web Audio API procedural ambient synthesizer (`src/audio/AmbientEngine.ts`) crossfading harmonic textures per Age:
  - Timeless Halls: harmonic choir-like pad & fifths
  - Lamps & Trees: shimmering crystalline chimes
  - First Age / Third Age: low resonant minor/shadow drones
  - Second Age: oceanic wave wash & noble fifths
  - Fourth Age: peaceful sunlit pad & harp-like overtones
- [x] Audio toggle + hover/focus volume slider popover in `TopBar.tsx` (respecting browser autoplay policy—starts on user interaction).
- [x] Dismissible onboarding hint overlay (`src/components/OnboardingHint.tsx`), `?` reopen trigger, responsive tablet/desktop polish (`1440px`, `1280px`, `768px`), and Phase 4 unit tests (`ambientEngine.test.ts`, `timelineStore.test.ts`).
- [x] Final full-suite verification & documentation wrap-up.

---

## Phase 5 — Knight Lab TimelineJS × Red Book Chronicle Redesign
**Status:** `done`

### Deliverables
- [x] Pivoted away from Monument Valley 3D isometric terraces (`src/scene/` and 76 Three.js/R3F/postprocessing packages removed; v1 preserved at commit `e1269ce`).
- [x] Built unified **42-slide Chronicle Deck** (`1` Cover + `7` Age Chapter Banners + `34` Event Plates) in `src/data/slides.ts` with shareable URL hash deep-linking (`#cover`, `#age:first-age`, `#council-of-elrond`).
- [x] Created complete **42-scene Gemini image prompt catalog** in `docs/IMAGE_PROMPTS.md` with cohesive Master Style Block, aspect ratios (`16:9` cover/ages, `4:3` events), mood palettes, checkboxes, and zero-code drop-in guide.
- [x] Added zero-404 Vite `import.meta.glob` artwork loader (`src/data/artwork.ts`) targeting `src/assets/images/` with instant HMR and tailored `ChronicleEmblem` illuminated placeholders.
- [x] Built classic two-column `ChronicleStage.tsx` (double-rule brass mat frame, corner flourishes, subtle Ken Burns drift, illuminated drop-cap, pull-quotes, Valian ↔ Sun Year converter, causal links, Fate Thread pills, swipe/arrow navigation).
- [x] Built Knight Lab–style `TimeNav.tsx` (7 color-coded Age bands, 3 staggered flag lanes, active vertical playhead, curved SVG Fate Thread arcs, drag-to-pan, `1×–6×` zoom, `Grouped` / `Proportional` scale toggle backed by `src/data/timelineScale.ts`).
- [x] Verified `npm run typecheck`, `npm test` (21/21), `npm run build`, and live browser rendering (`0` console errors, `0` failed requests) across Light Parchment and Dark Obsidian themes; fixed onboarding overlap, drop-cap kerning, playhead z-index, search duplicate dates, and tablet breakpoints.

---

## Phase 6 — Lightweight PWA & WebP Artwork Optimization
**Status:** `done`

### Deliverables
- [x] Convert all 42 PNG illustrations in `src/assets/images/` to WebP (`374.1 MB` → `11.49 MB`, 96.9% reduction).
- [x] Create Red Book compass-rose SVG & PNG PWA icons (`public/favicon.svg`, `apple-touch-icon.png`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`).
- [x] Configure `vite-plugin-pwa` (`registerType: 'autoUpdate'`, app-shell precache of 12 unique entries / `525.30 KiB`, standard `CacheFirst` runtime caching for images and Google Fonts) in `vite.config.ts`.
- [x] Add `viewport-fit=cover`, `100dvh` fallbacks, `env(safe-area-inset-*)` padding, and dynamic `<meta name="theme-color">` sync (`#f2e8d4` / `#0b0d14`) with zero UI changes.
- [x] Verify `npm run typecheck`, `npm test` (21/21), `npm run build`, and live preview (`http://localhost:4173/`) checks.
- [x] Make `TimeNav` collapsible (collapsed by default with `2px` progress hairline, `T` shortcut, expanded `236px` 3-lane track with larger thumbnails/cards, staying open on event click, and dynamic reading-column height); verified `npm run typecheck`, `npm test` (22/22), `npm run build`, and live browser checks.
- [x] Upgrade `AmbientEngine` to a Howard Shore–inspired zero-dependency Web Audio orchestral score (`src/audio/scores.ts` + `src/audio/AmbientEngine.ts`) with stone-hall convolution reverb, moving 4-chord modal progressions per Age, strings, celli bass, vowel-formant choir, harp arpeggios, breathy vibrato flute/whistle phrases, solemn French horn calls, and sparse timpani pulses; verified `npm run typecheck`, `npm test` (23/23), and `npm run build`.
- [x] Pivot `AmbientEngine` to an intimate **acoustic chamber ensemble** (Option B: Karplus-Strong plucked harp/lute, bowed solo cello & viola with woody body EQ + rosin onset, wooden flute/low whistle with air-jet chiff, short `1.15s` wooden room, no synth pads or choir wash); verified `npm run typecheck`, `npm test` (24/24), and `npm run build`.
- [x] Simplify `AmbientEngine` to a **soft, mellow, minimal reading score** (zero sawtooths/noise/percussion, sparse fingertip harp notes, gentle sine/triangle low cello warmth, whispered 4-note flute fragments with long rests, global `2050 Hz` silk low-pass, warm `1.75s` damped room); verified `npm run typecheck`, `npm test` (24/24), and `npm run build`.
- [x] Shift audio to a **melancholic legato score** (dropped all staccato plucks, moved all 7 Ages in `src/audio/scores.ts` to minor/bittersweet `42–46 BPM` progressions with descending phrases, single-breath gliding flute/cello leads, `+46%` overlapping sine/triangle chords, `1650 Hz` silk low-pass, `2.8s` damped room); verified `npm run typecheck`, `npm test` (24/24), and `npm run build`.
- [x] Place `"Created by Ony and Bawja"` as a refined title-page byline (`✦ Created by Ony and Bawja ────`) directly beneath the Cover subtitle (`ChronicleStage.tsx` / `chronicle.css`), keeping the header clean (`Illustrated Chronicle · Seven Ages`); verified across Light Parchment and Dark Obsidian themes (`0` console errors).
