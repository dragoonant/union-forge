# Union Forge — Status

**Release:** `v0.1.0` — *Prism Crossover Launch*
**Updated:** 2026-12-31
**Built by:** `evilgouki`
**Live URL:** `https://dragoonant.github.io/union-forge/`
**Audio Audition:** `https://dragoonant.github.io/union-forge/sounds.html`

## Completed Milestones
- **M1 — Official Bandai NA Data & 16-Deck Roster:**
  - Fetched all 957 official English Bandai NA Union Arena cards across 8 anime IPs (15 Starter & Booster sets) into local gitignored reference data (`docs/sources/bandai-cards.json`).
  - Compiled **215 unique official cards** across **16 mono-color single-IP 50-card rival decks** (2 per IP: Jujutsu Kaisen, Bleach: TYBW, Hunter x Hunter, Demon Slayer, Code Geass, Sword Art Online, One Punch Man, Attack on Titan) with paraphrased plain-English summaries, 0 missing Raid bases, and 0 known defects.
- **M2 — 1:1 Official Rules Engine & Invariants:**
  - Pure plain-JSON deterministic engine (`src/engine/`): `GameState`, `legalActions`, `apply`, hidden-info `view(state, seat)` with fresh UIDs, `makeTrace`/`replayTrace`, `previewUnitCombat`, `ua-` localStorage autosave.
  - Full official Bandai Union Arena mechanics: 50-card single-IP mono-color decks, 4-copy Special/Final/Color Trigger caps, Rule 45 Pre-Mulligan Coin Flip hiding both hands, Mulligan, 7-card Life Area, 1→2→3 AP turn ramp + Extra Draw, 4-slot Front Line + 4-slot Energy Line, Movement Phase + `[Step]`, Energy Generation vs Requirement, **Raid Evolution**, BP battle & Blockers, all keywords (`Impact`, `Damage 2`, `Snipe`, `Step`, `Double Block`, `Nullify Impact`, `Active Entry`), all 7 Life Triggers (`Color`, `Special`, `Final`, `Active`, `Draw`, `Get`, `Raid`), and End Phase 8-card hand cap.
  - Verified 215/215 1:1 offline Bandai audit + 56-game invariant/conservation/hidden-info sim (56/56 decisive, 0 leaks, 0 conservation errors).
- **M3 — Web Worker AI Ladder:**
  - `Easy / Normal / Hard` Web Worker AI (`src/ai/`) reading strictly `view(state, seat)`.
  - Mirrored 16-game benchmarks (`tools/ai-bench.ts`): Normal vs Random **15W–1L (93.8%)**, Hard vs Easy **16W–0L (100%)**, Hard vs Normal **9W–7L (56.3%)**, 0 capped.
- **M4 — Prism Crossover Stadium Presentation & UX:**
  - Bespoke obsidian & pearl-glass multiverse stadium (`uf-` CSS prefix, zero Gundam/Weiss/Rift reuse), real `<img>` playmat, glowing holographic AP cards, 3D stacked piles, holographic prism card backs, `v0.1.0` title release badge, and `Quick Duel vs AI` as largest primary CTA.
  - Full desktop mouse + mobile touch drag-to-play / Raid / attack, Option A on-board target & blocker picking, Combat Forecast Modal, strictly-away-from-pointer `CardZoom` + automatic Keyword & Trigger Glossary, sequential Rule 40 `battleBeats` + click-anywhere skip + `CombatArrows`, Rule 47 Character Commlink Callouts & 2-beat Rival Clash Banter, Rule 46 Anime Finisher Climax + MVP telemetry + `View Final Board`, Tutorial Dojo (6 lessons starting with Visual Card Anatomy & 2-Line Board Tour), Dual-Pane Carousel Deck Picker with animated Ace cut-in showcases & 5-axis radar, Deck Builder, and Prism Championship Cup Bracket.
- **M5 — 100% Art, Attack Videos, SFX & Arranged BGM:**
  - **215/215 unique `512×384` WebP card arts + 16:9 `prism-stadium.webp` playmat** sliced from 25 Nano Banana 3×3 multi-card sheets (0 repeated settings, 0 banned terms).
  - **61 silent 3s `640×360` H.264 24fps `+faststart` Ace attack cut-in MP4s** (`12.80 MB` total).
  - **21 multi-take SFX MP3s + 6 arranged ~54s stereo instrumental anime battle BGM MP3s** (`-14.5..-16.4 LUFS`, 4.0s equal-power `Auto-Blend` crossfading, 3.5s `Loop Current`, Soundtrack Jukebox UI, and `sounds.html` audition page).

## Verification Summary
- `node tools/gate.mjs`: **9/9 PASS** (`typecheck`, `unit+card-tests`, `validate-data`, `audit-cards`, `sim-invariants`, `check-look`, `check-art`, `lint-prompts`, `build`).
- `npx.cmd playwright test`: **13/13 PASS** across 7 viewports (`3440×1440`, `1920×1080`, `1280×720`, `1024×768`, `768×880`, `390×844`, `844×390`) + mobile touch `tap()` flow, Tutorial Dojo, Battle Show click-to-skip, and full AI-vs-AI match to Finisher.
- Visual QC inspected on `1280×720` screenshots (Title, Dual-Pane Deck Picker, full 4v4+4v4 Battle Arena).

## Remaining Owner Verification
- **Audio:** Ear-audited by agent during generation, **not verified by ear by the owner** — audition at `/sounds.html`.
- **Playtesting:** Automated Playwright + 56-game sim verified, **not play-verified by the owner**.
