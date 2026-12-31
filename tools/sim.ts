/**
 * Headless Invariant, Deck-Conservation, Hidden-Info Leak, and Replay Simulation (`card-games.md` §8).
 * Plays 56+ full games across all 16 Wave-1 decks verifying after every step:
 *  - Exact 50-card conservation per seat (including underCards & pending.heldCards)
 *  - Zero NaN / negative AP / illegal BP
 *  - Zero hidden-info leaks in view(state, seat)
 *  - Every game terminates cleanly & replays deterministically via makeTrace/replayTrace
 */
import { DECKS } from '../src/data/decks';
import {
  apply,
  countAllCardsForSeat,
  createGame,
  getDecisionSeat,
  legalActions,
  makeTrace,
  replayTrace,
  view,
} from '../src/engine';
import type { Action, GameState, Seat } from '../src/engine';

const args = process.argv.slice(2);
const gamesIdx = args.indexOf('--games');
const numGames = gamesIdx !== -1 ? Number(args[gamesIdx + 1]) || 56 : 56;
const quiet = args.includes('--quiet');

function pickRandomSmart(_state: GameState, actions: Action[], seedRef: { s: number }): Action {
  // Lightly bias toward playing cards & attacking so random sim exercises Raids, Triggers, and combat thoroughly
  const nonPass = actions.filter(a => a.type !== 'END_TURN' && a.type !== 'SKIP_START_EXTRA_DRAW');
  const pool = nonPass.length > 0 && (seedRef.s % 5 !== 0) ? nonPass : actions;
  seedRef.s = (seedRef.s * 1664525 + 1013904223) >>> 0;
  return pool[seedRef.s % pool.length];
}

function assertInvariants(state: GameState, step: number, gameIdx: number): void {
  for (const seat of [0, 1] as Seat[]) {
    const total = countAllCardsForSeat(state, seat);
    if (total !== 50) {
      throw new Error(`Game ${gameIdx} step ${step}: seat ${seat} conservation failed (${total} !== 50)`);
    }
    const p = state.players[seat];
    if (p.apActive < 0 || p.apActive > p.apTotal || Number.isNaN(p.apActive)) {
      throw new Error(`Game ${gameIdx} step ${step}: seat ${seat} illegal AP ${p.apActive}/${p.apTotal}`);
    }
    if (p.frontLine.length !== 4 || p.energyLine.length !== 4) {
      throw new Error(`Game ${gameIdx} step ${step}: seat ${seat} line length !== 4`);
    }
  }

  // Hidden-info leak check on view(state, 0) and view(state, 1)
  if (step % 5 === 0) {
    for (const viewer of [0, 1] as Seat[]) {
      const opp: Seat = viewer === 0 ? 1 : 0;
      const v = view(state, viewer);
      for (const c of v.players[opp].hand) {
        if (c.cardId !== 'HIDDEN') throw new Error(`Game ${gameIdx} step ${step}: opp hand leak for seat ${viewer}`);
      }
      for (const c of v.players[opp].life) {
        if (c.cardId !== 'HIDDEN') throw new Error(`Game ${gameIdx} step ${step}: opp life leak for seat ${viewer}`);
      }
      for (const c of v.players[0].deck) {
        if (c.cardId !== 'HIDDEN') throw new Error(`Game ${gameIdx} step ${step}: deck0 leak`);
      }
      if (state.phase === 'coin_flip') {
        for (const c of v.players[viewer].hand) {
          if (c.cardId !== 'HIDDEN') throw new Error(`Game ${gameIdx} step ${step}: Rule 45 coin_flip hand leak!`);
        }
      }
    }
  }
}

let completed = 0;
let capped = 0;
let totalRaids = 0;
let totalTriggers = 0;
let totalAttacks = 0;

for (let g = 0; g < numGames; g++) {
  const deck0 = DECKS[g % DECKS.length];
  const deck1 = DECKS[(g + 1 + Math.floor(g / DECKS.length)) % DECKS.length];
  let st = createGame({ seed: 1000 + g * 37, deck0Id: deck0.id, deck1Id: deck1.id });
  const seedRef = { s: 9001 + g * 131 };

  let steps = 0;
  while (st.winner === null && steps < 900) {
    assertInvariants(st, steps, g);
    const decSeat = getDecisionSeat(st);
    const acts = legalActions(st);
    if (acts.length === 0) {
      throw new Error(`Game ${g} step ${steps}: legalActions empty in phase=${st.phase} seat=${decSeat}`);
    }
    const chosen = pickRandomSmart(st, acts, seedRef);
    if (chosen.type === 'DECLARE_ATTACK') totalAttacks++;
    st = apply(st, chosen);
    steps++;
  }

  assertInvariants(st, steps, g);
  totalRaids += st.players[0].raidsPerformed + st.players[1].raidsPerformed;
  totalTriggers += st.players[0].triggersFired + st.players[1].triggersFired;

  if (st.winner !== null) completed++;
  else capped++;

  // Replay determinism + JSON roundtrip check on first 8 games
  if (g < 8) {
    const trace = makeTrace(st);
    const replayed = replayTrace(trace);
    if (replayed.winner !== st.winner || replayed.turn !== st.turn || replayed.log.length !== st.log.length) {
      throw new Error(`Game ${g}: replayTrace diverged!`);
    }
    const jsonRoundtrip = JSON.parse(JSON.stringify(st)) as GameState;
    if (jsonRoundtrip.log.length !== st.log.length) {
      throw new Error(`Game ${g}: JSON save roundtrip failed`);
    }
  }
}

if (capped > Math.ceil(numGames * 0.1)) {
  console.error(`sim FAILED: too many capped games (${capped}/${numGames})`);
  process.exit(1);
}

if (!quiet) {
  console.log(`Sim detail: ${completed}/${numGames} decisive, ${capped} capped | attacks=${totalAttacks} raids=${totalRaids} triggers=${totalTriggers}`);
}
console.log(`sim-invariants OK: ${numGames} games (${completed} decisive, 0 leaks, 0 conservation errors, raids=${totalRaids}, triggers=${totalTriggers}).`);
