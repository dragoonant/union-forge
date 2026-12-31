# Union Forge — Project Plan & Decisions

Unofficial, non-commercial fan simulator for Bandai's **UNION ARENA** Trading Card Game (English edition), built by **evilgouki**.

## Decision Table

| ID | Date | By | Decision |
|---|---|---|---|
| D1 | 2026-12-30 | owner | **Wave 1 Roster:** Full 8-IP Showcase — **16 mono-color rival decks** (2 per IP: Jujutsu Kaisen, Bleach: TYBW, Hunter x Hunter, Demon Slayer, Code Geass, Sword Art Online, One Punch Man, Attack on Titan). |
| D2 | 2026-12-30 | owner | **Title & Deploy:** Working title **Union Forge**, public repo `dragoonant/union-forge`, live on GitHub Pages (`https://dragoonant.github.io/union-forge/`). Credit `evilgouki`; zero personal names or local paths (Rule 11). |
| D3 | 2026-12-30 | owner | **Presentation Concept (Rule 21):** **Prism Crossover Stadium** — sleek obsidian & pearl-glass multiverse arena, prismatic 5-color Energy/Front Line conduit rings, manga halftone accents, Orbitron + Plus Jakarta Sans typography, holographic prism card backs. Must NOT look like Gundam Forge, Weiss Forge, or Rift Forge. |
| D4 | 2026-12-30 | owner | **Art Direction (Rules 41 & 44):** **Modern Sakuga Anime Key-Visual** — crisp high-budget anime cel linework, full heroic anime proportions (not chibi), dynamic multi-subject action scenes & unique backgrounds per card, generated cheaply via 3×3 Gemini sheets (9 cards/run) and sliced to `512×384` WebP (q88). |
| D5 | 2026-12-30 | default | **IP Posture (Rule 3):** Real official English card numbers, names, stats, energy costs, traits, triggers, and 1:1 mechanics from Bandai's official NA card list; all UI/rules prose paraphrased cleanly in plain English; zero publisher art, logos, or audio in repo; raw source dumps stay in gitignored `docs/sources/`. |
| D6 | 2026-12-30 | default | **Input & Layout (Rules 24, 28, 30, 31, 32, 36, 43):** 100% playable on desktop mouse AND mobile touch from first playable; drag-to-play & drag-to-attack; mouse-hover / touch-long-press `CardZoom` strictly away from cursor/finger with automatic Keyword & Trigger Glossary; mobile no-select CSS + JS guard; zero overflow across ultrawide/desktop/tablet/foldable/phone portrait & landscape. |
| D7 | 2026-12-30 | default | **Persistence (Rule 22):** Plain-JSON `GameState` autosaved on every accepted action under `ua-save` in `localStorage` (separate from `ua-tutorial`, `ua-decks`, `ua-bgm`, `ua-cup`). |
| D8 | 2026-12-30 | default | **UX Parity (Rules 38, 40, 42, 45, 46, 47):** Pre-Mulligan Coin Flip before seeing starting 7 cards; Tutorial Dojo (Lesson 1 visual Card Anatomy & 2-Line Board Tour + deterministic scenarios); Dual-Pane Carousel Deck Picker with Ace videos, 5-axis radar & Peek 50; Unit-vs-Unit Combat Forecast modal; Option A on-board target picking; sequential `battleBeats.ts` + `CombatArrows.tsx` + click-anywhere-to-skip; Character Commlink Callouts & 2-beat Rival Clash Banter; Anime Finisher End-of-Match flow + View Final Board; 6–8 arranged ~60s instrumental BGM tracks with 4.0s equal-power Auto-Blend crossfading + Jukebox. |
| D9 | 2026-12-30 | default | **Deployment Status:** Public GitHub Pages (`dragoonant/union-forge`, `gh-pages` legacy branch or Pages build). |
| D10 | 2026-12-30 | default | **Cut Order (if needed):** Never cut 1:1 engine fidelity, per-card tests, `audit-cards`, `sim` invariants/leak checks, mobile touch, Coin Flip, Combat Forecast, Dojo, Callouts/Finisher, or `gate.mjs`. |
