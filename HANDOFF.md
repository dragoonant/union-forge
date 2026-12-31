# Union Forge — Handoff (`v0.1.0`)

## Morning Summary
- **Live URL:** https://dragoonant.github.io/union-forge/
- **Audio Audition Page:** https://dragoonant.github.io/union-forge/sounds.html
- **Repository:** https://github.com/dragoonant/union-forge
- **Version:** `v0.1.0` — *Prism Crossover Launch* (built by `evilgouki`)

### What Shipped
- **1:1 Official Bandai UNION ARENA Engine (`src/engine/`):** 215 official Bandai NA cards across **16 mono-color single-IP 50-card rival decks** spanning **8 anime IPs** (*Jujutsu Kaisen, Bleach: TYBW, Hunter x Hunter, Demon Slayer, Code Geass, Sword Art Online, One Punch Man, Attack on Titan*). Includes 4-slot Front Line + 4-slot Energy Line, Movement Phase & `[Step]`, 1→2→3 AP turn ramp + Extra Draw, Energy Generation vs Requirement, **Raid Evolution**, BP battle & Blockers, all 7 Life Triggers (`Color`, `Special`, `Final`, `Active`, `Draw`, `Get`, `Raid`), and all Wave-1 keywords (`Impact`, `Damage 2`, `Snipe`, `Step`, `Double Block`, `Nullify Impact`, `Active Entry`).
- **Web Worker AI Ladder (`src/ai/`):** `Easy / Normal / Hard` benchmarked on mirrored seeds (`Normal vs Random: 15–1 [93.8%]`, `Hard vs Easy: 16–0 [100%]`, `Hard vs Normal: 9–7 [56.3%]`).
- **Prism Crossover Stadium UI (`src/client/`):** Bespoke visual identity (`uf-` CSS prefix), Pre-Mulligan Coin Flip, desktop + mobile touch drag-to-play/Raid/attack, Option A on-board target/blocker selection, Combat Forecast Modal, strictly-away-from-pointer `CardZoom` with automatic Keyword & Trigger Glossary, sequential Rule 40 battle spotlights with click-anywhere skip, Rule 47 Character Commlink Callouts & 2-beat Rival Clash Banter, Rule 46 Anime Finisher Climax & MVP Summary, 6-lesson Tutorial Dojo, Dual-Pane Deck Picker with Ace attack video showcases & 5-axis radar, Deck Builder, and 3-round Prism Championship Cup.
- **Complete Media Suite (`public/`):**
  - 215 unique `512×384` WebP card illustrations + 16:9 `prism-stadium.webp` playmat (sliced from 25 Nano Banana 3×3 multi-card sheets).
  - 61 silent 3s `640×360` H.264 24fps `+faststart` Ace attack cut-in MP4 videos (`12.80 MB` total).
  - 21 multi-take SFX MP3s + 6 arranged ~54s stereo instrumental anime battle BGM MP3s with 4.0s equal-power `Auto-Blend` crossfading and 3.5s `Loop Current`.

### Gate & Verification Status
- **Gates (`node tools/gate.mjs`):** 9/9 PASS (`typecheck`, `unit+card-tests`, `validate-data`, `audit-cards` [215/215], `sim-invariants` [56 games, 0 leaks, 0 conservation errors], `check-look`, `check-art`, `lint-prompts`, `build`).
- **Playwright E2E (`npx.cmd playwright test`):** 13/13 PASS across 7 viewports (`3440×1440` through `390×844` & `844×390`) + mobile touch `tap()`, Tutorial Dojo, Battle Show, and full AI-vs-AI match to Finisher.
- **Visual QC:** Inspected Title, Dual-Pane Deck Picker, and full 4v4 Front + 4v4 Energy Board screenshots at `1280×720`; fixed Energy Line badge overlap and Deck Picker button wrapping before deploy.
- **Audio Status:** All 21 SFX and 6 arranged BGM tracks were leveled/mastered and ear-audited by the agent, **not verified by ear by the owner** — please audition on `/sounds.html`.
- **Play Status:** Automated E2E and 56-game invariant sim verified, **not play-verified by the owner**.

### Next Ideas for `v0.2.0`
- Add Wave 2 anime IPs (e.g., *Nikke*, *Fullmetal Alchemist*, *Black Clover*, *Yu Yu Hakusho*) using the exact same `tools/fetch-bandai-sources.py` + `tools/art/plan-sheets.mjs` pipeline.
- Add optional voice lines (`audioUrl` slot already wired in `src/data/characterQuotes.ts`) for Ace Raid & Rival Clash callouts.
- Add deck import/export share codes in `DeckBuilder.tsx`.
