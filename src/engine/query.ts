import { CARDS } from '../data/cards';
import type {
  CardDef,
  CardInstance,
  FieldUnit,
  GameState,
  LineType,
  Seat,
  UaColor,
} from './types';

export function otherSeat(seat: Seat): Seat {
  return seat === 0 ? 1 : 0;
}

export function getCardDef(cardId: string): CardDef | undefined {
  return CARDS[cardId];
}

export function getCardDefOrThrow(cardId: string): CardDef {
  const def = CARDS[cardId];
  if (!def) throw new Error(`Unknown cardId: ${cardId}`);
  return def;
}

export function findUnitLocation(
  state: GameState,
  uid: string,
): { seat: Seat; line: LineType; slot: number; unit: FieldUnit } | null {
  for (const seat of [0, 1] as Seat[]) {
    const p = state.players[seat];
    for (let slot = 0; slot < 4; slot++) {
      const fu = p.frontLine[slot];
      if (fu && fu.uid === uid) return { seat, line: 'front', slot, unit: fu };
      const eu = p.energyLine[slot];
      if (eu && eu.uid === uid) return { seat, line: 'energy', slot, unit: eu };
    }
  }
  return null;
}

export function getGeneratedEnergy(state: GameState, seat: Seat): Record<UaColor, number> {
  const totals: Record<UaColor, number> = {
    Red: 0,
    Blue: 0,
    Yellow: 0,
    Green: 0,
    Purple: 0,
  };
  const p = state.players[seat];
  for (const unit of p.energyLine) {
    if (!unit) continue;
    const def = CARDS[unit.cardId];
    if (!def) continue;
    const amount = def.genEnergy + unit.tempExtraEnergyTurn;
    if (amount > 0) {
      totals[def.genColor] += amount;
    }
  }
  if (p.tempEnergyBonus > 0) {
    totals[p.color] += p.tempEnergyBonus;
  }
  return totals;
}

export function getTotalEnergyForColor(state: GameState, seat: Seat, color: UaColor): number {
  return getGeneratedEnergy(state, seat)[color];
}

export function meetsEnergyReq(state: GameState, seat: Seat, card: CardDef): boolean {
  if (card.reqEnergy <= 0) return true;
  return getGeneratedEnergy(state, seat)[card.color] >= card.reqEnergy;
}

export function getEffectiveBp(state: GameState, unit: FieldUnit, line?: LineType): number {
  const def = CARDS[unit.cardId];
  if (!def) return 0;
  let bp = def.bp;
  if (def.keywords.bpBonusOnTurn && unit.owner === state.activeSeat) {
    bp += def.keywords.bpBonusOnTurn;
  }
  const actualLine = line ?? findUnitLocation(state, unit.uid)?.line;
  if (def.keywords.bpBonusOnFront && actualLine === 'front') {
    bp += def.keywords.bpBonusOnFront;
  }
  bp += unit.tempBpTurn + unit.tempBpBattle;
  return Math.max(0, bp);
}

export function getEffectiveImpact(unit: FieldUnit): number {
  const def = CARDS[unit.cardId];
  if (!def) return 0;
  return (def.keywords.impact ?? 0) + unit.tempImpactTurn;
}

export function getEffectiveDamage(unit: FieldUnit): number {
  const def = CARDS[unit.cardId];
  if (!def) return 1;
  const base = def.keywords.damage ?? 1;
  return Math.max(base, 1 + unit.tempDamageTurn);
}

export function hasSnipe(unit: FieldUnit): boolean {
  const def = CARDS[unit.cardId];
  return Boolean(def?.keywords.snipe || unit.tempSnipeTurn);
}

export function hasStep(unit: FieldUnit): boolean {
  const def = CARDS[unit.cardId];
  return Boolean(def?.keywords.step || unit.tempStepTurn);
}

export function hasDoubleBlock(unit: FieldUnit): boolean {
  const def = CARDS[unit.cardId];
  return Boolean(def?.keywords.doubleBlock || unit.tempDoubleBlockTurn);
}

export function hasNullifyImpact(unit: FieldUnit): boolean {
  const def = CARDS[unit.cardId];
  return Boolean(def?.keywords.nullifyImpact || unit.tempNullifyImpactTurn);
}

export function canBlock(unit: FieldUnit): boolean {
  const def = CARDS[unit.cardId];
  if (!def || def.type !== 'Character') return false;
  if (unit.rested) return false;
  if (def.keywords.cannotBlock) return false;
  return true;
}

export function canAttack(state: GameState, seat: Seat, unit: FieldUnit, line: LineType): boolean {
  const def = CARDS[unit.cardId];
  if (!def || def.type !== 'Character') return false;
  if (line !== 'front') return false;
  if (unit.owner !== seat) return false;
  if (unit.rested) return false;
  // Official Union Arena Rule: Player 1 cannot attack on Turn 1!
  if (state.turn === 1 && seat === state.firstSeat) return false;
  return true;
}

export function matchesRaidTarget(raidCard: CardDef, baseUnit: FieldUnit): boolean {
  const req = raidCard.keywords.raidTarget;
  if (!req) return false;
  if (baseUnit.isRaided) return false; // Cannot Raid onto an already-Raided stack
  const baseDef = CARDS[baseUnit.cardId];
  if (!baseDef || baseDef.type !== 'Character') return false;
  return baseDef.name.toLowerCase().includes(req.toLowerCase());
}

export function getLegalRaidTargets(
  state: GameState,
  seat: Seat,
  raidCard: CardDef,
): { line: LineType; slot: number; unit: FieldUnit }[] {
  if (!raidCard.keywords.raidTarget) return [];
  const p = state.players[seat];
  const out: { line: LineType; slot: number; unit: FieldUnit }[] = [];
  for (let slot = 0; slot < 4; slot++) {
    const fu = p.frontLine[slot];
    if (fu && matchesRaidTarget(raidCard, fu)) {
      out.push({ line: 'front', slot, unit: fu });
    }
    const eu = p.energyLine[slot];
    if (eu && matchesRaidTarget(raidCard, eu)) {
      out.push({ line: 'energy', slot, unit: eu });
    }
  }
  return out;
}

export function countAllCardsForSeat(state: GameState, seat: Seat): number {
  const p = state.players[seat];
  let total = p.deck.length + p.hand.length + p.life.length + p.sideline.length + p.removal.length;
  for (const u of p.frontLine) {
    if (u) total += 1 + u.underCards.length;
  }
  for (const u of p.energyLine) {
    if (u) total += 1 + u.underCards.length;
  }
  if (state.pending?.heldCards) {
    for (const hc of state.pending.heldCards) {
      if (hc.owner === seat) total += 1;
    }
  }
  return total;
}

export function makeFreshUid(state: GameState, prefix = 'c'): string {
  const id = `${prefix}${state.nextUid}`;
  state.nextUid += 1;
  return id;
}

export function refreshInstanceUid(state: GameState, inst: CardInstance): CardInstance {
  return {
    uid: makeFreshUid(state, 'c'),
    cardId: inst.cardId,
    owner: inst.owner,
  };
}

export function makeFieldUnit(
  inst: CardInstance,
  rested: boolean,
  deployedTurn: number,
  underCards: CardInstance[] = [],
  isRaided = false,
): FieldUnit {
  return {
    uid: inst.uid,
    cardId: inst.cardId,
    owner: inst.owner,
    rested,
    frozenNextActive: false,
    underCards,
    tempBpTurn: 0,
    tempBpBattle: 0,
    tempImpactTurn: 0,
    tempDamageTurn: 0,
    tempSnipeTurn: false,
    tempNullifyImpactTurn: false,
    tempDoubleBlockTurn: false,
    tempStepTurn: false,
    tempExtraEnergyTurn: 0,
    sidelineAtEndMain: false,
    blockedCountThisTurn: 0,
    attackedThisTurn: false,
    usedAbilitiesThisTurn: [],
    deployedTurn,
    isRaided,
  };
}
