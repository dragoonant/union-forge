import type { AiDifficulty } from '../ai';
import type { CupState, DeckDef, GameState, MatchTrace, Seat } from '../engine';

export const STORAGE_KEYS = {
  SAVE: 'ua-save',
  TUTORIAL: 'ua-tutorial',
  DECKS: 'ua-decks',
  BGM: 'ua-bgm',
  CUP: 'ua-cup',
  PREFS: 'ua-prefs',
} as const;

export type AnimSpeed = 'full' | 'quick' | 'instant';

export interface SaveEnvelope {
  version: number;
  savedAt: number;
  setup: {
    deck0Id: string;
    deck1Id: string;
    deck0Name: string;
    deck1Name: string;
    humanSeat: Seat;
    difficulty: AiDifficulty;
  };
  state: GameState;
  trace: MatchTrace;
}

export interface UserPrefs {
  speed: AnimSpeed;
  muted: boolean;
  musicVolume: number;
  sfxVolume: number;
  autoPassStart: boolean;
}

export interface BgmPrefs {
  mode: 'auto-blend' | 'loop-current';
  trackId: string;
}

const DEFAULT_PREFS: UserPrefs = {
  speed: 'full',
  muted: false,
  musicVolume: 0.45,
  sfxVolume: 0.72,
  autoPassStart: false,
};

let lastStorageError: string | null = null;
export function getStorageError(): string | null {
  return lastStorageError;
}

function safeSet(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    lastStorageError = null;
    return true;
  } catch (err) {
    lastStorageError = `Browser refused storage (${key}): ${err instanceof Error ? err.message : String(err)}`;
    return false;
  }
}

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeMatchSave(env: SaveEnvelope): boolean {
  return safeSet(STORAGE_KEYS.SAVE, JSON.stringify(env));
}

export function clearMatchSave(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.SAVE);
  } catch {
    // ignore
  }
}

export function readMatchSave(): { save: SaveEnvelope | null; error: string | null } {
  const raw = safeGet(STORAGE_KEYS.SAVE);
  if (!raw) return { save: null, error: null };
  try {
    const parsed = JSON.parse(raw) as SaveEnvelope;
    if (!parsed || parsed.version !== 1 || !parsed.state || !parsed.setup || !Array.isArray(parsed.state.players)) {
      return { save: null, error: 'Saved match format is incompatible or corrupted.' };
    }
    if (parsed.state.winner !== null || parsed.state.phase === 'game_over') {
      clearMatchSave();
      return { save: null, error: null };
    }
    return { save: parsed, error: null };
  } catch {
    return { save: null, error: 'Saved match data could not be read (corrupted JSON).' };
  }
}

export function readCompletedLessons(): string[] {
  const raw = safeGet(STORAGE_KEYS.TUTORIAL);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markLessonCompleted(lessonId: string): string[] {
  const cur = new Set(readCompletedLessons());
  cur.add(lessonId);
  const arr = [...cur];
  safeSet(STORAGE_KEYS.TUTORIAL, JSON.stringify(arr));
  return arr;
}

export function readCustomDecks(): Record<string, DeckDef> {
  const raw = safeGet(STORAGE_KEYS.DECKS);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, DeckDef>) : {};
  } catch {
    return {};
  }
}

export function saveCustomDeck(deck: DeckDef): Record<string, DeckDef> {
  const all = readCustomDecks();
  all[deck.id] = deck;
  safeSet(STORAGE_KEYS.DECKS, JSON.stringify(all));
  return all;
}

export function deleteCustomDeck(deckId: string): Record<string, DeckDef> {
  const all = readCustomDecks();
  delete all[deckId];
  safeSet(STORAGE_KEYS.DECKS, JSON.stringify(all));
  return all;
}

export function readUserPrefs(): UserPrefs {
  const raw = safeGet(STORAGE_KEYS.PREFS);
  if (!raw) return { ...DEFAULT_PREFS };
  try {
    return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<UserPrefs>) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function writeUserPrefs(prefs: UserPrefs): void {
  safeSet(STORAGE_KEYS.PREFS, JSON.stringify(prefs));
}

export function readBgmPrefs(): BgmPrefs {
  const raw = safeGet(STORAGE_KEYS.BGM);
  if (!raw) return { mode: 'auto-blend', trackId: 'prism-overture' };
  try {
    const p = JSON.parse(raw) as Partial<BgmPrefs>;
    return {
      mode: p.mode === 'loop-current' ? 'loop-current' : 'auto-blend',
      trackId: typeof p.trackId === 'string' && p.trackId ? p.trackId : 'prism-overture',
    };
  } catch {
    return { mode: 'auto-blend', trackId: 'prism-overture' };
  }
}

export function writeBgmPrefs(prefs: BgmPrefs): void {
  safeSet(STORAGE_KEYS.BGM, JSON.stringify(prefs));
}

export function readCupState(): CupState | null {
  const raw = safeGet(STORAGE_KEYS.CUP);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CupState;
    return parsed && parsed.version === 1 ? parsed : null;
  } catch {
    return null;
  }
}

export function writeCupState(cup: CupState | null): void {
  if (!cup) {
    try {
      localStorage.removeItem(STORAGE_KEYS.CUP);
    } catch {
      // ignore
    }
    return;
  }
  safeSet(STORAGE_KEYS.CUP, JSON.stringify(cup));
}
