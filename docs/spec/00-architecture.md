# Union Forge — Architecture Spec (00-architecture)

## Layer Boundaries
1. **`src/data/`** — Pure static card definitions (`cards.ts`), 16 mono-color Wave-1 decks (`decks.ts`), character callout & rival banter quotes (`characterQuotes.ts`), and `defects.ts` (zero defects allowed in registered decks).
2. **`src/engine/`** — 100% pure, deterministic, plain-JSON TypeScript rules engine. Zero DOM/window/React imports.
   - `types.ts`: Plain-JSON `GameState`, `CardDef`, `BoardSlot`, `PendingChoice`, `Action`, `LogEntry`, `CombatPreview`.
   - `rng.ts`: Seeded Mulberry32 PRNG (`rngNext`, `rngShuffle`).
   - `query.ts`: Single source of truth for effective BP, effective keywords (`Impact`, `Damage 2`, `Snipe`, `Step`, `Double Block`, `Nullify Impact`, `Active Entry`), generated energy totals per color, legal Raid targets, and legal plays.
   - `effects.ts`: Structured, auditable card effect registry keyed by official Bandai card ID (`UE03BT/JJK-1-...`, etc.).
   - `combat.ts`: Battle step resolution, `previewUnitCombat`, BP comparison, Blocker/Snipe/Impact/Damage 2/Nullify Impact/Double Block, Life damage & Trigger chain (`Color`, `Special`, `Final`, `Draw`, `Active`, `Get`, `Raid`).
   - `engine.ts`: `createGame`, `view(state, seat)` (with `refreshHiddenUid()`), `legalActions(state)`, `apply(state, action)`, `whyNot(state, action)`, `makeTrace`, `replayTrace`.
   - `cup.ts`: 3-Round Prism Championship Bracket state (plain JSON, persisted under `ua-cup`).
3. **`src/ai/`** — Web Worker AI ladder (`Easy`, `Normal`, `Hard`) reading ONLY `view(state, seat)`.
   - Evaluates Energy-Line ramp vs Front-Line pressure, Raid timing, AP conservation, Extra Draw discipline, Blocker vs Impact/Damage 2, Special/Final/Event timing, board-control value trading, and strictly separates permanent BP vs ephemeral turn/battle BP buffs.
4. **`src/tutorial/`** — Deterministic Tutorial Dojo scenarios running on the real engine (`lessons.ts`) + Lesson 1 visual Card Anatomy & 2-Line Board Tour (`CardAnatomyLesson.tsx`).
5. **`src/audio/`** — Single `AudioContext` `SoundDirector` (`audio.ts`) with multi-take SFX variety (Rule 35), 4.0s equal-power Auto-Blend crossfading + 3.5s Loop Current arranged ~60s BGM (`bgmManifest.ts`), and `sounds.html` audition page (`soundsPage.tsx`).
6. **`src/client/`** — React 19 **Prism Crossover Stadium** UI:
   - `styles.css` + `board.css` + `dojo.css`: 100% bespoke visual tokens (`Orbitron` + `Plus Jakarta Sans`, obsidian/pearl-glass stadium, 5-color prismatic energy conduits, halftone manga accents, Rule 24 mobile no-select, fluid `clamp()` tokens).
   - `App.tsx`, `TitleScreen.tsx`, `DeckPicker.tsx`, `DeckBuilder.tsx`, `CupBracket.tsx`, `BattleArena.tsx`, `BoardParts.tsx`, `CardFace.tsx`, `CardBack.tsx`, `CardZoom.tsx`, `CoinFlipModal.tsx`, `CombatForecastModal.tsx`, `CombatArrows.tsx`, `BattleFxLayer.tsx`, `battleBeats.ts`, `CharacterCalloutOverlay.tsx`, `MatchEndFinale.tsx`, `BgmJukeboxModal.tsx`, `TutorialDojo.tsx`, `CardAnatomyLesson.tsx`, `HowToPlayModal.tsx`, `LogMessage.tsx`, `keywordGlossary.ts`, `storage.ts`.

## Storage Keys (Rule 22 — isolated per game on `dragoonant.github.io`)
- `ua-save`: Active match autosave envelope (`GameState` snapshot + trace + setup)
- `ua-tutorial`: Completed Tutorial Dojo lesson IDs
- `ua-decks`: Custom user-built decks from Deck Builder
- `ua-bgm`: Soundtrack Jukebox mode (`auto-blend` / `loop-current`) & selected track
- `ua-cup`: Active Prism Championship Bracket run
- `ua-prefs`: Speed (`full` / `quick` / `instant`), volume, mute, auto-pass preferences
