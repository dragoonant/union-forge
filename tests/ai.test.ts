import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { chooseAiAction, evaluateState } from '../src/ai/decider';
import { apply, createGame, makeFieldUnit } from '../src/engine';

describe('Union Arena AI Tactical Decisions', () => {
  it('Mulligans a hand with zero 0-Energy characters and keeps a balanced curve', () => {
    const st = createGame({ seed: 99, deck0Id: 'jjk-blue-sukuna', deck1Id: 'jjk-yellow-gojo', firstSeat: 0, skipCoinFlip: true });
    // Force seat 0 hand to all high-cost cards (reqEnergy >= 4)
    const highCards = Object.values(CARDS).filter(c => c.ip === 'JJK' && c.color === 'Blue' && c.reqEnergy >= 4);
    st.players[0].hand = Array.from({ length: 7 }, (_, i) => ({
      uid: `hi_${i}`,
      cardId: highCards[i % highCards.length].id,
      owner: 0 as const,
    }));
    const act = chooseAiAction(st, 0, 'hard');
    expect(act).toEqual({ type: 'MULLIGAN', seat: 0, redraw: true });
  });

  it('Never double-counts temporary BP buffs on rested units', () => {
    let st = createGame({ seed: 42, deck0Id: 'blc-purple-ichigo', deck1Id: 'blc-yellow-yhwach', firstSeat: 0, skipCoinFlip: true, skipMulligan: true });
    st = apply(st, { type: 'SKIP_START_EXTRA_DRAW' });
    const c = Object.values(CARDS).find(x => x.ip === 'BLC' && x.color === 'Purple' && x.type === 'Character')!;
    const restedUnit = makeFieldUnit({ uid: 'u1', cardId: c.id, owner: 0 }, true, 1);
    st.players[0].frontLine[0] = restedUnit;
    const before = evaluateState(st, 0);
    st.players[0].frontLine[0]!.tempBpTurn = 3000;
    const after = evaluateState(st, 0);
    expect(after).toBe(before);
  });

  it('Hard AI blocks lethal unblocked attacks with an active Front Line blocker', () => {
    let st = createGame({ seed: 77, deck0Id: 'opm-yellow-saitama', deck1Id: 'opm-red-garou', firstSeat: 0, skipCoinFlip: true, skipMulligan: true });
    st = apply(st, { type: 'SKIP_START_EXTRA_DRAW' });
    st.turn = 3;
    st.phase = 'attack';
    const atk = Object.values(CARDS).find(c => c.ip === 'OPM' && c.color === 'Yellow' && c.bp >= 4000)!;
    const blk = Object.values(CARDS).find(c => c.ip === 'OPM' && c.color === 'Red' && c.type === 'Character' && !c.keywords.cannotBlock)!;
    st.players[0].frontLine[0] = makeFieldUnit({ uid: 'atk1', cardId: atk.id, owner: 0 }, false, 1);
    st.players[1].frontLine[0] = makeFieldUnit({ uid: 'blk1', cardId: blk.id, owner: 1 }, false, 1);
    st.players[1].life = st.players[1].life.slice(0, 1); // 1 Life left!

    const afterAtk = apply(st, { type: 'DECLARE_ATTACK', attackerUid: 'atk1' });
    expect(afterAtk.phase).toBe('battle_block');
    const blockAct = chooseAiAction(afterAtk, 1, 'hard');
    expect(blockAct).toEqual({ type: 'DECLARE_BLOCK', blockerUid: 'blk1' });
  });

  it('Hard AI prioritizes Raiding an Ace over playing it vanilla', () => {
    let st = createGame({ seed: 12, deck0Id: 'blc-purple-ichigo', deck1Id: 'blc-yellow-yhwach', firstSeat: 0, skipCoinFlip: true, skipMulligan: true });
    st = apply(st, { type: 'SKIP_START_EXTRA_DRAW' });
    st.turn = 5;
    st.players[0].apTotal = 3;
    st.players[0].apActive = 3;
    st.players[0].tempEnergyBonus = 6;
    const baseIchigo = Object.values(CARDS).find(c => c.ip === 'BLC' && c.color === 'Purple' && c.name === 'Ichigo Kurosaki' && !c.keywords.raidTarget)!;
    st.players[0].energyLine[0] = makeFieldUnit({ uid: 'base_i', cardId: baseIchigo.id, owner: 0 }, false, 1);
    st.players[0].hand = [{ uid: 'raid_i', cardId: 'UE01BT/BLC-1-041', owner: 0 }];

    const act = chooseAiAction(st, 0, 'hard');
    expect(act.type).toBe('RAID_CHAR');
  });
});
