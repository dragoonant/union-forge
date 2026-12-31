/**
 * Mirrored AI Ladder Benchmark (`card-games.md` §4 & `gotchas.md` poke-forge).
 * Pairs every matchup symmetrically: pairIdx = Math.floor(g / 2), seatA = g % 2,
 * same seed & exact same decks swapped across seats!
 */
import { DECKS } from '../src/data/decks';
import { apply, createGame, getDecisionSeat, legalActions } from '../src/engine';
import { chooseAiAction } from '../src/ai/decider';
import type { AiDifficulty } from '../src/ai/decider';
import type { Action, GameState, Seat } from '../src/engine';

type BotKind = 'random' | AiDifficulty;

function pickAction(state: GameState, seat: Seat, kind: BotKind, rngRef: { s: number }): Action {
  if (kind === 'random') {
    const acts = legalActions(state);
    rngRef.s = (rngRef.s * 1664525 + 1013904223) >>> 0;
    return acts[rngRef.s % acts.length];
  }
  return chooseAiAction(state, seat, kind, rngRef.s++);
}

function runBench(botA: BotKind, botB: BotKind, games: number): { winsA: number; winsB: number; capped: number; raids: number; triggers: number } {
  let winsA = 0;
  let winsB = 0;
  let capped = 0;
  let raids = 0;
  let triggers = 0;

  for (let g = 0; g < games; g++) {
    const pairIdx = Math.floor(g / 2);
    const seatA: Seat = (g % 2) as Seat;
    const deck0 = DECKS[(pairIdx * 2) % DECKS.length];
    const deck1 = DECKS[(pairIdx * 2 + 1) % DECKS.length];
    let st = createGame({ seed: 2026 + pairIdx * 53, deck0Id: deck0.id, deck1Id: deck1.id });
    const rngRef = { s: 4444 + g * 19 };

    let steps = 0;
    while (st.winner === null && steps < 700) {
      const decSeat = getDecisionSeat(st)!;
      const bot = decSeat === seatA ? botA : botB;
      const act = pickAction(st, decSeat, bot, rngRef);
      st = apply(st, act);
      steps++;
    }

    raids += st.players[0].raidsPerformed + st.players[1].raidsPerformed;
    triggers += st.players[0].triggersFired + st.players[1].triggersFired;

    if (st.winner === null) capped++;
    else if (st.winner === seatA) winsA++;
    else winsB++;
  }

  return { winsA, winsB, capped, raids, triggers };
}

const r1 = runBench('normal', 'random', 16);
console.log(`Normal vs Random (16 mirrored): ${r1.winsA}W-${r1.winsB}L (${r1.capped} capped) | raids=${r1.raids} triggers=${r1.triggers}`);
const r2 = runBench('hard', 'easy', 16);
console.log(`Hard vs Easy    (16 mirrored): ${r2.winsA}W-${r2.winsB}L (${r2.capped} capped) | raids=${r2.raids} triggers=${r2.triggers}`);
const r3 = runBench('hard', 'normal', 16);
console.log(`Hard vs Normal  (16 mirrored): ${r3.winsA}W-${r3.winsB}L (${r3.capped} capped) | raids=${r3.raids} triggers=${r3.triggers}`);

if (r1.winsA <= r1.winsB || r2.winsA <= r2.winsB || r3.winsA < r3.winsB) {
  console.error('AI ladder ordering failed!');
  process.exit(1);
}
console.log('AI ladder benchmark PASS!');
