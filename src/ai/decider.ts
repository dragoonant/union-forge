import { CARDS } from '../data/cards';
import {
  apply,
  canAttack,
  canBlock,
  findUnitLocation,
  getEffectiveBp,
  getEffectiveDamage,
  getEffectiveImpact,
  getTotalEnergyForColor,
  hasDoubleBlock,
  hasNullifyImpact,
  hasSnipe,
  legalActions,
  otherSeat,
  previewUnitCombat,
  view,
} from '../engine';
import type { Action, FieldUnit, GameState, LineType, Seat } from '../engine';

export type AiDifficulty = 'easy' | 'normal' | 'hard';

/**
 * Splits permanent BP vs usable ephemeral BP (gotchas.md gundam-forge & rift-forge):
 * Never score temporary turn-scoped BP buffs on rested units that cannot attack or fight this turn!
 */
function splitUnitBp(state: GameState, unit: FieldUnit, line: LineType): { perm: number; usableTemp: number } {
  const def = CARDS[unit.cardId];
  if (!def) return { perm: 0, usableTemp: 0 };
  const perm = def.bp + (def.keywords.bpBonusOnFront && line === 'front' ? def.keywords.bpBonusOnFront : 0);
  const inBattle =
    state.battle &&
    (state.battle.attackerUid === unit.uid ||
      state.battle.blockerUid === unit.uid ||
      state.battle.snipeTargetUid === unit.uid);
  const canStillAct = unit.owner === state.activeSeat && line === 'front' && !unit.rested && !(state.turn === 1 && unit.owner === state.firstSeat);
  const usableTemp = inBattle || canStillAct ? unit.tempBpTurn + unit.tempBpBattle : 0;
  return { perm, usableTemp };
}

function lifeScore(lifeCount: number): number {
  // Progressive curve: early life is worth ~180, critical low life (1-2) is worth much more!
  let total = 0;
  for (let i = 1; i <= lifeCount; i++) {
    if (i === 1) total += 420;
    else if (i === 2) total += 310;
    else if (i === 3) total += 240;
    else total += 175;
  }
  return total;
}

export function evaluateState(state: GameState, seat: Seat): number {
  if (state.winner !== null) {
    return state.winner === seat ? 100_000 - state.turn * 10 : -100_000 + state.turn * 10;
  }

  const me = state.players[seat];
  const opp = state.players[otherSeat(seat)];
  let score = 0;

  // 1. Life Area differential (progressive urgency)
  score += lifeScore(me.life.length) - lifeScore(opp.life.length);

  // 2. Energy Line ramp value (weighted by highest needed energy in hand)
  const myEnergy = getTotalEnergyForColor(state, seat, me.color);
  const oppEnergy = getTotalEnergyForColor(state, otherSeat(seat), opp.color);
  let maxHandReq = 4;
  for (const c of me.hand) {
    const d = CARDS[c.cardId];
    if (d && d.reqEnergy > maxHandReq && d.reqEnergy <= 7) maxHandReq = d.reqEnergy;
  }
  // Diminishing returns after meeting hand requirements, huge bonus up to 4-5 Energy
  score += Math.min(myEnergy, maxHandReq) * 72 + Math.max(0, myEnergy - maxHandReq) * 14;
  score -= Math.min(oppEnergy, 5) * 60;

  // 3. Hand advantage (capped at 8 hand limit; avoiding deck-out)
  score += Math.min(me.hand.length, 8) * 34 - Math.min(opp.hand.length, 8) * 30;
  if (me.deck.length <= 5) score -= (6 - me.deck.length) * 65;

  // 4. Front Line & Energy Line units (board control, BP breakpoints, keywords, active blockers)
  const evalPlayerBoard = (p: typeof me, isMe: boolean): number => {
    let bScore = 0;
    let myFrontActiveCount = 0;

    for (let s = 0; s < 4; s++) {
      const fu = p.frontLine[s];
      if (fu) {
        const def = CARDS[fu.cardId];
        if (def) {
          const { perm, usableTemp } = splitUnitBp(state, fu, 'front');
          const effBp = perm + usableTemp;
          // 4000+ BP wall bonus in Union Arena
          const wallBonus = effBp >= 5000 ? 95 : effBp >= 4000 ? 60 : effBp >= 3000 ? 25 : 0;
          bScore += 75 + effBp * 0.055 + wallBonus;
          if (fu.isRaided) bScore += 30;
          if (getEffectiveImpact(fu) > 0) bScore += getEffectiveImpact(fu) * 58;
          if (getEffectiveDamage(fu) >= 2) bScore += 62;
          if (hasSnipe(fu)) bScore += 45;
          if (hasDoubleBlock(fu)) bScore += 42;
          if (hasNullifyImpact(fu)) bScore += 28;
          if (!fu.rested) {
            myFrontActiveCount += 1;
            bScore += 24; // Ready to attack or block
          }
          if (fu.frozenNextActive) bScore -= 38;
        }
      }

      const eu = p.energyLine[s];
      if (eu) {
        const def = CARDS[eu.cardId];
        if (def) {
          bScore += 45 + def.genEnergy * 48 + def.bp * 0.015;
          if (def.type === 'Site') bScore += 28;
        }
      }
    }

    // Defensive blocker presence when low on Life
    if (p.life.length <= 3 && myFrontActiveCount > 0) {
      bScore += Math.min(myFrontActiveCount, 2) * (isMe ? 32 : 28);
    }
    return bScore;
  };

  score += evalPlayerBoard(me, true) - evalPlayerBoard(opp, false);

  // 5. Remaining AP during active Main Phase
  if (state.activeSeat === seat && state.phase === 'main') {
    score += me.apActive * 18;
  }

  return score;
}

/**
 * Coin Flip AI choice (Rule 45): Go Second in Union Arena gives 2 AP + draw + Turn 1 attack,
 * which is strongly favored for aggressive / midrange decks unless deck wants Turn 2 2-Energy ramp.
 */
function chooseCoinFlip(state: GameState, seat: Seat): boolean {
  const ip = state.players[seat].ip;
  // Slightly prefer going second for tempo (2 AP T1 + draw + attack), vary by seed for natural diversity
  if (ip === 'CGH' || ip === 'AOT') return (state.seed % 3) === 0;
  return (state.seed % 4) === 0;
}

function shouldMulligan(state: GameState, seat: Seat): boolean {
  const hand = state.players[seat].hand;
  let zeroCount = 0;
  let lowCount = 0;
  for (const c of hand) {
    const d = CARDS[c.cardId];
    if (!d) continue;
    if (d.type === 'Character' && d.reqEnergy === 0) zeroCount++;
    if (d.type === 'Character' && d.reqEnergy <= 1) lowCount++;
  }
  // In Union Arena, opening with ZERO 0-energy characters is an instant brick!
  if (zeroCount === 0) return true;
  if (zeroCount === 1 && lowCount <= 1) return true;
  return false;
}

function actionPrior(state: GameState, seat: Seat, action: Action): number {
  const me = state.players[seat];
  const opp = state.players[otherSeat(seat)];
  const myEnergy = getTotalEnergyForColor(state, seat, me.color);

  switch (action.type) {
    case 'RAID_CHAR': {
      // Raiding gives Active immediate Front Line threat — huge tempo!
      const inst = me.hand.find(c => c.uid === action.cardUid);
      const def = inst ? CARDS[inst.cardId] : null;
      return 120 + (def ? def.bp * 0.015 : 0) + (action.frontSlot !== undefined ? 40 : 0);
    }

    case 'PLAY_CHAR': {
      const inst = me.hand.find(c => c.uid === action.cardUid);
      const def = inst ? CARDS[inst.cardId] : null;
      if (!def) return 0;
      let p = 35;
      // Early ramp discipline: fill Energy Line first until >= 4 Energy!
      if (action.line === 'energy') {
        if (myEnergy < 4) p += 70 + def.genEnergy * 35;
        else if (myEnergy < 6 && def.genEnergy >= 2) p += 55;
        else p -= 15;
        // Prefer putting lower-BP / high-gen characters on Energy Line
        if (def.bp <= 2500) p += 20;
        if (def.bp >= 4000 && myEnergy >= 4) p -= 45;
      } else {
        // Front Line play
        if (myEnergy < 2 && me.energyLine.filter(Boolean).length < 2) p -= 60;
        if (def.bp >= 3500) p += 55;
        if (def.keywords.activeEntry) p += 45;
      }
      // Don't waste a Raid character by playing it vanilla if a base is already in hand or on board!
      if (def.keywords.raidTarget) p -= 35;
      // Penalize unnecessary replacement unless upgrading BP/gen significantly
      if (action.replaceUid) {
        const oldLoc = findUnitLocation(state, action.replaceUid);
        const oldDef = oldLoc ? CARDS[oldLoc.unit.cardId] : null;
        if (oldDef) {
          if (action.line === 'energy' && def.genEnergy <= oldDef.genEnergy) p -= 140;
          if (action.line === 'front' && def.bp <= oldDef.bp + 500) p -= 140;
        }
      }
      return p;
    }

    case 'PLAY_SITE': {
      const inst = me.hand.find(c => c.uid === action.cardUid);
      const def = inst ? CARDS[inst.cardId] : null;
      let p = 65 + (def ? def.genEnergy * 30 : 0);
      if (action.replaceUid) p -= 90;
      return p;
    }

    case 'PLAY_EVENT': {
      const inst = me.hand.find(c => c.uid === action.cardUid);
      const def = inst ? CARDS[inst.cardId] : null;
      if (!def) return 0;
      // Final Event (stand 2 AP): only great when we have <=1 AP left after playing and cards to play!
      const isFinalStand = def.abilities.some(a => a.ops.some(o => o.op === 'stand_ap'));
      if (isFinalStand) {
        if (me.apActive === me.apTotal && me.apTotal >= 3) return -160; // Don't waste +2 AP at full AP!
        if (me.hand.length >= 2) return 110;
        return -40;
      }
      // Removal events: great when opponent has Front Line targets!
      const oppFrontCount = opp.frontLine.filter(Boolean).length;
      if (oppFrontCount > 0) return 85;
      return -120; // Don't fire removal into an empty Front Line!
    }

    case 'MOVE_TO_FRONT': {
      const loc = findUnitLocation(state, action.cardUid);
      if (!loc) return 0;
      const def = CARDS[loc.unit.cardId];
      if (!def) return 0;
      const energyAfter = myEnergy - def.genEnergy;
      // Check if hand needs current energy
      const handNeedsCurrent = me.hand.some(c => {
        const d = CARDS[c.cardId];
        return d && d.reqEnergy > energyAfter && d.reqEnergy <= myEnergy;
      });
      if (energyAfter < 2 && state.turn <= 4) return -120;
      if (handNeedsCurrent && state.turn <= 6) return -55;
      if (def.bp >= 3000) return 85;
      if (def.bp >= 2000 && opp.frontLine.filter(Boolean).length === 0) return 55;
      return -10;
    }

    case 'STEP_TO_ENERGY': {
      const loc = findUnitLocation(state, action.cardUid);
      if (!loc) return 0;
      const def = CARDS[loc.unit.cardId];
      if (!def) return 0;
      // Step back to Energy Line if we need energy and unit has low BP
      if (myEnergy < 4 && def.bp <= 2500) return 50;
      return -25;
    }

    case 'EXTRA_DRAW': {
      // Extra Draw costs 1 AP: good when hand is low or T1 P1 with no 0E play
      const hasZeroPlay = me.hand.some(c => {
        const d = CARDS[c.cardId];
        return d && d.reqEnergy === 0 && d.apCost <= me.apActive;
      });
      if (!hasZeroPlay && me.apTotal === 1) return 90;
      if (me.hand.length <= 2 && me.apTotal >= 3 && me.deck.length >= 12) return 55;
      return -45;
    }

    case 'SKIP_START_EXTRA_DRAW':
      return 10;

    case 'ENTER_ATTACK':
      return 45;

    case 'DECLARE_ATTACK': {
      const loc = findUnitLocation(state, action.attackerUid);
      if (!loc) return 0;
      const atkBp = getEffectiveBp(state, loc.unit, 'front');
      if (action.snipeTargetUid) {
        const prev = previewUnitCombat(state, action.attackerUid, action.snipeTargetUid);
        if (prev.defenderDestroyed) return 150 + prev.defenderBp * 0.02 + prev.impactDamage * 80;
        return -150;
      }
      // Check if attacking is profitable (in Union Arena attackers are NEVER sidelined on block!)
      // Only downside is resting a needed blocker when facing crack-back lethal!
      const oppActiveBlockers = opp.frontLine.filter(u => u && canBlock(u));
      const highestOppBlocker = oppActiveBlockers.reduce((m, u) => Math.max(m, getEffectiveBp(state, u!, 'front')), 0);
      if (oppActiveBlockers.length === 0) return 140 + getEffectiveDamage(loc.unit) * 50;
      if (atkBp >= highestOppBlocker) return 120 + getEffectiveImpact(loc.unit) * 60;
      // Even if opp has a bigger blocker, forcing them to rest it opens the door for other attackers!
      const otherReadyAttackers = me.frontLine.filter(u => u && u.uid !== loc.unit.uid && canAttack(state, seat, u, 'front')).length;
      if (otherReadyAttackers > 0) return 75;
      // If low life and opp has big front line, consider holding blocker
      if (me.life.length <= 2 && opp.frontLine.filter(Boolean).length >= 2) return -20;
      return 40;
    }

    case 'END_MOVEMENT':
      return 5;

    case 'END_TURN':
      return -5; // Fallback, never beat positive plays!

    default:
      return 0;
  }
}

function dedupeSymmetricActions(actions: Action[]): Action[] {
  // Collapse identical slot placements (e.g. PLAY_CHAR to open slot 0 vs 1 vs 2 vs 3) so search evaluates distinct plays!
  const seen = new Set<string>();
  const out: Action[] = [];
  for (const a of actions) {
    let key: string;
    if (a.type === 'PLAY_CHAR' && !a.replaceUid) {
      key = `PLAY_CHAR:${a.cardUid}:${a.line}`;
    } else if (a.type === 'PLAY_SITE' && !a.replaceUid) {
      key = `PLAY_SITE:${a.cardUid}`;
    } else if (a.type === 'MOVE_TO_FRONT') {
      key = `MOVE:${a.cardUid}`;
    } else if (a.type === 'STEP_TO_ENERGY') {
      key = `STEP:${a.cardUid}`;
    } else {
      key = JSON.stringify(a);
    }
    if (!seen.has(key)) {
      seen.add(key);
      out.push(a);
    }
  }
  return out;
}

function scoreBlockingAction(state: GameState, defSeat: Seat, action: Action): number {
  if (action.type !== 'DECLARE_BLOCK' || !state.battle) return 0;
  const defPlayer = state.players[defSeat];
  const atkLoc = findUnitLocation(state, state.battle.attackerUid);
  if (!atkLoc) return 0;

  if (action.blockerUid === null) {
    const dmg = getEffectiveDamage(atkLoc.unit);
    // Taking lethal is catastrophic!
    if (defPlayer.life.length <= dmg) return -50_000;
    // Taking Damage 2 is very painful
    return -dmg * (defPlayer.life.length <= 3 ? 280 : 170);
  }

  const prev = previewUnitCombat(state, state.battle.attackerUid, action.blockerUid);
  const bLoc = findUnitLocation(state, action.blockerUid)!;
  const bDef = CARDS[bLoc.unit.cardId];

  // If blocker WINS (defender survives, attacker stopped!) — huge win!
  if (!prev.defenderDestroyed) {
    let sc = 420;
    if (hasDoubleBlock(bLoc.unit) && bLoc.unit.blockedCountThisTurn === 0) sc += 120;
    // Prefer blocking with the smallest blocker that still wins!
    sc -= prev.defenderBp * 0.01;
    return sc;
  }

  // Blocker will be sidelined: compare saving Life vs losing blocker + Impact damage
  const wouldBeLethal = defPlayer.life.length <= prev.unblockedDamage;
  const impactLethal = prev.impactDamage >= defPlayer.life.length;
  if (wouldBeLethal && !impactLethal) return 5000 - (bDef?.bp ?? 0) * 0.05;
  if (impactLethal) return -40_000;

  let sc = (prev.unblockedDamage - prev.impactDamage) * (defPlayer.life.length <= 3 ? 260 : 155);
  if (prev.impactNullified) sc += 140;
  // Cost of losing this blocker
  sc -= 95 + (bDef?.bp ?? 0) * 0.045 + (bLoc.unit.isRaided ? 60 : 0);
  return sc;
}

export function chooseAiAction(
  rawState: GameState,
  seat: Seat,
  difficulty: AiDifficulty,
  rngSeed?: number,
): Action {
  // Always work strictly on hidden-info view(state, seat)
  const v = view(rawState, seat);
  const allActions = legalActions(v);
  if (allActions.length === 0) {
    throw new Error(`AI has no legal actions in phase=${v.phase}`);
  }
  if (allActions.length === 1) return allActions[0];

  if (v.phase === 'coin_flip') {
    const goFirst = chooseCoinFlip(v, seat);
    return allActions.find(a => a.type === 'COIN_CHOICE' && a.goFirst === goFirst) ?? allActions[0];
  }

  if (v.phase === 'mulligan') {
    const redraw = shouldMulligan(v, seat);
    return allActions.find(a => a.type === 'MULLIGAN' && a.redraw === redraw) ?? allActions[0];
  }

  // Blocking decision: use exact combat preview!
  if (v.phase === 'battle_block') {
    const scored = allActions.map(a => ({ a, s: scoreBlockingAction(v, seat, a) }));
    scored.sort((x, y) => y.s - x.s);
    if (difficulty === 'easy' && scored.length > 1) {
      const h = ((rngSeed ?? (v.turn * 31 + v.log.length)) >>> 0) % 100;
      if (h < 35) return scored[Math.min(1, scored.length - 1)].a;
    }
    return scored[0].a;
  }

  // Pending choices (SELECT_OPTION): evaluate ALL options when <= 24 (card-games.md §4)!
  if (v.pending) {
    const cands = allActions.length <= 24 ? allActions : allActions.slice(0, 24);
    const scored = cands.map(a => {
      const after = apply(v, a);
      let s = evaluateState(after, seat);
      // Slight bonus for actually taking optional positive effects (buffs/removal/raid)
      if (a.type === 'SELECT_OPTION' && a.optionIds.length > 0 && v.pending?.kind !== 'choose_discard' && v.pending?.kind !== 'hand_limit') {
        s += 15;
      }
      return { a, s };
    });
    scored.sort((x, y) => y.s - x.s);
    if (difficulty === 'easy' && scored.length > 1) {
      const h = ((rngSeed ?? (v.turn * 17 + v.log.length)) >>> 0) % 100;
      if (h < 35) return scored[Math.min(1, scored.length - 1)].a;
    }
    return scored[0].a;
  }

  const cands = dedupeSymmetricActions(allActions);

  // Score each candidate
  const evaluated = cands.map(a => {
    const prior = actionPrior(v, seat, a);
    const after = apply(v, a);
    let val = evaluateState(after, seat) + prior;

    // Hard AI: exact turn-completion rollout (zero double priors!) + worst-case blocker lookahead on attacks!
    if (difficulty === 'hard' && prior > -100) {
      let sim = after;
      let ply = 0;
      while (sim.winner === null && ply < 5) {
        if (sim.phase === 'battle_block' && sim.battle && sim.battle.attackerSeat === seat) {
          // Simulate opponent taking their BEST block against our attack!
          const oppSeat = otherSeat(seat);
          const oppBlocks = legalActions(sim);
          if (oppBlocks.length === 0) break;
          let bestBlk = oppBlocks[0];
          let bestBlkScore = -Infinity;
          for (const b of oppBlocks) {
            const bs = scoreBlockingAction(sim, oppSeat, b);
            if (bs > bestBlkScore) {
              bestBlkScore = bs;
              bestBlk = b;
            }
          }
          sim = apply(sim, bestBlk);
          ply++;
          continue;
        }
        if (sim.activeSeat !== seat || sim.pending) break;
        const nextActs = dedupeSymmetricActions(legalActions(sim));
        if (nextActs.length === 0) break;
        // Pick best greedy follow-up by pure 1-ply evaluateState + light tiebreak
        let bestNext = nextActs[0];
        let bestNextScore = -Infinity;
        for (const na of nextActs) {
          const pNext = actionPrior(sim, seat, na);
          if (pNext <= -100) continue;
          const afterNa = apply(sim, na);
          const sc = evaluateState(afterNa, seat) + pNext * 0.35;
          if (sc > bestNextScore) {
            bestNextScore = sc;
            bestNext = na;
          }
        }
        if (bestNext.type === 'END_TURN') break;
        sim = apply(sim, bestNext);
        ply++;
      }
      // Compare pure end-of-sequence board state + tiny tiebreaker prior (never rescuing gated actions!)
      val = evaluateState(sim, seat) + prior * 0.15;
    }

    return { a, val };
  });

  evaluated.sort((x, y) => y.val - x.val);

  if (difficulty === 'easy' && evaluated.length > 1) {
    // Easy AI occasionally picks 2nd or 3rd option for approachable human play
    const h = ((rngSeed ?? (v.turn * 97 + v.log.length * 13)) >>> 0) % 100;
    if (h < 42) {
      return evaluated[Math.min(evaluated.length - 1, 1 + (h % 2))].a;
    }
  }

  return evaluated[0].a;
}
