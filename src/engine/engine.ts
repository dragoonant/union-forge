import { CARDS } from '../data/cards';
import { DECKS_BY_ID } from '../data/decks';
import { drainDamageQueue, resolveCurrentBattle, resumeTriggerChoice } from './combat';
import {
  addLog,
  drawOneCard,
  resumeAbilityChoice,
  runAbilityOps,
  sidelineUnit,
  triggerUnitAbilities,
} from './effects';
import {
  canAttack,
  canBlock,
  findUnitLocation,
  getEffectiveBp,
  getLegalRaidTargets,
  hasSnipe,
  hasStep,
  makeFieldUnit,
  makeFreshUid,
  meetsEnergyReq,
  otherSeat,
  refreshInstanceUid,
} from './query';
import { rngInt, rngShuffle } from './rng';
import type {
  Action,
  CardInstance,
  ChoiceOption,
  DeckDef,
  GameConfig,
  GameState,
  LineType,
  MatchTrace,
  PlayerState,
  Seat,
} from './types';

function cloneState(state: GameState): GameState {
  return structuredClone(state);
}

function buildPlayerDeck(
  deckDef: DeckDef,
  seat: Seat,
  nextUidRef: { v: number },
): CardInstance[] {
  const list: CardInstance[] = [];
  for (const entry of deckDef.cards) {
    for (let i = 0; i < entry.count; i++) {
      list.push({
        uid: `c${nextUidRef.v++}`,
        cardId: entry.cardId,
        owner: seat,
      });
    }
  }
  return list;
}

function makePlayerState(
  seat: Seat,
  deckDef: DeckDef,
  deckCards: CardInstance[],
): PlayerState {
  return {
    seat,
    deckId: deckDef.id,
    deckName: deckDef.name,
    ip: deckDef.ip,
    color: deckDef.color,
    deck: deckCards,
    hand: [],
    life: [],
    frontLine: [null, null, null, null],
    energyLine: [null, null, null, null],
    sideline: [],
    removal: [],
    apTotal: 0,
    apActive: 0,
    extraDrawUsedThisTurn: false,
    mulliganDone: false,
    mulliganed: false,
    tempEnergyBonus: 0,
    damageDealt: 0,
    unitsDefeated: 0,
    raidsPerformed: 0,
    triggersFired: 0,
  };
}

export function createGame(config: GameConfig): GameState {
  const deck0 = config.customDecks?.[config.deck0Id] ?? DECKS_BY_ID[config.deck0Id];
  const deck1 = config.customDecks?.[config.deck1Id] ?? DECKS_BY_ID[config.deck1Id];
  if (!deck0) throw new Error(`Unknown deck0Id: ${config.deck0Id}`);
  if (!deck1) throw new Error(`Unknown deck1Id: ${config.deck1Id}`);

  const uidRef = { v: 1 };
  let rngState = (config.seed | 0) || 1337;

  const sh0 = rngShuffle(rngState, buildPlayerDeck(deck0, 0, uidRef));
  rngState = sh0.nextState;
  const sh1 = rngShuffle(rngState, buildPlayerDeck(deck1, 1, uidRef));
  rngState = sh1.nextState;

  const coinR = rngInt(rngState, 2);
  rngState = coinR.nextState;
  const coinWinner: Seat = config.firstSeat !== undefined ? config.firstSeat : (coinR.value as Seat);

  const p0 = makePlayerState(0, deck0, sh0.items);
  const p1 = makePlayerState(1, deck1, sh1.items);

  // Deal starting 7 cards to each player (masked in view() during coin_flip per Rule 45!)
  for (let i = 0; i < 7; i++) {
    p0.hand.push(p0.deck.shift()!);
    p1.hand.push(p1.deck.shift()!);
  }

  const state: GameState = {
    version: 1,
    seed: config.seed,
    rngState,
    nextUid: uidRef.v,
    turn: 0,
    round: 0,
    firstSeat: coinWinner,
    coinWinner,
    activeSeat: coinWinner,
    phase: config.skipCoinFlip ? 'mulligan' : 'coin_flip',
    players: [p0, p1],
    battle: null,
    pending: null,
    damageQueue: null,
    winner: null,
    winReason: null,
    finishingCardId: null,
    log: [],
    actionHistory: [],
  };

  addLog(state, {
    type: 'game_start',
    seat: 0,
    detail: `${deck0.name} vs ${deck1.name}`,
    message: `Match started: ${deck0.name} vs ${deck1.name}.`,
  });

  if (config.skipCoinFlip && config.skipMulligan) {
    p0.mulliganDone = true;
    p1.mulliganDone = true;
    dealLifeAndStartTurn1(state);
  }

  return state;
}

function dealLifeAndStartTurn1(state: GameState): void {
  for (const seat of [0, 1] as Seat[]) {
    const p = state.players[seat];
    for (let i = 0; i < 7; i++) {
      const c = p.deck.shift();
      if (c) p.life.push(c);
    }
  }
  state.activeSeat = state.firstSeat;
  state.turn = 0;
  state.round = 0;
  beginTurn(state, state.firstSeat);
}

function beginTurn(state: GameState, seat: Seat): void {
  state.activeSeat = seat;
  state.turn += 1;
  state.round = Math.ceil(state.turn / 2);
  state.phase = 'start';
  const p = state.players[seat];
  p.extraDrawUsedThisTurn = false;
  p.tempEnergyBonus = 0;

  // 1. Active Step: ready all friendly field units unless frozen (which clears freeze instead!)
  for (const line of ['front', 'energy'] as LineType[]) {
    const arr = line === 'front' ? p.frontLine : p.energyLine;
    for (const u of arr) {
      if (!u) continue;
      if (u.frozenNextActive) {
        u.frozenNextActive = false;
      } else {
        u.rested = false;
      }
      u.blockedCountThisTurn = 0;
      u.attackedThisTurn = false;
      u.usedAbilitiesThisTurn = [];
      u.tempBpTurn = 0;
      u.tempBpBattle = 0;
      u.tempImpactTurn = 0;
      u.tempDamageTurn = 0;
      u.tempSnipeTurn = false;
      u.tempNullifyImpactTurn = false;
      u.tempDoubleBlockTurn = false;
      u.tempStepTurn = false;
      u.tempExtraEnergyTurn = 0;
      u.sidelineAtEndMain = false;
    }
  }

  // 2. Official Union Arena AP Ramp:
  //    P1: Turn 1 (turn=1) => 1 AP, Turn 2 (turn=3) => 2 AP, Turn 3+ (turn>=5) => 3 AP
  //    P2: Turn 1 (turn=2) => 2 AP, Turn 2 (turn=4) => 2 AP, Turn 3+ (turn>=6) => 3 AP
  const playerTurnNum = Math.ceil(state.turn / 2);
  if (seat === state.firstSeat) {
    p.apTotal = playerTurnNum === 1 ? 1 : playerTurnNum === 2 ? 2 : 3;
  } else {
    p.apTotal = playerTurnNum <= 2 ? 2 : 3;
  }
  p.apActive = p.apTotal;

  addLog(state, {
    type: 'turn_start',
    seat,
    value: p.apTotal,
    detail: `Turn ${state.turn} (${p.apTotal} AP)`,
    message: `Turn ${state.turn} — ${p.deckName}'s Start Phase (${p.apTotal} AP active).`,
  });

  // 3. Standard Start Phase Draw (skipped ONLY on Player 1's Turn 1!)
  if (!(state.turn === 1 && seat === state.firstSeat)) {
    drawOneCard(state, seat, 'Start Phase');
    if (state.winner !== null) return;
  }
}

function advanceToMovement(state: GameState): void {
  state.phase = 'movement';
  const p = state.players[state.activeSeat];
  // Check if any unit can legally move (Energy -> open Front, or Step Front -> open Energy)
  const canMoveUp =
    p.frontLine.some(s => s === null) &&
    p.energyLine.some(u => u && CARDS[u.cardId]?.type === 'Character' && !CARDS[u.cardId]?.keywords.cannotMoveFront);
  const canStepBack =
    p.energyLine.some(s => s === null) &&
    p.frontLine.some(u => u && hasStep(u));

  if (!canMoveUp && !canStepBack) {
    state.phase = 'main';
    addLog(state, {
      type: 'phase_change',
      seat: state.activeSeat,
      detail: 'Main Phase',
      message: `${p.deckName} entered Main Phase.`,
    });
  } else {
    addLog(state, {
      type: 'phase_change',
      seat: state.activeSeat,
      detail: 'Movement Phase',
      message: `${p.deckName} entered Movement Phase.`,
    });
  }
}

function cleanupEndMainPhase(state: GameState): void {
  const p = state.players[state.activeSeat];
  for (const line of ['front', 'energy'] as LineType[]) {
    const arr = line === 'front' ? p.frontLine : p.energyLine;
    for (let slot = 0; slot < 4; slot++) {
      const u = arr[slot];
      if (u && u.sidelineAtEndMain) {
        sidelineUnit(state, state.activeSeat, line, slot, 'End of Main Phase', state.activeSeat, u.cardId);
      }
    }
  }
}

function finishTurnOrHandLimit(state: GameState): void {
  cleanupEndMainPhase(state);
  const seat = state.activeSeat;
  const p = state.players[seat];
  state.phase = 'end';

  // Clear turn-scoped temporary effects on BOTH players
  for (const s of [0, 1] as Seat[]) {
    const pl = state.players[s];
    pl.tempEnergyBonus = 0;
    for (const line of ['front', 'energy'] as LineType[]) {
      const arr = line === 'front' ? pl.frontLine : pl.energyLine;
      for (const u of arr) {
        if (!u) continue;
        u.tempBpTurn = 0;
        u.tempBpBattle = 0;
        u.tempImpactTurn = 0;
        u.tempDamageTurn = 0;
        u.tempSnipeTurn = false;
        u.tempNullifyImpactTurn = false;
        u.tempDoubleBlockTurn = false;
        u.tempStepTurn = false;
        u.tempExtraEnergyTurn = 0;
        u.usedAbilitiesThisTurn = [];
      }
    }
  }

  // Official Union Arena End Phase Hand Limit: max 8 cards in hand!
  if (p.hand.length > 8) {
    const excess = p.hand.length - 8;
    const options: ChoiceOption[] = p.hand.map(c => ({
      id: c.uid,
      label: CARDS[c.cardId]?.name ?? c.cardId,
      cardId: c.cardId,
      seat,
      zone: 'hand',
    }));
    state.pending = {
      id: `p_${state.nextUid++}`,
      seat,
      kind: 'hand_limit',
      title: `End Phase Hand Limit — Discard ${excess}`,
      prompt: `You have ${p.hand.length} cards in hand (limit 8). Choose ${excess} card${excess > 1 ? 's' : ''} to send to your Sideline.`,
      min: excess,
      max: excess,
      options,
      continuation: { kind: 'hand_limit', data: {} },
    };
    return;
  }

  beginTurn(state, otherSeat(seat));
}

/**
 * Hidden-information view (`card-games.md` §3, `gotchas.md` poke-forge):
 * Masks opponent hand, deck, life, and opponent's private heldCards with `'HIDDEN'` and synthetic UIDs.
 * Also keeps BOTH starting hands face-down during `coin_flip` (Rule 45)!
 */
export function view(state: GameState, seat: Seat): GameState {
  const v = cloneState(state);
  const opp = otherSeat(seat);
  let hid = 1;
  const maskList = (list: CardInstance[], owner: Seat): CardInstance[] =>
    list.map(() => ({ uid: `h_${owner}_${hid++}`, cardId: 'HIDDEN', owner }));

  // During Coin Flip, keep BOTH starting hands face-down (Rule 45)!
  if (v.phase === 'coin_flip') {
    v.players[0].hand = maskList(v.players[0].hand, 0);
    v.players[1].hand = maskList(v.players[1].hand, 1);
  } else {
    v.players[opp].hand = maskList(v.players[opp].hand, opp);
  }

  // Always mask both decks and both life areas
  v.players[0].deck = maskList(v.players[0].deck, 0);
  v.players[1].deck = maskList(v.players[1].deck, 1);
  v.players[0].life = maskList(v.players[0].life, 0);
  v.players[1].life = maskList(v.players[1].life, 1);

  // Mask private pending options/heldCards if pending belongs to opponent
  if (v.pending && v.pending.seat !== seat) {
    if (v.pending.heldCards) {
      v.pending.heldCards = maskList(v.pending.heldCards, v.pending.seat);
    }
    if (v.pending.kind === 'look_top' || v.pending.kind === 'choose_discard' || v.pending.kind === 'hand_limit') {
      v.pending.options = v.pending.options.map((o, idx) => ({
        ...o,
        id: `h_opt_${idx}`,
        label: 'Hidden Card',
        cardId: 'HIDDEN',
      }));
    }
  }

  // Never leak raw rngState to AI/viewers
  v.rngState = 0;
  return v;
}

export function getDecisionSeat(state: GameState): Seat | null {
  if (state.winner !== null || state.phase === 'game_over') return null;
  if (state.pending) return state.pending.seat;
  if (state.phase === 'coin_flip') return state.coinWinner;
  if (state.phase === 'mulligan') {
    if (!state.players[state.firstSeat].mulliganDone) return state.firstSeat;
    const second = otherSeat(state.firstSeat);
    if (!state.players[second].mulliganDone) return second;
    return null;
  }
  if (state.phase === 'battle_block' && state.battle) {
    return otherSeat(state.battle.attackerSeat);
  }
  return state.activeSeat;
}

export function legalActions(state: GameState): Action[] {
  if (state.winner !== null || state.phase === 'game_over') return [];

  if (state.pending) {
    const p = state.pending;
    const actions: Action[] = [];
    if (p.min === 0) {
      actions.push({ type: 'SELECT_OPTION', optionIds: [] });
    }
    if (p.max === 1) {
      for (const opt of p.options) {
        actions.push({ type: 'SELECT_OPTION', optionIds: [opt.id] });
      }
    } else {
      // Multi-select (e.g. hand limit discard >1): generate clean deterministic combinations
      // Cap combinatorial explosion by offering single-step or exact-count combinations
      const k = p.min;
      const combos: string[][] = [];
      const backtrack = (start: number, cur: string[]) => {
        if (combos.length >= 64) return;
        if (cur.length === k) {
          combos.push(cur.slice());
          return;
        }
        for (let i = start; i < p.options.length; i++) {
          cur.push(p.options[i].id);
          backtrack(i + 1, cur);
          cur.pop();
        }
      };
      backtrack(0, []);
      for (const c of combos) {
        actions.push({ type: 'SELECT_OPTION', optionIds: c });
      }
    }
    return actions;
  }

  if (state.phase === 'coin_flip') {
    return [
      { type: 'COIN_CHOICE', seat: state.coinWinner, goFirst: true },
      { type: 'COIN_CHOICE', seat: state.coinWinner, goFirst: false },
    ];
  }

  if (state.phase === 'mulligan') {
    const seat = getDecisionSeat(state);
    if (seat === null) return [];
    return [
      { type: 'MULLIGAN', seat, redraw: false },
      { type: 'MULLIGAN', seat, redraw: true },
    ];
  }

  const seat = state.activeSeat;
  const p = state.players[seat];

  if (state.phase === 'start') {
    const actions: Action[] = [{ type: 'SKIP_START_EXTRA_DRAW' }];
    if (!p.extraDrawUsedThisTurn && p.apActive >= 1 && p.deck.length > 0) {
      actions.push({ type: 'EXTRA_DRAW' });
    }
    return actions;
  }

  if (state.phase === 'movement') {
    const actions: Action[] = [{ type: 'END_MOVEMENT' }];
    const openFront = p.frontLine.findIndex(s => s === null);
    if (openFront !== -1) {
      for (let slot = 0; slot < 4; slot++) {
        const u = p.energyLine[slot];
        if (!u) continue;
        const def = CARDS[u.cardId];
        if (!def || def.type !== 'Character' || def.keywords.cannotMoveFront) continue;
        for (let fs = 0; fs < 4; fs++) {
          if (p.frontLine[fs] === null) {
            actions.push({ type: 'MOVE_TO_FRONT', cardUid: u.uid, frontSlot: fs });
          }
        }
      }
    }
    const openEnergy = p.energyLine.findIndex(s => s === null);
    if (openEnergy !== -1) {
      for (let slot = 0; slot < 4; slot++) {
        const u = p.frontLine[slot];
        if (!u || !hasStep(u)) continue;
        for (let es = 0; es < 4; es++) {
          if (p.energyLine[es] === null) {
            actions.push({ type: 'STEP_TO_ENERGY', cardUid: u.uid, energySlot: es });
          }
        }
      }
    }
    return actions;
  }

  if (state.phase === 'main') {
    const actions: Action[] = [];

    // 1. Play cards from hand
    for (const inst of p.hand) {
      const def = CARDS[inst.cardId];
      if (!def) continue; // Guard for HIDDEN masked cards in AI view()!
      if (p.apActive < def.apCost) continue;
      if (!meetsEnergyReq(state, seat, def)) continue;

      if (def.type === 'Character') {
        // Normal deploy to Front Line (open slots, or replace if full)
        const openFrontSlots = [0, 1, 2, 3].filter(s => p.frontLine[s] === null);
        if (openFrontSlots.length > 0) {
          for (const slot of openFrontSlots) {
            actions.push({ type: 'PLAY_CHAR', cardUid: inst.uid, line: 'front', slot });
          }
        } else {
          for (let slot = 0; slot < 4; slot++) {
            const existing = p.frontLine[slot];
            if (existing) {
              actions.push({
                type: 'PLAY_CHAR',
                cardUid: inst.uid,
                line: 'front',
                slot,
                replaceUid: existing.uid,
              });
            }
          }
        }

        // Normal deploy to Energy Line (open slots, or replace if full)
        const openEnergySlots = [0, 1, 2, 3].filter(s => p.energyLine[s] === null);
        if (openEnergySlots.length > 0) {
          for (const slot of openEnergySlots) {
            actions.push({ type: 'PLAY_CHAR', cardUid: inst.uid, line: 'energy', slot });
          }
        } else {
          for (let slot = 0; slot < 4; slot++) {
            const existing = p.energyLine[slot];
            if (existing) {
              actions.push({
                type: 'PLAY_CHAR',
                cardUid: inst.uid,
                line: 'energy',
                slot,
                replaceUid: existing.uid,
              });
            }
          }
        }

        // Raid deploy onto matching base Character!
        if (def.keywords.raidTarget) {
          const targets = getLegalRaidTargets(state, seat, def);
          for (const t of targets) {
            if (t.line === 'front') {
              actions.push({ type: 'RAID_CHAR', cardUid: inst.uid, targetUid: t.unit.uid, frontSlot: t.slot });
            } else {
              // Raid from Energy Line: can move directly to an open Front Line slot (or stay in Energy Line)
              const openF = p.frontLine.findIndex(s => s === null);
              if (openF !== -1) {
                actions.push({ type: 'RAID_CHAR', cardUid: inst.uid, targetUid: t.unit.uid, frontSlot: openF });
              } else {
                // Full Front Line: can either Raid in place on Energy Line or replace a Front slot
                actions.push({ type: 'RAID_CHAR', cardUid: inst.uid, targetUid: t.unit.uid });
              }
            }
          }
        }
      } else if (def.type === 'Site') {
        const openEnergySlots = [0, 1, 2, 3].filter(s => p.energyLine[s] === null);
        if (openEnergySlots.length > 0) {
          for (const slot of openEnergySlots) {
            actions.push({ type: 'PLAY_SITE', cardUid: inst.uid, energySlot: slot });
          }
        } else {
          for (let slot = 0; slot < 4; slot++) {
            const existing = p.energyLine[slot];
            if (existing) {
              actions.push({
                type: 'PLAY_SITE',
                cardUid: inst.uid,
                energySlot: slot,
                replaceUid: existing.uid,
              });
            }
          }
        }
      } else if (def.type === 'Event') {
        actions.push({ type: 'PLAY_EVENT', cardUid: inst.uid });
      }
    }

    // 2. Activate: Main abilities on field cards
    for (const line of ['front', 'energy'] as LineType[]) {
      const arr = line === 'front' ? p.frontLine : p.energyLine;
      for (const u of arr) {
        if (!u) continue;
        const def = CARDS[u.cardId];
        if (!def) continue;
        def.abilities.forEach((ab, idx) => {
          if (ab.timing !== 'activate_main') return;
          if (ab.oncePerTurn && u.usedAbilitiesThisTurn.includes(idx)) return;
          if (ab.restSelfCost && u.rested) return;
          if (ab.apCost && p.apActive < ab.apCost) return;
          if (ab.discardCost && p.hand.length < ab.discardCost) return;
          if (ab.requireFrontLine && line !== 'front') return;
          if (ab.requireEnergyLine && line !== 'energy') return;
          if (ab.requireRaid && !u.isRaided) return;
          actions.push({ type: 'ACTIVATE_ABILITY', sourceUid: u.uid, abilityIdx: idx });
        });
      }
    }

    // 3. Enter Attack Phase (only if not P1 Turn 1 and at least 1 active Front Line attacker)
    const hasAttacker = p.frontLine.some(u => u && canAttack(state, seat, u, 'front'));
    if (hasAttacker) {
      actions.push({ type: 'ENTER_ATTACK' });
    }
    actions.push({ type: 'END_TURN' });
    return actions;
  }

  if (state.phase === 'attack') {
    const actions: Action[] = [];
    const opp = state.players[otherSeat(seat)];
    for (let slot = 0; slot < 4; slot++) {
      const u = p.frontLine[slot];
      if (!u || !canAttack(state, seat, u, 'front')) continue;
      // Normal player-directed attack
      actions.push({ type: 'DECLARE_ATTACK', attackerUid: u.uid });
      // Snipe: may also attack any opponent Front Line character directly!
      if (hasSnipe(u)) {
        for (let es = 0; es < 4; es++) {
          const target = opp.frontLine[es];
          if (target) {
            actions.push({ type: 'DECLARE_ATTACK', attackerUid: u.uid, snipeTargetUid: target.uid });
          }
        }
      }
    }
    actions.push({ type: 'END_TURN' });
    return actions;
  }

  if (state.phase === 'battle_block' && state.battle) {
    const defSeat = otherSeat(state.battle.attackerSeat);
    const defPlayer = state.players[defSeat];
    const actions: Action[] = [{ type: 'DECLARE_BLOCK', blockerUid: null }];
    for (const u of defPlayer.frontLine) {
      if (u && canBlock(u)) {
        actions.push({ type: 'DECLARE_BLOCK', blockerUid: u.uid });
      }
    }
    return actions;
  }

  return [];
}

export function whyNot(state: GameState, cardUid: string): string | null {
  if (state.winner !== null) return 'Match is over.';
  if (state.pending) return 'Finish the active prompt first.';
  const p = state.players[state.activeSeat];
  const inst = p.hand.find(c => c.uid === cardUid);
  if (!inst) return null;
  if (state.phase !== 'main') return `Cards can only be played during Main Phase (currently ${state.phase}).`;
  const def = CARDS[inst.cardId];
  if (!def) return 'Hidden card.';
  if (!meetsEnergyReq(state, state.activeSeat, def)) {
    return `Needs ${def.reqEnergy} ${def.color} Energy on your Energy Line.`;
  }
  if (p.apActive < def.apCost) {
    return `Needs ${def.apCost} Active AP (you have ${p.apActive}).`;
  }
  return null;
}

export function apply(state: GameState, action: Action): GameState {
  const next = cloneState(state);
  next.actionHistory.push(action);

  if (next.winner !== null || next.phase === 'game_over') {
    throw new Error('Cannot apply action after game_over');
  }

  // Handle PendingChoice first
  if (action.type === 'SELECT_OPTION') {
    if (!next.pending) throw new Error('No pending choice for SELECT_OPTION');
    const pend = next.pending;
    const validIds = new Set(pend.options.map(o => o.id));
    if (action.optionIds.length < pend.min || action.optionIds.length > pend.max) {
      throw new Error(`SELECT_OPTION count ${action.optionIds.length} outside [${pend.min}, ${pend.max}]`);
    }
    for (const id of action.optionIds) {
      if (!validIds.has(id)) throw new Error(`Invalid option id: ${id}`);
    }

    const cont = pend.continuation;
    if (cont.kind === 'ability_op') {
      resumeAbilityChoice(next, cont.data, action.optionIds);
      if (next.damageQueue) drainDamageQueue(next);
    } else if (cont.kind === 'hand_limit') {
      const p = next.players[pend.seat];
      for (const id of action.optionIds) {
        const idx = p.hand.findIndex(c => c.uid === id);
        if (idx !== -1) {
          const [card] = p.hand.splice(idx, 1);
          p.sideline.push(card);
          addLog(next, {
            type: 'hand_discard',
            seat: pend.seat,
            cardId: card.cardId,
            targetSeat: pend.seat,
            targetZone: 'sideline',
            via: 'Hand Limit',
            message: `${p.deckName} discarded ${CARDS[card.cardId]?.name} to meet the 8-card hand limit.`,
          });
        }
      }
      next.pending = null;
      beginTurn(next, otherSeat(pend.seat));
    } else if (cont.kind.startsWith('trigger_')) {
      resumeTriggerChoice(next, cont.kind, cont.data, action.optionIds);
    }
    return next;
  }

  if (next.pending) {
    throw new Error(`Action ${action.type} illegal while pending choice ${next.pending.kind} is active`);
  }

  switch (action.type) {
    case 'COIN_CHOICE': {
      if (next.phase !== 'coin_flip' || action.seat !== next.coinWinner) {
        throw new Error('Illegal COIN_CHOICE');
      }
      next.firstSeat = action.goFirst ? action.seat : otherSeat(action.seat);
      next.activeSeat = next.firstSeat;
      next.phase = 'mulligan';
      addLog(next, {
        type: 'coin_flip',
        seat: action.seat,
        detail: `${next.players[next.firstSeat].deckName} goes FIRST`,
        message: `${next.players[action.seat].deckName} won the coin flip and chose to go ${action.goFirst ? 'FIRST' : 'SECOND'}.`,
      });
      return next;
    }

    case 'MULLIGAN': {
      if (next.phase !== 'mulligan') throw new Error('Illegal MULLIGAN phase');
      const seat = action.seat;
      const p = next.players[seat];
      if (p.mulliganDone) throw new Error('Seat already completed mulligan');
      p.mulliganDone = true;
      p.mulliganed = action.redraw;

      if (action.redraw) {
        const returned = p.hand.splice(0, p.hand.length);
        p.deck.push(...returned);
        const sh = rngShuffle(next.rngState, p.deck);
        next.rngState = sh.nextState;
        p.deck = sh.items;
        for (let i = 0; i < 7; i++) {
          const c = p.deck.shift();
          if (c) p.hand.push(refreshInstanceUid(next, c));
        }
      }

      addLog(next, {
        type: 'mulligan',
        seat,
        detail: action.redraw ? 'Redrew 7 cards' : 'Kept opening 7',
        message: `${p.deckName} ${action.redraw ? 'mulliganed for a fresh 7-card hand' : 'kept their opening hand'}.`,
      });

      if (next.players[0].mulliganDone && next.players[1].mulliganDone) {
        dealLifeAndStartTurn1(next);
      }
      return next;
    }

    case 'EXTRA_DRAW': {
      if (next.phase !== 'start') throw new Error('EXTRA_DRAW only in start phase');
      const p = next.players[next.activeSeat];
      if (p.extraDrawUsedThisTurn || p.apActive < 1) throw new Error('Cannot Extra Draw');
      p.extraDrawUsedThisTurn = true;
      p.apActive -= 1;
      addLog(next, {
        type: 'extra_draw',
        seat: next.activeSeat,
        targetSeat: next.activeSeat,
        targetZone: 'hand',
        detail: 'Spent 1 AP for Extra Draw',
        message: `${p.deckName} spent 1 AP for Extra Draw.`,
      });
      drawOneCard(next, next.activeSeat, 'Extra Draw', true);
      if (next.winner === null) {
        advanceToMovement(next);
      }
      return next;
    }

    case 'SKIP_START_EXTRA_DRAW': {
      if (next.phase !== 'start') throw new Error('SKIP_START_EXTRA_DRAW only in start phase');
      advanceToMovement(next);
      return next;
    }

    case 'MOVE_TO_FRONT': {
      if (next.phase !== 'movement') throw new Error('MOVE_TO_FRONT only in movement phase');
      const p = next.players[next.activeSeat];
      const eSlot = p.energyLine.findIndex(u => u?.uid === action.cardUid);
      if (eSlot === -1) throw new Error('Unit not on Energy Line');
      if (p.frontLine[action.frontSlot] !== null) throw new Error('Front slot occupied');
      const unit = p.energyLine[eSlot]!;
      p.energyLine[eSlot] = null;
      p.frontLine[action.frontSlot] = unit;
      addLog(next, {
        type: 'move_unit',
        seat: next.activeSeat,
        cardId: unit.cardId,
        sourceLine: 'energy',
        sourceSlot: eSlot,
        targetSeat: next.activeSeat,
        targetLine: 'front',
        targetSlot: action.frontSlot,
        detail: `Moved ${CARDS[unit.cardId]?.name} to Front Line #${action.frontSlot + 1}`,
        message: `${CARDS[unit.cardId]?.name} advanced from Energy Line to Front Line.`,
      });
      return next;
    }

    case 'STEP_TO_ENERGY': {
      if (next.phase !== 'movement') throw new Error('STEP_TO_ENERGY only in movement phase');
      const p = next.players[next.activeSeat];
      const fSlot = p.frontLine.findIndex(u => u?.uid === action.cardUid);
      if (fSlot === -1) throw new Error('Unit not on Front Line');
      const unit = p.frontLine[fSlot]!;
      if (!hasStep(unit)) throw new Error('Unit lacks [Step]');
      if (p.energyLine[action.energySlot] !== null) throw new Error('Energy slot occupied');
      p.frontLine[fSlot] = null;
      p.energyLine[action.energySlot] = unit;
      addLog(next, {
        type: 'move_unit',
        seat: next.activeSeat,
        cardId: unit.cardId,
        sourceLine: 'front',
        sourceSlot: fSlot,
        targetSeat: next.activeSeat,
        targetLine: 'energy',
        targetSlot: action.energySlot,
        detail: `[Step] Retreated ${CARDS[unit.cardId]?.name} to Energy Line #${action.energySlot + 1}`,
        message: `${CARDS[unit.cardId]?.name} used [Step] to retreat to Energy Line.`,
      });
      return next;
    }

    case 'END_MOVEMENT': {
      if (next.phase !== 'movement') throw new Error('END_MOVEMENT only in movement phase');
      next.phase = 'main';
      addLog(next, {
        type: 'phase_change',
        seat: next.activeSeat,
        detail: 'Main Phase',
        message: `${next.players[next.activeSeat].deckName} entered Main Phase.`,
      });
      return next;
    }

    case 'PLAY_CHAR': {
      if (next.phase !== 'main') throw new Error('PLAY_CHAR only in main phase');
      const seat = next.activeSeat;
      const p = next.players[seat];
      const idx = p.hand.findIndex(c => c.uid === action.cardUid);
      if (idx === -1) throw new Error('Card not in hand');
      const inst = p.hand[idx];
      const def = CARDS[inst.cardId];
      if (!def || def.type !== 'Character') throw new Error('Not a Character card');
      if (p.apActive < def.apCost) throw new Error('Insufficient AP');
      if (!meetsEnergyReq(next, seat, def)) throw new Error('Insufficient Energy');

      const arr = action.line === 'front' ? p.frontLine : p.energyLine;
      if (arr[action.slot] !== null) {
        if (!action.replaceUid || arr[action.slot]!.uid !== action.replaceUid) {
          throw new Error('Slot occupied without valid replaceUid');
        }
        sidelineUnit(next, seat, action.line, action.slot, 'Replaced', seat, def.id);
      }

      p.apActive -= def.apCost;
      p.hand.splice(idx, 1);
      const entersActive = Boolean(def.keywords.activeEntry);
      const unit = makeFieldUnit(inst, !entersActive, next.turn);
      arr[action.slot] = unit;

      addLog(next, {
        type: 'play_char',
        seat,
        cardId: def.id,
        targetSeat: seat,
        targetLine: action.line,
        targetSlot: action.slot,
        detail: `Deployed ${def.name} (${def.bp} BP) to ${action.line === 'front' ? 'Front' : 'Energy'} Line`,
        message: `${p.deckName} played ${def.name} onto ${action.line === 'front' ? 'Front' : 'Energy'} Line.`,
      });

      triggerUnitAbilities(next, seat, unit, action.line, action.slot, 'when_played');
      if (next.damageQueue) drainDamageQueue(next);
      return next;
    }

    case 'RAID_CHAR': {
      if (next.phase !== 'main') throw new Error('RAID_CHAR only in main phase');
      const seat = next.activeSeat;
      const p = next.players[seat];
      const idx = p.hand.findIndex(c => c.uid === action.cardUid);
      if (idx === -1) throw new Error('Raid card not in hand');
      const inst = p.hand[idx];
      const def = CARDS[inst.cardId];
      if (!def || !def.keywords.raidTarget) throw new Error('Card is not a Raid Character');
      if (p.apActive < def.apCost) throw new Error('Insufficient AP');
      if (!meetsEnergyReq(next, seat, def)) throw new Error('Insufficient Energy');

      const baseLoc = findUnitLocation(next, action.targetUid);
      if (!baseLoc || baseLoc.seat !== seat) throw new Error('Invalid Raid base target');
      if (baseLoc.unit.isRaided) throw new Error('Cannot Raid onto an already-Raided Character');

      const under: CardInstance[] = [
        { uid: baseLoc.unit.uid, cardId: baseLoc.unit.cardId, owner: seat },
        ...baseLoc.unit.underCards,
      ];

      // Remove base from its current slot
      if (baseLoc.line === 'front') p.frontLine[baseLoc.slot] = null;
      else p.energyLine[baseLoc.slot] = null;

      let destLine: LineType = baseLoc.line;
      let destSlot = baseLoc.slot;
      if (action.frontSlot !== undefined) {
        destLine = 'front';
        destSlot = action.frontSlot;
        if (p.frontLine[destSlot] !== null) {
          if (action.replaceUid && p.frontLine[destSlot]!.uid === action.replaceUid) {
            sidelineUnit(next, seat, 'front', destSlot, 'Replaced by Raid', seat, def.id);
          } else {
            throw new Error('Target Raid Front slot occupied');
          }
        }
      }

      p.apActive -= def.apCost;
      p.hand.splice(idx, 1);
      // Official Union Arena Raid: enters ACTIVE, wipes old buffs/resting, ready to attack immediately!
      const raided = makeFieldUnit(inst, false, next.turn, under, true);
      if (destLine === 'front') p.frontLine[destSlot] = raided;
      else p.energyLine[destSlot] = raided;
      p.raidsPerformed += 1;

      addLog(next, {
        type: 'raid_char',
        seat,
        cardId: def.id,
        targetCardId: baseLoc.unit.cardId,
        sourceLine: baseLoc.line,
        sourceSlot: baseLoc.slot,
        targetSeat: seat,
        targetLine: destLine,
        targetSlot: destSlot,
        detail: `RAID! ${def.name} (${def.bp} BP) stacked onto ${CARDS[baseLoc.unit.cardId]?.name} — ACTIVE!`,
        message: `${p.deckName} RAIDED ${def.name} onto ${CARDS[baseLoc.unit.cardId]?.name}!`,
      });

      triggerUnitAbilities(next, seat, raided, destLine, destSlot, 'when_played');
      if (next.damageQueue) drainDamageQueue(next);
      return next;
    }

    case 'PLAY_SITE': {
      if (next.phase !== 'main') throw new Error('PLAY_SITE only in main phase');
      const seat = next.activeSeat;
      const p = next.players[seat];
      const idx = p.hand.findIndex(c => c.uid === action.cardUid);
      if (idx === -1) throw new Error('Site card not in hand');
      const inst = p.hand[idx];
      const def = CARDS[inst.cardId];
      if (!def || def.type !== 'Site') throw new Error('Not a Site card');
      if (p.apActive < def.apCost) throw new Error('Insufficient AP');
      if (!meetsEnergyReq(next, seat, def)) throw new Error('Insufficient Energy');

      if (p.energyLine[action.energySlot] !== null) {
        if (!action.replaceUid || p.energyLine[action.energySlot]!.uid !== action.replaceUid) {
          throw new Error('Energy slot occupied without replaceUid');
        }
        sidelineUnit(next, seat, 'energy', action.energySlot, 'Replaced', seat, def.id);
      }

      p.apActive -= def.apCost;
      p.hand.splice(idx, 1);
      const siteUnit = makeFieldUnit(inst, false, next.turn);
      p.energyLine[action.energySlot] = siteUnit;

      addLog(next, {
        type: 'play_site',
        seat,
        cardId: def.id,
        targetSeat: seat,
        targetLine: 'energy',
        targetSlot: action.energySlot,
        detail: `Placed Site ${def.name} on Energy Line (+${def.genEnergy} ${def.genColor})`,
        message: `${p.deckName} played Site ${def.name} onto Energy Line.`,
      });

      triggerUnitAbilities(next, seat, siteUnit, 'energy', action.energySlot, 'when_played');
      if (next.damageQueue) drainDamageQueue(next);
      return next;
    }

    case 'PLAY_EVENT': {
      if (next.phase !== 'main') throw new Error('PLAY_EVENT only in main phase');
      const seat = next.activeSeat;
      const p = next.players[seat];
      const idx = p.hand.findIndex(c => c.uid === action.cardUid);
      if (idx === -1) throw new Error('Event card not in hand');
      const inst = p.hand[idx];
      const def = CARDS[inst.cardId];
      if (!def || def.type !== 'Event') throw new Error('Not an Event card');
      if (p.apActive < def.apCost) throw new Error('Insufficient AP');
      if (!meetsEnergyReq(next, seat, def)) throw new Error('Insufficient Energy');

      p.apActive -= def.apCost;
      p.hand.splice(idx, 1);
      p.sideline.push(inst);

      addLog(next, {
        type: 'play_event',
        seat,
        cardId: def.id,
        detail: def.summary,
        message: `${p.deckName} played Event: ${def.name}!`,
      });

      const evAb = def.abilities.find(a => a.timing === 'on_play_event');
      if (evAb && evAb.ops.length > 0) {
        runAbilityOps(next, {
          seat,
          sourceCardId: def.id,
          ops: evAb.ops,
          nextOpIndex: 0,
        });
      }
      if (next.damageQueue) drainDamageQueue(next);
      return next;
    }

    case 'ACTIVATE_ABILITY': {
      if (next.phase !== 'main') throw new Error('ACTIVATE_ABILITY only in main phase');
      const seat = next.activeSeat;
      const p = next.players[seat];
      const loc = findUnitLocation(next, action.sourceUid);
      if (!loc || loc.seat !== seat) throw new Error('Ability source not found');
      const def = CARDS[loc.unit.cardId];
      const ab = def?.abilities[action.abilityIdx];
      if (!ab || ab.timing !== 'activate_main') throw new Error('Invalid ability index');
      if (ab.oncePerTurn && loc.unit.usedAbilitiesThisTurn.includes(action.abilityIdx)) {
        throw new Error('Ability already used this turn');
      }
      if (ab.restSelfCost && loc.unit.rested) throw new Error('Unit already resting');
      if (ab.apCost && p.apActive < ab.apCost) throw new Error('Insufficient AP');

      if (ab.restSelfCost) loc.unit.rested = true;
      if (ab.apCost) p.apActive -= ab.apCost;
      loc.unit.usedAbilitiesThisTurn.push(action.abilityIdx);

      addLog(next, {
        type: 'activate_ability',
        seat,
        cardId: loc.unit.cardId,
        sourceLine: loc.line,
        sourceSlot: loc.slot,
        detail: `${def.name}: ${ab.label}`,
        message: `${p.deckName} activated ${def.name}'s Main ability!`,
      });

      if (ab.sidelineSelfCost) {
        sidelineUnit(next, seat, loc.line, loc.slot, 'Ability Cost', seat, loc.unit.cardId);
      }

      runAbilityOps(next, {
        seat,
        sourceCardId: loc.unit.cardId,
        sourceUid: loc.unit.uid,
        sourceLine: loc.line,
        sourceSlot: loc.slot,
        ops: ab.ops,
        nextOpIndex: 0,
      });
      if (next.damageQueue) drainDamageQueue(next);
      return next;
    }

    case 'ENTER_ATTACK': {
      if (next.phase !== 'main') throw new Error('ENTER_ATTACK only in main phase');
      cleanupEndMainPhase(next);
      next.phase = 'attack';
      addLog(next, {
        type: 'phase_change',
        seat: next.activeSeat,
        detail: 'Attack Phase',
        message: `${next.players[next.activeSeat].deckName} entered Attack Phase!`,
      });
      return next;
    }

    case 'DECLARE_ATTACK': {
      if (next.phase !== 'attack') throw new Error('DECLARE_ATTACK only in attack phase');
      const seat = next.activeSeat;
      const oppSeat = otherSeat(seat);
      const loc = findUnitLocation(next, action.attackerUid);
      if (!loc || loc.seat !== seat || !canAttack(next, seat, loc.unit, loc.line)) {
        throw new Error('Illegal attacker');
      }

      loc.unit.rested = true;
      loc.unit.attackedThisTurn = true;
      const atkName = CARDS[loc.unit.cardId]?.name ?? loc.unit.cardId;
      const atkBp = getEffectiveBp(next, loc.unit, 'front');

      let snipeLoc: ReturnType<typeof findUnitLocation> = null;
      if (action.snipeTargetUid) {
        if (!hasSnipe(loc.unit)) throw new Error('Attacker lacks [Snipe]');
        snipeLoc = findUnitLocation(next, action.snipeTargetUid);
        if (!snipeLoc || snipeLoc.seat !== oppSeat || snipeLoc.line !== 'front') {
          throw new Error('Invalid Snipe target');
        }
      }

      next.battle = {
        attackerSeat: seat,
        attackerUid: loc.unit.uid,
        attackerSlot: loc.slot,
        attackerCardId: loc.unit.cardId,
        snipeTargetUid: snipeLoc ? snipeLoc.unit.uid : null,
        snipeTargetSlot: snipeLoc ? snipeLoc.slot : null,
        blockerUid: null,
        blockerSlot: null,
        blockerCardId: null,
        damageResolved: false,
      };

      addLog(next, {
        type: 'attack_declare',
        seat,
        cardId: loc.unit.cardId,
        targetCardId: snipeLoc?.unit.cardId,
        sourceLine: 'front',
        sourceSlot: loc.slot,
        targetSeat: oppSeat,
        targetLine: snipeLoc ? 'front' : undefined,
        targetSlot: snipeLoc?.slot,
        targetZone: snipeLoc ? 'front' : 'life',
        value: atkBp,
        detail: snipeLoc
          ? `[SNIPE] ${atkName} (${atkBp} BP) targets ${CARDS[snipeLoc.unit.cardId]?.name}!`
          : `${atkName} (${atkBp} BP) attacks ${next.players[oppSeat].deckName}!`,
        message: snipeLoc
          ? `${atkName} (${atkBp} BP) sniped ${CARDS[snipeLoc.unit.cardId]?.name}!`
          : `${atkName} (${atkBp} BP) declared an attack!`,
      });

      // Trigger [When Attacking] abilities
      triggerUnitAbilities(next, seat, loc.unit, 'front', loc.slot, 'when_attacking');
      if (next.winner !== null) return next;

      // If Snipe, opponent CANNOT block -> resolve battle directly!
      if (snipeLoc) {
        if (!next.pending) {
          resolveCurrentBattle(next);
        }
        return next;
      }

      // Check if defender has any Active Front Line blockers
      const oppHasBlocker = next.players[oppSeat].frontLine.some(u => u && canBlock(u));
      if (oppHasBlocker) {
        next.phase = 'battle_block';
      } else if (!next.pending) {
        resolveCurrentBattle(next);
      }
      return next;
    }

    case 'DECLARE_BLOCK': {
      if (next.phase !== 'battle_block' || !next.battle) {
        throw new Error('DECLARE_BLOCK only in battle_block phase');
      }
      const defSeat = otherSeat(next.battle.attackerSeat);
      if (action.blockerUid !== null) {
        const bLoc = findUnitLocation(next, action.blockerUid);
        if (!bLoc || bLoc.seat !== defSeat || bLoc.line !== 'front' || !canBlock(bLoc.unit)) {
          throw new Error('Illegal blocker');
        }
        bLoc.unit.rested = true;
        bLoc.unit.blockedCountThisTurn += 1;
        next.battle.blockerUid = bLoc.unit.uid;
        next.battle.blockerSlot = bLoc.slot;
        next.battle.blockerCardId = bLoc.unit.cardId;
        const bName = CARDS[bLoc.unit.cardId]?.name ?? bLoc.unit.cardId;
        const bBp = getEffectiveBp(next, bLoc.unit, 'front');
        addLog(next, {
          type: 'block_declare',
          seat: defSeat,
          cardId: bLoc.unit.cardId,
          targetCardId: next.battle.attackerCardId,
          sourceLine: 'front',
          sourceSlot: bLoc.slot,
          targetSeat: next.battle.attackerSeat,
          targetLine: 'front',
          targetSlot: next.battle.attackerSlot,
          value: bBp,
          detail: `${bName} (${bBp} BP) intercepted the attack!`,
          message: `${bName} (${bBp} BP) stepped in to block ${CARDS[next.battle.attackerCardId]?.name}!`,
        });
        triggerUnitAbilities(next, defSeat, bLoc.unit, 'front', bLoc.slot, 'when_blocking');
      } else {
        addLog(next, {
          type: 'block_declare',
          seat: defSeat,
          targetCardId: next.battle.attackerCardId,
          detail: 'No block — taking direct Life damage',
          message: `${next.players[defSeat].deckName} chose not to block.`,
        });
      }

      if (!next.pending && next.winner === null) {
        resolveCurrentBattle(next);
      }
      return next;
    }

    case 'END_TURN': {
      if (next.phase !== 'main' && next.phase !== 'attack') {
        throw new Error(`Cannot END_TURN in phase ${next.phase}`);
      }
      finishTurnOrHandLimit(next);
      return next;
    }
  }
}

export function makeTrace(state: GameState): MatchTrace {
  return {
    version: state.version,
    config: {
      seed: state.seed,
      deck0Id: state.players[0].deckId,
      deck1Id: state.players[1].deckId,
    },
    actions: state.actionHistory.slice(),
  };
}

export function replayTrace(trace: MatchTrace, customDecks?: Record<string, DeckDef>): GameState {
  let st = createGame({ ...trace.config, customDecks });
  for (const act of trace.actions) {
    st = apply(st, act);
  }
  return st;
}

export { makeFreshUid };
