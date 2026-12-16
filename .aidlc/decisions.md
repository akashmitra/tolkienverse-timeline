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
