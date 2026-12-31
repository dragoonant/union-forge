import { describe, expect, it } from 'vitest';
import { chooseAiAction } from '../src/ai';
import { planBattleBeats } from '../src/client/battleBeats';
import { DECKS } from '../src/data/decks';
import { apply, createGame, getDecisionSeat } from '../src/engine';

describe('Sequential Battle Beats Planner (Rule 40)', () => {
  it('Plans visible beats for every attack, block, raid, event, and trigger across 4 full AI matches', () => {
    let attacks = 0;
    let blocks = 0;
    let raids = 0;
    let events = 0;
    let triggers = 0;

    for (let g = 0; g < 4; g++) {
      let st = createGame({
        seed: 5500 + g * 17,
        deck0Id: DECKS[g * 2].id,
        deck1Id: DECKS[g * 2 + 1].id,
      });
      let seen = 0;
      let steps = 0;
      while (st.winner === null && steps < 400) {
        const seat = getDecisionSeat(st)!;
        const act = chooseAiAction(st, seat, 'normal');
        st = apply(st, act);
        const fresh = st.log.slice(seen);
        seen = st.log.length;
        const beats = planBattleBeats(fresh, 0, 'full');
        for (const b of beats) {
          if (b.kind === 'attack') attacks++;
          if (b.kind === 'block') blocks++;
          if (b.kind === 'raid') raids++;
          if (b.kind === 'event') events++;
          if (b.kind === 'trigger') triggers++;
          expect(b.durationMs).toBeGreaterThan(0);
          expect(b.headline.length).toBeGreaterThan(0);
        }
        // Instant speed must return 0 beats
        expect(planBattleBeats(fresh, 0, 'instant').length).toBe(0);
        steps++;
      }
    }

    expect(attacks).toBeGreaterThan(10);
    expect(blocks).toBeGreaterThan(0);
    expect(triggers).toBeGreaterThan(5);
    expect(events + raids).toBeGreaterThan(0);
  });
});
