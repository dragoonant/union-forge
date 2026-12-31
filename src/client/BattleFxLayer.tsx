import React, { useEffect, useRef, useState } from 'react';
import { CARDS } from '../data/cards';
import { getCardArtUrl } from './artManifest';
import { getAttackVideoUrl } from './attackVideos';
import type { BattleBeat } from './battleBeats';

interface FloatingPopItem {
  id: string;
  text: string;
  tone: NonNullable<BattleBeat['popTone']>;
  x: number;
  y: number;
  expiresAt: number;
}

interface RecapPill {
  id: string;
  text: string;
  expiresAt: number;
}

interface BattleFxLayerProps {
  activeBeat: BattleBeat | null;
  queuedCount: number;
  floatingBeats: BattleBeat[];
  onAdvanceBeat: () => void;
  onSkipAll: () => void;
}

/**
 * Rule 40 Sequential FX Layer:
 * - Renders current blocking spotlight beat (Attack cut-in MP4, Raid, Event, Trigger, Enemy play).
 * - Hover-to-pause ONLY after real pointer motion (gotchas.md gundam-forge: never freeze under resting mouse, capped 20s).
 * - Click/tap anywhere on screen (with onPointerDown stopPropagation!) or Space/Enter/Escape advances immediately.
 * - Independent interval sweeper prunes floating on-card numbers & 2-pill Recap Rail by expiresAt (never stuck!).
 */
export const BattleFxLayer: React.FC<BattleFxLayerProps> = ({
  activeBeat,
  queuedCount,
  floatingBeats,
  onAdvanceBeat,
  onSkipAll,
}) => {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [pausedByHover, setPausedByHover] = useState(false);
  const [pops, setPops] = useState<FloatingPopItem[]>([]);
  const [recaps, setRecaps] = useState<RecapPill[]>([]);
  const seenFloatIds = useRef(new Set<string>());
  const pointerMovedSinceBeat = useRef(false);
  const pauseStartedAt = useRef<number | null>(null);

  // Track real mouse movement so a stationary mouse beneath a spawning spotlight never freezes it!
  useEffect(() => {
    const onMove = () => {
      pointerMovedSinceBeat.current = true;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Reset per-beat timer
  useEffect(() => {
    setElapsedMs(0);
    setPausedByHover(false);
    pointerMovedSinceBeat.current = false;
    pauseStartedAt.current = null;
    if (activeBeat) {
      setRecaps(prev => [
        ...prev.slice(-1),
        { id: activeBeat.id, text: `${activeBeat.headline}: ${activeBeat.detail}`, expiresAt: Date.now() + 6800 },
      ]);
    }
  }, [activeBeat?.id]);

  // Spawn floating on-card pops anchored to exact DOM board slots
  useEffect(() => {
    const fresh: FloatingPopItem[] = [];
    for (const fb of floatingBeats) {
      if (seenFloatIds.current.has(fb.id)) continue;
      seenFloatIds.current.add(fb.id);
      let x = window.innerWidth / 2;
      let y = window.innerHeight / 2;
      let anchor = '';
      if (fb.targetSeat !== undefined && fb.targetLine && fb.targetSlot !== undefined) {
        anchor = `slot-${fb.targetSeat}-${fb.targetLine}-${fb.targetSlot}`;
      } else if (fb.targetSeat !== undefined && fb.targetZone === 'life') {
        anchor = `life-${fb.targetSeat}`;
      }
      if (anchor) {
        const el = document.querySelector(`[data-fx-anchor="${anchor}"]`);
        if (el) {
          const r = el.getBoundingClientRect();
          x = r.left + r.width / 2;
          y = r.top + r.height * 0.35;
        }
      }
      fresh.push({
        id: fb.id,
        text: fb.popText ?? fb.headline,
        tone: fb.popTone ?? 'buff',
        x,
        y: y - (fresh.length % 3) * 22,
        expiresAt: Date.now() + 2100,
      });
    }
    if (fresh.length > 0) {
      setPops(prev => [...prev, ...fresh].slice(-12));
    }
  }, [floatingBeats]);

  // Independent interval sweeper (gotchas.md gundam-forge: never cleared on [log]!)
  useEffect(() => {
    const iv = window.setInterval(() => {
      const now = Date.now();
      setPops(prev => (prev.some(p => p.expiresAt <= now) ? prev.filter(p => p.expiresAt > now) : prev));
      setRecaps(prev => (prev.some(r => r.expiresAt <= now) ? prev.filter(r => r.expiresAt > now) : prev));
    }, 180);
    return () => window.clearInterval(iv);
  }, []);

  // Tick active spotlight duration
  useEffect(() => {
    if (!activeBeat) return;
    if (activeBeat.durationMs <= 0) {
      onAdvanceBeat();
      return;
    }
    const iv = window.setInterval(() => {
      if (pausedByHover) {
        if (pauseStartedAt.current && Date.now() - pauseStartedAt.current > 20_000) {
          setPausedByHover(false);
        }
        return;
      }
      setElapsedMs(prev => {
        const next = prev + 80;
        if (next >= activeBeat.durationMs) {
          window.setTimeout(onAdvanceBeat, 0);
          return activeBeat.durationMs;
        }
        return next;
      });
    }, 80);
    return () => window.clearInterval(iv);
  }, [activeBeat, pausedByHover, onAdvanceBeat]);

  // Keyboard skip (Space / Enter / Escape)
  useEffect(() => {
    if (!activeBeat) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        onAdvanceBeat();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeBeat, onAdvanceBeat]);

  const card = activeBeat?.cardId ? CARDS[activeBeat.cardId] : undefined;
  const artUrl = activeBeat?.cardId ? getCardArtUrl(activeBeat.cardId) : null;
  const videoUrl = activeBeat?.kind === 'attack' && activeBeat.cardId ? getAttackVideoUrl(activeBeat.cardId) : null;
  const pct = activeBeat && activeBeat.durationMs > 0 ? Math.min(100, (elapsedMs / activeBeat.durationMs) * 100) : 100;

  return (
    <>
      {/* Lingering 2-pill Recap Rail */}
      {!activeBeat && recaps.length > 0 && (
        <div className="uf-recap-rail" data-testid="recap-rail">
          {recaps.map(r => (
            <div key={r.id} className="uf-recap-pill">
              {r.text}
            </div>
          ))}
        </div>
      )}

      {/* Staggered Floating On-Card Pops */}
      {pops.map(p => (
        <div
          key={p.id}
          className={`uf-float-pop tone-${p.tone}`}
          style={{ left: `${p.x}px`, top: `${p.y}px` }}
        >
          {p.text}
        </div>
      ))}

      {/* Blocking Rule 40 Spotlight Overlay (click/tap anywhere to skip!) */}
      {activeBeat && (
        <div
          className="uf-fx-backdrop"
          data-testid="fx-spotlight-overlay"
          onPointerDown={e => {
            // gotchas.md gundam-arsenal-base: stopPointerDown propagation so skip never triggers board!
            e.stopPropagation();
          }}
          onClick={e => {
            e.stopPropagation();
            onAdvanceBeat();
          }}
        >
          <div
            className="uf-fx-spotlight"
            onPointerEnter={e => {
              if (e.pointerType === 'mouse' && pointerMovedSinceBeat.current) {
                setPausedByHover(true);
                pauseStartedAt.current = Date.now();
              }
            }}
            onPointerLeave={() => {
              setPausedByHover(false);
              pauseStartedAt.current = null;
            }}
          >
            {(videoUrl || artUrl || card) && (
              <div className="uf-fx-video-box">
                {videoUrl ? (
                  <video
                    src={videoUrl}
                    poster={artUrl ?? undefined}
                    autoPlay
                    muted
                    playsInline
                    loop
                    data-testid="attack-cutin-video"
                  />
                ) : artUrl ? (
                  <img src={artUrl} alt={card?.name ?? activeBeat.headline} />
                ) : (
                  <div className="uf-card-placeholder" style={{ fontSize: 22 }}>
                    <span className="uf-card-placeholder-ip">{card?.ip} · {activeBeat.kind.toUpperCase()}</span>
                    <span className="uf-card-placeholder-name" style={{ fontSize: 22 }}>
                      {card?.name ?? activeBeat.headline}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="uf-fx-copy">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div className="uf-fx-headline">{activeBeat.headline}</div>
                {queuedCount > 0 && (
                  <button
                    className="uf-btn"
                    style={{ padding: '4px 10px', fontSize: 11 }}
                    onPointerDown={e => e.stopPropagation()}
                    onClick={e => {
                      e.stopPropagation();
                      onSkipAll();
                    }}
                  >
                    Skip All ({queuedCount + 1})
                  </button>
                )}
              </div>
              <div className="uf-fx-detail">{activeBeat.detail}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', display: 'flex', justifyContent: 'space-between' }}>
                <span>{pausedByHover ? 'PAUSED WHILE READING' : 'Click / tap anywhere or press Space to skip'}</span>
                {card && <span>{card.color} · {card.reqEnergy}E · {card.bp > 0 ? `${card.bp} BP` : card.type}</span>}
              </div>
            </div>

            <div className="uf-fx-progress">
              <div className="uf-fx-progress-fill" style={{ width: `${100 - pct}%` }} />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
