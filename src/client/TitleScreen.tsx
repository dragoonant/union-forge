import React, { useState } from 'react';
import { RELEASE } from '../release';
import type { SaveEnvelope } from './storage';

interface TitleScreenProps {
  save: SaveEnvelope | null;
  saveError: string | null;
  completedLessons: number;
  totalLessons: number;
  onContinue: () => void;
  onDiscardSave: () => void;
  onQuickDuel: () => void;
  onOpenDojo: () => void;
  onOpenDeckBuilder: () => void;
  onOpenCup: () => void;
  onOpenJukebox: () => void;
  onOpenHowToPlay: () => void;
}

const IP_LIST = [
  'Jujutsu Kaisen',
  'Bleach: TYBW',
  'Hunter x Hunter',
  'Demon Slayer',
  'Code Geass',
  'Sword Art Online',
  'One Punch Man',
  'Attack on Titan',
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  save,
  saveError,
  completedLessons,
  totalLessons,
  onContinue,
  onDiscardSave,
  onQuickDuel,
  onOpenDojo,
  onOpenDeckBuilder,
  onOpenCup,
  onOpenJukebox,
  onOpenHowToPlay,
}) => {
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  return (
    <div className="uf-screen-scroll" data-testid="title-screen">
      <div className="uf-title-stage">
        <div className="uf-prism-bar" />

        <header className="uf-title-header">
          <div className="uf-release-badge" data-testid="release-version-badge">
            <span>v{RELEASE.version}</span>
            <span>·</span>
            <span>{RELEASE.title}</span>
          </div>

          <h1 className="uf-wordmark">UNION FORGE</h1>

          <p className="uf-title-sub">
            Prism Crossover Stadium — 1:1 Bandai Union Arena fan simulator featuring 16 mono-color rival decks,
            2-Line Energy &amp; Front tactics, Raid Evolution, and full Life Trigger battles.
          </p>

          <div className="uf-ip-ribbon">
            {IP_LIST.map(ip => (
              <span key={ip} className="uf-ip-chip">{ip}</span>
            ))}
          </div>
        </header>

        {/* Rule 22: Never silent on corrupted/unreadable saves */}
        {saveError && (
          <div className="uf-continue-banner" style={{ borderColor: '#fb7185', background: 'rgba(225,29,72,0.16)' }}>
            <div className="uf-continue-meta">
              <div className="uf-continue-title" style={{ color: '#fda4af' }}>SAVED MATCH UNREADABLE</div>
              <div className="uf-continue-detail">{saveError}</div>
            </div>
            <button className="uf-btn uf-btn-danger" onClick={onDiscardSave}>
              Discard Corrupt Save
            </button>
          </div>
        )}

        {/* Rule 22: Continue Banner naming sides, turn, whose turn, Life, and save timestamp */}
        {save && (
          <div className="uf-continue-banner" data-testid="continue-banner">
            <div className="uf-continue-meta">
              <div className="uf-continue-title">RESUME MATCH IN PROGRESS</div>
              <div className="uf-continue-detail">
                <strong>{save.setup.deck0Name}</strong> vs <strong>{save.setup.deck1Name}</strong> · Turn {save.state.turn} ·{' '}
                Life {save.state.players[0].life.length}–{save.state.players[1].life.length} · Saved{' '}
                {new Date(save.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <div className="uf-continue-actions">
              <button className="uf-btn uf-btn-primary" data-testid="continue-match-btn" onClick={onContinue}>
                Continue Match
              </button>
              {!confirmDiscard ? (
                <button className="uf-btn" data-testid="discard-save-btn" onClick={() => setConfirmDiscard(true)}>
                  Discard
                </button>
              ) : (
                <button
                  className="uf-btn uf-btn-danger"
                  data-testid="confirm-discard-save-btn"
                  onClick={() => {
                    setConfirmDiscard(false);
                    onDiscardSave();
                  }}
                >
                  Confirm Discard?
                </button>
              )}
            </div>
          </div>
        )}

        {/* Rule 47 CTA Hierarchy: Quick Duel vs AI is ALWAYS the largest primary hero CTA */}
        <section className="uf-cta-grid">
          <button
            className="uf-cta-card is-hero"
            data-testid="cta-quick-duel"
            onClick={onQuickDuel}
          >
            <div>
              <div className="uf-cta-kicker">PRIMARY MODE · 16 RIVAL DECKS</div>
              <div className="uf-cta-heading">Quick Duel vs AI</div>
              <p className="uf-cta-desc">
                Choose any of 16 iconic single-IP decks across 8 anime worlds in our Dual-Pane Carousel Picker.
                Battle Easy, Normal, or Hard AI with Coin Flip setup, Raid cut-ins, Rival Clash banter, and full Triggers.
                {save ? ' (Starting a new match replaces your current save.)' : ''}
              </p>
            </div>
            <span className="uf-btn uf-btn-primary uf-btn-hero" style={{ width: '100%' }}>
              Enter Duel Arena →
            </span>
          </button>

          <button
            className="uf-cta-card"
            data-testid="cta-tutorial-dojo"
            onClick={onOpenDojo}
          >
            <div>
              <div className="uf-cta-kicker">
                LEARN UNION ARENA · {completedLessons}/{totalLessons} DONE
              </div>
              <div className="uf-cta-heading">Tutorial Dojo</div>
              <p className="uf-cta-desc">
                Visual Card Anatomy &amp; 2-Line Board Tour plus 5 hands-on scenarios for Energy Ramp, Step, Raid, Impact, and Finishers.
              </p>
            </div>
          </button>

          <button
            className="uf-cta-card"
            data-testid="cta-cup-bracket"
            onClick={onOpenCup}
          >
            <div>
              <div className="uf-cta-kicker">3-ROUND TOURNAMENT</div>
              <div className="uf-cta-heading">Prism Championship Cup</div>
              <p className="uf-cta-desc">
                Take your favorite anime IP through an 8-deck elimination bracket from Quarterfinals to the Grand Final.
              </p>
            </div>
          </button>
        </section>

        <section className="uf-secondary-bar">
          <button className="uf-btn" data-testid="cta-deck-builder" onClick={onOpenDeckBuilder}>
            Deck Builder
          </button>
          <button className="uf-btn" data-testid="cta-jukebox" onClick={onOpenJukebox}>
            Soundtrack Jukebox
          </button>
          <button className="uf-btn" data-testid="cta-how-to-play" onClick={onOpenHowToPlay}>
            Rules &amp; How to Play
          </button>
          <a
            className="uf-btn"
            href="./sounds.html"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none' }}
          >
            Audio Audition
          </a>
        </section>

        <footer className="uf-disclaimer">
          Unofficial, non-commercial fan project built by <strong>evilgouki</strong>. UNION ARENA and all featured anime
          properties belong to BANDAI Co., Ltd. and their respective rights holders. Zero official publisher art, logos,
          or audio included.
        </footer>
      </div>
    </div>
  );
};
