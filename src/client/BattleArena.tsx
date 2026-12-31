import React, { useEffect, useMemo, useRef, useState } from 'react';
import { soundDirector } from '../audio/audio';
import { CARDS } from '../data/cards';
import {
  canAttack,
  getDecisionSeat,
  getEffectiveBp,
  getTotalEnergyForColor,
  hasSnipe,
  hasStep,
  legalActions,
  otherSeat,
  previewUnitCombat,
  whyNot,
} from '../engine';
import type { Action, CardInstance, CombatPreview, FieldUnit, GameState, LineType, Seat } from '../engine';
import type { DojoLesson } from '../tutorial/lessons';
import { getPlaymatArtUrl } from './artManifest';
import type { BattleBeat } from './battleBeats';
import { BattleFxLayer } from './BattleFxLayer';
import { CardBack } from './CardBack';
import { CardFace } from './CardFace';
import type { ZoomRequest } from './CardFace';
import { CharacterCalloutOverlay } from './CharacterCalloutOverlay';
import { CoinFlipModal } from './CoinFlipModal';
import { anchorForLife, anchorForSlot, CombatArrows } from './CombatArrows';
import type { ArrowSpec } from './CombatArrows';
import { CombatForecastModal } from './CombatForecastModal';
import { LogMessage } from './LogMessage';
import { MatchEndFinale } from './MatchEndFinale';
import type { AnimSpeed } from './storage';

interface BattleArenaProps {
  state: GameState;
  humanSeat: Seat;
  speed: AnimSpeed;
  inCup?: boolean;
  dojoLesson?: DojoLesson | null;
  dojoFreePlay?: boolean;
  activeBeat: BattleBeat | null;
  queuedBeatCount: number;
  floatingBeats: BattleBeat[];
  onAdvanceBeat: () => void;
  onSkipAllBeats: () => void;
  onDispatch: (action: Action) => void;
  onShowZoom: (req: ZoomRequest) => void;
  onHideZoom: () => void;
  onCycleSpeed: () => void;
  onOpenJukebox: () => void;
  onOpenHowToPlay: () => void;
  onRematch: () => void;
  onReturnTitle: () => void;
  onContinueCup?: () => void;
  onNextDojoLesson?: () => void;
  onReplayDojoLesson?: () => void;
  onKeepPlayingDojo?: () => void;
  onDojoComplete?: (lessonId: string) => void;
}

interface ActiveDrag {
  kind: 'hand' | 'unit';
  uid: string;
  cardId: string;
  sourceLine?: LineType;
  sourceSlot?: number;
  x: number;
  y: number;
  active: boolean;
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  state,
  humanSeat,
  speed,
  inCup,
  dojoLesson,
  dojoFreePlay,
  activeBeat,
  queuedBeatCount,
  floatingBeats,
  onAdvanceBeat,
  onSkipAllBeats,
  onDispatch,
  onShowZoom,
  onHideZoom,
  onCycleSpeed,
  onOpenJukebox,
  onOpenHowToPlay,
  onRematch,
  onReturnTitle,
  onContinueCup,
  onNextDojoLesson,
  onReplayDojoLesson,
  onKeepPlayingDojo,
  onDojoComplete,
}) => {
  const oppSeat: Seat = otherSeat(humanSeat);
  const me = state.players[humanSeat];
  const opp = state.players[oppSeat];
  const playmatUrl = getPlaymatArtUrl('prism-stadium');

  const decisionSeat = getDecisionSeat(state);
  const isHumanTurnToAct = decisionSeat === humanSeat && !activeBeat && state.winner === null;
  const allLegal = useMemo(() => (isHumanTurnToAct ? legalActions(state) : []), [isHumanTurnToAct, state]);

  // Dojo step calculation
  const dojoStepIndex = useMemo(() => {
    if (!dojoLesson || dojoFreePlay || dojoLesson.isVisualPrimer) return -1;
    return dojoLesson.steps.findIndex(s => !s.done(state));
  }, [dojoLesson, dojoFreePlay, state]);
  const dojoCompletedNow = Boolean(dojoLesson && !dojoFreePlay && !dojoLesson.isVisualPrimer && dojoStepIndex === -1);
  const activeDojoStep = dojoLesson && dojoStepIndex >= 0 ? dojoLesson.steps[dojoStepIndex] : null;

  const dojoMarkedRef = useRef<string | null>(null);
  useEffect(() => {
    if (dojoCompletedNow && dojoLesson && dojoMarkedRef.current !== dojoLesson.id) {
      dojoMarkedRef.current = dojoLesson.id;
      onDojoComplete?.(dojoLesson.id);
    }
  }, [dojoCompletedNow, dojoLesson, onDojoComplete]);

  // UI state
  const [toast, setToast] = useState<string | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const [pileView, setPileView] = useState<{ title: string; cards: CardInstance[]; sorted?: boolean } | null>(null);
  const [drag, setDrag] = useState<ActiveDrag | null>(null);
  const [selectedBoardPick, setSelectedBoardPick] = useState<string | null>(null); // Option A on-board picking
  const [selectedModalPicks, setSelectedModalPicks] = useState<string[]>([]);
  const [modalHiddenToPeek, setModalHiddenToPeek] = useState(false);
  const [pendingReplace, setPendingReplace] = useState<{ action: Action; victimName: string; newName: string } | null>(null);
  const [forecast, setForecast] = useState<{ preview: CombatPreview; mode: 'attack' | 'block'; action: Action } | null>(null);
  const [selectedAttackerUid, setSelectedAttackerUid] = useState<string | null>(null);
  const suppressClickUntilRef = useRef(0);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Clear transient state whenever state.log or pending changes (gotchas.md gundam-forge & poke-forge)
  useEffect(() => {
    setSelectedBoardPick(null);
    setSelectedModalPicks([]);
    setModalHiddenToPeek(false);
    setSelectedAttackerUid(null);
    setDrag(null);
    setForecast(null);
    setPendingReplace(null);
  }, [state.log.length, state.pending?.id, state.phase]);

  // Safe dispatch wrapper (checks Dojo step guard + plays audio)
  const tryDispatch = (act: Action) => {
    if (activeDojoStep && !activeDojoStep.allow(act, state)) {
      showToast(activeDojoStep.nudge);
      return;
    }
    if (act.type === 'RAID_CHAR') soundDirector.playSfx('raid_evolve');
    else if (act.type === 'DECLARE_ATTACK') soundDirector.playSfx('attack_strike');
    else if (act.type === 'DECLARE_BLOCK' && act.blockerUid) soundDirector.playSfx('block_clang');
    else if (act.type === 'PLAY_CHAR' || act.type === 'PLAY_EVENT' || act.type === 'PLAY_SITE') soundDirector.playSfx('card_play');
    else soundDirector.playSfx('ui_click');
    onHideZoom();
    onDispatch(act);
  };

  // Legality helpers derived 100% from legalActions (`card-games.md` §3!)
  const playableHandUids = useMemo(() => {
    const s = new Set<string>();
    for (const a of allLegal) {
      if (a.type === 'PLAY_CHAR' || a.type === 'RAID_CHAR' || a.type === 'PLAY_SITE' || a.type === 'PLAY_EVENT') {
        s.add(a.cardUid);
      }
    }
    return s;
  }, [allLegal]);

  const raidTargetsForDrag = useMemo(() => {
    const s = new Set<string>();
    if (!drag || drag.kind !== 'hand') return s;
    for (const a of allLegal) {
      if (a.type === 'RAID_CHAR' && a.cardUid === drag.uid) {
        s.add(a.targetUid);
      }
    }
    return s;
  }, [allLegal, drag]);

  const validDropSlotsForDrag = useMemo(() => {
    const front = new Set<number>();
    const energy = new Set<number>();
    let anyBoardEvent = false;
    if (!drag) return { front, energy, anyBoardEvent };
    for (const a of allLegal) {
      if (drag.kind === 'hand') {
        if (a.type === 'PLAY_CHAR' && a.cardUid === drag.uid) {
          if (a.line === 'front') front.add(a.slot);
          else energy.add(a.slot);
        } else if (a.type === 'PLAY_SITE' && a.cardUid === drag.uid) {
          energy.add(a.energySlot);
        } else if (a.type === 'PLAY_EVENT' && a.cardUid === drag.uid) {
          anyBoardEvent = true;
        }
      } else if (drag.kind === 'unit') {
        if (a.type === 'MOVE_TO_FRONT' && a.cardUid === drag.uid) front.add(a.frontSlot);
        if (a.type === 'STEP_TO_ENERGY' && a.cardUid === drag.uid) energy.add(a.energySlot);
      }
    }
    return { front, energy, anyBoardEvent };
  }, [allLegal, drag]);

  // Synchronous pointerdown drag attachment (Rule 31 & gotchas.md poke-forge!)
  const startHandDrag = (inst: CardInstance, e: React.PointerEvent<HTMLDivElement>) => {
    if (!isHumanTurnToAct) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const startX = e.clientX;
    const startY = e.clientY;
    const threshold = e.pointerType === 'mouse' ? 6 : 10;
    let dragging = false;

    const onMove = (mev: PointerEvent) => {
      const dist = Math.hypot(mev.clientX - startX, mev.clientY - startY);
      if (!dragging && dist >= threshold) {
        if (!playableHandUids.has(inst.uid)) {
          const reason = whyNot(state, inst.uid) ?? 'Cannot play this card right now.';
          showToast(reason);
          cleanup();
          return;
        }
        dragging = true;
        onHideZoom();
        setDrag({ kind: 'hand', uid: inst.uid, cardId: inst.cardId, x: mev.clientX, y: mev.clientY, active: true });
      } else if (dragging) {
        setDrag(prev => (prev ? { ...prev, x: mev.clientX, y: mev.clientY } : null));
      }
    };

    const onUp = (uev: PointerEvent) => {
      cleanup();
      if (!dragging) return;
      suppressClickUntilRef.current = Date.now() + 260;
      setDrag(null);
      resolveHandDrop(inst, uev.clientX, uev.clientY);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', onCancel);
    };

    const onCancel = () => {
      cleanup();
      setDrag(null);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', onCancel);
  };

  const resolveHandDrop = (inst: CardInstance, x: number, y: number) => {
    const els = document.elementsFromPoint(x, y);
    // Dropping back over hand cancels cleanly (Rule 31)
    if (els.some(el => (el as HTMLElement).dataset?.zone === 'p0-hand')) return;

    const card = CARDS[inst.cardId];
    if (!card) return;

    // 1. Check direct drop onto a legal Raid target unit!
    for (const el of els) {
      const unitUid = (el as HTMLElement).dataset?.unitUid;
      if (unitUid) {
        const raidAct = allLegal.find(a => a.type === 'RAID_CHAR' && a.cardUid === inst.uid && a.targetUid === unitUid);
        if (raidAct) {
          tryDispatch(raidAct);
          return;
        }
      }
    }

    // 2. Check drop onto a specific board slot
    for (const el of els) {
      const line = (el as HTMLElement).dataset?.dropLine as LineType | undefined;
      const slotStr = (el as HTMLElement).dataset?.dropSlot;
      if (line && slotStr !== undefined) {
        const slot = Number(slotStr);
        const charAct = allLegal.find(
          a => a.type === 'PLAY_CHAR' && a.cardUid === inst.uid && a.line === line && a.slot === slot,
        );
        if (charAct && charAct.type === 'PLAY_CHAR') {
          if (charAct.replaceUid) {
            const victimArr = line === 'front' ? me.frontLine : me.energyLine;
            const victim = victimArr[slot];
            setPendingReplace({
              action: charAct,
              victimName: victim ? CARDS[victim.cardId]?.name ?? victim.cardId : 'existing unit',
              newName: card.name,
            });
          } else {
            tryDispatch(charAct);
          }
          return;
        }
        const siteAct = allLegal.find(
          a => a.type === 'PLAY_SITE' && a.cardUid === inst.uid && line === 'energy' && a.energySlot === slot,
        );
        if (siteAct && siteAct.type === 'PLAY_SITE') {
          if (siteAct.replaceUid) {
            const victim = me.energyLine[slot];
            setPendingReplace({
              action: siteAct,
              victimName: victim ? CARDS[victim.cardId]?.name ?? victim.cardId : 'existing card',
              newName: card.name,
            });
          } else {
            tryDispatch(siteAct);
          }
          return;
        }
      }
    }

    // 3. Event drop anywhere on battlefield!
    if (card.type === 'Event') {
      const evAct = allLegal.find(a => a.type === 'PLAY_EVENT' && a.cardUid === inst.uid);
      if (evAct) {
        tryDispatch(evAct);
        return;
      }
    }

    // 4. Nearest open slot fallback if dropped on line container
    for (const el of els) {
      const z = (el as HTMLElement).dataset?.zone;
      if (z === 'p0-front' || z === 'p0-energy') {
        const line: LineType = z === 'p0-front' ? 'front' : 'energy';
        const openAct = allLegal.find(
          a =>
            (a.type === 'PLAY_CHAR' && a.cardUid === inst.uid && a.line === line && !a.replaceUid) ||
            (a.type === 'PLAY_SITE' && a.cardUid === inst.uid && line === 'energy' && !a.replaceUid),
        );
        if (openAct) {
          tryDispatch(openAct);
          return;
        }
      }
    }
  };

  // Drag-from-unit: Movement Phase (Energy <-> Front) AND Attack Phase (Drag to Attack / Snipe!)
  const startUnitDrag = (unit: FieldUnit, line: LineType, slot: number, e: React.PointerEvent<HTMLDivElement>) => {
    if (!isHumanTurnToAct) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const canMoveUnit =
      state.phase === 'movement' &&
      allLegal.some(a => (a.type === 'MOVE_TO_FRONT' || a.type === 'STEP_TO_ENERGY') && a.cardUid === unit.uid);
    const canAtkUnit =
      state.phase === 'attack' &&
      allLegal.some(a => a.type === 'DECLARE_ATTACK' && a.attackerUid === unit.uid);
    if (!canMoveUnit && !canAtkUnit) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const threshold = e.pointerType === 'mouse' ? 6 : 10;
    let dragging = false;

    const onMove = (mev: PointerEvent) => {
      if (!dragging && Math.hypot(mev.clientX - startX, mev.clientY - startY) >= threshold) {
        dragging = true;
        onHideZoom();
        setDrag({
          kind: 'unit',
          uid: unit.uid,
          cardId: unit.cardId,
          sourceLine: line,
          sourceSlot: slot,
          x: mev.clientX,
          y: mev.clientY,
          active: true,
        });
      } else if (dragging) {
        setDrag(prev => (prev ? { ...prev, x: mev.clientX, y: mev.clientY } : null));
      }
    };

    const onUp = (uev: PointerEvent) => {
      cleanup();
      if (!dragging) return;
      suppressClickUntilRef.current = Date.now() + 260;
      setDrag(null);
      const els = document.elementsFromPoint(uev.clientX, uev.clientY);

      if (canMoveUnit) {
        for (const el of els) {
          const dropLine = (el as HTMLElement).dataset?.dropLine as LineType | undefined;
          const dropSlotStr = (el as HTMLElement).dataset?.dropSlot;
          if (dropLine === 'front' && dropSlotStr !== undefined) {
            const act = allLegal.find(
              a => a.type === 'MOVE_TO_FRONT' && a.cardUid === unit.uid && a.frontSlot === Number(dropSlotStr),
            );
            if (act) {
              tryDispatch(act);
              return;
            }
          }
          if (dropLine === 'energy' && dropSlotStr !== undefined) {
            const act = allLegal.find(
              a => a.type === 'STEP_TO_ENERGY' && a.cardUid === unit.uid && a.energySlot === Number(dropSlotStr),
            );
            if (act) {
              tryDispatch(act);
              return;
            }
          }
        }
        // Fallback: drop anywhere on target line
        for (const el of els) {
          const z = (el as HTMLElement).dataset?.zone;
          if (z === 'p0-front') {
            const act = allLegal.find(a => a.type === 'MOVE_TO_FRONT' && a.cardUid === unit.uid);
            if (act) {
              tryDispatch(act);
              return;
            }
          }
          if (z === 'p0-energy') {
            const act = allLegal.find(a => a.type === 'STEP_TO_ENERGY' && a.cardUid === unit.uid);
            if (act) {
              tryDispatch(act);
              return;
            }
          }
        }
      }

      if (canAtkUnit) {
        // Check Snipe drop directly onto an enemy Front Line unit -> open Combat Forecast Modal!
        if (hasSnipe(unit)) {
          for (const el of els) {
            const targetUid = (el as HTMLElement).dataset?.unitUid;
            if (targetUid) {
              const snipeAct = allLegal.find(
                a => a.type === 'DECLARE_ATTACK' && a.attackerUid === unit.uid && a.snipeTargetUid === targetUid,
              );
              if (snipeAct) {
                setForecast({
                  preview: previewUnitCombat(state, unit.uid, targetUid),
                  mode: 'attack',
                  action: snipeAct,
                });
                return;
              }
            }
          }
        }
        // Drop onto opponent side / enemy front / enemy life -> declare normal attack immediately!
        if (els.some(el => (el as HTMLElement).dataset?.enemySide === '1')) {
          const atkAct = allLegal.find(a => a.type === 'DECLARE_ATTACK' && a.attackerUid === unit.uid && !a.snipeTargetUid);
          if (atkAct) tryDispatch(atkAct);
        }
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', onCancel);
    };

    const onCancel = () => {
      cleanup();
      setDrag(null);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', onCancel);
  };

  // Option A On-Board Unit Picking (targets & blockers)
  const onBoardPickActive = Boolean(
    isHumanTurnToAct &&
      ((state.pending && state.pending.onBoardOnly) || state.phase === 'battle_block'),
  );

  const onBoardValidUids = useMemo(() => {
    const s = new Set<string>();
    if (!onBoardPickActive) return s;
    if (state.pending && state.pending.onBoardOnly) {
      for (const o of state.pending.options) {
        if (o.unitUid) s.add(o.unitUid);
      }
    } else if (state.phase === 'battle_block') {
      for (const a of allLegal) {
        if (a.type === 'DECLARE_BLOCK' && a.blockerUid) s.add(a.blockerUid);
      }
    }
    return s;
  }, [onBoardPickActive, state.pending, state.phase, allLegal]);

  const handleBoardUnitClick = (unit: FieldUnit, seat: Seat, line: LineType) => {
    if (Date.now() < suppressClickUntilRef.current) return;
    if (!isHumanTurnToAct) return;

    // 1. Option A On-Board Target / Blocker Picking (1st click selects, 2nd click confirms!)
    if (onBoardPickActive && onBoardValidUids.has(unit.uid)) {
      if (state.phase === 'battle_block' && state.battle) {
        // Open Unit-vs-Unit Combat Forecast modal so player sees exact BP outcome before blocking!
        const blkAct = allLegal.find(a => a.type === 'DECLARE_BLOCK' && a.blockerUid === unit.uid);
        if (blkAct) {
          setForecast({
            preview: previewUnitCombat(state, state.battle.attackerUid, unit.uid),
            mode: 'block',
            action: blkAct,
          });
        }
        return;
      }
      if (state.pending?.onBoardOnly) {
        if (selectedBoardPick === unit.uid) {
          tryDispatch({ type: 'SELECT_OPTION', optionIds: [unit.uid] });
        } else {
          setSelectedBoardPick(unit.uid);
          soundDirector.playSfx('ui_click');
        }
        return;
      }
    }

    // 2. Movement Phase quick-click move (Energy -> Front, or Step Front -> Energy)
    if (state.phase === 'movement' && seat === humanSeat) {
      if (line === 'energy') {
        const moveAct = allLegal.find(a => a.type === 'MOVE_TO_FRONT' && a.cardUid === unit.uid);
        if (moveAct) {
          tryDispatch(moveAct);
          return;
        }
      } else if (line === 'front' && hasStep(unit)) {
        const stepAct = allLegal.find(a => a.type === 'STEP_TO_ENERGY' && a.cardUid === unit.uid);
        if (stepAct) {
          tryDispatch(stepAct);
          return;
        }
      }
    }

    // 3. Attack Phase click-to-attack (or Snipe target click!)
    if (state.phase === 'attack') {
      if (seat === humanSeat && line === 'front' && canAttack(state, humanSeat, unit, 'front')) {
        if (hasSnipe(unit) && opp.frontLine.some(Boolean)) {
          setSelectedAttackerUid(prev => (prev === unit.uid ? null : unit.uid));
          showToast('Snipe ready! Click an enemy Front Line unit to Snipe, or click Direct Attack below.');
          return;
        }
        const atkAct = allLegal.find(a => a.type === 'DECLARE_ATTACK' && a.attackerUid === unit.uid && !a.snipeTargetUid);
        if (atkAct) tryDispatch(atkAct);
        return;
      }
      if (seat === oppSeat && line === 'front' && selectedAttackerUid) {
        const snipeAct = allLegal.find(
          a => a.type === 'DECLARE_ATTACK' && a.attackerUid === selectedAttackerUid && a.snipeTargetUid === unit.uid,
        );
        if (snipeAct) {
          setForecast({
            preview: previewUnitCombat(state, selectedAttackerUid, unit.uid),
            mode: 'attack',
            action: snipeAct,
          });
        }
      }
    }
  };

  // Compute live SVG Combat & Targeting Arrows (`CombatArrows.tsx`)
  const liveArrows = useMemo<ArrowSpec[]>(() => {
    const out: ArrowSpec[] = [];
    if (state.battle) {
      const b = state.battle;
      const from = anchorForSlot(b.attackerSeat, 'front', b.attackerSlot);
      const defSeat = otherSeat(b.attackerSeat);
      if (b.blockerSlot !== null) {
        out.push({
          id: 'battle-orig',
          fromAnchor: from,
          toAnchor: anchorForLife(defSeat),
          color: '#94a3b8',
          dashed: true,
        });
        out.push({
          id: 'battle-block',
          fromAnchor: from,
          toAnchor: anchorForSlot(defSeat, 'front', b.blockerSlot),
          color: '#facc15',
          label: 'BLOCKED',
        });
      } else if (b.snipeTargetSlot !== null) {
        out.push({
          id: 'battle-snipe',
          fromAnchor: from,
          toAnchor: anchorForSlot(defSeat, 'front', b.snipeTargetSlot),
          color: '#fb7185',
          label: 'SNIPE',
        });
      } else {
        out.push({
          id: 'battle-direct',
          fromAnchor: from,
          toAnchor: anchorForLife(defSeat),
          color: '#ff3d6e',
          label: 'ATTACK',
        });
      }
    }
    if (activeBeat && activeBeat.sourceSeat !== undefined && activeBeat.sourceLine && activeBeat.sourceSlot !== undefined) {
      const from = anchorForSlot(activeBeat.sourceSeat, activeBeat.sourceLine, activeBeat.sourceSlot);
      if (activeBeat.targetSeat !== undefined && activeBeat.targetLine && activeBeat.targetSlot !== undefined) {
        out.push({
          id: `beat-${activeBeat.id}`,
          fromAnchor: from,
          toAnchor: anchorForSlot(activeBeat.targetSeat, activeBeat.targetLine, activeBeat.targetSlot),
          color: '#38bdf8',
          label: activeBeat.kind.toUpperCase(),
        });
      } else if (activeBeat.targetSeat !== undefined && activeBeat.targetZone === 'life') {
        out.push({
          id: `beat-${activeBeat.id}`,
          fromAnchor: from,
          toAnchor: anchorForLife(activeBeat.targetSeat),
          color: '#ff3d6e',
          label: 'LIFE STRIKE',
        });
      }
    }
    return out;
  }, [state.battle, activeBeat]);

  const myEnergy = getTotalEnergyForColor(state, humanSeat, me.color);
  const oppEnergy = getTotalEnergyForColor(state, oppSeat, opp.color);

  const renderSlot = (seat: Seat, line: LineType, slot: number) => {
    const p = state.players[seat];
    const unit = line === 'front' ? p.frontLine[slot] : p.energyLine[slot];
    const isMine = seat === humanSeat;
    const isDropValid = isMine && (line === 'front' ? validDropSlotsForDrag.front.has(slot) : validDropSlotsForDrag.energy.has(slot));
    const isRaidTarget = Boolean(unit && isMine && raidTargetsForDrag.has(unit.uid));
    const isPickTarget = Boolean(unit && onBoardValidUids.has(unit.uid));
    const isPicked = Boolean(unit && selectedBoardPick === unit.uid);
    const isDimmed = onBoardPickActive && !isPickTarget && !(state.battle && unit?.uid === state.battle.attackerUid);
    const isActable = Boolean(
      isHumanTurnToAct &&
        unit &&
        isMine &&
        ((state.phase === 'attack' && line === 'front' && canAttack(state, humanSeat, unit, 'front')) ||
          (state.phase === 'movement' && ((line === 'energy' && CARDS[unit.cardId]?.type === 'Character') || (line === 'front' && hasStep(unit))))),
    );
    const activateActs =
      isHumanTurnToAct && isMine && unit && state.phase === 'main'
        ? allLegal.filter(a => a.type === 'ACTIVATE_ABILITY' && a.sourceUid === unit.uid)
        : [];
    const isBattleAttacker = Boolean(state.battle && unit && state.battle.attackerUid === unit.uid);

    const cls = [
      'uf-slot',
      isDropValid ? 'is-drop-valid' : '',
      isRaidTarget ? 'is-raid-target' : '',
      isPickTarget ? 'is-pick-target' : '',
      isPicked ? 'is-picked' : '',
      isDimmed ? 'is-dimmed' : '',
      isActable ? 'is-actable' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        key={`${seat}-${line}-${slot}`}
        className={cls}
        data-fx-anchor={anchorForSlot(seat, line, slot)}
        data-drop-line={isMine ? line : undefined}
        data-drop-slot={isMine ? String(slot) : undefined}
        data-enemy-side={!isMine ? '1' : undefined}
        data-unit-uid={unit?.uid}
        data-testid={`slot-${seat}-${line}-${slot}`}
      >
        <span className="uf-slot-num">{slot + 1}</span>
        {unit && (
          <div className="uf-slot-card-box" data-unit-uid={unit.uid}>
            <CardFace
              cardId={unit.cardId}
              unit={unit}
              compact={line === 'energy'}
              effectiveBp={getEffectiveBp(state, unit, line)}
              onShowZoom={onShowZoom}
              onHideZoom={onHideZoom}
              onDragStart={isMine ? e => startUnitDrag(unit, line, slot, e) : undefined}
              onCardClick={() => handleBoardUnitClick(unit, seat, line)}
            />
            {isRaidTarget && <span className="uf-inline-badge is-top">DROP TO RAID!</span>}
            {isBattleAttacker && <span className="uf-inline-badge">ATTACKING</span>}
            {isPickTarget && (
              <span className="uf-inline-badge is-top">
                {state.phase === 'battle_block' ? 'BLOCK' : isPicked ? 'CLICK TO CONFIRM' : 'PICK'}
              </span>
            )}
            {activateActs.length > 0 && (
              <button
                className="uf-inline-badge is-top"
                style={{ cursor: 'pointer', background: '#1d4ed8', color: '#fff', borderColor: '#7dd3fc' }}
                onClick={e => {
                  e.stopPropagation();
                  tryDispatch(activateActs[0]);
                }}
              >
                ACTIVATE
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  // Phase banner & prompt text
  const phaseLabel =
    state.phase === 'coin_flip'
      ? 'COIN FLIP'
      : state.phase === 'mulligan'
        ? 'MULLIGAN'
        : state.phase === 'start'
          ? 'START PHASE'
          : state.phase === 'movement'
            ? 'MOVEMENT PHASE'
            : state.phase === 'main'
              ? 'MAIN PHASE'
              : state.phase === 'attack'
                ? 'ATTACK PHASE'
                : state.phase === 'battle_block'
                  ? 'BLOCK STEP'
                  : 'END PHASE';

  const midlinePrompt = useMemo(() => {
    if (state.winner !== null) return state.winner === humanSeat ? 'Match complete — Victory!' : 'Match complete — Defeat.';
    if (activeBeat) return `${activeBeat.headline} — ${activeBeat.detail}`;
    if (!isHumanTurnToAct) return `${opp.deckName} is thinking...`;
    if (state.pending) return state.pending.prompt;
    if (state.phase === 'battle_block' && state.battle) {
      return `${CARDS[state.battle.attackerCardId]?.name} attacks! Click an active Front Line unit to Block or take Life damage.`;
    }
    if (state.phase === 'start') {
      return me.apActive >= 1 && !me.extraDrawUsedThisTurn
        ? 'Start Phase: Spend 1 AP for Extra Draw, or continue to Movement/Main.'
        : 'Start Phase complete.';
    }
    if (state.phase === 'movement') {
      return 'Movement Phase: Click or drag Energy Line fighters to Front Line (or [Step] back), then End Movement.';
    }
    if (state.phase === 'main') {
      return 'Main Phase: Drag cards from hand to Energy Line, Front Line, or onto a matching Character to RAID!';
    }
    if (state.phase === 'attack') {
      return 'Attack Phase: Click or drag Active Front Line Characters to attack, or End Turn.';
    }
    return 'Ready.';
  }, [state, activeBeat, isHumanTurnToAct, humanSeat, opp.deckName, me.apActive, me.extraDrawUsedThisTurn]);

  const showOffBoardPendingModal = Boolean(
    isHumanTurnToAct && state.pending && !state.pending.onBoardOnly && !modalHiddenToPeek,
  );

  return (
    <div className="uf-arena" data-testid="battle-arena">
      {/* Real <img> Playmat Layer (Rule 39 & gotchas.md weiss-forge) */}
      <div className="uf-playmat-bg">
        {playmatUrl && <img src={playmatUrl} alt="" className="uf-playmat-img" data-testid="playmat-img" />}
        <div className="uf-playmat-vignette" />
      </div>

      {/* Top HUD Bar */}
      <header className="uf-hud-bar" data-testid="hud-bar">
        <div className="uf-hud-left">
          <button className="uf-btn" style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={onReturnTitle}>
            ← Menu
          </button>
          <span className="uf-phase-pill" data-testid="phase-pill">
            T{state.turn} · {phaseLabel}
          </span>
        </div>

        <div className="uf-hud-center" data-enemy-side="1">
          <div className="uf-opp-hand-strip" data-testid="opp-hand-strip">
            <span className="uf-opp-hand-label">FOE HAND ({opp.hand.length})</span>
            <div className="uf-opp-hand-backs">
              {opp.hand.slice(0, 8).map(c => (
                <div key={c.uid} className="uf-opp-back-slot">
                  <CardBack />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="uf-hud-right">
          <button className="uf-btn" style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={onCycleSpeed}>
            Speed: {speed.toUpperCase()}
          </button>
          <button className="uf-btn" style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={onOpenJukebox}>
            BGM
          </button>
          <button className="uf-btn" style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={onOpenHowToPlay}>
            Rules
          </button>
          <button
            className="uf-btn"
            style={{ padding: '5px 10px', fontSize: 11.5 }}
            data-testid="toggle-log-btn"
            onClick={() => setLogOpen(v => !v)}
          >
            Log ({state.log.length})
          </button>
        </div>
      </header>

      {/* Main Symmetric 3-Column Board (Left Rail | 2-Line Field | Right Rail) */}
      <main className="uf-board-main">
        {/* Left Rail: Enemy Status (Top) + Player Status (Bottom) */}
        <aside className="uf-rail" data-testid="left-rail">
          {/* Enemy Life, Energy & AP */}
          <div className="uf-status-box is-enemy" data-fx-anchor={anchorForLife(oppSeat)} data-enemy-side="1" data-testid="enemy-status-box">
            <div className="uf-stat-row">
              <span className="uf-stat-label">FOE LIFE</span>
              <strong style={{ fontFamily: 'var(--uf-font-display)', color: '#fda4af' }}>{opp.life.length}</strong>
            </div>
            <div className="uf-life-pips">
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} className={`uf-life-pip ${i >= opp.life.length ? 'is-spent' : ''}`} />
              ))}
            </div>
            <div className="uf-stat-row">
              <span className="uf-stat-label">{opp.color.toUpperCase()} E</span>
              <span className="uf-energy-readout" style={{ color: '#fda4af' }}>{oppEnergy}</span>
            </div>
            <div className="uf-stat-row">
              <span className="uf-stat-label">AP</span>
              <span style={{ fontFamily: 'var(--uf-font-display)', fontSize: 12, fontWeight: 800 }}>
                {opp.apActive}/{opp.apTotal}
              </span>
            </div>
          </div>

          {/* Player Life, Energy & Holographic AP Cards */}
          <div className="uf-status-box is-player" data-fx-anchor={anchorForLife(humanSeat)} data-testid="player-status-box">
            <div className="uf-stat-row">
              <span className="uf-stat-label">YOUR LIFE</span>
              <strong style={{ fontFamily: 'var(--uf-font-display)', color: '#7dd3fc' }}>{me.life.length}</strong>
            </div>
            <div className="uf-life-pips">
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} className={`uf-life-pip is-player ${i >= me.life.length ? 'is-spent' : ''}`} />
              ))}
            </div>
            <div className="uf-stat-row">
              <span className="uf-stat-label">{me.color.toUpperCase()} ENERGY</span>
              <span className="uf-energy-readout" style={{ color: '#7dd3fc' }} data-testid="player-energy-val">
                {myEnergy}
              </span>
            </div>
            <div className="uf-stat-label">ACTION POINTS ({me.apActive}/{me.apTotal})</div>
            <div className="uf-ap-tray" data-testid="player-ap-tray">
              {[0, 1, 2].map(idx => {
                const locked = idx >= me.apTotal;
                const spent = !locked && idx >= me.apActive;
                return (
                  <div
                    key={idx}
                    className={`uf-ap-card ${locked ? 'is-locked' : spent ? 'is-spent' : ''}`}
                  >
                    AP
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Center 2-Line Union Arena Field */}
        <section className="uf-field-center" data-testid="field-center">
          {/* Opponent Energy Line (4 slots) */}
          <div className="uf-line-row is-enemy" data-zone="p1-energy" data-enemy-side="1">
            <div className="uf-line-tag">ENERGY</div>
            {[0, 1, 2, 3].map(s => renderSlot(oppSeat, 'energy', s))}
          </div>

          {/* Opponent Front Line (4 slots) */}
          <div className="uf-line-row is-enemy is-front" data-zone="p1-front" data-enemy-side="1">
            <div className="uf-line-tag">FRONT</div>
            {[0, 1, 2, 3].map(s => renderSlot(oppSeat, 'front', s))}
          </div>

          {/* Midline Prompt & Contextual Action Bar */}
          <div className="uf-midline" data-testid="midline-bar">
            <div className="uf-midline-prompt">{midlinePrompt}</div>
            <div className="uf-midline-actions">
              {isHumanTurnToAct && state.phase === 'start' && (
                <>
                  {allLegal.some(a => a.type === 'EXTRA_DRAW') && (
                    <button
                      className="uf-btn uf-btn-gold"
                      style={{ padding: '5px 11px', fontSize: 12 }}
                      data-testid="extra-draw-btn"
                      onClick={() => tryDispatch({ type: 'EXTRA_DRAW' })}
                    >
                      Extra Draw (1 AP)
                    </button>
                  )}
                  <button
                    className="uf-btn uf-btn-primary"
                    style={{ padding: '5px 12px', fontSize: 12 }}
                    data-testid="skip-start-btn"
                    onClick={() => tryDispatch({ type: 'SKIP_START_EXTRA_DRAW' })}
                  >
                    Continue →
                  </button>
                </>
              )}

              {isHumanTurnToAct && state.phase === 'movement' && (
                <button
                  className="uf-btn uf-btn-primary"
                  style={{ padding: '5px 12px', fontSize: 12 }}
                  data-testid="end-movement-btn"
                  onClick={() => tryDispatch({ type: 'END_MOVEMENT' })}
                >
                  End Movement → Main
                </button>
              )}

              {isHumanTurnToAct && state.phase === 'battle_block' && (
                <button
                  className="uf-btn uf-btn-danger"
                  style={{ padding: '5px 12px', fontSize: 12 }}
                  data-testid="no-block-btn"
                  onClick={() => tryDispatch({ type: 'DECLARE_BLOCK', blockerUid: null })}
                >
                  Take Hit (No Block)
                </button>
              )}

              {isHumanTurnToAct && state.pending?.onBoardOnly && (
                <>
                  {selectedBoardPick && (
                    <button
                      className="uf-btn uf-btn-primary"
                      style={{ padding: '5px 12px', fontSize: 12 }}
                      data-testid="confirm-board-pick-btn"
                      onClick={() => tryDispatch({ type: 'SELECT_OPTION', optionIds: [selectedBoardPick] })}
                    >
                      Confirm Target
                    </button>
                  )}
                  {state.pending.min === 0 && (
                    <button
                      className="uf-btn"
                      style={{ padding: '5px 11px', fontSize: 12 }}
                      onClick={() => tryDispatch({ type: 'SELECT_OPTION', optionIds: [] })}
                    >
                      Skip Target
                    </button>
                  )}
                </>
              )}

              {isHumanTurnToAct && state.pending && !state.pending.onBoardOnly && modalHiddenToPeek && (
                <button
                  className="uf-btn uf-btn-gold"
                  style={{ padding: '5px 12px', fontSize: 12 }}
                  onClick={() => setModalHiddenToPeek(false)}
                >
                  Show Prompt
                </button>
              )}

              {isHumanTurnToAct && selectedAttackerUid && state.phase === 'attack' && (
                <button
                  className="uf-btn uf-btn-danger"
                  style={{ padding: '5px 11px', fontSize: 12 }}
                  onClick={() => {
                    const act = allLegal.find(
                      a => a.type === 'DECLARE_ATTACK' && a.attackerUid === selectedAttackerUid && !a.snipeTargetUid,
                    );
                    if (act) tryDispatch(act);
                  }}
                >
                  Direct Attack Player
                </button>
              )}
            </div>
          </div>

          {/* Player Front Line (4 slots) */}
          <div className="uf-line-row is-front" data-zone="p0-front">
            <div className="uf-line-tag">FRONT</div>
            {[0, 1, 2, 3].map(s => renderSlot(humanSeat, 'front', s))}
          </div>

          {/* Player Energy Line (4 slots) */}
          <div className="uf-line-row" data-zone="p0-energy">
            <div className="uf-line-tag">ENERGY</div>
            {[0, 1, 2, 3].map(s => renderSlot(humanSeat, 'energy', s))}
          </div>
        </section>

        {/* Right Rail: Enemy Piles (Top) + Turn Action Lever & Player Piles (Bottom) */}
        <aside className="uf-rail" data-testid="right-rail">
          {/* Enemy Piles */}
          <div className="uf-status-box is-enemy">
            <div className="uf-stat-label" style={{ textAlign: 'center' }}>OPPONENT PILES</div>
            <div className="uf-pile-row">
              <button
                className="uf-pile-btn"
                style={{ '--pile-depth': `${Math.min(6, Math.ceil(opp.deck.length / 10))}px` } as React.CSSProperties}
                onClick={() => showToast(`Opponent Deck has ${opp.deck.length} hidden cards remaining.`)}
              >
                <span className="uf-pile-count">{opp.deck.length}</span>
                <span className="uf-pile-name">Deck</span>
              </button>
              <button
                className="uf-pile-btn"
                style={{ '--pile-depth': `${Math.min(6, Math.ceil(opp.sideline.length / 6))}px` } as React.CSSProperties}
                onClick={() => setPileView({ title: 'Opponent Sideline', cards: opp.sideline })}
              >
                <span className="uf-pile-count">{opp.sideline.length}</span>
                <span className="uf-pile-name">Sideline</span>
              </button>
            </div>
          </div>

          {/* Primary Phase / End-Turn Controls */}
          <div className="uf-status-box is-player" style={{ gap: 8 }}>
            {isHumanTurnToAct && state.phase === 'main' && allLegal.some(a => a.type === 'ENTER_ATTACK') && (
              <button
                className="uf-btn uf-btn-danger"
                style={{ width: '100%', padding: '10px 8px', fontFamily: 'var(--uf-font-display)', fontSize: 12 }}
                data-testid="phase-action-btn"
                onClick={() => tryDispatch({ type: 'ENTER_ATTACK' })}
              >
                ⚔ Attack Phase
              </button>
            )}
            <button
              className="uf-btn uf-btn-primary"
              style={{ width: '100%', padding: '11px 8px', fontSize: 12 }}
              data-testid="end-turn-btn"
              disabled={!isHumanTurnToAct || !allLegal.some(a => a.type === 'END_TURN')}
              onClick={() => tryDispatch({ type: 'END_TURN' })}
            >
              End Turn
            </button>
          </div>
        </aside>
      </main>

      {/* Bottom Hand Dock — Deck Left | Centered Hand | Sideline & Removal Right (Rule 30) */}
      <footer className="uf-hand-dock" data-testid="hand-dock">
        <button
          className="uf-pile-btn"
          data-testid="player-deck-pile"
          style={{ '--pile-depth': `${Math.min(7, Math.ceil(me.deck.length / 8))}px` } as React.CSSProperties}
          onClick={() =>
            setPileView({
              title: `Your Remaining Deck (${me.deck.length} cards, sorted)`,
              cards: me.deck,
              sorted: true,
            })
          }
        >
          <span className="uf-pile-count">{me.deck.length}</span>
          <span className="uf-pile-name">Your Deck</span>
        </button>

        <div className="uf-hand-tray" data-zone="p0-hand" data-testid="player-hand-tray">
          {me.hand.map(inst => {
            const canPlay = playableHandUids.has(inst.uid);
            return (
              <div
                key={inst.uid}
                className={`uf-hand-card-wrap ${canPlay ? 'is-playable' : isHumanTurnToAct && state.phase === 'main' ? 'is-unplayable' : ''}`}
                data-hand-uid={inst.uid}
              >
                <CardFace
                  cardId={inst.cardId}
                  onShowZoom={onShowZoom}
                  onHideZoom={onHideZoom}
                  onDragStart={e => startHandDrag(inst, e)}
                  onCardClick={() => {
                    // Rule 31: Clicking a hand card NEVER plays it! Show helpful drag hint or whyNot.
                    if (Date.now() < suppressClickUntilRef.current) return;
                    const reason = whyNot(state, inst.uid);
                    showToast(reason ?? 'Drag this card onto your Energy Line, Front Line, or matching Raid base to play.');
                  }}
                />
              </div>
            );
          })}
        </div>

        <div className="uf-pile-row">
          <button
            className="uf-pile-btn"
            data-testid="player-sideline-pile"
            style={{ '--pile-depth': `${Math.min(6, Math.ceil(me.sideline.length / 6))}px` } as React.CSSProperties}
            onClick={() => setPileView({ title: `Your Sideline (${me.sideline.length})`, cards: me.sideline })}
          >
            <span className="uf-pile-count">{me.sideline.length}</span>
            <span className="uf-pile-name">Sideline</span>
          </button>
          <button
            className="uf-pile-btn"
            onClick={() => setPileView({ title: `Removal Area (${me.removal.length})`, cards: me.removal })}
          >
            <span className="uf-pile-count">{me.removal.length}</span>
            <span className="uf-pile-name">Removal</span>
          </button>
        </div>
      </footer>

      {/* Active Drag Ghost */}
      {drag && drag.active && (
        <div className="uf-drag-ghost" style={{ left: `${drag.x}px`, top: `${drag.y}px` }}>
          <CardFace cardId={drag.cardId} compact />
        </div>
      )}

      {/* Toast Message */}
      {toast && (
        <div
          data-testid="board-toast"
          style={{
            position: 'fixed',
            bottom: 'calc(var(--uf-hand-h) + 12px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 170,
            padding: '8px 16px',
            borderRadius: 999,
            background: 'rgba(11, 16, 34, 0.96)',
            border: '1.5px solid #fde047',
            color: '#fef08a',
            fontSize: 12.5,
            fontWeight: 700,
            boxShadow: '0 10px 26px rgba(0,0,0,0.75)',
            maxWidth: '90vw',
            textAlign: 'center',
          }}
        >
          {toast}
        </div>
      )}

      {/* Tutorial Dojo Coach Bar (Rule 38) */}
      {dojoLesson && !dojoFreePlay && !dojoLesson.isVisualPrimer && (
        <div className="uf-coach-bar" data-testid="dojo-coach-bar">
          {dojoCompletedNow ? (
            <>
              <div>
                <div style={{ fontFamily: 'var(--uf-font-display)', fontSize: 13, fontWeight: 900, color: '#4ade80' }}>
                  ✓ LESSON {dojoLesson.number} COMPLETE!
                </div>
                <div style={{ fontSize: 12.5, color: '#e2e8f0' }}>{dojoLesson.title} mastered!</div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {onKeepPlayingDojo && (
                  <button className="uf-btn" style={{ padding: '6px 10px', fontSize: 12 }} onClick={onKeepPlayingDojo}>
                    Keep Playing
                  </button>
                )}
                {onReplayDojoLesson && (
                  <button className="uf-btn" style={{ padding: '6px 10px', fontSize: 12 }} onClick={onReplayDojoLesson}>
                    Replay
                  </button>
                )}
                {onNextDojoLesson && (
                  <button
                    className="uf-btn uf-btn-primary"
                    style={{ padding: '6px 12px', fontSize: 12 }}
                    data-testid="dojo-next-lesson-btn"
                    onClick={onNextDojoLesson}
                  >
                    Next Lesson →
                  </button>
                )}
              </div>
            </>
          ) : activeDojoStep ? (
            <div>
              <div style={{ fontFamily: 'var(--uf-font-display)', fontSize: 11.5, fontWeight: 900, color: '#7dd3fc' }}>
                DOJO LESSON {dojoLesson.number} · {activeDojoStep.title}
              </div>
              <div style={{ fontSize: 12.5, color: '#f8fafc', marginTop: 3 }}>{activeDojoStep.instruction}</div>
            </div>
          ) : null}
        </div>
      )}

      {/* Slide-Over Battle Log Drawer (Rule 30) */}
      {logOpen && (
        <aside className="uf-log-drawer" data-testid="battle-log-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderBottom: '1px solid rgba(125,211,252,0.2)' }}>
            <strong style={{ fontFamily: 'var(--uf-font-display)', fontSize: 13 }}>BATTLE LOG</strong>
            <button className="uf-btn" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => setLogOpen(false)}>
              Close
            </button>
          </div>
          <div className="uf-log-list">
            {state.log.slice(-80).reverse().map(e => (
              <LogMessage key={e.seq} entry={e} onInspect={onShowZoom} onLeave={onHideZoom} />
            ))}
          </div>
        </aside>
      )}

      {/* Visual Card-Grid Pile Viewer Modal (Rule 30 & Rule 33) */}
      {pileView && (
        <div className="uf-modal-backdrop" onClick={() => setPileView(null)}>
          <div className="uf-modal uf-modal-wide" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="uf-modal-title">{pileView.title}</h2>
              <button className="uf-btn" onClick={() => setPileView(null)}>Close</button>
            </div>
            {pileView.cards.length === 0 ? (
              <div style={{ color: '#94a3b8', fontSize: 13 }}>No cards in this zone yet.</div>
            ) : (
              <div className="uf-card-grid">
                {(pileView.sorted
                  ? [...pileView.cards].sort((a, b) => a.cardId.localeCompare(b.cardId))
                  : pileView.cards
                ).map(c => (
                  <div key={c.uid} className="uf-grid-tile">
                    <CardFace cardId={c.cardId} onShowZoom={onShowZoom} onHideZoom={onHideZoom} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Replace Confirmation Modal on Full 4/4 Line (Rule 31 & Rule 33) */}
      {pendingReplace && (
        <div className="uf-modal-backdrop">
          <div className="uf-modal" style={{ maxWidth: 460 }}>
            <h2 className="uf-modal-title">LINE FULL — REPLACE CARD?</h2>
            <p style={{ margin: 0, fontSize: 13.5, color: '#e2e8f0' }}>
              Sideline <strong>{pendingReplace.victimName}</strong> to deploy <strong>{pendingReplace.newName}</strong> into this slot?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="uf-btn" onClick={() => setPendingReplace(null)}>Cancel</button>
              <button
                className="uf-btn uf-btn-danger"
                onClick={() => {
                  const act = pendingReplace.action;
                  setPendingReplace(null);
                  tryDispatch(act);
                }}
              >
                Sideline {pendingReplace.victimName} &amp; Play
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Off-Board Visual Card-Grid Pending Choice Modal (Rule 33 + Hide-to-check-board!) */}
      {showOffBoardPendingModal && state.pending && (
        <div className="uf-modal-backdrop" data-testid="pending-choice-modal">
          <div className="uf-modal uf-modal-wide">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <h2 className="uf-modal-title">{state.pending.title}</h2>
                <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 3 }}>{state.pending.prompt}</div>
              </div>
              <button className="uf-btn" onClick={() => setModalHiddenToPeek(true)}>
                Hide — Check Board
              </button>
            </div>

            <div className="uf-card-grid">
              {state.pending.options.map(opt => {
                const picked = selectedModalPicks.includes(opt.id);
                return (
                  <div
                    key={opt.id}
                    className={`uf-grid-tile ${picked ? 'is-selected' : ''}`}
                    onClick={() => {
                      const max = state.pending!.max;
                      setSelectedModalPicks(prev => {
                        if (prev.includes(opt.id)) return prev.filter(x => x !== opt.id);
                        if (max === 1) return [opt.id];
                        if (prev.length >= max) return [...prev.slice(1), opt.id];
                        return [...prev, opt.id];
                      });
                    }}
                  >
                    {opt.cardId && CARDS[opt.cardId] ? (
                      <CardFace cardId={opt.cardId} onShowZoom={onShowZoom} onHideZoom={onHideZoom} />
                    ) : (
                      <div className="uf-card" style={{ padding: 8, justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                        <strong style={{ fontSize: 12 }}>{opt.label}</strong>
                      </div>
                    )}
                    <span className="uf-count-pill" style={{ fontSize: 9.5 }}>
                      {picked ? '✓ PICKED' : opt.id === 'ADD_TO_HAND' ? 'TO HAND' : opt.id.startsWith('RAID:') ? 'RAID!' : 'SELECT'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              {state.pending.min === 0 && (
                <button
                  className="uf-btn"
                  onClick={() => tryDispatch({ type: 'SELECT_OPTION', optionIds: [] })}
                >
                  Decline / Skip
                </button>
              )}
              <button
                className="uf-btn uf-btn-primary"
                disabled={selectedModalPicks.length < state.pending.min || selectedModalPicks.length > state.pending.max}
                onClick={() => tryDispatch({ type: 'SELECT_OPTION', optionIds: selectedModalPicks })}
              >
                Confirm Selection ({selectedModalPicks.length}/{state.pending.min})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rule 45 Pre-Mulligan Coin Flip */}
      {state.phase === 'coin_flip' && (
        <CoinFlipModal
          state={state}
          humanSeat={humanSeat}
          onChoose={goFirst => tryDispatch({ type: 'COIN_CHOICE', seat: humanSeat, goFirst })}
        />
      )}

      {/* Rule 45 Mulligan Modal carrying clear GOING FIRST / GOING SECOND badge */}
      {state.phase === 'mulligan' && decisionSeat === humanSeat && (
        <div className="uf-modal-backdrop" data-testid="mulligan-modal">
          <div className="uf-modal uf-modal-wide">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h2 className="uf-modal-title">OPENING 7-CARD HAND — MULLIGAN</h2>
              <span
                className="uf-release-badge"
                data-testid="mulligan-turn-order-badge"
                style={{
                  borderColor: state.firstSeat === humanSeat ? '#38bdf8' : '#facc15',
                  color: state.firstSeat === humanSeat ? '#7dd3fc' : '#fde047',
                }}
              >
                {state.firstSeat === humanSeat
                  ? 'GOING FIRST · 1 AP T1 (NO T1 DRAW/ATTACK)'
                  : 'GOING SECOND · 2 AP T1 + DRAW + T1 ATTACK'}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: '#cbd5e1' }}>
              Keep this opening hand, or shuffle all 7 back once for a fresh 7-card hand. Tip: look for at least one 0-Energy Character!
            </p>
            <div className="uf-card-grid" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
              {me.hand.map(c => (
                <div key={c.uid} className="uf-grid-tile">
                  <CardFace cardId={c.cardId} onShowZoom={onShowZoom} onHideZoom={onHideZoom} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                className="uf-btn"
                data-testid="mulligan-redraw-btn"
                onClick={() => tryDispatch({ type: 'MULLIGAN', seat: humanSeat, redraw: true })}
              >
                Mulligan (Redraw 7)
              </button>
              <button
                className="uf-btn uf-btn-primary"
                data-testid="mulligan-keep-btn"
                onClick={() => tryDispatch({ type: 'MULLIGAN', seat: humanSeat, redraw: false })}
              >
                Keep Opening Hand
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unit-vs-Unit Combat Forecast Modal */}
      {forecast && (
        <CombatForecastModal
          preview={forecast.preview}
          mode={forecast.mode}
          onCancel={() => setForecast(null)}
          onConfirm={() => {
            const act = forecast.action;
            setForecast(null);
            tryDispatch(act);
          }}
        />
      )}

      {/* Live SVG Targeting & Combat Arrows */}
      <CombatArrows arrows={liveArrows} />

      {/* Rule 40 Sequential Battle FX Layer */}
      <BattleFxLayer
        activeBeat={activeBeat}
        queuedCount={queuedBeatCount}
        floatingBeats={floatingBeats}
        onAdvanceBeat={onAdvanceBeat}
        onSkipAll={onSkipAllBeats}
      />

      {/* Rule 47 Non-blocking Anime Character Commlink Callouts & Rival Clash Banter */}
      <CharacterCalloutOverlay log={state.log} humanSeat={humanSeat} />

      {/* Rule 46 Anime Finisher End-of-Match Flow */}
      {state.winner !== null && (
        <MatchEndFinale
          state={state}
          humanSeat={humanSeat}
          speed={speed}
          inCup={inCup}
          onRematch={onRematch}
          onReturnTitle={onReturnTitle}
          onContinueCup={onContinueCup}
        />
      )}
    </div>
  );
};
