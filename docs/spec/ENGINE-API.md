# Union Forge — Frozen Engine API Contract (`docs/spec/ENGINE-API.md`)

All UI, AI, tutorial, and test consumers interact with the engine strictly through `src/engine/index.ts`:

```ts
createGame(config: GameConfig): GameState
view(state: GameState, seat: Seat): GameState
legalActions(state: GameState): Action[]
apply(state: GameState, action: Action): GameState
whyNot(state: GameState, action: Action): string | null
previewUnitCombat(state: GameState, attackerUid: string, defenderUid: string | null): CombatPreview
makeTrace(state: GameState): MatchTrace
replayTrace(trace: MatchTrace): GameState
```

## Core Action Union
- `{ type: 'COIN_CHOICE'; seat: Seat; goFirst: boolean }`
- `{ type: 'MULLIGAN'; seat: Seat; redraw: boolean }`
- `{ type: 'EXTRA_DRAW' }` / `{ type: 'SKIP_START_EXTRA_DRAW' }`
- `{ type: 'MOVE_TO_FRONT'; cardUid: string; frontSlot: number }`
- `{ type: 'STEP_TO_ENERGY'; cardUid: string; energySlot: number }`
- `{ type: 'END_MOVEMENT' }`
- `{ type: 'PLAY_CHAR'; cardUid: string; line: 'front' | 'energy'; slot: number; replaceUid?: string }`
- `{ type: 'RAID_CHAR'; cardUid: string; targetUid: string; frontSlot?: number; replaceUid?: string }`
- `{ type: 'PLAY_SITE'; cardUid: string; energySlot: number; replaceUid?: string }`
- `{ type: 'PLAY_EVENT'; cardUid: string }`
- `{ type: 'ACTIVATE_ABILITY'; sourceUid: string; abilityIdx: number }`
- `{ type: 'ENTER_ATTACK' }`
- `{ type: 'DECLARE_ATTACK'; attackerUid: string; snipeTargetUid?: string }`
- `{ type: 'DECLARE_BLOCK'; blockerUid: string | null }`
- `{ type: 'END_TURN' }`
- `{ type: 'SELECT_OPTION'; optionIds: string[] }` (universal choice door for all targeting, triggers, hand-limit discards, look-top-N, Raid-from-Life, Color triggers, etc.)
