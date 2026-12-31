import { CARDS } from '../data/cards';
import type { LineType, LogEntry, Seat } from '../engine';
import type { AnimSpeed } from './storage';

export type BeatKind =
  | 'attack'
  | 'block'
  | 'raid'
  | 'event'
  | 'trigger'
  | 'effect_damage'
  | 'float_pop';

export interface BattleBeat {
  id: string;
  seq: number;
  kind: BeatKind;
  seat: Seat;
  cardId?: string;
  targetCardId?: string;
  sourceSeat?: Seat;
  sourceLine?: LineType;
  sourceSlot?: number;
  targetSeat?: Seat;
  targetLine?: LineType;
  targetSlot?: number;
  targetZone?: LogEntry['targetZone'];
  headline: string;
  detail: string;
  durationMs: number;
  blocking: boolean; // True for Attack video, Event/Trigger/Raid/Effect-damage spotlight; false for floating pops!
  popText?: string;
  popTone?: 'damage' | 'buff' | 'debuff' | 'destroy' | 'freeze' | 'life';
}

/**
 * Computes comfortable reading duration scaled by word count (Rule 40 & gotchas.md gundam-forge).
 */
export function computeBeatDuration(kind: BeatKind, text: string, speed: AnimSpeed): number {
  if (speed === 'instant') return 0;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mult = speed === 'quick' ? 0.58 : 1.0;

  if (kind === 'attack') return Math.round(3000 * mult);
  if (kind === 'block') return Math.round(1900 * mult);
  if (kind === 'float_pop') return Math.round(2100 * mult);

  const base = kind === 'trigger' || kind === 'raid' || kind === 'event' ? 3200 : 2600;
  const raw = Math.min(5400, base + words * 155);
  return Math.round(raw * mult);
}

/**
 * Pure planner splitting fresh engine log entries into sequential presentation beats
 * (Gundam Forge v0.14.0+ `battleBeats.ts` + Rule 40 + 3-Tier Notification Discipline).
 */
export function planBattleBeats(
  entries: LogEntry[],
  humanSeat: Seat,
  speed: AnimSpeed,
): BattleBeat[] {
  if (speed === 'instant') return [];
  const beats: BattleBeat[] = [];

  for (const e of entries) {
    const cardName = e.cardId ? CARDS[e.cardId]?.name ?? e.cardId : '';
    const targetName = e.targetCardId ? CARDS[e.targetCardId]?.name ?? e.targetCardId : '';

    if (e.type === 'attack_declare' && e.cardId) {
      beats.push({
        id: `beat-${e.seq}-atk`,
        seq: e.seq,
        kind: 'attack',
        seat: e.seat,
        cardId: e.cardId,
        targetCardId: e.targetCardId,
        sourceSeat: e.seat,
        sourceLine: e.sourceLine ?? 'front',
        sourceSlot: e.sourceSlot,
        targetSeat: e.targetSeat,
        targetLine: e.targetLine,
        targetSlot: e.targetSlot,
        targetZone: e.targetZone ?? 'life',
        headline: e.targetCardId ? `SNIPE ATTACK — ${cardName}` : `ATTACK — ${cardName}`,
        detail: e.detail ?? e.message,
        durationMs: computeBeatDuration('attack', e.detail ?? e.message, speed),
        blocking: true,
      });
    } else if (e.type === 'block_declare' && e.cardId) {
      beats.push({
        id: `beat-${e.seq}-blk`,
        seq: e.seq,
        kind: 'block',
        seat: e.seat,
        cardId: e.cardId,
        targetCardId: e.targetCardId,
        sourceSeat: e.seat,
        sourceLine: 'front',
        sourceSlot: e.sourceSlot,
        targetSeat: e.targetSeat,
        targetLine: 'front',
        targetSlot: e.targetSlot,
        headline: `BLOCKED BY ${cardName}!`,
        detail: e.detail ?? e.message,
        durationMs: computeBeatDuration('block', e.detail ?? e.message, speed),
        blocking: true,
      });
    } else if (e.type === 'raid_char' && e.cardId) {
      beats.push({
        id: `beat-${e.seq}-raid`,
        seq: e.seq,
        kind: 'raid',
        seat: e.seat,
        cardId: e.cardId,
        targetCardId: e.targetCardId,
        sourceSeat: e.seat,
        sourceLine: e.sourceLine,
        sourceSlot: e.sourceSlot,
        targetSeat: e.targetSeat ?? e.seat,
        targetLine: e.targetLine ?? 'front',
        targetSlot: e.targetSlot,
        headline: `RAID EVOLUTION — ${cardName}!`,
        detail: e.detail ?? e.message,
        durationMs: computeBeatDuration('raid', e.detail ?? e.message, speed),
        blocking: true,
      });
    } else if (e.type === 'play_event' && e.cardId) {
      beats.push({
        id: `beat-${e.seq}-ev`,
        seq: e.seq,
        kind: 'event',
        seat: e.seat,
        cardId: e.cardId,
        sourceSeat: e.seat,
        headline: `EVENT ACTIVATED — ${cardName}`,
        detail: e.detail ?? e.message,
        durationMs: computeBeatDuration('event', e.detail ?? e.message, speed),
        blocking: true,
      });
    } else if (e.type === 'trigger_activate' && e.cardId) {
      beats.push({
        id: `beat-${e.seq}-trig`,
        seq: e.seq,
        kind: 'trigger',
        seat: e.seat,
        cardId: e.cardId,
        sourceSeat: e.seat,
        targetSeat: e.targetSeat,
        targetZone: 'life',
        headline: `LIFE TRIGGER — ${cardName}!`,
        detail: e.detail ?? e.message,
        durationMs: computeBeatDuration('trigger', e.detail ?? e.message, speed),
        blocking: true,
      });
    } else if (e.type === 'play_char' && e.seat !== humanSeat && e.cardId) {
      // Enemy deploys get a concise spotlight so player always follows opponent's turn!
      beats.push({
        id: `beat-${e.seq}-foeplay`,
        seq: e.seq,
        kind: 'event',
        seat: e.seat,
        cardId: e.cardId,
        targetSeat: e.targetSeat ?? e.seat,
        targetLine: e.targetLine,
        targetSlot: e.targetSlot,
        headline: `OPPONENT DEPLOYED — ${cardName}`,
        detail: e.detail ?? e.message,
        durationMs: computeBeatDuration('block', e.detail ?? e.message, speed),
        blocking: true,
      });
    } else if (e.type === 'unit_buff') {
      beats.push({
        id: `beat-${e.seq}-buff`,
        seq: e.seq,
        kind: 'float_pop',
        seat: e.seat,
        cardId: e.cardId,
        targetCardId: e.targetCardId,
        targetSeat: e.targetSeat,
        targetLine: e.targetLine,
        targetSlot: e.targetSlot,
        headline: e.detail ?? '+BP',
        detail: e.message,
        durationMs: computeBeatDuration('float_pop', '', speed),
        blocking: false,
        popText: e.value ? `+${e.value} BP` : (e.detail ?? '+BUFF'),
        popTone: 'buff',
      });
    } else if (e.type === 'unit_debuff') {
      beats.push({
        id: `beat-${e.seq}-debuff`,
        seq: e.seq,
        kind: 'float_pop',
        seat: e.seat,
        cardId: e.cardId,
        targetCardId: e.targetCardId,
        sourceSeat: e.seat,
        sourceLine: e.sourceLine,
        sourceSlot: e.sourceSlot,
        targetSeat: e.targetSeat,
        targetLine: e.targetLine,
        targetSlot: e.targetSlot,
        headline: `${cardName} → ${targetName}`,
        detail: e.detail ?? e.message,
        durationMs: computeBeatDuration('float_pop', '', speed),
        blocking: false,
        popText: e.value ? `-${e.value} BP` : '-BP',
        popTone: 'debuff',
      });
    } else if (e.type === 'unit_freeze') {
      beats.push({
        id: `beat-${e.seq}-frz`,
        seq: e.seq,
        kind: 'float_pop',
        seat: e.seat,
        cardId: e.cardId,
        targetCardId: e.targetCardId,
        targetSeat: e.targetSeat,
        targetLine: e.targetLine,
        targetSlot: e.targetSlot,
        headline: 'FROZEN',
        detail: e.message,
        durationMs: computeBeatDuration('float_pop', '', speed),
        blocking: false,
        popText: 'RESTED & FROZEN',
        popTone: 'freeze',
      });
    } else if (e.type === 'unit_sidelined') {
      beats.push({
        id: `beat-${e.seq}-ko`,
        seq: e.seq,
        kind: 'float_pop',
        seat: e.seat,
        cardId: e.cardId,
        targetCardId: e.targetCardId,
        targetSeat: e.targetSeat,
        targetLine: e.targetLine,
        targetSlot: e.targetSlot,
        headline: 'SIDELINED!',
        detail: e.message,
        durationMs: computeBeatDuration('float_pop', '', speed),
        blocking: false,
        popText: 'SIDELINED!',
        popTone: 'destroy',
      });
    } else if (e.type === 'life_damage') {
      beats.push({
        id: `beat-${e.seq}-life`,
        seq: e.seq,
        kind: 'float_pop',
        seat: e.seat,
        cardId: e.cardId,
        targetCardId: e.targetCardId,
        targetSeat: e.targetSeat,
        targetZone: 'life',
        headline: '-1 LIFE',
        detail: e.message,
        durationMs: computeBeatDuration('float_pop', '', speed),
        blocking: false,
        popText: '-1 LIFE!',
        popTone: 'life',
      });
    }
  }

  return beats;
}
