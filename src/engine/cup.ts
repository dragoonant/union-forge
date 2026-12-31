import { DECKS } from '../data/decks';
import { rngShuffle } from './rng';

export interface CupMatch {
  id: string;
  round: 1 | 2 | 3; // 1=QF, 2=SF, 3=Final
  slot: number;
  deckA: string | null;
  deckB: string | null;
  winnerDeck: string | null;
  playerInMatch: boolean;
}

export interface CupState {
  version: number;
  seed: number;
  playerDeckId: string;
  difficulty: 'easy' | 'normal' | 'hard';
  currentRound: 1 | 2 | 3;
  matches: CupMatch[];
  championDeckId: string | null;
  eliminated: boolean;
}

export function createCup(playerDeckId: string, difficulty: 'easy' | 'normal' | 'hard', seed: number): CupState {
  const others = DECKS.map(d => d.id).filter(id => id !== playerDeckId);
  const shuffled = rngShuffle(seed, others).items.slice(0, 7);
  const entrants = [playerDeckId, ...shuffled];

  const matches: CupMatch[] = [
    { id: 'qf-0', round: 1, slot: 0, deckA: entrants[0], deckB: entrants[1], winnerDeck: null, playerInMatch: true },
    { id: 'qf-1', round: 1, slot: 1, deckA: entrants[2], deckB: entrants[3], winnerDeck: null, playerInMatch: false },
    { id: 'qf-2', round: 1, slot: 2, deckA: entrants[4], deckB: entrants[5], winnerDeck: null, playerInMatch: false },
    { id: 'qf-3', round: 1, slot: 3, deckA: entrants[6], deckB: entrants[7], winnerDeck: null, playerInMatch: false },
    { id: 'sf-0', round: 2, slot: 0, deckA: null, deckB: null, winnerDeck: null, playerInMatch: false },
    { id: 'sf-1', round: 2, slot: 1, deckA: null, deckB: null, winnerDeck: null, playerInMatch: false },
    { id: 'fn-0', round: 3, slot: 0, deckA: null, deckB: null, winnerDeck: null, playerInMatch: false },
  ];

  return {
    version: 1,
    seed,
    playerDeckId,
    difficulty,
    currentRound: 1,
    matches,
    championDeckId: null,
    eliminated: false,
  };
}

export function getActivePlayerCupMatch(cup: CupState): CupMatch | null {
  if (cup.championDeckId || cup.eliminated) return null;
  return (
    cup.matches.find(
      m => m.round === cup.currentRound && m.playerInMatch && m.winnerDeck === null && m.deckA && m.deckB,
    ) ?? null
  );
}

export function recordCupMatchResult(cup: CupState, playerWon: boolean): CupState {
  const next: CupState = structuredClone(cup);
  const active = next.matches.find(m => m.round === next.currentRound && m.playerInMatch && !m.winnerDeck);
  if (!active || !active.deckA || !active.deckB) return next;

  const opponent = active.deckA === next.playerDeckId ? active.deckB : active.deckA;
  active.winnerDeck = playerWon ? next.playerDeckId : opponent;

  // Resolve other AI matches in the same round deterministically
  let s = next.seed + next.currentRound * 97;
  for (const m of next.matches) {
    if (m.round === next.currentRound && !m.winnerDeck && m.deckA && m.deckB) {
      s = (s * 1664525 + 1013904223) >>> 0;
      m.winnerDeck = s % 2 === 0 ? m.deckA : m.deckB;
    }
  }

  if (!playerWon) {
    next.eliminated = true;
    return next;
  }

  if (next.currentRound === 1) {
    const qfs = next.matches.filter(m => m.round === 1);
    const sf0 = next.matches.find(m => m.id === 'sf-0')!;
    const sf1 = next.matches.find(m => m.id === 'sf-1')!;
    sf0.deckA = qfs[0].winnerDeck;
    sf0.deckB = qfs[1].winnerDeck;
    sf0.playerInMatch = sf0.deckA === next.playerDeckId || sf0.deckB === next.playerDeckId;
    sf1.deckA = qfs[2].winnerDeck;
    sf1.deckB = qfs[3].winnerDeck;
    sf1.playerInMatch = sf1.deckA === next.playerDeckId || sf1.deckB === next.playerDeckId;
    next.currentRound = 2;
  } else if (next.currentRound === 2) {
    const sfs = next.matches.filter(m => m.round === 2);
    const fn = next.matches.find(m => m.id === 'fn-0')!;
    fn.deckA = sfs[0].winnerDeck;
    fn.deckB = sfs[1].winnerDeck;
    fn.playerInMatch = fn.deckA === next.playerDeckId || fn.deckB === next.playerDeckId;
    next.currentRound = 3;
  } else {
    next.championDeckId = next.playerDeckId;
  }

  return next;
}
