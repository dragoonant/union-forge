import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import {
  apply,
  countAllCardsForSeat,
  createGame,
  getEffectiveBp,
  getGeneratedEnergy,
  legalActions,
  makeFieldUnit,
  makeTrace,
  previewUnitCombat,
  replayTrace,
  view,
} from '../src/engine';
import type { GameState } from '../src/engine';

function startReadyGame(deck0Id = 'jjk-blue-sukuna', deck1Id = 'jjk-yellow-gojo', seed = 42): GameState {
  let st = createGame({ seed, deck0Id, deck1Id, firstSeat: 0 });
  st = apply(st, { type: 'COIN_CHOICE', seat: 0, goFirst: true });
  st = apply(st, { type: 'MULLIGAN', seat: 0, redraw: false });
  st = apply(st, { type: 'MULLIGAN', seat: 1, redraw: false });
  return st;
}

describe('Official Union Arena Rules Engine', () => {
  it('Rule 45: Coin Flip hides BOTH hands until winner chooses Go First / Go Second', () => {
    const st = createGame({ seed: 101, deck0Id: 'jjk-blue-sukuna', deck1Id: 'jjk-yellow-gojo', firstSeat: 0 });
    expect(st.phase).toBe('coin_flip');
    const v0 = view(st, 0);
    const v1 = view(st, 1);
    expect(v0.players[0].hand.every(c => c.cardId === 'HIDDEN')).toBe(true);
    expect(v1.players[1].hand.every(c => c.cardId === 'HIDDEN')).toBe(true);

    const afterCoin = apply(st, { type: 'COIN_CHOICE', seat: 0, goFirst: false });
    expect(afterCoin.phase).toBe('mulligan');
    expect(afterCoin.firstSeat).toBe(1);
    const v0After = view(afterCoin, 0);
    expect(v0After.players[0].hand.every(c => c.cardId !== 'HIDDEN')).toBe(true);
    expect(v0After.players[1].hand.every(c => c.cardId === 'HIDDEN')).toBe(true);
  });

  it('Turn 1 AP ramp, P1 no standard draw, P1 Extra Draw allowed, P1 cannot attack T1, P2 gets 2 AP and draws', () => {
    let st = startReadyGame();
    // P1 Turn 1: 1 AP, 7 cards in hand (no standard draw), 7 Life
    expect(st.turn).toBe(1);
    expect(st.activeSeat).toBe(0);
    expect(st.players[0].apTotal).toBe(1);
    expect(st.players[0].apActive).toBe(1);
    expect(st.players[0].hand.length).toBe(7);
    expect(st.players[0].life.length).toBe(7);

    // P1 CAN Extra Draw on Turn 1
    expect(legalActions(st).some(a => a.type === 'EXTRA_DRAW')).toBe(true);
    st = apply(st, { type: 'EXTRA_DRAW' });
    expect(st.players[0].hand.length).toBe(8);
    expect(st.players[0].apActive).toBe(0);
    expect(st.phase).toBe('main');

    // Even if P1 has an active unit on Front Line on Turn 1, P1 CANNOT enter attack
    const charCard = Object.values(CARDS).find(c => c.ip === 'JJK' && c.color === 'Blue' && c.type === 'Character' && c.reqEnergy === 0)!;
    st.players[0].frontLine[0] = makeFieldUnit({ uid: 'test_u1', cardId: charCard.id, owner: 0 }, false, 1);
    expect(legalActions(st).some(a => a.type === 'ENTER_ATTACK')).toBe(false);

    // End Turn -> P2 Turn 1: 2 AP, draws 1 (8 cards in hand)
    st = apply(st, { type: 'END_TURN' });
    expect(st.turn).toBe(2);
    expect(st.activeSeat).toBe(1);
    expect(st.players[1].apTotal).toBe(2);
    expect(st.players[1].apActive).toBe(2);
    expect(st.players[1].hand.length).toBe(8);
  });

  it('Energy Line generates non-consuming colored energy & Movement Phase advances Energy -> Front and Step retreats', () => {
    let st = startReadyGame('htr-green-gon', 'htr-purple-hisoka', 77);
    st = apply(st, { type: 'SKIP_START_EXTRA_DRAW' });

    const stepCard = Object.values(CARDS).find(c => c.keywords.step && c.type === 'Character')!;
    const genCard = Object.values(CARDS).find(c => c.color === 'Green' && c.genEnergy >= 2 && c.type === 'Character')!;

    st.players[0].energyLine[0] = makeFieldUnit({ uid: 'e_gen', cardId: genCard.id, owner: 0 }, false, 1);
    st.players[0].frontLine[0] = makeFieldUnit({ uid: 'f_step', cardId: stepCard.id, owner: 0 }, false, 1);
    expect(getGeneratedEnergy(st, 0).Green).toBeGreaterThanOrEqual(2);

    // Advance to P1 Turn 2 movement
    st.phase = 'movement';
    const acts = legalActions(st);
    expect(acts.some(a => a.type === 'MOVE_TO_FRONT' && a.cardUid === 'e_gen')).toBe(true);
    expect(acts.some(a => a.type === 'STEP_TO_ENERGY' && a.cardUid === 'f_step')).toBe(true);

    st = apply(st, { type: 'MOVE_TO_FRONT', cardUid: 'e_gen', frontSlot: 1 });
    expect(st.players[0].frontLine[1]?.uid).toBe('e_gen');
    expect(st.players[0].energyLine[0]).toBeNull();

    st = apply(st, { type: 'STEP_TO_ENERGY', cardUid: 'f_step', energySlot: 0 });
    expect(st.players[0].energyLine[0]?.uid).toBe('f_step');
    expect(st.players[0].frontLine[0]).toBeNull();
  });

  it('Raid stacks onto base Character, enters Active ready to attack, and conserves all 50 cards when sidelined', () => {
    let st = startReadyGame('blc-purple-ichigo', 'blc-yellow-yhwach', 19);
    st = apply(st, { type: 'SKIP_START_EXTRA_DRAW' });
    st.turn = 3; // Turn 3 so P1 can attack
    st.players[0].apTotal = 3;
    st.players[0].apActive = 3;

    const raidIchigo = CARDS['UE01BT/BLC-1-041']; // 5E 4000BP Raid onto Ichigo Kurosaki
    expect(raidIchigo.keywords.raidTarget).toBe('Ichigo Kurosaki');

    // Find a base Ichigo and the Raid Ichigo inside seat 0's real 50 cards
    const p0 = st.players[0];
    const pullCard = (pred: (cardId: string) => boolean) => {
      for (const zone of [p0.hand, p0.deck, p0.life]) {
        const idx = zone.findIndex(c => pred(c.cardId));
        if (idx !== -1) return zone.splice(idx, 1)[0];
      }
      throw new Error('Card not found');
    };

    const baseInst = pullCard(id => id !== raidIchigo.id && CARDS[id].name.includes('Ichigo Kurosaki') && !CARDS[id].keywords.raidTarget);
    const raidInst = pullCard(id => id === raidIchigo.id);
    // Put base Ichigo RESTING on Energy Line and enough energy to meet 5E
    p0.energyLine[0] = makeFieldUnit(baseInst, true, 1);
    p0.tempEnergyBonus = 5;
    p0.hand.push(raidInst);
    expect(countAllCardsForSeat(st, 0)).toBe(50);

    const raidActs = legalActions(st).filter(a => a.type === 'RAID_CHAR' && a.cardUid === raidInst.uid);
    expect(raidActs.length).toBeGreaterThan(0);

    st = apply(st, raidActs[0]);
    expect(countAllCardsForSeat(st, 0)).toBe(50);
    const raided = st.players[0].frontLine[0]!;
    expect(raided).not.toBeNull();
    expect(raided.cardId).toBe(raidIchigo.id);
    expect(raided.isRaided).toBe(true);
    expect(raided.rested).toBe(false); // Enters Active!
    expect(raided.underCards.length).toBe(1);
    expect(raided.underCards[0].cardId).toBe(baseInst.cardId);

    // Can immediately enter Attack Phase and declare attack!
    if (st.pending) {
      st = apply(st, { type: 'SELECT_OPTION', optionIds: [] });
    }
    st = apply(st, { type: 'ENTER_ATTACK' });
    expect(legalActions(st).some(a => a.type === 'DECLARE_ATTACK' && a.attackerUid === raided.uid)).toBe(true);
  });

  it('BP Battle: higher-BP Blocker stops attack WITHOUT sidelining attacker; Impact & Nullify Impact & Double Block & Damage 2 work 1:1', () => {
    let st = startReadyGame('aot-red-eren', 'aot-green-warriors', 55);
    st = apply(st, { type: 'SKIP_START_EXTRA_DRAW' });
    st.turn = 3;
    st.phase = 'attack';

    const impactCard = Object.values(CARDS).find(c => (c.keywords.impact ?? 0) >= 1 && c.bp >= 4000)!;
    const lowAtk = Object.values(CARDS).find(c => c.type === 'Character' && c.bp <= 2000)!;
    const bigBlocker = Object.values(CARDS).find(c => c.type === 'Character' && c.bp >= 4000 && !c.keywords.cannotBlock)!;
    const nullifyBlocker = Object.values(CARDS).find(c => c.keywords.nullifyImpact && c.bp <= 3000)!;
    const doubleBlocker = Object.values(CARDS).find(c => c.keywords.doubleBlock && c.bp >= 3500)!;
    const dmg2Card = Object.values(CARDS).find(c => (c.keywords.damage ?? 1) >= 2)!;

    // 1. Low attacker vs High blocker -> Attacker survives!
    st.players[0].frontLine[0] = makeFieldUnit({ uid: 'u_low', cardId: lowAtk.id, owner: 0 }, false, 1);
    st.players[1].frontLine[0] = makeFieldUnit({ uid: 'u_big', cardId: bigBlocker.id, owner: 1 }, false, 1);
    const prev = previewUnitCombat(st, 'u_low', 'u_big');
    expect(prev.attackerWins).toBe(false);
    expect(prev.attackerDestroyed).toBe(false);
    expect(prev.defenderDestroyed).toBe(false);

    let s1 = apply(st, { type: 'DECLARE_ATTACK', attackerUid: 'u_low' });
    s1 = apply(s1, { type: 'DECLARE_BLOCK', blockerUid: 'u_big' });
    expect(s1.players[0].frontLine[0]?.uid).toBe('u_low'); // Attacker NOT sidelined!
    expect(s1.players[1].frontLine[0]?.uid).toBe('u_big');

    // 2. Impact vs Nullify Impact -> Impact damage negated!
    const s2Base = structuredClone(st);
    s2Base.players[0].frontLine[0] = makeFieldUnit({ uid: 'u_imp', cardId: impactCard.id, owner: 0 }, false, 1);
    s2Base.players[1].frontLine[0] = makeFieldUnit({ uid: 'u_null', cardId: nullifyBlocker.id, owner: 1 }, false, 1);
    const lifeBefore = s2Base.players[1].life.length;
    let s2 = apply(s2Base, { type: 'DECLARE_ATTACK', attackerUid: 'u_imp' });
    if (s2.pending) s2 = apply(s2, { type: 'SELECT_OPTION', optionIds: [] });
    s2 = apply(s2, { type: 'DECLARE_BLOCK', blockerUid: 'u_null' });
    expect(s2.players[1].frontLine[0]).toBeNull(); // Blocker sidelined
    expect(s2.players[1].life.length).toBe(lifeBefore); // Nullify Impact prevented Impact damage!

    // 3. Double Block -> stands back up after winning first block!
    const s3Base = structuredClone(st);
    s3Base.players[0].frontLine[0] = makeFieldUnit({ uid: 'u_low2', cardId: lowAtk.id, owner: 0 }, false, 1);
    s3Base.players[1].frontLine[0] = makeFieldUnit({ uid: 'u_db', cardId: doubleBlocker.id, owner: 1 }, false, 1);
    let s3 = apply(s3Base, { type: 'DECLARE_ATTACK', attackerUid: 'u_low2' });
    s3 = apply(s3, { type: 'DECLARE_BLOCK', blockerUid: 'u_db' });
    expect(s3.players[1].frontLine[0]?.rested).toBe(false); // Readied via Double Block!

    // 4. Damage 2 unblocked -> deals 2 Life damage!
    const s4Base = structuredClone(st);
    s4Base.players[0].frontLine[0] = makeFieldUnit({ uid: 'u_d2', cardId: dmg2Card.id, owner: 0 }, false, 1);
    s4Base.players[1].frontLine[0] = null;
    // Set top 2 life cards to triggerless cards so triggers don't add cards back
    const noTrig = Object.values(CARDS).find(c => c.trigger === 'None')!;
    s4Base.players[1].life[0] = { uid: 'l0', cardId: noTrig.id, owner: 1 };
    s4Base.players[1].life[1] = { uid: 'l1', cardId: noTrig.id, owner: 1 };
    const s4 = apply(s4Base, { type: 'DECLARE_ATTACK', attackerUid: 'u_d2' });
    expect(s4.players[1].life.length).toBe(lifeBefore - 2);
  });

  it('Final Trigger at 0 Life saves the defending player by placing top deck card into Life Area', () => {
    let st = startReadyGame('blc-purple-ichigo', 'blc-yellow-yhwach', 12);
    st = apply(st, { type: 'SKIP_START_EXTRA_DRAW' });
    st.turn = 3;
    st.phase = 'attack';
    const atk = Object.values(CARDS).find(c => c.type === 'Character' && c.bp >= 3000 && !c.keywords.damage)!;
    const finalCard = Object.values(CARDS).find(c => c.trigger === 'Final')!;
    st.players[0].frontLine[0] = makeFieldUnit({ uid: 'u_fin_atk', cardId: atk.id, owner: 0 }, false, 1);
    st.players[1].frontLine[0] = null;
    st.players[1].life = [{ uid: 'last_life', cardId: finalCard.id, owner: 1 }];

    const after = apply(st, { type: 'DECLARE_ATTACK', attackerUid: 'u_fin_atk' });
    expect(after.winner).toBeNull(); // Saved by Final Trigger!
    expect(after.players[1].life.length).toBe(1);
  });

  it('End Phase Hand Limit forces discard down to 8 cards and Replay Trace is 100% deterministic', () => {
    let st = startReadyGame('sao-blue-kirito', 'sao-yellow-alice', 303);
    st = apply(st, { type: 'SKIP_START_EXTRA_DRAW' });
    // Give seat 0 10 cards in hand
    while (st.players[0].hand.length < 10) {
      st.players[0].hand.push(st.players[0].deck.shift()!);
    }
    st = apply(st, { type: 'END_TURN' });
    expect(st.pending?.kind).toBe('hand_limit');
    expect(st.pending?.min).toBe(2);
    const acts = legalActions(st);
    st = apply(st, acts[0]);
    expect(st.players[0].hand.length).toBe(8);
    expect(st.activeSeat).toBe(1);

    // Deterministic trace replay on a fresh unmutated game
    let g = createGame({ seed: 777, deck0Id: 'opm-yellow-saitama', deck1Id: 'opm-red-garou' });
    for (let i = 0; i < 12 && g.winner === null; i++) {
      g = apply(g, legalActions(g)[0]);
    }
    const replayed = replayTrace(makeTrace(g));
    expect(replayed.turn).toBe(g.turn);
    expect(replayed.phase).toBe(g.phase);
    expect(replayed.log.length).toBe(g.log.length);
    expect(getEffectiveBp(replayed, makeFieldUnit({ uid: 'x', cardId: 'UE06BT/OPM-1-018', owner: 0 }, false, 1))).toBe(10000);
  });
});
