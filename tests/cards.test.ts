import { describe, expect, it } from 'vitest';
import { CARDS, CARD_LIST } from '../src/data/cards';
import { DECKS } from '../src/data/decks';
import { apply, createGame, legalActions, makeFieldUnit } from '../src/engine';

describe('Per-Card Data & Behavior Tests (all 215 registered cards)', () => {
  it('Every registered card has valid official metadata, summary, and plays cleanly on a live board', () => {
    expect(CARD_LIST.length).toBeGreaterThanOrEqual(200);
    expect(DECKS.length).toBe(16);

    for (const card of CARD_LIST) {
      expect(card.id).toBeTruthy();
      expect(card.name).toBeTruthy();
      expect(card.summary.length).toBeGreaterThan(5);
      expect(card.triggerSummary.length).toBeGreaterThan(5);

      // Put the card on a real board and play/exercise it through apply()
      const deckForCard = DECKS.find(d => d.ip === card.ip && d.color === card.color)!;
      const oppDeck = DECKS.find(d => d.id === deckForCard.rivalDeckId)!;
      let st = createGame({
        seed: 500,
        deck0Id: deckForCard.id,
        deck1Id: oppDeck.id,
        skipCoinFlip: true,
        skipMulligan: true,
        firstSeat: 0,
      });
      st = apply(st, { type: 'SKIP_START_EXTRA_DRAW' });
      st.players[0].apTotal = 3;
      st.players[0].apActive = 3;
      st.players[0].tempEnergyBonus = 15;

      // Put an enemy Front Line target so removal/debuff effects fire cleanly
      const oppChar = Object.values(CARDS).find(c => c.ip === oppDeck.ip && c.color === oppDeck.color && c.type === 'Character' && c.bp <= 2500)!;
      st.players[1].frontLine[0] = makeFieldUnit({ uid: 'opp_dummy', cardId: oppChar.id, owner: 1 }, false, 1);

      // Put a friendly ally on board for buff effects
      const allyChar = Object.values(CARDS).find(c => c.ip === deckForCard.ip && c.color === deckForCard.color && c.type === 'Character')!;
      st.players[0].frontLine[1] = makeFieldUnit({ uid: 'ally_dummy', cardId: allyChar.id, owner: 0 }, false, 1);

      const testUid = 'card_under_test';
      st.players[0].hand.push({ uid: testUid, cardId: card.id, owner: 0 });

      const acts = legalActions(st);
      const playAct = acts.find(
        a =>
          (a.type === 'PLAY_CHAR' && a.cardUid === testUid) ||
          (a.type === 'PLAY_SITE' && a.cardUid === testUid) ||
          (a.type === 'PLAY_EVENT' && a.cardUid === testUid),
      );
      expect(playAct, `Card ${card.id} (${card.name}) must have a legal play action`).toBeDefined();

      let after = apply(st, playAct!);
      // Resolve any pending choice cleanly
      let guard = 0;
      while (after.pending && guard < 4) {
        const pActs = legalActions(after);
        expect(pActs.length).toBeGreaterThan(0);
        // Pick an actual target when available to test the side effect!
        const nonEmpty = pActs.find(a => a.type === 'SELECT_OPTION' && a.optionIds.length > 0) ?? pActs[0];
        after = apply(after, nonEmpty);
        guard++;
      }
      expect(after.log.length).toBeGreaterThan(st.log.length);
    }
  });
});
