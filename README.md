# Union Forge

**Play Live:** https://dragoonant.github.io/union-forge/
**Audio Audition:** https://dragoonant.github.io/union-forge/sounds.html

An **unofficial, non-commercial fan simulator** for Bandai's **UNION ARENA** Trading Card Game (English edition), built by **evilgouki**.

## Highlights (v0.1.0 — Prism Crossover Launch)
- **Full 8-IP Showcase (16 Mono-Color Rival Decks, 215 Official Cards):**
  - *Jujutsu Kaisen* (Blue Sukuna/Yuji vs Yellow Satoru Gojo)
  - *Bleach: Thousand-Year Blood War* (Purple Ichigo Bankai vs Yellow Yhwach & Sternritter)
  - *Hunter x Hunter* (Green Gon & Killua vs Purple Hisoka & Phantom Troupe)
  - *Demon Slayer: Kimetsu no Yaiba* (Yellow Tanjiro & Nezuko vs Purple Muzan & Akaza)
  - *Code Geass* (Purple Zero & Gawain vs Green Suzaku & Lancelot)
  - *Sword Art Online* (Blue Kirito & Asuna vs Yellow Alice & Eugeo)
  - *One Punch Man* (Yellow Saitama & Genos vs Red Garou & Sonic)
  - *Attack on Titan* (Red Eren Attack Titan & Mikasa vs Green Marley Titan Shifters)
- **1:1 Official Bandai Union Arena Rules Engine (`src/engine/`):**
  - 50-card single-IP mono-color deck rules (max 4 copies/card, max 4 Special/Final/Color triggers), 7-card Life Area, 1→2→3 AP turn ramp + Extra Draw, 4-slot Front Line + 4-slot Energy Line, Movement Phase (`[Step]`), Energy Generation vs Energy Requirement, **Raid Evolution**, BP battles & Blockers, all keywords (`Impact`, `Damage 2`, `Snipe`, `Step`, `Double Block`, `Nullify Impact`), and all 7 Life Triggers (`Color`, `Special`, `Final`, `Active`, `Draw`, `Get`, `Raid`).
- **AI Ladder (`Easy` / `Normal` / `Hard` in Web Worker):**
  - Evaluates Energy-Line ramp vs Front-Line pressure, Raid timing, Blocker preservation, and post-combat lookahead.
- **Prism Crossover Stadium Presentation & UX:**
  - Bespoke obsidian-and-glass multiverse stadium with 5-color prismatic conduits, 215 unique sakuga anime card illustrations, 61 3-second anime kinetic attack cut-in MP4s, 6 arranged ~54s instrumental anime BGM tracks with 4.0s equal-power Auto-Blend crossfading + 3.5s Loop Current Jukebox, 21 multi-take SFX, Pre-Mulligan Coin Flip, Unit-vs-Unit Combat Forecast, Option A on-board target picking, Tutorial Dojo (Visual Card Anatomy + 2-Line Board Tour + deterministic scenarios), Character Commlink Callouts & 2-Beat Rival Clash Banter, Anime Finisher End-of-Match flow + View Final Board, Deck Builder, and 3-Round Prism Championship Cup Bracket.

## Local Development & Verification

```bash
npm install
npm run dev      # Dev server (port 5189)
npm run gate     # Typecheck, Vitest, validate-data, audit-cards, 56-game sim, check-look, check-art, lint-prompts, build
npm run e2e      # Playwright E2E across 7 viewports (ultrawide, FHD, HD, tablet, foldable, phone portrait/landscape)
```

## Disclaimer
Unofficial, non-commercial fan project by **evilgouki**. UNION ARENA and all featured anime properties belong to **BANDAI Co., Ltd.** and their respective copyright holders. Zero official publisher artwork, logos, or audio files are included. See [NOTICE.md](NOTICE.md) and [docs/takedown.md](docs/takedown.md).
