import React, { useEffect, useState } from 'react';
import { soundDirector } from '../audio/audio';
import { CARDS } from '../data/cards';
import { DECKS_BY_ID } from '../data/decks';
import type { GameState, Seat } from '../engine';
import { getCardArtUrl } from './artManifest';
import { getAttackVideoUrl } from './attackVideos';
import type { AnimSpeed } from './storage';

interface MatchEndFinaleProps {
  state: GameState;
  humanSeat: Seat;
  speed: AnimSpeed;
  inCup?: boolean;
  onRematch: () => void;
  onReturnTitle: () => void;
  onContinueCup?: () => void;
}

/**
 * Rule 46: Anime Finisher End-of-Match Flow:
 * Phase 1: Skippable ~2.5s Lethal Blow Climax (Ace cut-in / shattered prism visor)
 * Phase 2: Upgraded Ace/MVP Summary Modal + 4-tile telemetry + View Final Board toggle!
 */
export const MatchEndFinale: React.FC<MatchEndFinaleProps> = ({
  state,
  humanSeat,
  speed,
  inCup,
  onRematch,
  onReturnTitle,
  onContinueCup,
}) => {
  const humanWon = state.winner === humanSeat;
  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const climaxDuration = speed === 'instant' || reducedMotion ? 0 : speed === 'quick' ? 1500 : 2500;

  const [phase, setPhase] = useState<'climax' | 'summary' | 'board'>(climaxDuration > 0 ? 'climax' : 'summary');

  useEffect(() => {
    soundDirector.playSfx(humanWon ? 'victory_fanfare' : 'defeat_powerdown');
  }, [humanWon]);

  useEffect(() => {
    if (phase !== 'climax') return;
    const t = window.setTimeout(() => setPhase('summary'), climaxDuration);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') setPhase('summary');
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [phase, climaxDuration]);

  const humanPlayer = state.players[humanSeat];
  const winnerPlayer = state.players[state.winner ?? 0];
  const winnerDeck = DECKS_BY_ID[winnerPlayer.deckId];
  const showcaseCardId = state.finishingCardId ?? winnerDeck?.aceCardId ?? humanPlayer.deckId;
  const showcaseCard = CARDS[showcaseCardId];
  const artUrl = showcaseCard ? getCardArtUrl(showcaseCard.id) : null;
  const videoUrl = showcaseCard ? getAttackVideoUrl(showcaseCard.id) : null;

  if (phase === 'climax') {
    return (
      <div
        className={`uf-finisher-climax ${humanWon ? 'is-victory' : 'is-defeat'}`}
        data-testid="match-end-climax"
        onClick={() => setPhase('summary')}
      >
        {videoUrl ? (
          <video className="uf-finisher-media" src={videoUrl} autoPlay muted playsInline loop />
        ) : artUrl ? (
          <img className="uf-finisher-media" src={artUrl} alt="" />
        ) : null}

        {!humanWon && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: 0.72 }}
          >
            <polyline points="0,20 38,48 52,44 100,12" fill="none" stroke="#fda4af" strokeWidth="0.8" />
            <polyline points="52,44 64,68 95,95" fill="none" stroke="#fb7185" strokeWidth="0.7" />
            <polyline points="38,48 22,78 5,98" fill="none" stroke="#fda4af" strokeWidth="0.6" />
          </svg>
        )}

        <div className={`uf-finisher-banner ${humanWon ? '' : 'is-defeat'}`}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.14em', color: humanWon ? '#fde047' : '#fda4af' }}>
            {state.winReason === 'deck_out'
              ? 'DECK OUT FINISH'
              : humanWon
                ? 'LETHAL BLOW — PRISM BREAK!'
                : 'LIFE DEPLETED — SIGNAL LOST'}
          </div>
          <h1 className="uf-finisher-title" style={{ color: humanWon ? '#ffffff' : '#fecdd3' }}>
            {humanWon ? 'VICTORY!' : 'DEFEAT'}
          </h1>
          <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 6 }}>
            Click anywhere or press Space to continue
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'board') {
    return (
      <div className="uf-final-board-bar" data-testid="view-final-board-bar">
        <span style={{ fontFamily: 'var(--uf-font-display)', fontSize: 12, fontWeight: 900, color: humanWon ? '#4ade80' : '#fb7185' }}>
          {humanWon ? 'VICTORY' : 'DEFEAT'} · FINAL BOARD
        </span>
        <button className="uf-btn uf-btn-primary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setPhase('summary')}>
          Show Summary
        </button>
        <button className="uf-btn" style={{ padding: '6px 12px', fontSize: 12 }} onClick={onRematch}>
          Rematch
        </button>
        <button className="uf-btn" style={{ padding: '6px 12px', fontSize: 12 }} onClick={onReturnTitle}>
          Title
        </button>
      </div>
    );
  }

  return (
    <div className="uf-modal-backdrop" data-testid="match-end-summary">
      <div className="uf-modal" style={{ maxWidth: 640 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div>
            <div className="uf-release-badge">
              {state.winReason === 'deck_out' ? 'DECK-OUT VICTORY' : 'LIFE AREA DEPLETED'}
            </div>
            <h2 className="uf-modal-title" style={{ marginTop: 6, color: humanWon ? '#4ade80' : '#fb7185' }}>
              {humanWon ? 'VICTORY — ARENA CHAMPION!' : 'DEFEAT — REGROUP & REMATCH'}
            </h2>
          </div>
          <button
            className="uf-btn"
            data-testid="view-final-board-btn"
            onClick={() => setPhase('board')}
          >
            View Final Board
          </button>
        </div>

        {/* Ace / Finishing Blow Showcase */}
        {showcaseCard && (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: 12, alignItems: 'center', padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.05)' }}>
            <div className="uf-ace-stage">
              {videoUrl && humanWon ? (
                <video src={videoUrl} poster={artUrl ?? undefined} autoPlay muted playsInline loop />
              ) : artUrl ? (
                <img src={artUrl} alt={showcaseCard.name} />
              ) : (
                <div className="uf-card-placeholder">
                  <span className="uf-card-placeholder-ip">{showcaseCard.ip}</span>
                  <span className="uf-card-placeholder-name">{showcaseCard.name}</span>
                </div>
              )}
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#fde047', letterSpacing: '0.08em' }}>
                {humanWon ? 'FINISHING BLOW / MVP' : 'DEFEATED BY'}
              </div>
              <div style={{ fontFamily: 'var(--uf-font-display)', fontSize: 16, fontWeight: 900, marginTop: 3 }}>
                {showcaseCard.name}
              </div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                {winnerPlayer.deckName} · {showcaseCard.color} {showcaseCard.bp > 0 ? `· ${showcaseCard.bp} BP` : ''}
              </div>
            </div>
          </div>
        )}

        {/* 4-Tile Match Telemetry (Rule 46) */}
        <div className="uf-telemetry-grid">
          <div className="uf-telemetry-tile">
            <div className="uf-telemetry-val">{state.turn}</div>
            <div className="uf-telemetry-lbl">Turns Played</div>
          </div>
          <div className="uf-telemetry-tile">
            <div className="uf-telemetry-val">{humanPlayer.unitsDefeated}</div>
            <div className="uf-telemetry-lbl">Units Sidelined</div>
          </div>
          <div className="uf-telemetry-tile">
            <div className="uf-telemetry-val">{humanPlayer.damageDealt}</div>
            <div className="uf-telemetry-lbl">Life Damage Dealt</div>
          </div>
          <div className="uf-telemetry-tile">
            <div className="uf-telemetry-val">{humanPlayer.life.length}</div>
            <div className="uf-telemetry-lbl">Your Life Left</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
          <button className="uf-btn" onClick={onReturnTitle}>
            Title Screen
          </button>
          {inCup && onContinueCup ? (
            <button className="uf-btn uf-btn-primary" onClick={onContinueCup}>
              Return to Prism Bracket
            </button>
          ) : (
            <button className="uf-btn uf-btn-primary" data-testid="rematch-btn" onClick={onRematch}>
              Play Rematch
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
