# Architecture — Tolkienverse 3D Isometric Timeline

## 1. High-Level Overview

The application is split into four cleanly decoupled layers:

```
┌──────────────────────────────────────────────────────────┐
│                 React HUD Layer (src/components)         │
│  TopBar · TimelineScrubber · LoreDrawer · ThemeToggle    │
└───────────────────────────┬──────────────────────────────┘
                            │ Zustand Store (src/store)
┌───────────────────────────▼──────────────────────────────┐
│              3D World Layer (src/scene, R3F)             │
│  WorldCanvas · CameraRig · AtmosphericSky                │
│  TerraceIsland · BridgeConnector · EventMonuments        │
└───────────────────────────┬──────────────────────────────┘
                            │ Typed Lore Graph (src/data)
┌───────────────────────────▼──────────────────────────────┐
│            Domain Data (ages, events, threads)           │
└──────────────────────────────────────────────────────────┘
```

---

## 2. 3D Spatial Layout: 7 Stepped Terraces

The timeline is arranged in 3D world space along a dramatic stepped diagonal-and-arc progression from upper-left-back (cosmological origin) descending and winding through Middle-earth history:

| Index | Age ID | Era | Terrace Center `[x, y, z]` | Elevation Concept |
|---|---|---|---|---|
| 0 | `timeless-halls` | Ainulindalë (Before Time) | `[-42, 18, -32]` | Highest celestial floating ring |
| 1 | `years-of-lamps` | Years of the Lamps | `[-28, 13, -20]` | Symmetrical Spring of Arda island |
| 2 | `years-of-trees` | Years of the Trees | `[-14, 9, -8]` | Valinor silver-and-gold plateau |
| 3 | `first-age` | First Age (Sun) | `[2, 5, 2]` | Broad Beleriand terrace (west half sinks later) |
| 4 | `second-age` | Second Age | `[18, 2, 12]` | Star of Númenor + Eregion ridge |
| 5 | `third-age` | Third Age | `[36, 0, 20]` | Multi-tiered Middle-earth plateau |
| 6 | `fourth-age` | Fourth Age | `[52, -2, 28]` | Serene Grey Havens & Straight Road pier |

*Note:* All event monument coordinates (`localOffset: [dx, dy, dz]`) are defined **relative to their parent terrace center**, ensuring layout tweaks never orphan milestones.

---

## 3. Camera System (`CameraRig.tsx`)

- **Projection:** `OrthographicCamera` positioned at an isometric offset (`[+24, +22, +24]` relative to the active focal point on the world spline), yielding a classic ~35.264° isometric pitch without perspective distortion.
- **Spline Navigation:**
  - Each event has a normalized `timelineProgress` (`0.0` to `1.0`).
  - A smooth `THREE.CatmullRomCurve3` passes through terrace focal points and monument paths.
  - Scrolling (mouse wheel), scrubbing the bottom bar, clicking an Age tab, or selecting an event sets `targetProgress` in the Zustand store.
  - Inside `useFrame`, `currentProgress` smoothly damps (`THREE.MathUtils.damp`) toward `targetProgress`, positioning the camera focal target along the spline.
- **Interactive Micro-Freedom:**
  - Users can drag-orbit slightly around the current focal point (clamped azimuth/polar offsets) and zoom (`zoom` clamped between `18` and `52`) so the diorama feels tactile without ever getting lost.
  - Selecting a specific milestone applies a gentle focus offset directly onto that monument's world position.

---

## 4. State Management (`src/store/timelineStore.ts`)

| State Field | Type | Purpose |
|---|---|---|
| `timelineProgress` | `number` (`0..1`) | Target normalized position along Arda's history |
| `activeAgeId` | `AgeId` | Derived/synced current Age based on progress thresholds |
| `selectedEventId` | `string \| null` | Currently inspected milestone (opens `LoreDrawer`) |
| `hoveredEventId` | `string \| null` | Hovered 3D monument or scrubber pip |
| `theme` | `'dark' \| 'light'` | `'dark'` = Obsidian & Gold; `'light'` = Parchment & Ink |
| `zoomLevel` | `number` | Orthographic zoom scale |
| `activeFactionFilter` | `FactionId \| 'all'` | (Phase 3+) Faction highlight filter |
| `visibleThreads` | `string[]` | (Phase 3+) Active artifact ribbon IDs |
| `audioEnabled` | `boolean` | (Phase 4) Ambient Web Audio toggle |

---

## 5. Dual-Theme System (HUD + 3D Scene Sync)

1. **CSS Layer (`src/styles/themes.css`):**
   - `document.documentElement.dataset.theme = theme` (`'dark'` | `'light'`).
   - Typography: `'Cinzel'` / `'Cormorant Garamond'` for display/lore headings, `'Inter'` for crisp HUD controls.
   - Dark mode: Deep obsidian glass (`#0b0d13`), subtle gold hairlines (`#d4af37`), warm ivory text (`#ede6d6`).
   - Light mode: Aged vellum (`#f3ead8`), iron-gall sepia ink (`#2c1f14`), crimson rubric (`#8f2424`), antique brass borders (`#9a7432`).
2. **3D Scene Layer (`AtmosphericSky.tsx`):**
   - Every `AgeDefinition` specifies both a `darkPalette` and `lightPalette` (sky top, sky horizon, fog color, ambient light, sun/key light, accent glow).
   - As `timelineProgress` or `theme` changes, `AtmosphericSky` smoothly blends palettes across Ages and themes.
