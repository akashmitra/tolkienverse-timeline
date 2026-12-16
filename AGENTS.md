# AGENTS.md — Tolkienverse 3D Isometric Timeline

This repository uses an **AI-DLC (AI-Driven Development Life Cycle)** workflow documented inside `.aidlc/`. Every agent working in this repository **must** read `.aidlc/handoff.md` and `.aidlc/plan.md` before making changes, and update `.aidlc/` upon completing work.

---

## 1. Mandatory Context & Documentation Rules

1. **Read First:** Before editing code, read:
   - `.aidlc/handoff.md` (current phase, run/test commands, active state)
   - `.aidlc/plan.md` (phase-wise deliverables and acceptance criteria)
   - `.aidlc/architecture.md` (module boundaries, coordinate system, state flow)
   - `.aidlc/lessons_learnt.md` (known pitfalls and environment/Three.js gotchas)
2. **Keep `.aidlc/` Current:** After finishing any task or phase:
   - Update `.aidlc/plan.md` checkboxes and status.
   - Record any new architectural choices in `.aidlc/decisions.md` (ADR format).
   - Append any bugs, library quirks, or build/browser gotchas discovered to `.aidlc/lessons_learnt.md`.
   - Update `.aidlc/handoff.md` with exact verification results and next steps.
3. **Phase-Wise Execution & Verification:**
   - Never jump ahead to future phase deliverables until the current phase is built, type-checked, tested, and verified.
   - Always run `npm run typecheck`, `npm test`, and `npm run build` after changes, plus visually verify the live app when UI or 3D changes are made.

---

## 2. Tech Stack & Architecture Rules

- **Framework:** React 18+ with TypeScript (`strict: true`), bundled by Vite.
- **3D Engine:** Three.js via `@react-three/fiber` (`R3F`) and `@react-three/drei`. Post-processing (Phase 2+) via `@react-three/postprocessing`.
- **State Management:** `zustand` store (`src/store/timelineStore.ts`) is the single source of truth bridging the 3D WebGL canvas and the React HUD.
  - **Rule:** Never trigger React state re-renders inside `useFrame` on every tick. Store continuous scroll/camera progress (`t` in `[0, 1]`) in refs or transient zustand subscriptions, and only commit discrete React UI state (`activeAgeId`, `selectedEventId`, `hoveredEventId`, `theme`) when values actually change.
- **Styling & Dual Theme:**
  - Use CSS custom properties defined in `src/styles/themes.css` under `[data-theme="dark"]` (Obsidian & Burnished Gold) and `[data-theme="light"]` (Illuminated Parchment & Ink — Red Book of Westmarch).
  - Never hardcode colors inside UI components; reference semantic tokens (`--bg-panel`, `--text-primary`, `--accent-gold`, `--accent-rubric`, etc.).
  - Three.js scene sky, fog, ambient light, and directional light colors must smoothly interpolate (`THREE.Color.lerp`) based on **both** the active Age's mood palette and the active `theme` (`dark` | `light`).

---

## 3. Coding & Quality Standards

- **File Organization:**
  - `src/data/` — Pure typed Tolkien lore data (`ages.ts`, `events.ts`, `threads.ts`, `types.ts`). Keep data decoupled from rendering.
  - `src/store/` — Zustand state and navigation actions.
  - `src/scene/` — R3F 3D components (`WorldCanvas.tsx`, `CameraRig.tsx`, `TerraceIsland.tsx`, `BridgeConnector.tsx`, `EventMonuments.tsx`, `AtmosphericSky.tsx`, shaders in `src/scene/shaders/`).
  - `src/components/` — React HUD overlays (`TopBar.tsx`, `TimelineScrubber.tsx`, `LoreDrawer.tsx`, `AgeMinimap.tsx`, `ThemeToggle.tsx`).
  - `src/audio/` — (Phase 4) Zero-dependency Web Audio API procedural synthesizer.
- **3D Performance & Cleanliness:**
  - Dispose or memoize geometries and materials created dynamically (`useMemo`). Never allocate `new THREE.Vector3()` or `new THREE.Color()` inside `useFrame` loops—reuse module-level or `useRef` scratch objects.
  - Use `InstancedMesh` when rendering repeated environmental props (trees, peaks, stars).
  - Keep milestone monument meshes legible from the isometric angle (`OrthographicCamera` with subtle constrained orbit).
- **Lore & Calendar Accuracy:**
  - Preserve Tolkien's canonical era distinctions: *Before Time (Ainulindalë)*, *Years of the Lamps (V.Y.)*, *Years of the Trees (V.Y.)*, *First Age (F.A. — Years of the Sun)*, *Second Age (S.A.)*, *Third Age (T.A.)*, *Fourth Age (Fo.A.)*.
  - Every event must include `id`, `ageId`, `title`, `displayDate`, `sortOrder`, `timelineProgress` (`0..1`), `summary`, `loreDetail`, `actors`, `location`, `factions`, `monumentType`, and `causedBy`/`leadsTo` links where applicable.
  - Store `localOffset` relative to its parent terrace center so terrace repositioning never breaks event coordinates.

---

## 4. Testing & Verification Commands

- `npm run dev` — Start local Vite dev server.
- `npm run typecheck` — Run `tsc --noEmit` (must pass with zero errors).
- `npm test` — Run Vitest unit/data-integrity tests (validates dataset continuity, unique IDs, valid causal links, monotonic progress, store navigation logic).
- `npm run build` — Production Vite bundle check (must succeed cleanly).

---

## 5. Git & Hygiene Rules

- Keep `.aidlc/` committed and up-to-date alongside code changes.
- Do not commit `node_modules/`, `dist/`, or temporary scratch files.
- Keep functions small, modular, and strictly typed; avoid `any`.
