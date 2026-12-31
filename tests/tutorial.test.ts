import { describe, expect, it } from 'vitest';
import { chooseAiAction } from '../src/ai';
import { apply, countAllCardsForSeat, getDecisionSeat, legalActions } from '../src/engine';
import { DOJO_LESSONS } from '../src/tutorial/lessons';

describe('Tutorial Dojo Deterministic Scenarios (Rule 38)', () => {
  it('Every interactive lesson preserves exact 50-card conservation and completes cleanly on the real engine', () => {
    expect(DOJO_LESSONS.length).toBeGreaterThanOrEqual(6);
    expect(DOJO_LESSONS[0].isVisualPrimer).toBe(true);

    for (const lesson of DOJO_LESSONS) {
      if (lesson.isVisualPrimer) continue;
      expect(lesson.setup).toBeDefined();
      let st = lesson.setup!();
      expect(countAllCardsForSeat(st, 0), `${lesson.id} start seat 0`).toBe(50);
      expect(countAllCardsForSeat(st, 1), `${lesson.id} start seat 1`).toBe(50);

      for (const step of lesson.steps) {
        let guard = 0;
        while (!step.done(st) && st.winner === null && guard < 12) {
          const decSeat = getDecisionSeat(st);
          const acts = legalActions(st);
          expect(acts.length).toBeGreaterThan(0);

          if (decSeat === 0) {
            const allowed = acts.filter(a => step.allow(a, st));
            expect(allowed.length, `${lesson.id}/${step.id} must have at least 1 allowed human action`).toBeGreaterThan(0);
            st = apply(st, allowed[0]);
          } else {
            const aiAct = chooseAiAction(st, 1, 'normal');
            st = apply(st, aiAct);
          }

          expect(countAllCardsForSeat(st, 0), `${lesson.id}/${step.id} step seat 0`).toBe(50);
          expect(countAllCardsForSeat(st, 1), `${lesson.id}/${step.id} step seat 1`).toBe(50);
          guard++;
        }
        expect(step.done(st), `${lesson.id}/${step.id} must reach done(state)=true`).toBe(true);
      }
    }
  });
});
