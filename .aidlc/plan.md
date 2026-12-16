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
**Status:** `pending`

### Deliverables
- [ ] Toggleable glowing 3D trajectory arcs (`ThreadsOfFate.tsx`) leaping across monuments and terraces for:
  - **Silmarils** (Valinor → Beleriand → Sky/Earth/Sea)
  - **Rings of Power** (Eregion → Mordor → Shire → Mount Doom)
  - **Narsil / Andúril** (Nogrod → Last Alliance → Rivendell → Pelennor)
- [ ] Faction filter pills (`Valar`, `Elves`, `Men`, `Dwarves`, `Shadow`) that highlight matching monuments and dim others in 3D + HUD.
- [ ] Instant Search modal/command bar (`Ctrl+K` / `/`) across events, characters, and locations with instant camera flight.
- [ ] Valian Year ↔ Years of the Sun interactive calendar converter tooltip.
- [ ] Phase 3 tests & browser verification.

---

## Phase 4 — Procedural Web Audio Soundscape & Polish
**Status:** `pending`

### Deliverables
- [ ] Zero-dependency Web Audio API procedural ambient synthesizer (`src/audio/AmbientEngine.ts`) crossfading harmonic textures per Age:
  - Timeless Halls: harmonic choir-like pad & fifths
  - Lamps & Trees: shimmering crystalline chimes
  - First Age / Angband / Mordor: low resonant brass/forge drones
  - Fourth Age: gentle wind & soft plucked harp overtones
- [ ] Audio toggle + volume slider in TopBar (respecting browser autoplay policy—starts on user interaction).
- [ ] Onboarding hint overlay (dismissible), responsive mobile/tablet layout polish, FPS/performance audit.
- [ ] Final full-suite verification & documentation wrap-up.
