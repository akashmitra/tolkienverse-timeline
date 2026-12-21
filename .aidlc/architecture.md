# Architecture — Arda Chronicles (TimelineJS × Red Book Edition)

## 1. High-Level Overview

The application is split into four cleanly decoupled layers:

```
┌──────────────────────────────────────────────────────────────┐
│                 React Chronicle UI (src/components)          │
│  TopBar · ChronicleStage · FramedArtwork · TimeNav           │
│  ChronicleEmblem · CalendarConverter · SearchModal           │
└───────────────────────────┬──────────────────────────────────┘
                            │ Zustand Store (src/store)
┌───────────────────────────▼──────────────────────────────────┐
│         Audio & Theme (src/audio · src/styles)               │
│  AmbientEngine (Web Audio) · themes.css · chronicle.css      │
└───────────────────────────┬──────────────────────────────────┘
                            │ Typed Lore Graph (src/data)
┌───────────────────────────▼──────────────────────────────────┐
│  ages · events · threads · slides · timelineScale · artwork  │
│  calendar · search · types                                   │
└──────────────────────────────────────────────────────────────┘
```

## 2. Unified 42-Slide Chronicle Deck (`src/data/slides.ts`)

- **Index `0`:** Cover frontispiece (`cover`, `16:9` panoramic plate)
- **7 Age chapter banners:** `age:<age-id>` (`16:9` panoramic banner, clickable index of that Age's milestones)
- **34 Event plates:** `<event-id>` (`4:3` classic Knight Lab two-column split: framed artwork left, illuminated prose + quotes + causal graph right)
- **Shareable URL hashes:** `#cover`, `#age:first-age` (or `#first-age`), `#council-of-elrond`

## 3. Drop-In Artwork Pipeline (`src/data/artwork.ts`)

- Vite eager `import.meta.glob('/src/assets/images/**/*.{png,jpg,jpeg,webp}')` resolves generated Gemini plates with **zero 404 console errors** and instant HMR:
  - `src/assets/images/cover.{png,jpg,jpeg,webp}`
  - `src/assets/images/ages/<age-id>.{png,jpg,jpeg,webp}`
  - `src/assets/images/events/<event-id>.{png,jpg,jpeg,webp}`
- Missing plates fall back to `FramedArtwork` + `ChronicleEmblem` illuminated placeholders showing the expected path.
- All 42 copy-paste prompts live in [docs/IMAGE_PROMPTS.md](../docs/IMAGE_PROMPTS.md).

## 4. Dual-Scale TimeNav (`src/data/timelineScale.ts` + `src/components/TimeNav.tsx`)

- **Grouped (default):** Evenly spaced milestones within each Age's curated `progressRange`.
- **Proportional:** True approximate Sun-Year spans (`1 V.Y. = 9.582 Sun Years`), with *Before Time* on a compact introductory bracket.
- **3 Staggered Flag Lanes:** Prevents neighboring milestone cards from overlapping.
- **SVG Fate Thread Arcs:** Curved glowing paths across the top band linking *Three Silmarils*, *Rings of Power*, and *Narsil → Andúril*.
- **Controls:** Drag-to-pan, zoom (`1× – 6×`), `Fit`, faction dimming, and active artwork counter (`N / 42`).

## 5. Dual-Theme System (`src/styles/themes.css`)

- `document.documentElement.dataset.theme` switches seamlessly between:
  - **Light (default):** Red Book of Westmarch — aged vellum, iron-gall sepia ink, crimson rubrics, antique brass borders.
  - **Dark:** Obsidian & Burnished Gold — deep obsidian glass, gold hairlines, warm ivory text.
