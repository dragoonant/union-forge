import { CARDS } from '../data/cards';
import {
  addLog,
  bounceUnitToHand,
  drawOneCard,
  setWinner,
  sidelineUnit,
  triggerUnitAbilities,
} from './effects';
import {
  canBlock,
  findUnitLocation,
  getEffectiveBp,
  getEffectiveDamage,
  getEffectiveImpact,
  getLegalRaidTargets,
  hasDoubleBlock,
  hasNullifyImpact,
  hasSnipe,
  makeFieldUnit,
  meetsEnergyReq,
  otherSeat,
  refreshInstanceUid,
} from './query';
import type { ChoiceOption, CombatPreview, GameState, LineType, Seat } from './types';

/**
 * Pure pre-commit Combat Forecast used by CombatForecastModal and AI evaluation.
 * Reflects official Union Arena BP battle rules:
 * - Attacker BP >= Defender BP => Defender is sidelined; if Impact > 0 and defender lacks Nullify Impact, deal Impact damage to defender's Life.
 * - Attacker BP < Defender BP => Attack fails; NEITHER character is sidelined!
 * - Unblocked => Deal 1 Life damage (or 2 if Damage 2).
 */
export function previewUnitCombat(
  state: GameState,
  attackerUid: string,
  defenderUid: string | null,
): CombatPreview {
  const atkLoc = findUnitLocation(state, attackerUid);
  if (!atkLoc) {
    throw new Error(`previewUnitCombat: attacker ${attackerUid} not on board`);
  }
  const atk = atkLoc.unit;
  const atkBp = getEffectiveBp(state, atk, atkLoc.line);
  const atkImpact = getEffectiveImpact(atk);
  const atkDamage = getEffectiveDamage(atk);
  const atkSnipe = hasSnipe(atk);
  const atkKws: string[] = [];
  if (atkImpact > 0) atkKws.push(`Impact ${atkImpact}`);
  if (atkDamage >= 2) atkKws.push(`Damage ${atkDamage}`);
  if (atkSnipe) atkKws.push('Snipe');
  if (atk.isRaided) atkKws.push('Raided');

  if (!defenderUid) {
    const opp = state.players[otherSeat(atkLoc.seat)];
    const openBlockers = opp.frontLine.filter(u => u && canBlock(u)).length;
    const notes: string[] = [];
    if (openBlockers > 0 && !atkSnipe) {
      notes.push(`Opponent has ${openBlockers} active Front Line blocker${openBlockers > 1 ? 's' : ''}.`);
    }
    if (atkDamage >= 2) {
      notes.push(`Unblocked hit deals ${atkDamage} Life damage!`);
    }
    return {
      attackerUid: atk.uid,
      attackerCardId: atk.cardId,
      attackerBp: atkBp,
      defenderUid: null,
      defenderCardId: null,
      defenderBp: 0,
      isSnipe: false,
      attackerWins: true,
      defenderDestroyed: false,
      attackerDestroyed: false,
      impactDamage: 0,
      impactNullified: false,
      unblockedDamage: atkDamage,
      attackerKeywords: atkKws,
      defenderKeywords: [],
      notes,
    };
  }

  const defLoc = findUnitLocation(state, defenderUid);
  if (!defLoc) {
    throw new Error(`previewUnitCombat: defender ${defenderUid} not on board`);
  }
  const def = defLoc.unit;
  const defBp = getEffectiveBp(state, def, defLoc.line);
  const defNullify = hasNullifyImpact(def);
  const defDouble = hasDoubleBlock(def);
  const defKws: string[] = [];
  if (defNullify) defKws.push('Nullify Impact');
  if (defDouble) defKws.push('Double Block');
  if (def.isRaided) defKws.push('Raided');

  const attackerWins = atkBp >= defBp;
  const impactNullified = attackerWins && atkImpact > 0 && defNullify;
  const impactDamage = attackerWins && atkImpact > 0 && !defNullify ? atkImpact : 0;

  const notes: string[] = [];
  if (attackerWins) {
    notes.push(`${CARDS[def.cardId]?.name} will be SIDELINED (${atkBp} ≥ ${defBp} BP).`);
    if (impactDamage > 0) {
      notes.push(`Impact deals ${impactDamage} Life damage through the block!`);
    } else if (impactNullified) {
      notes.push(`Nullify Impact cancels the attacker's Impact damage!`);
    }
  } else {
    notes.push(`Defense holds! ${CARDS[def.cardId]?.name} (${defBp} BP) stops the attack. Attacker survives (Union Arena rule).`);
    if (defDouble && def.blockedCountThisTurn === 0 && !atkSnipe) {
      notes.push('Double Block readies this defender after blocking!');
    }
  }

  return {
    attackerUid: atk.uid,
    attackerCardId: atk.cardId,
    attackerBp: atkBp,
    defenderUid: def.uid,
    defenderCardId: def.cardId,
    defenderBp: defBp,
    isSnipe: atkSnipe,
    attackerWins,
    defenderDestroyed: attackerWins,
    attackerDestroyed: false,
    impactDamage,
    impactNullified,
    unblockedDamage: atkDamage,
    attackerKeywords: atkKws,
    defenderKeywords: defKws,
    notes,
  };
}

export function resolveCurrentBattle(state: GameState): void {
  const b = state.battle;
  if (!b || b.damageResolved) return;
  b.damageResolved = true;

  const atkSeat = b.attackerSeat;
  const defSeat = otherSeat(atkSeat);
  const atkLoc = findUnitLocation(state, b.attackerUid);
  if (!atkLoc) {
    // Attacker left field before resolution
    state.battle = null;
    if (state.phase === 'battle_block') state.phase = 'attack';
    return;
  }

  const defenderUid = b.snipeTargetUid ?? b.blockerUid;
  const defLoc = defenderUid ? findUnitLocation(state, defenderUid) : null;

  if (defLoc) {
    const atkBp = getEffectiveBp(state, atkLoc.unit, atkLoc.line);
    const defBp = getEffectiveBp(state, defLoc.unit, defLoc.line);
    const atkName = CARDS[atkLoc.unit.cardId]?.name ?? atkLoc.unit.cardId;
    const defName = CARDS[defLoc.unit.cardId]?.name ?? defLoc.unit.cardId;
    const won = atkBp >= defBp;

    addLog(state, {
      type: 'battle_resolve',
      seat: atkSeat,
      cardId: atkLoc.unit.cardId,
      targetCardId: defLoc.unit.cardId,
      sourceLine: 'front',
      sourceSlot: atkLoc.slot,
      targetSeat: defSeat,
      targetLine: 'front',
      targetSlot: defLoc.slot,
      value: atkBp,
      detail: won
        ? `${atkName} (${atkBp}) defeated ${defName} (${defBp})`
        : `${defName} (${defBp}) blocked ${atkName} (${atkBp})`,
      message: won
        ? `${atkName} (${atkBp} BP) overwhelmed ${defName} (${defBp} BP)!`
        : `${defName} (${defBp} BP) held the line against ${atkName} (${atkBp} BP)!`,
    });

    if (won) {
      const impact = getEffectiveImpact(atkLoc.unit);
      const nullified = hasNullifyImpact(defLoc.unit);
      sidelineUnit(state, defSeat, 'front', defLoc.slot, 'Battle', atkSeat, atkLoc.unit.cardId);

      if (impact > 0 && !nullified) {
        state.damageQueue = {
          targetSeat: defSeat,
          remaining: impact,
          sourceCardId: atkLoc.unit.cardId,
          sourceSeat: atkSeat,
          sourceSlot: atkLoc.slot,
          reason: 'impact',
        };
      } else if (impact > 0 && nullified) {
        addLog(state, {
          type: 'effect_resolve',
          seat: defSeat,
          cardId: defLoc.unit.cardId,
          targetCardId: atkLoc.unit.cardId,
          detail: 'Nullify Impact cancelled Impact damage',
          message: `${defName}'s [Nullify Impact] negated ${atkName}'s Impact damage!`,
        });
      }
    } else if (!b.snipeTargetUid && hasDoubleBlock(defLoc.unit) && defLoc.unit.blockedCountThisTurn === 1) {
      // Official Double Block: stands back up after its first block each turn!
      defLoc.unit.rested = false;
      addLog(state, {
        type: 'effect_resolve',
        seat: defSeat,
        cardId: defLoc.unit.cardId,
        targetSeat: defSeat,
        targetLine: 'front',
        targetSlot: defLoc.slot,
        detail: 'Double Block readied after first block',
        message: `${defName} switched back to Active via [Double Block]!`,
      });
    }
  } else {
    // Unblocked direct attack on opponent's Life Area!
    const dmg = getEffectiveDamage(atkLoc.unit);
    state.damageQueue = {
      targetSeat: defSeat,
      remaining: dmg,
      sourceCardId: atkLoc.unit.cardId,
      sourceSeat: atkSeat,
      sourceSlot: atkLoc.slot,
      reason: 'direct',
    };
  }

  // Clear battle-scoped BP buffs
  atkLoc.unit.tempBpBattle = 0;
  if (defLoc) defLoc.unit.tempBpBattle = 0;

  drainDamageQueue(state);
}

/**
 * Processes queued Life damage one card at a time, firing official Union Arena Triggers
 * (Color, Special, Final, Active, Draw, Get, Raid) and pausing cleanly when a player choice is required.
 */
export function drainDamageQueue(state: GameState): void {
  while (state.damageQueue && state.damageQueue.remaining > 0 && state.pending === null && state.winner === null) {
    const dq = state.damageQueue;
    const victimSeat = dq.targetSeat;
    const victim = state.players[victimSeat];
    const atkSeat = otherSeat(victimSeat);

    if (victim.life.length === 0) {
      setWinner(state, atkSeat, 'life_zero', dq.sourceCardId);
      return;
    }

    dq.remaining -= 1;
    const flipped = victim.life.shift()!;
    const cardDef = CARDS[flipped.cardId];
    const cardName = cardDef?.name ?? flipped.cardId;
    state.players[atkSeat].damageDealt += 1;

    addLog(state, {
      type: 'life_damage',
      seat: atkSeat,
      cardId: dq.sourceCardId,
      targetCardId: flipped.cardId,
      sourceSeat: dq.sourceSeat,
      sourceSlot: dq.sourceSlot,
      targetSeat: victimSeat,
      targetZone: 'life',
      value: victim.life.length,
      detail: `${victim.deckName} took Life damage (${victim.life.length} Life left) — flipped ${cardName}`,
      message: `${victim.deckName} took 1 ${dq.reason === 'impact' ? 'Impact ' : ''}Life damage (${victim.life.length} left), revealing ${cardName}.`,
    });

    const trig = cardDef?.trigger ?? 'None';
    if (trig !== 'None') {
      victim.triggersFired += 1;
      addLog(state, {
        type: 'trigger_activate',
        seat: victimSeat,
        cardId: flipped.cardId,
        targetSeat: victimSeat,
        targetZone: 'life',
        detail: `[${trig.toUpperCase()} TRIGGER] ${cardDef?.triggerSummary ?? ''}`,
        message: `[${trig.toUpperCase()} TRIGGER] ${cardName}: ${cardDef?.triggerSummary ?? ''}`,
      });
    }

    // Resolve each official Bandai Trigger!
    if (trig === 'Get') {
      victim.hand.push(refreshInstanceUid(state, flipped));
    } else if (trig === 'Draw') {
      victim.sideline.push(flipped);
      drawOneCard(state, victimSeat, `${cardName} [Draw Trigger]`);
    } else if (trig === 'Final') {
      victim.sideline.push(flipped);
      // Official Bandai Final Trigger: If you have 0 Life, place top card of deck into Life Area!
      if (victim.life.length === 0 && victim.deck.length > 0) {
        const saved = victim.deck.shift()!;
        victim.life.push(saved);
        addLog(state, {
          type: 'effect_resolve',
          seat: victimSeat,
          cardId: flipped.cardId,
          targetSeat: victimSeat,
          targetZone: 'life',
          detail: 'FINAL SAVE! Added top deck card to Life (1 Life left)',
          message: `[FINAL TRIGGER] ${cardName} saved ${victim.deckName} from defeat — placed top deck card into Life Area!`,
        });
      }
    } else if (trig === 'Active') {
      victim.sideline.push(flipped);
      const options: ChoiceOption[] = [];
      for (const line of ['front', 'energy'] as LineType[]) {
        const arr = line === 'front' ? victim.frontLine : victim.energyLine;
        for (let slot = 0; slot < 4; slot++) {
          const u = arr[slot];
          if (u && CARDS[u.cardId]?.type === 'Character') {
            options.push({
              id: u.uid,
              label: `${CARDS[u.cardId]?.name ?? u.cardId} (${getEffectiveBp(state, u, line)} BP)`,
              cardId: u.cardId,
              unitUid: u.uid,
              seat: victimSeat,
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
          seat: victimSeat,
          kind: 'target_unit',
          title: `Active Trigger — ${cardName}`,
          prompt: 'Choose 1 of your Characters to switch to Active and gain +3000 BP until end of turn.',
          sourceCardId: flipped.cardId,
          sourceSeat: victimSeat,
          min: 0,
          max: 1,
          options,
          onBoardOnly: true,
          continuation: { kind: 'trigger_active', data: { sourceCardId: flipped.cardId } },
        };
        return;
      }
    } else if (trig === 'Special') {
      victim.sideline.push(flipped);
      const opp = state.players[atkSeat];
      const options: ChoiceOption[] = [];
      for (let slot = 0; slot < 4; slot++) {
        const u = opp.frontLine[slot];
        if (u) {
          options.push({
            id: u.uid,
            label: `${CARDS[u.cardId]?.name ?? u.cardId} (${getEffectiveBp(state, u, 'front')} BP)`,
            cardId: u.cardId,
            unitUid: u.uid,
            seat: atkSeat,
            line: 'front',
            slot,
            zone: 'field',
          });
        }
      }
      if (options.length > 0) {
        state.pending = {
          id: `p_${state.nextUid++}`,
          seat: victimSeat,
          kind: 'target_unit',
          title: `Special Trigger — ${cardName}`,
          prompt: 'Choose 1 enemy Front Line Character to sideline immediately!',
          sourceCardId: flipped.cardId,
          sourceSeat: victimSeat,
          min: 0,
          max: 1,
          options,
          onBoardOnly: true,
          continuation: { kind: 'trigger_special', data: { sourceCardId: flipped.cardId } },
        };
        return;
      }
    } else if (trig === 'Color') {
      victim.sideline.push(flipped);
      const paused = setupColorTriggerChoice(state, victimSeat, flipped.cardId, cardDef!.color);
      if (paused) return;
    } else if (trig === 'Raid' && cardDef) {
      const raidTargets = meetsEnergyReq(state, victimSeat, cardDef)
        ? getLegalRaidTargets(state, victimSeat, cardDef)
        : [];
      if (raidTargets.length > 0) {
        const options: ChoiceOption[] = [
          {
            id: 'ADD_TO_HAND',
            label: `Add ${cardName} to Hand`,
            cardId: flipped.cardId,
            seat: victimSeat,
            zone: 'hand',
          },
          ...raidTargets.map(t => ({
            id: `RAID:${t.unit.uid}`,
            label: `Raid onto ${CARDS[t.unit.cardId]?.name ?? t.unit.cardId} (${t.line === 'front' ? 'Front' : 'Energy'} #${t.slot + 1})`,
            cardId: t.unit.cardId,
            unitUid: t.unit.uid,
            seat: victimSeat,
            line: t.line,
            slot: t.slot,
            zone: 'field' as const,
          })),
        ];
        state.pending = {
          id: `p_${state.nextUid++}`,
          seat: victimSeat,
          kind: 'raid_trigger',
          title: `Raid Trigger — ${cardName}`,
          prompt: `Add ${cardName} to your hand, OR Raid it immediately onto a matching Character!`,
          sourceCardId: flipped.cardId,
          sourceSeat: victimSeat,
          min: 1,
          max: 1,
          options,
          heldCards: [flipped],
          continuation: { kind: 'trigger_raid', data: { sourceCardId: flipped.cardId } },
        };
        return;
      } else {
        // Cannot Raid right now -> official Raid trigger adds to hand!
        victim.hand.push(refreshInstanceUid(state, flipped));
      }
    } else {
      victim.sideline.push(flipped);
    }

    // Check lethal after this Life card's trigger finished (Final Trigger already saved if life was 0!)
    if (victim.life.length === 0) {
      setWinner(state, atkSeat, 'life_zero', dq.sourceCardId);
      return;
    }
  }

  // Damage queue complete
  if (state.damageQueue && state.damageQueue.remaining <= 0) {
    state.damageQueue = null;
  }
  if (state.pending === null && state.winner === null) {
    state.battle = null;
    if (state.phase === 'battle_block') {
      state.phase = 'attack';
    }
  }
}

function setupColorTriggerChoice(
  state: GameState,
  victimSeat: Seat,
  sourceCardId: string,
  color: string,
): boolean {
  const victim = state.players[victimSeat];
  const oppSeat = otherSeat(victimSeat);
  const opp = state.players[oppSeat];
  const cardName = CARDS[sourceCardId]?.name ?? sourceCardId;

  if (color === 'Red') {
    const options: ChoiceOption[] = [];
    for (let slot = 0; slot < 4; slot++) {
      const u = opp.frontLine[slot];
      if (u && getEffectiveBp(state, u, 'front') <= 2500) {
        options.push({
          id: u.uid,
          label: `${CARDS[u.cardId]?.name} (${getEffectiveBp(state, u, 'front')} BP)`,
          cardId: u.cardId,
          unitUid: u.uid,
          seat: oppSeat,
          line: 'front',
          slot,
          zone: 'field',
        });
      }
    }
    if (options.length > 0) {
      state.pending = {
        id: `p_${state.nextUid++}`,
        seat: victimSeat,
        kind: 'color_trigger',
        title: `Red Color Trigger — ${cardName}`,
        prompt: 'Choose 1 enemy Front Line Character (≤2500 BP) to sideline.',
        sourceCardId,
        sourceSeat: victimSeat,
        min: 0,
        max: 1,
        options,
        onBoardOnly: true,
        continuation: { kind: 'trigger_color_red', data: { sourceCardId } },
      };
      return true;
    }
  } else if (color === 'Blue') {
    const options: ChoiceOption[] = [];
    for (let slot = 0; slot < 4; slot++) {
      const u = opp.frontLine[slot];
      if (u && getEffectiveBp(state, u, 'front') <= 3500) {
        options.push({
          id: u.uid,
          label: `${CARDS[u.cardId]?.name} (${getEffectiveBp(state, u, 'front')} BP)`,
          cardId: u.cardId,
          unitUid: u.uid,
          seat: oppSeat,
          line: 'front',
          slot,
          zone: 'field',
        });
      }
    }
    if (options.length > 0) {
      state.pending = {
        id: `p_${state.nextUid++}`,
        seat: victimSeat,
        kind: 'color_trigger',
        title: `Blue Color Trigger — ${cardName}`,
        prompt: 'Choose 1 enemy Front Line Character (≤3500 BP) to return to their hand.',
        sourceCardId,
        sourceSeat: victimSeat,
        min: 0,
        max: 1,
        options,
        onBoardOnly: true,
        continuation: { kind: 'trigger_color_blue', data: { sourceCardId } },
      };
      return true;
    }
  } else if (color === 'Yellow') {
    const options: ChoiceOption[] = [];
    for (let slot = 0; slot < 4; slot++) {
      const u = opp.frontLine[slot];
      if (u) {
        options.push({
          id: u.uid,
          label: `${CARDS[u.cardId]?.name} (${getEffectiveBp(state, u, 'front')} BP)`,
          cardId: u.cardId,
          unitUid: u.uid,
          seat: oppSeat,
          line: 'front',
          slot,
          zone: 'field',
        });
      }
    }
    if (options.length > 0) {
      state.pending = {
        id: `p_${state.nextUid++}`,
        seat: victimSeat,
        kind: 'color_trigger',
        title: `Yellow Color Trigger — ${cardName}`,
        prompt: 'Choose 1 enemy Front Line Character to rest and freeze through their next Start Phase.',
        sourceCardId,
        sourceSeat: victimSeat,
        min: 0,
        max: 1,
        options,
        onBoardOnly: true,
        continuation: { kind: 'trigger_color_yellow', data: { sourceCardId } },
      };
      return true;
    }
  } else if (color === 'Green') {
    const hasOpen = victim.frontLine.some(s => s === null) || victim.energyLine.some(s => s === null);
    if (hasOpen) {
      const cands = victim.hand.filter(c => {
        const d = CARDS[c.cardId];
        return d && d.type === 'Character' && d.color === 'Green' && d.reqEnergy <= 2 && d.apCost <= 1;
      });
      if (cands.length > 0) {
        state.pending = {
          id: `p_${state.nextUid++}`,
          seat: victimSeat,
          kind: 'color_trigger',
          title: `Green Color Trigger — ${cardName}`,
          prompt: 'Play up to 1 Green Character (≤2 Energy, 1 AP) from your hand Active onto your field.',
          sourceCardId,
          sourceSeat: victimSeat,
          min: 0,
          max: 1,
          options: cands.map(c => ({
            id: c.uid,
            label: `${CARDS[c.cardId]?.name} (${CARDS[c.cardId]?.bp} BP)`,
            cardId: c.cardId,
            seat: victimSeat,
            zone: 'hand',
          })),
          continuation: { kind: 'trigger_color_green', data: { sourceCardId } },
        };
        return true;
      }
    }
  } else if (color === 'Purple') {
    const hasOpenFront = victim.frontLine.some(s => s === null);
    if (hasOpenFront) {
      const cands = victim.sideline.filter(c => {
        const d = CARDS[c.cardId];
        return d && d.type === 'Character' && d.color === 'Purple' && d.reqEnergy <= 2 && d.apCost <= 1;
      });
      if (cands.length > 0) {
        state.pending = {
          id: `p_${state.nextUid++}`,
          seat: victimSeat,
          kind: 'color_trigger',
          title: `Purple Color Trigger — ${cardName}`,
          prompt: 'Play up to 1 Purple Character (≤2 Energy, 1 AP) from your Sideline Active onto your Front Line.',
          sourceCardId,
          sourceSeat: victimSeat,
          min: 0,
          max: 1,
          options: cands.map(c => ({
            id: c.uid,
            label: `${CARDS[c.cardId]?.name} (${CARDS[c.cardId]?.bp} BP)`,
            cardId: c.cardId,
            seat: victimSeat,
            zone: 'sideline',
          })),
          continuation: { kind: 'trigger_color_purple', data: { sourceCardId } },
        };
        return true;
      }
    }
  }
  return false;
}

export function resumeTriggerChoice(
  state: GameState,
  kind: string,
  data: Record<string, unknown>,
  optionIds: string[],
): void {
  const sourceCardId = data.sourceCardId as string;
  const sourceName = CARDS[sourceCardId]?.name ?? sourceCardId;
  const victimSeat = state.pending!.seat;
  const victim = state.players[victimSeat];
  const chosenId = optionIds[0];
  const held = (state.pending?.heldCards ?? []).slice();

  state.pending = null;

  if (kind === 'trigger_active' && chosenId) {
    const loc = findUnitLocation(state, chosenId);
    if (loc) {
      loc.unit.rested = false;
      loc.unit.tempBpTurn += 3000;
      addLog(state, {
        type: 'unit_buff',
        seat: victimSeat,
        cardId: sourceCardId,
        targetCardId: loc.unit.cardId,
        targetSeat: loc.seat,
        targetLine: loc.line,
        targetSlot: loc.slot,
        value: 3000,
        detail: `Active & +3000 BP (now ${getEffectiveBp(state, loc.unit, loc.line)})`,
        message: `[ACTIVE TRIGGER] ${CARDS[loc.unit.cardId]?.name} switched to Active and gained +3000 BP!`,
      });
    }
  } else if (kind === 'trigger_special' && chosenId) {
    const loc = findUnitLocation(state, chosenId);
    if (loc) {
      sidelineUnit(state, loc.seat, loc.line, loc.slot, `${sourceName} [Special Trigger]`, victimSeat, sourceCardId);
    }
  } else if (kind === 'trigger_color_red' && chosenId) {
    const loc = findUnitLocation(state, chosenId);
    if (loc) {
      sidelineUnit(state, loc.seat, loc.line, loc.slot, `${sourceName} [Red Color Trigger]`, victimSeat, sourceCardId);
    }
  } else if (kind === 'trigger_color_blue' && chosenId) {
    const loc = findUnitLocation(state, chosenId);
    if (loc) {
      bounceUnitToHand(state, loc.seat, loc.line, loc.slot, `${sourceName} [Blue Color Trigger]`, victimSeat, sourceCardId);
    }
  } else if (kind === 'trigger_color_yellow' && chosenId) {
    const loc = findUnitLocation(state, chosenId);
    if (loc) {
      loc.unit.rested = true;
      loc.unit.frozenNextActive = true;
      addLog(state, {
        type: 'unit_freeze',
        seat: victimSeat,
        cardId: sourceCardId,
        targetCardId: loc.unit.cardId,
        targetSeat: loc.seat,
        targetLine: loc.line,
        targetSlot: loc.slot,
        detail: 'Rested & frozen next Start Phase',
        message: `[YELLOW COLOR TRIGGER] Rested and froze ${CARDS[loc.unit.cardId]?.name}!`,
      });
    }
  } else if (kind === 'trigger_color_green' && chosenId) {
    const idx = victim.hand.findIndex(c => c.uid === chosenId);
    if (idx !== -1) {
      const frontSlot = victim.frontLine.findIndex(s => s === null);
      const energySlot = victim.energyLine.findIndex(s => s === null);
      const line: LineType = frontSlot !== -1 ? 'front' : 'energy';
      const slot = frontSlot !== -1 ? frontSlot : energySlot;
      if (slot !== -1) {
        const [card] = victim.hand.splice(idx, 1);
        const unit = makeFieldUnit(card, false, state.turn);
        if (line === 'front') victim.frontLine[slot] = unit;
        else victim.energyLine[slot] = unit;
        addLog(state, {
          type: 'play_char',
          seat: victimSeat,
          cardId: card.cardId,
          targetSeat: victimSeat,
          targetLine: line,
          targetSlot: slot,
          via: 'Green Color Trigger',
          message: `[GREEN COLOR TRIGGER] Deployed ${CARDS[card.cardId]?.name} Active onto ${line === 'front' ? 'Front' : 'Energy'} Line!`,
        });
      }
    }
  } else if (kind === 'trigger_color_purple' && chosenId) {
    const idx = victim.sideline.findIndex(c => c.uid === chosenId);
    const slot = victim.frontLine.findIndex(s => s === null);
    if (idx !== -1 && slot !== -1) {
      const [card] = victim.sideline.splice(idx, 1);
      const unit = makeFieldUnit(card, false, state.turn);
      victim.frontLine[slot] = unit;
      addLog(state, {
        type: 'play_char',
        seat: victimSeat,
        cardId: card.cardId,
        targetSeat: victimSeat,
        targetLine: 'front',
        targetSlot: slot,
        via: 'Purple Color Trigger',
        message: `[PURPLE COLOR TRIGGER] Deployed ${CARDS[card.cardId]?.name} Active from Sideline onto Front Line!`,
      });
    }
  } else if (kind === 'trigger_raid') {
    const card = held[0];
    if (!card) return;
    if (!chosenId || chosenId === 'ADD_TO_HAND') {
      victim.hand.push(refreshInstanceUid(state, card));
    } else if (chosenId.startsWith('RAID:')) {
      const targetUid = chosenId.slice(5);
      const loc = findUnitLocation(state, targetUid);
      if (loc && loc.seat === victimSeat) {
        const under = [
          { uid: loc.unit.uid, cardId: loc.unit.cardId, owner: loc.unit.owner },
          ...loc.unit.underCards,
        ];
        // Clear base slot
        if (loc.line === 'front') victim.frontLine[loc.slot] = null;
        else victim.energyLine[loc.slot] = null;
        // Prefer Front Line if open, else stay in base slot
        const openFront = victim.frontLine.findIndex(s => s === null);
        const destLine: LineType = loc.line === 'front' || openFront !== -1 ? 'front' : 'energy';
        const destSlot = loc.line === 'front' ? loc.slot : openFront !== -1 ? openFront : loc.slot;
        const raided = makeFieldUnit(card, false, state.turn, under, true);
        if (destLine === 'front') victim.frontLine[destSlot] = raided;
        else victim.energyLine[destSlot] = raided;
        victim.raidsPerformed += 1;
        addLog(state, {
          type: 'raid_char',
          seat: victimSeat,
          cardId: card.cardId,
          targetCardId: loc.unit.cardId,
          targetSeat: victimSeat,
          targetLine: destLine,
          targetSlot: destSlot,
          via: 'Raid Trigger',
          detail: `Raided ${CARDS[card.cardId]?.name} from Life onto ${CARDS[loc.unit.cardId]?.name}!`,
          message: `[RAID TRIGGER] Raided ${CARDS[card.cardId]?.name} Active onto ${CARDS[loc.unit.cardId]?.name}!`,
        });
        triggerUnitAbilities(state, victimSeat, raided, destLine, destSlot, 'when_played');
        if (state.pending) return;
      } else {
        victim.hand.push(refreshInstanceUid(state, card));
      }
    }
  }

  // Check if victim's Life is 0 after resolving trigger
  if (victim.life.length === 0) {
    setWinner(state, otherSeat(victimSeat), 'life_zero', state.damageQueue?.sourceCardId);
    return;
  }

  // Continue draining remaining damage if any!
  drainDamageQueue(state);
}
