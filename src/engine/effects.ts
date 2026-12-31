import { CARDS } from '../data/cards';
import {
  findUnitLocation,
  getEffectiveBp,
  makeFieldUnit,
  otherSeat,
  refreshInstanceUid,
} from './query';
import type {
  AbilityOp,
  AbilitySpec,
  CardInstance,
  ChoiceOption,
  FieldUnit,
  GameState,
  LineType,
  LogEntry,
  LogEventType,
  Seat,
} from './types';

export type LogAdder = (
  state: GameState,
  entry: Omit<LogEntry, 'seq' | 'turn' | 'phase'>,
) => void;

export function addLog(
  state: GameState,
  entry: Omit<LogEntry, 'seq' | 'turn' | 'phase'>,
): void {
  const seq = state.log.length + 1;
  state.log.push({
    seq,
    turn: state.turn,
    phase: state.phase,
    ...entry,
  });
}

export function setWinner(
  state: GameState,
  winner: Seat,
  reason: 'life_zero' | 'deck_out',
  finishingCardId?: string,
): void {
  if (state.winner !== null) return;
  state.winner = winner;
  state.winReason = reason;
  state.finishingCardId = finishingCardId ?? state.battle?.attackerCardId ?? null;
  state.phase = 'game_over';
  state.pending = null;
  state.battle = null;
  state.damageQueue = null;
  const deckName = state.players[winner].deckName;
  addLog(state, {
    type: 'game_over',
    seat: winner,
    cardId: state.finishingCardId ?? undefined,
    detail: reason === 'life_zero' ? 'Opponent Life reached 0' : 'Opponent decked out',
    message: `${deckName} wins the match (${reason === 'life_zero' ? 'Life depleted' : 'Deck out'})!`,
  });
}

export function drawOneCard(
  state: GameState,
  seat: Seat,
  via?: string,
  silentLog = false,
): CardInstance | null {
  const p = state.players[seat];
  if (p.deck.length === 0) {
    setWinner(state, otherSeat(seat), 'deck_out');
    return null;
  }
  const drawn = p.deck.shift()!;
  const fresh = refreshInstanceUid(state, drawn);
  p.hand.push(fresh);
  if (!silentLog) {
    addLog(state, {
      type: 'draw',
      seat,
      targetSeat: seat,
      targetZone: 'hand',
      via,
      message: `${p.deckName} drew a card${via ? ` (${via})` : ''}.`,
    });
  }
  return fresh;
}

/**
 * Single door for removing a unit from the field to its owner's Sideline (`card-games.md` §3).
 */
export function sidelineUnit(
  state: GameState,
  seat: Seat,
  line: LineType,
  slot: number,
  reason: string,
  bySeat?: Seat,
  viaCardId?: string,
): FieldUnit | null {
  const p = state.players[seat];
  const arr = line === 'front' ? p.frontLine : p.energyLine;
  const unit = arr[slot];
  if (!unit) return null;
  arr[slot] = null;

  // Move top card and any stacked Raid underCards to Sideline
  p.sideline.push({ uid: unit.uid, cardId: unit.cardId, owner: unit.owner });
  for (const uc of unit.underCards) {
    p.sideline.push({ uid: uc.uid, cardId: uc.cardId, owner: uc.owner });
  }

  if (bySeat !== undefined && bySeat !== seat) {
    state.players[bySeat].unitsDefeated += 1;
  }

  const def = CARDS[unit.cardId];
  addLog(state, {
    type: 'unit_sidelined',
    seat: bySeat ?? seat,
    cardId: viaCardId,
    targetCardId: unit.cardId,
    targetSeat: seat,
    targetLine: line,
    targetSlot: slot,
    targetZone: 'sideline',
    via: reason,
    detail: `${def?.name ?? unit.cardId} sidelined (${reason})`,
    message: `${def?.name ?? unit.cardId} was sidelined (${reason}).`,
  });

  return unit;
}

/**
 * Single door for bouncing a unit to its owner's hand (refreshing UID for hidden-info integrity!).
 */
export function bounceUnitToHand(
  state: GameState,
  seat: Seat,
  line: LineType,
  slot: number,
  reason: string,
  bySeat?: Seat,
  viaCardId?: string,
): FieldUnit | null {
  const p = state.players[seat];
  const arr = line === 'front' ? p.frontLine : p.energyLine;
  const unit = arr[slot];
  if (!unit) return null;
  arr[slot] = null;

  // Official Union Arena Rule: top card returns to hand (with fresh hidden UID!), Raid underCards go to Sideline
  p.hand.push(refreshInstanceUid(state, { uid: unit.uid, cardId: unit.cardId, owner: unit.owner }));
  for (const uc of unit.underCards) {
    p.sideline.push({ uid: uc.uid, cardId: uc.cardId, owner: uc.owner });
  }

  const def = CARDS[unit.cardId];
  addLog(state, {
    type: 'unit_bounced',
    seat: bySeat ?? seat,
    cardId: viaCardId,
    targetCardId: unit.cardId,
    targetSeat: seat,
    targetLine: line,
    targetSlot: slot,
    targetZone: 'hand',
    via: reason,
    detail: `${def?.name ?? unit.cardId} returned to hand`,
    message: `${def?.name ?? unit.cardId} was returned to hand (${reason}).`,
  });

  return unit;
}

export interface AbilityExecContext {
  seat: Seat;
  sourceCardId: string;
  sourceUid?: string;
  sourceLine?: LineType;
  sourceSlot?: number;
  ops: AbilityOp[];
  nextOpIndex: number;
  resumePhaseAfter?: string;
}

export function triggerUnitAbilities(
  state: GameState,
  seat: Seat,
  unit: FieldUnit,
  line: LineType,
  slot: number,
  timing: AbilitySpec['timing'],
): void {
  const def = CARDS[unit.cardId];
  if (!def) return;
  const matching = def.abilities.filter(a => a.timing === timing);
  if (matching.length === 0) return;

  const combinedOps: AbilityOp[] = [];
  for (const ab of matching) {
    if (ab.requireFrontLine && line !== 'front') continue;
    if (ab.requireEnergyLine && line !== 'energy') continue;
    if (ab.requireRaid && !unit.isRaided) continue;
    combinedOps.push(...ab.ops);
  }
  if (combinedOps.length === 0) return;

  runAbilityOps(state, {
    seat,
    sourceCardId: unit.cardId,
    sourceUid: unit.uid,
    sourceLine: line,
    sourceSlot: slot,
    ops: combinedOps,
    nextOpIndex: 0,
  });
}

export function runAbilityOps(state: GameState, ctx: AbilityExecContext): void {
  const sourceDef = CARDS[ctx.sourceCardId];
  const sourceName = sourceDef?.name ?? ctx.sourceCardId;

  while (ctx.nextOpIndex < ctx.ops.length && state.winner === null) {
    const op = ctx.ops[ctx.nextOpIndex];
    ctx.nextOpIndex += 1;

    const p = state.players[ctx.seat];
    const oppSeat = otherSeat(ctx.seat);
    const opp = state.players[oppSeat];

    switch (op.op) {
      case 'draw': {
        const amt = op.amount ?? 1;
        for (let i = 0; i < amt; i++) {
          if (state.winner !== null) break;
          drawOneCard(state, ctx.seat, sourceName);
        }
        break;
      }

      case 'loot': {
        const drawAmt = op.amount ?? 1;
        const discAmt = op.count ?? 1;
        for (let i = 0; i < drawAmt; i++) {
          if (state.winner !== null) break;
          drawOneCard(state, ctx.seat, sourceName);
        }
        if (state.winner !== null) return;
        if (p.hand.length > 0 && discAmt > 0) {
          const actualCount = Math.min(discAmt, p.hand.length);
          const options: ChoiceOption[] = p.hand.map(c => ({
            id: c.uid,
            label: CARDS[c.cardId]?.name ?? c.cardId,
            cardId: c.cardId,
            seat: ctx.seat,
            zone: 'hand',
          }));
          state.pending = {
            id: `p_${state.nextUid++}`,
            seat: ctx.seat,
            kind: 'choose_discard',
            title: `${sourceName} — Discard ${actualCount}`,
            prompt: `Choose ${actualCount} card${actualCount > 1 ? 's' : ''} from your hand to send to your Sideline.`,
            sourceCardId: ctx.sourceCardId,
            sourceSeat: ctx.seat,
            sourceLine: ctx.sourceLine,
            sourceSlot: ctx.sourceSlot,
            min: actualCount,
            max: actualCount,
            options,
            continuation: {
              kind: 'ability_op',
              data: { ctx, pendingOp: 'discard_chosen' },
            },
          };
          return;
        }
        break;
      }

      case 'discard': {
        const discAmt = Math.min(op.count ?? 1, p.hand.length);
        if (discAmt > 0) {
          const options: ChoiceOption[] = p.hand.map(c => ({
            id: c.uid,
            label: CARDS[c.cardId]?.name ?? c.cardId,
            cardId: c.cardId,
            seat: ctx.seat,
            zone: 'hand',
          }));
          state.pending = {
            id: `p_${state.nextUid++}`,
            seat: ctx.seat,
            kind: 'choose_discard',
            title: `${sourceName} — Discard ${discAmt}`,
            prompt: `Choose ${discAmt} card${discAmt > 1 ? 's' : ''} from your hand to send to your Sideline.`,
            sourceCardId: ctx.sourceCardId,
            sourceSeat: ctx.seat,
            min: discAmt,
            max: discAmt,
            options,
            continuation: {
              kind: 'ability_op',
              data: { ctx, pendingOp: 'discard_chosen' },
            },
          };
          return;
        }
        break;
      }

      case 'stand_ap': {
        const amt = op.amount ?? 1;
        const before = p.apActive;
        p.apActive = Math.min(p.apTotal, p.apActive + amt);
        const gained = p.apActive - before;
        addLog(state, {
          type: 'effect_resolve',
          seat: ctx.seat,
          cardId: ctx.sourceCardId,
          targetSeat: ctx.seat,
          targetZone: 'ap',
          value: gained,
          detail: `Readied ${gained} AP (${p.apActive}/${p.apTotal})`,
          message: `${sourceName}: readied ${gained} AP card${gained === 1 ? '' : 's'}.`,
        });
        break;
      }

      case 'gain_energy_temp': {
        const amt = op.amount ?? 1;
        const loc = ctx.sourceUid ? findUnitLocation(state, ctx.sourceUid) : null;
        if (loc) {
          loc.unit.tempExtraEnergyTurn += amt;
          if (op.sidelineSelfEndMain) loc.unit.sidelineAtEndMain = true;
        } else {
          p.tempEnergyBonus += amt;
        }
        addLog(state, {
          type: 'effect_resolve',
          seat: ctx.seat,
          cardId: ctx.sourceCardId,
          sourceLine: ctx.sourceLine,
          sourceSlot: ctx.sourceSlot,
          targetSeat: ctx.seat,
          targetZone: 'energy',
          value: amt,
          detail: `+${amt} ${p.color} Energy generation this turn`,
          message: `${sourceName}: +${amt} ${p.color} Energy generation until end of turn.`,
        });
        break;
      }

      case 'bp_buff_self': {
        const amt = op.amount ?? 1000;
        const loc = ctx.sourceUid ? findUnitLocation(state, ctx.sourceUid) : null;
        if (loc) {
          loc.unit.tempBpTurn += amt;
          addLog(state, {
            type: 'unit_buff',
            seat: ctx.seat,
            cardId: ctx.sourceCardId,
            targetCardId: loc.unit.cardId,
            targetSeat: loc.seat,
            targetLine: loc.line,
            targetSlot: loc.slot,
            value: amt,
            detail: `+${amt} BP (now ${getEffectiveBp(state, loc.unit, loc.line)})`,
            message: `${sourceName} gained +${amt} BP until end of turn.`,
          });
        }
        break;
      }

      case 'bp_buff_all_allies': {
        const amt = op.amount ?? 500;
        for (const line of ['front', 'energy'] as LineType[]) {
          const arr = line === 'front' ? p.frontLine : p.energyLine;
          for (let s = 0; s < 4; s++) {
            const u = arr[s];
            if (u && CARDS[u.cardId]?.type === 'Character') {
              u.tempBpTurn += amt;
            }
          }
        }
        addLog(state, {
          type: 'unit_buff',
          seat: ctx.seat,
          cardId: ctx.sourceCardId,
          targetSeat: ctx.seat,
          targetZone: 'front',
          value: amt,
          detail: `All allies +${amt} BP this turn`,
          message: `${sourceName}: all friendly Characters gained +${amt} BP this turn.`,
        });
        break;
      }

      case 'bp_buff_ally': {
        const amt = op.amount ?? 1000;
        const options: ChoiceOption[] = [];
        for (const line of ['front', 'energy'] as LineType[]) {
          const arr = line === 'front' ? p.frontLine : p.energyLine;
          for (let slot = 0; slot < 4; slot++) {
            const u = arr[slot];
            if (u && CARDS[u.cardId]?.type === 'Character') {
              options.push({
                id: u.uid,
                label: `${CARDS[u.cardId]?.name ?? u.cardId} (${getEffectiveBp(state, u, line)} BP)`,
                cardId: u.cardId,
                unitUid: u.uid,
                seat: ctx.seat,
                line,
                slot,
                zone: 'field',
              });
            }
          }
        }
        if (options.length > 0) {
          state.pending = {
            id: `p_${state.nextUid++}`,
            seat: ctx.seat,
            kind: 'target_unit',
            title: `${sourceName} — Boost Ally +${amt} BP`,
            prompt: `Select 1 of your Characters to gain +${amt} BP until end of turn.`,
            sourceCardId: ctx.sourceCardId,
            sourceSeat: ctx.seat,
            sourceLine: ctx.sourceLine,
            sourceSlot: ctx.sourceSlot,
            min: 0,
            max: 1,
            options,
            onBoardOnly: true,
            continuation: {
              kind: 'ability_op',
              data: { ctx, pendingOp: 'bp_buff_ally', amount: amt },
            },
          };
          return;
        }
        break;
      }

      case 'bp_debuff_enemy':
      case 'sideline_enemy':
      case 'bounce_enemy':
      case 'freeze_enemy':
      case 'rest_enemy': {
        const maxBp = op.maxBp ?? 99999;
        const options: ChoiceOption[] = [];
        for (let slot = 0; slot < 4; slot++) {
          const u = opp.frontLine[slot];
          if (!u) continue;
          const bp = getEffectiveBp(state, u, 'front');
          if (op.op !== 'bp_debuff_enemy' && bp > maxBp) continue;
          options.push({
            id: u.uid,
            label: `${CARDS[u.cardId]?.name ?? u.cardId} (${bp} BP)`,
            cardId: u.cardId,
            unitUid: u.uid,
            seat: oppSeat,
            line: 'front',
            slot,
            zone: 'field',
          });
        }
        if (options.length > 0) {
          const verbMap: Record<string, string> = {
            bp_debuff_enemy: `reduce BP by -${op.amount ?? 1000}`,
            sideline_enemy: 'sideline',
            bounce_enemy: 'return to hand',
            freeze_enemy: 'rest & freeze',
            rest_enemy: 'switch to Resting',
          };
          state.pending = {
            id: `p_${state.nextUid++}`,
            seat: ctx.seat,
            kind: 'target_unit',
            title: `${sourceName} — Choose Enemy Target`,
            prompt: `Select 1 enemy Front Line Character to ${verbMap[op.op]}.`,
            sourceCardId: ctx.sourceCardId,
            sourceSeat: ctx.seat,
            sourceLine: ctx.sourceLine,
            sourceSlot: ctx.sourceSlot,
            min: 0,
            max: 1,
            options,
            onBoardOnly: true,
            continuation: {
              kind: 'ability_op',
              data: { ctx, pendingOp: op.op, amount: op.amount ?? 1000 },
            },
          };
          return;
        } else {
          addLog(state, {
            type: 'effect_resolve',
            seat: ctx.seat,
            cardId: ctx.sourceCardId,
            detail: 'No valid enemy Front Line target',
            message: `${sourceName} resolved with no eligible target.`,
          });
        }
        break;
      }

      case 'grant_impact':
      case 'grant_damage2':
      case 'grant_snipe': {
        const loc = ctx.sourceUid ? findUnitLocation(state, ctx.sourceUid) : null;
        if (loc) {
          if (op.op === 'grant_impact') loc.unit.tempImpactTurn += op.amount ?? 1;
          if (op.op === 'grant_damage2') loc.unit.tempDamageTurn = Math.max(loc.unit.tempDamageTurn, 1);
          if (op.op === 'grant_snipe') loc.unit.tempSnipeTurn = true;
          const kwLabel =
            op.op === 'grant_impact'
              ? `Impact +${op.amount ?? 1}`
              : op.op === 'grant_damage2'
                ? 'Damage 2'
                : 'Snipe';
          addLog(state, {
            type: 'unit_buff',
            seat: ctx.seat,
            cardId: ctx.sourceCardId,
            targetCardId: loc.unit.cardId,
            targetSeat: loc.seat,
            targetLine: loc.line,
            targetSlot: loc.slot,
            detail: `Gained ${kwLabel} this turn`,
            message: `${sourceName} gained [${kwLabel}] until end of turn.`,
          });
        }
        break;
      }

      case 'stand_self': {
        const loc = ctx.sourceUid ? findUnitLocation(state, ctx.sourceUid) : null;
        if (loc && loc.unit.rested) {
          loc.unit.rested = false;
          addLog(state, {
            type: 'effect_resolve',
            seat: ctx.seat,
            cardId: ctx.sourceCardId,
            targetCardId: loc.unit.cardId,
            targetSeat: loc.seat,
            targetLine: loc.line,
            targetSlot: loc.slot,
            detail: 'Switched to Active',
            message: `${sourceName} switched to Active.`,
          });
        }
        break;
      }

      case 'stand_ally': {
        const options: ChoiceOption[] = [];
        for (const line of ['front', 'energy'] as LineType[]) {
          const arr = line === 'front' ? p.frontLine : p.energyLine;
          for (let slot = 0; slot < 4; slot++) {
            const u = arr[slot];
            if (u && u.rested && CARDS[u.cardId]?.type === 'Character') {
              options.push({
                id: u.uid,
                label: CARDS[u.cardId]?.name ?? u.cardId,
                cardId: u.cardId,
                unitUid: u.uid,
                seat: ctx.seat,
                line,
                slot,
                zone: 'field',
              });
            }
          }
        }
        if (options.length > 0) {
          state.pending = {
            id: `p_${state.nextUid++}`,
            seat: ctx.seat,
            kind: 'target_unit',
            title: `${sourceName} — Ready an Ally`,
            prompt: 'Select 1 Resting ally to switch to Active.',
            sourceCardId: ctx.sourceCardId,
            sourceSeat: ctx.seat,
            min: 0,
            max: 1,
            options,
            onBoardOnly: true,
            continuation: {
              kind: 'ability_op',
              data: { ctx, pendingOp: 'stand_ally' },
            },
          };
          return;
        }
        break;
      }

      case 'look_top_add': {
        const n = Math.min(op.count ?? 3, p.deck.length);
        if (n > 0) {
          const peeked = p.deck.splice(0, n);
          const options: ChoiceOption[] = peeked.map(c => ({
            id: c.uid,
            label: CARDS[c.cardId]?.name ?? c.cardId,
            cardId: c.cardId,
            seat: ctx.seat,
            zone: 'deck',
          }));
          state.pending = {
            id: `p_${state.nextUid++}`,
            seat: ctx.seat,
            kind: 'look_top',
            title: `${sourceName} — Peek Top ${n}`,
            prompt: `Choose up to 1 card from the top ${n} to add to your hand (rest go to bottom of deck).`,
            sourceCardId: ctx.sourceCardId,
            sourceSeat: ctx.seat,
            min: 0,
            max: 1,
            options,
            heldCards: peeked,
            continuation: {
              kind: 'ability_op',
              data: { ctx, pendingOp: 'look_top_add' },
            },
          };
          return;
        }
        break;
      }

      case 'mill_self': {
        const n = Math.min(op.count ?? 1, p.deck.length);
        for (let i = 0; i < n; i++) {
          const c = p.deck.shift()!;
          p.sideline.push(c);
        }
        if (n > 0) {
          addLog(state, {
            type: 'effect_resolve',
            seat: ctx.seat,
            cardId: ctx.sourceCardId,
            targetSeat: ctx.seat,
            targetZone: 'sideline',
            value: n,
            detail: `Sent top ${n} deck card(s) to Sideline`,
            message: `${sourceName}: sent top ${n} card${n > 1 ? 's' : ''} of deck to Sideline.`,
          });
        }
        break;
      }

      case 'recover_from_sideline': {
        if (p.sideline.length > 0) {
          const options: ChoiceOption[] = p.sideline.map(c => ({
            id: c.uid,
            label: CARDS[c.cardId]?.name ?? c.cardId,
            cardId: c.cardId,
            seat: ctx.seat,
            zone: 'sideline',
          }));
          state.pending = {
            id: `p_${state.nextUid++}`,
            seat: ctx.seat,
            kind: 'target_card',
            title: `${sourceName} — Retrieve from Sideline`,
            prompt: 'Choose up to 1 card from your Sideline to return to your hand.',
            sourceCardId: ctx.sourceCardId,
            sourceSeat: ctx.seat,
            min: 0,
            max: 1,
            options,
            continuation: {
              kind: 'ability_op',
              data: { ctx, pendingOp: 'recover_from_sideline' },
            },
          };
          return;
        }
        break;
      }

      case 'play_from_sideline': {
        const maxE = op.maxEnergy ?? 2;
        const openSlot = p.frontLine.findIndex(s => s === null);
        if (openSlot !== -1) {
          const cands = p.sideline.filter(c => {
            const d = CARDS[c.cardId];
            return d && d.type === 'Character' && d.reqEnergy <= maxE && d.apCost <= 1;
          });
          if (cands.length > 0) {
            const options: ChoiceOption[] = cands.map(c => ({
              id: c.uid,
              label: CARDS[c.cardId]?.name ?? c.cardId,
              cardId: c.cardId,
              seat: ctx.seat,
              zone: 'sideline',
            }));
            state.pending = {
              id: `p_${state.nextUid++}`,
              seat: ctx.seat,
              kind: 'target_card',
              title: `${sourceName} — Deploy from Sideline`,
              prompt: `Choose up to 1 Character (≤${maxE} Energy) from your Sideline to deploy Active onto your Front Line.`,
              sourceCardId: ctx.sourceCardId,
              sourceSeat: ctx.seat,
              min: 0,
              max: 1,
              options,
              continuation: {
                kind: 'ability_op',
                data: { ctx, pendingOp: 'play_from_sideline' },
              },
            };
            return;
          }
        }
        break;
      }

      case 'burn_life': {
        const amt = op.amount ?? 1;
        state.damageQueue = {
          targetSeat: oppSeat,
          remaining: amt,
          sourceCardId: ctx.sourceCardId,
          sourceSeat: ctx.seat,
          sourceSlot: ctx.sourceSlot,
          reason: 'effect',
        };
        return; // Caller/engine drains damageQueue
      }

      default:
        break;
    }
  }
}

export function resumeAbilityChoice(
  state: GameState,
  data: Record<string, unknown>,
  optionIds: string[],
): void {
  const ctx = data.ctx as AbilityExecContext;
  const pendingOp = data.pendingOp as string;
  const p = state.players[ctx.seat];
  const sourceDef = CARDS[ctx.sourceCardId];
  const sourceName = sourceDef?.name ?? ctx.sourceCardId;
  const chosenId = optionIds[0];

  if (pendingOp === 'discard_chosen') {
    for (const id of optionIds) {
      const idx = p.hand.findIndex(c => c.uid === id);
      if (idx !== -1) {
        const [removed] = p.hand.splice(idx, 1);
        p.sideline.push(removed);
        addLog(state, {
          type: 'hand_discard',
          seat: ctx.seat,
          cardId: removed.cardId,
          targetSeat: ctx.seat,
          targetZone: 'sideline',
          via: sourceName,
          message: `${p.deckName} sent ${CARDS[removed.cardId]?.name ?? removed.cardId} to Sideline (${sourceName}).`,
        });
      }
    }
  } else if (pendingOp === 'look_top_add') {
    const held = (state.pending?.heldCards ?? []).slice();
    let taken: CardInstance | null = null;
    for (const c of held) {
      if (chosenId && c.uid === chosenId && !taken) {
        taken = c;
      } else {
        p.deck.push(refreshInstanceUid(state, c));
      }
    }
    if (taken) {
      p.hand.push(refreshInstanceUid(state, taken));
      addLog(state, {
        type: 'effect_resolve',
        seat: ctx.seat,
        cardId: ctx.sourceCardId,
        targetCardId: taken.cardId,
        targetSeat: ctx.seat,
        targetZone: 'hand',
        detail: `Added ${CARDS[taken.cardId]?.name ?? taken.cardId} to hand`,
        message: `${sourceName}: added ${CARDS[taken.cardId]?.name ?? taken.cardId} to hand.`,
      });
    } else {
      addLog(state, {
        type: 'effect_resolve',
        seat: ctx.seat,
        cardId: ctx.sourceCardId,
        detail: 'Returned peeked cards to bottom of deck',
        message: `${sourceName}: returned peeked cards to the bottom of the deck.`,
      });
    }
  } else if (pendingOp === 'recover_from_sideline' && chosenId) {
    const idx = p.sideline.findIndex(c => c.uid === chosenId);
    if (idx !== -1) {
      const [rec] = p.sideline.splice(idx, 1);
      p.hand.push(refreshInstanceUid(state, rec));
      addLog(state, {
        type: 'effect_resolve',
        seat: ctx.seat,
        cardId: ctx.sourceCardId,
        targetCardId: rec.cardId,
        targetSeat: ctx.seat,
        targetZone: 'hand',
        detail: `Retrieved ${CARDS[rec.cardId]?.name ?? rec.cardId} from Sideline`,
        message: `${sourceName}: retrieved ${CARDS[rec.cardId]?.name ?? rec.cardId} from Sideline.`,
      });
    }
  } else if (pendingOp === 'play_from_sideline' && chosenId) {
    const idx = p.sideline.findIndex(c => c.uid === chosenId);
    const openSlot = p.frontLine.findIndex(s => s === null);
    if (idx !== -1 && openSlot !== -1) {
      const [card] = p.sideline.splice(idx, 1);
      const unit = makeFieldUnit(card, false, state.turn);
      p.frontLine[openSlot] = unit;
      addLog(state, {
        type: 'play_char',
        seat: ctx.seat,
        cardId: card.cardId,
        targetSeat: ctx.seat,
        targetLine: 'front',
        targetSlot: openSlot,
        via: sourceName,
        detail: `Deployed ${CARDS[card.cardId]?.name ?? card.cardId} from Sideline`,
        message: `${sourceName}: deployed ${CARDS[card.cardId]?.name ?? card.cardId} Active onto Front Line.`,
      });
    }
  } else if (chosenId) {
    const loc = findUnitLocation(state, chosenId);
    if (loc) {
      const targetDef = CARDS[loc.unit.cardId];
      const targetName = targetDef?.name ?? loc.unit.cardId;
      if (pendingOp === 'bp_buff_ally') {
        const amt = (data.amount as number) ?? 1000;
        loc.unit.tempBpTurn += amt;
        addLog(state, {
          type: 'unit_buff',
          seat: ctx.seat,
          cardId: ctx.sourceCardId,
          targetCardId: loc.unit.cardId,
          sourceLine: ctx.sourceLine,
          sourceSlot: ctx.sourceSlot,
          targetSeat: loc.seat,
          targetLine: loc.line,
          targetSlot: loc.slot,
          value: amt,
          detail: `+${amt} BP (now ${getEffectiveBp(state, loc.unit, loc.line)})`,
          message: `${sourceName} gave ${targetName} +${amt} BP this turn.`,
        });
      } else if (pendingOp === 'bp_debuff_enemy') {
        const amt = (data.amount as number) ?? 1000;
        loc.unit.tempBpTurn -= amt;
        const newBp = getEffectiveBp(state, loc.unit, loc.line);
        addLog(state, {
          type: 'unit_debuff',
          seat: ctx.seat,
          cardId: ctx.sourceCardId,
          targetCardId: loc.unit.cardId,
          sourceLine: ctx.sourceLine,
          sourceSlot: ctx.sourceSlot,
          targetSeat: loc.seat,
          targetLine: loc.line,
          targetSlot: loc.slot,
          value: amt,
          detail: `-${amt} BP (now ${newBp})`,
          message: `${sourceName} reduced ${targetName} by -${amt} BP (now ${newBp} BP).`,
        });
        if (newBp <= 0) {
          sidelineUnit(state, loc.seat, loc.line, loc.slot, '0 BP', ctx.seat, ctx.sourceCardId);
        }
      } else if (pendingOp === 'sideline_enemy') {
        sidelineUnit(state, loc.seat, loc.line, loc.slot, sourceName, ctx.seat, ctx.sourceCardId);
      } else if (pendingOp === 'bounce_enemy') {
        bounceUnitToHand(state, loc.seat, loc.line, loc.slot, sourceName, ctx.seat, ctx.sourceCardId);
      } else if (pendingOp === 'freeze_enemy') {
        loc.unit.rested = true;
        loc.unit.frozenNextActive = true;
        addLog(state, {
          type: 'unit_freeze',
          seat: ctx.seat,
          cardId: ctx.sourceCardId,
          targetCardId: loc.unit.cardId,
          sourceLine: ctx.sourceLine,
          sourceSlot: ctx.sourceSlot,
          targetSeat: loc.seat,
          targetLine: loc.line,
          targetSlot: loc.slot,
          detail: 'Rested & frozen next Start Phase',
          message: `${sourceName} rested and froze ${targetName}!`,
        });
      } else if (pendingOp === 'rest_enemy') {
        loc.unit.rested = true;
        addLog(state, {
          type: 'unit_freeze',
          seat: ctx.seat,
          cardId: ctx.sourceCardId,
          targetCardId: loc.unit.cardId,
          sourceLine: ctx.sourceLine,
          sourceSlot: ctx.sourceSlot,
          targetSeat: loc.seat,
          targetLine: loc.line,
          targetSlot: loc.slot,
          detail: 'Switched to Resting',
          message: `${sourceName} switched ${targetName} to Resting.`,
        });
      } else if (pendingOp === 'stand_ally') {
        loc.unit.rested = false;
        addLog(state, {
          type: 'effect_resolve',
          seat: ctx.seat,
          cardId: ctx.sourceCardId,
          targetCardId: loc.unit.cardId,
          targetSeat: loc.seat,
          targetLine: loc.line,
          targetSlot: loc.slot,
          detail: 'Switched to Active',
          message: `${sourceName} switched ${targetName} to Active.`,
        });
      }
    }
  }

  // Clear pending BEFORE continuing remaining ops
  state.pending = null;
  runAbilityOps(state, ctx);
}

export function logEventHelper(
  state: GameState,
  type: LogEventType,
  seat: Seat,
  message: string,
  extra: Partial<Omit<LogEntry, 'seq' | 'turn' | 'phase' | 'type' | 'seat' | 'message'>> = {},
): void {
  addLog(state, { type, seat, message, ...extra });
}
