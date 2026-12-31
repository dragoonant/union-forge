import React, { useCallback, useEffect, useRef, useState } from 'react';
import { requestAiAction } from '../ai';
import type { AiDifficulty } from '../ai';
import { soundDirector } from '../audio/audio';
import { DECKS, DECKS_BY_ID } from '../data/decks';
import {
  apply,
  createGame,
  getDecisionSeat,
  makeTrace,
  recordCupMatchResult,
  view,
} from '../engine';
import type { Action, CupState, DeckDef, GameState, Seat } from '../engine';
import { DOJO_LESSONS } from '../tutorial/lessons';
import type { DojoLesson } from '../tutorial/lessons';
import { BattleArena } from './BattleArena';
import { planBattleBeats } from './battleBeats';
import type { BattleBeat } from './battleBeats';
import { BgmJukeboxModal } from './BgmJukeboxModal';
import { CardAnatomyLesson } from './CardAnatomyLesson';
import type { ZoomRequest } from './CardFace';
import { CardZoom } from './CardZoom';
import { CupBracket } from './CupBracket';
import { DeckBuilder } from './DeckBuilder';
import { DeckPicker } from './DeckPicker';
import { HowToPlayModal } from './HowToPlayModal';
import {
  clearMatchSave,
  deleteCustomDeck,
  markLessonCompleted,
  readCompletedLessons,
  readCupState,
  readCustomDecks,
  readMatchSave,
  readUserPrefs,
  saveCustomDeck,
  writeCupState,
  writeMatchSave,
  writeUserPrefs,
} from './storage';
import type { AnimSpeed, SaveEnvelope } from './storage';
import { TitleScreen } from './TitleScreen';
import { TutorialDojo } from './TutorialDojo';

type Screen = 'title' | 'picker' | 'builder' | 'cup' | 'dojo' | 'lesson1' | 'battle';

export const App: React.FC = () => {
  const urlParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const autoPlayBoth = urlParams.has('auto');
  const fastMode = urlParams.has('fast');

  const [screen, setScreen] = useState<Screen>('title');
  const [prefs, setPrefs] = useState(() => {
    const p = readUserPrefs();
    return fastMode ? { ...p, speed: 'instant' as AnimSpeed } : p;
  });
  const [customDecks, setCustomDecks] = useState<Record<string, DeckDef>>(() => readCustomDecks());
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => readCompletedLessons());
  const [cup, setCup] = useState<CupState | null>(() => readCupState());

  const initialSave = readMatchSave();
  const [savedMatch, setSavedMatch] = useState<SaveEnvelope | null>(initialSave.save);
  const [saveError, setSaveError] = useState<string | null>(initialSave.error);

  // Active match state
  const [matchState, setMatchState] = useState<GameState | null>(null);
  const [matchMeta, setMatchMeta] = useState<{
    deck0Id: string;
    deck1Id: string;
    humanSeat: Seat;
    difficulty: AiDifficulty;
    inCup: boolean;
    dojoLesson: DojoLesson | null;
    dojoFreePlay: boolean;
  }>({
    deck0Id: DECKS[0].id,
    deck1Id: DECKS[1].id,
    humanSeat: 0,
    difficulty: 'normal',
    inCup: false,
    dojoLesson: null,
    dojoFreePlay: false,
  });

  // Rule 40 FIFO Beat Queue
  const [blockingQueue, setBlockingQueue] = useState<BattleBeat[]>([]);
  const [floatingBeats, setFloatingBeats] = useState<BattleBeat[]>([]);
  const seenLogSeqRef = useRef(0);

  // Modals & Zoom
  const [zoom, setZoom] = useState<ZoomRequest | null>(null);
  const [jukeboxOpen, setJukeboxOpen] = useState(false);
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);

  const showZoom = useCallback((req: ZoomRequest) => {
    setZoom(prev => {
      // Never let stray mouse hover overwrite a pinned log preview! (gotchas.md gundam-forge)
      if (prev?.pinned && !req.pinned) return prev;
      return req;
    });
  }, []);

  const hideZoom = useCallback(() => {
    setZoom(prev => (prev?.pinned ? prev : null));
  }, []);

  // Global Escape / window blur zoom cleanup (Rule 32)
  useEffect(() => {
    const clearAllZoom = () => setZoom(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(null);
    };
    window.addEventListener('blur', clearAllZoom);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('blur', clearAllZoom);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  // Persist save envelope after every accepted action (Rule 22 — never overwrite main save during Dojo!)
  const persistIfMatch = useCallback(
    (nextState: GameState, meta: typeof matchMeta) => {
      if (meta.dojoLesson) return;
      if (nextState.winner !== null || nextState.phase === 'game_over') {
        clearMatchSave();
        setSavedMatch(null);
        if (meta.inCup) {
          setCup(prevCup => {
            if (!prevCup) return prevCup;
            const updated = recordCupMatchResult(prevCup, nextState.winner === meta.humanSeat);
            writeCupState(updated);
            return updated;
          });
        }
        return;
      }
      const d0 = customDecks[meta.deck0Id] ?? DECKS_BY_ID[meta.deck0Id];
      const d1 = customDecks[meta.deck1Id] ?? DECKS_BY_ID[meta.deck1Id];
      const env: SaveEnvelope = {
        version: 1,
        savedAt: Date.now(),
        setup: {
          deck0Id: meta.deck0Id,
          deck1Id: meta.deck1Id,
          deck0Name: d0?.name ?? meta.deck0Id,
          deck1Name: d1?.name ?? meta.deck1Id,
          humanSeat: meta.humanSeat,
          difficulty: meta.difficulty,
        },
        state: nextState,
        trace: makeTrace(nextState),
      };
      writeMatchSave(env);
      setSavedMatch(env);
    },
    [customDecks],
  );

  // Queue fresh log beats & play log-driven SFX (Rule 34 & Rule 40)
  const ingestLogBeats = useCallback(
    (nextState: GameState, humanSeat: Seat, speed: AnimSpeed) => {
      const fresh = nextState.log.filter(e => e.seq > seenLogSeqRef.current);
      if (fresh.length === 0) return;
      seenLogSeqRef.current = fresh[fresh.length - 1].seq;

      for (const e of fresh) {
        if (e.type === 'trigger_activate') soundDirector.playSfx('trigger_chime');
        else if (e.type === 'life_damage') soundDirector.playSfx('life_hit');
        else if (e.type === 'unit_sidelined') soundDirector.playSfx('unit_sidelined');
        else if (e.type === 'coin_flip') soundDirector.playSfx('coin_flip');
      }

      const planned = planBattleBeats(fresh, humanSeat, speed);
      const blocking = planned.filter(b => b.blocking);
      const floats = planned.filter(b => !b.blocking);
      if (blocking.length > 0) setBlockingQueue(prev => [...prev, ...blocking]);
      if (floats.length > 0) setFloatingBeats(prev => [...prev.slice(-10), ...floats]);
    },
    [],
  );

  const dispatchAction = useCallback(
    (action: Action) => {
      setZoom(null);
      setMatchState(prev => {
        if (!prev || prev.winner !== null) return prev;
        try {
          const next = apply(prev, action);
          ingestLogBeats(next, matchMeta.humanSeat, prefs.speed);
          persistIfMatch(next, matchMeta);
          return next;
        } catch (err) {
          console.error('Action rejected:', action, err);
          return prev;
        }
      });
    },
    [ingestLogBeats, matchMeta, persistIfMatch, prefs.speed],
  );

  const startNewMatch = useCallback(
    (deck0Id: string, deck1Id: string, difficulty: AiDifficulty, inCup = false, seed?: number) => {
      void soundDirector.wake();
      const s = seed ?? ((Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0);
      const st = createGame({ seed: s, deck0Id, deck1Id, customDecks });
      const meta = {
        deck0Id,
        deck1Id,
        humanSeat: 0 as Seat,
        difficulty,
        inCup,
        dojoLesson: null,
        dojoFreePlay: false,
      };
      seenLogSeqRef.current = st.log.length;
      setBlockingQueue([]);
      setFloatingBeats([]);
      setMatchMeta(meta);
      setMatchState(st);
      persistIfMatch(st, meta);
      setScreen('battle');
    },
    [customDecks, persistIfMatch],
  );

  const startDojoLesson = useCallback((lesson: DojoLesson) => {
    void soundDirector.wake();
    if (lesson.isVisualPrimer) {
      setScreen('lesson1');
      return;
    }
    if (!lesson.setup) return;
    const st = lesson.setup();
    seenLogSeqRef.current = st.log.length;
    setBlockingQueue([]);
    setFloatingBeats([]);
    setMatchMeta({
      deck0Id: st.players[0].deckId,
      deck1Id: st.players[1].deckId,
      humanSeat: 0,
      difficulty: 'normal',
      inCup: false,
      dojoLesson: lesson,
      dojoFreePlay: false,
    });
    setMatchState(st);
    setScreen('battle');
  }, []);

  // AI Turn Driver — pauses while Rule 40 spotlight queue is displaying!
  const aiBusyRef = useRef(false);
  useEffect(() => {
    if (screen !== 'battle' || !matchState || matchState.winner !== null) return;
    if (blockingQueue.length > 0) return;

    const decSeat = getDecisionSeat(matchState);
    if (decSeat === null) return;
    const aiShouldMove = autoPlayBoth || decSeat !== matchMeta.humanSeat;
    if (!aiShouldMove || aiBusyRef.current) return;

    aiBusyRef.current = true;
    const delayMs = prefs.speed === 'instant' || fastMode ? 25 : prefs.speed === 'quick' ? 240 : 420;
    let cancelled = false;

    const timer = window.setTimeout(() => {
      const diff = matchMeta.difficulty;
      requestAiAction(matchState, decSeat, diff)
        .then(act => {
          aiBusyRef.current = false;
          if (!cancelled) dispatchAction(act);
        })
        .catch(err => {
          aiBusyRef.current = false;
          console.error('AI error:', err);
        });
    }, delayMs);

    // Watchdog prevents AI stall if worker ever delays
    const watchdog = window.setTimeout(() => {
      aiBusyRef.current = false;
    }, 6000);

    return () => {
      cancelled = true;
      aiBusyRef.current = false;
      window.clearTimeout(timer);
      window.clearTimeout(watchdog);
    };
  }, [screen, matchState, blockingQueue.length, autoPlayBoth, fastMode, matchMeta, prefs.speed, dispatchAction]);

  // Expose read-only + E2E test hook (gotchas.md magitek-wars & gundam-forge)
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__unionForge = {
      getState: () => matchState,
      startMatch: (d0: string, d1: string, seed = 42, diff: AiDifficulty = 'normal') =>
        startNewMatch(d0, d1, diff, false, seed),
      setStateForTest: (st: GameState) => {
        seenLogSeqRef.current = st.log.length;
        setBlockingQueue([]);
        setFloatingBeats([]);
        setMatchState(st);
        setScreen('battle');
      },
      setSpeed: (sp: AnimSpeed) => setPrefs(prev => ({ ...prev, speed: sp })),
      decks: DECKS.map(d => d.id),
    };
  }, [matchState, startNewMatch]);

  const cycleSpeed = () => {
    const order: AnimSpeed[] = ['full', 'quick', 'instant'];
    const next = order[(order.indexOf(prefs.speed) + 1) % order.length];
    const updated = { ...prefs, speed: next };
    setPrefs(updated);
    writeUserPrefs(updated);
  };

  return (
    <>
      {screen === 'title' && (
        <TitleScreen
          save={savedMatch}
          saveError={saveError}
          completedLessons={completedLessons.length}
          totalLessons={DOJO_LESSONS.length}
          onContinue={() => {
            if (!savedMatch) return;
            void soundDirector.wake();
            seenLogSeqRef.current = savedMatch.state.log.length;
            setBlockingQueue([]);
            setFloatingBeats([]);
            setMatchMeta({
              deck0Id: savedMatch.setup.deck0Id,
              deck1Id: savedMatch.setup.deck1Id,
              humanSeat: savedMatch.setup.humanSeat,
              difficulty: savedMatch.setup.difficulty,
              inCup: false,
              dojoLesson: null,
              dojoFreePlay: false,
            });
            setMatchState(savedMatch.state);
            setScreen('battle');
          }}
          onDiscardSave={() => {
            clearMatchSave();
            setSavedMatch(null);
            setSaveError(null);
          }}
          onQuickDuel={() => setScreen('picker')}
          onOpenDojo={() => setScreen('dojo')}
          onOpenDeckBuilder={() => setScreen('builder')}
          onOpenCup={() => setScreen('cup')}
          onOpenJukebox={() => setJukeboxOpen(true)}
          onOpenHowToPlay={() => setHowToPlayOpen(true)}
        />
      )}

      {screen === 'picker' && (
        <DeckPicker
          customDecks={customDecks}
          initialDeck0={matchMeta.deck0Id}
          initialDeck1={matchMeta.deck1Id}
          initialDifficulty={matchMeta.difficulty}
          onStartMatch={(d0, d1, diff) => startNewMatch(d0, d1, diff, false)}
          onBack={() => setScreen('title')}
          onShowZoom={showZoom}
          onHideZoom={hideZoom}
        />
      )}

      {screen === 'builder' && (
        <DeckBuilder
          customDecks={customDecks}
          onSaveDeck={d => setCustomDecks(saveCustomDeck(d))}
          onDeleteDeck={id => setCustomDecks(deleteCustomDeck(id))}
          onBack={() => setScreen('title')}
          onShowZoom={showZoom}
          onHideZoom={hideZoom}
        />
      )}

      {screen === 'cup' && (
        <CupBracket
          cup={cup}
          onUpdateCup={next => {
            writeCupState(next);
            setCup(next);
          }}
          onPlayCupMatch={(d0, d1, diff) => startNewMatch(d0, d1, diff, true)}
          onBack={() => setScreen('title')}
        />
      )}

      {screen === 'dojo' && (
        <TutorialDojo
          completedIds={completedLessons}
          onStartLesson={startDojoLesson}
          onBack={() => setScreen('title')}
        />
      )}

      {screen === 'lesson1' && (
        <CardAnatomyLesson
          onComplete={() => {
            setCompletedLessons(markLessonCompleted('lesson-1-anatomy'));
            const next = DOJO_LESSONS[1];
            if (next) startDojoLesson(next);
            else setScreen('dojo');
          }}
          onBack={() => setScreen('dojo')}
          onShowZoom={showZoom}
          onHideZoom={hideZoom}
        />
      )}

      {screen === 'battle' && matchState && (
        <BattleArena
          state={view(matchState, matchMeta.humanSeat)}
          humanSeat={matchMeta.humanSeat}
          speed={prefs.speed}
          inCup={matchMeta.inCup}
          dojoLesson={matchMeta.dojoLesson}
          dojoFreePlay={matchMeta.dojoFreePlay}
          activeBeat={blockingQueue[0] ?? null}
          queuedBeatCount={Math.max(0, blockingQueue.length - 1)}
          floatingBeats={floatingBeats}
          onAdvanceBeat={() => setBlockingQueue(prev => prev.slice(1))}
          onSkipAllBeats={() => setBlockingQueue([])}
          onDispatch={dispatchAction}
          onShowZoom={showZoom}
          onHideZoom={hideZoom}
          onCycleSpeed={cycleSpeed}
          onOpenJukebox={() => setJukeboxOpen(true)}
          onOpenHowToPlay={() => setHowToPlayOpen(true)}
          onRematch={() =>
            startNewMatch(matchMeta.deck0Id, matchMeta.deck1Id, matchMeta.difficulty, matchMeta.inCup)
          }
          onReturnTitle={() => {
            setZoom(null);
            setScreen(matchMeta.dojoLesson ? 'dojo' : 'title');
          }}
          onContinueCup={() => setScreen('cup')}
          onDojoComplete={id => setCompletedLessons(markLessonCompleted(id))}
          onReplayDojoLesson={() => {
            if (matchMeta.dojoLesson) startDojoLesson(matchMeta.dojoLesson);
          }}
          onKeepPlayingDojo={() => setMatchMeta(prev => ({ ...prev, dojoFreePlay: true }))}
          onNextDojoLesson={() => {
            if (!matchMeta.dojoLesson) return;
            const idx = DOJO_LESSONS.findIndex(l => l.id === matchMeta.dojoLesson!.id);
            const next = DOJO_LESSONS[idx + 1];
            if (next) startDojoLesson(next);
            else setScreen('dojo');
          }}
        />
      )}

      {/* Global CardZoom placed strictly AWAY from cursor / finger (Rule 32 & Rule 43) */}
      <CardZoom zoom={zoom} onDismissPinned={() => setZoom(null)} />

      {jukeboxOpen && <BgmJukeboxModal onClose={() => setJukeboxOpen(false)} />}
      {howToPlayOpen && <HowToPlayModal onClose={() => setHowToPlayOpen(false)} />}
    </>
  );
};
