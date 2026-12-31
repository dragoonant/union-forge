import React, { useState } from 'react';
import { CardFace } from './CardFace';
import type { ZoomRequest } from './CardFace';

interface CardAnatomyLessonProps {
  onComplete: () => void;
  onBack: () => void;
  onShowZoom: (req: ZoomRequest) => void;
  onHideZoom: () => void;
}

const BOARD_ZONES = [
  {
    id: 'energy-line',
    name: 'Energy Line (4 Slots)',
    analogy: 'Your Mana / Resource Generator Row',
    detail:
      'Place Characters & Sites here to generate colored Energy (+1E or +2E). Energy is NEVER tapped or spent — it acts as a permanent threshold unlocking stronger cards!',
  },
  {
    id: 'front-line',
    name: 'Front Line (4 Slots)',
    analogy: 'Active Combat Row',
    detail:
      'Characters on the Front Line attack your opponent and block incoming strikes. Sites cannot be placed here.',
  },
  {
    id: 'ap-area',
    name: 'Action Point (AP) Area (1→2→3)',
    analogy: 'Your Action Budget Each Turn',
    detail:
      'Every card you play costs AP (usually 1 AP). Player 1 ramps 1→2→3 AP; Player 2 ramps 2→2→3 AP. You can also spend 1 AP during Start Phase for an Extra Draw!',
  },
  {
    id: 'life-area',
    name: 'Life Area (7 Face-Down Cards)',
    analogy: 'Your Shields + Comeback Triggers',
    detail:
      'Each unblocked attack or Impact flips your top Life card face-up. Triggers (Color, Special, Final, Active, Draw, Get, Raid) fire immediately! Hit 0 Life and you lose.',
  },
  {
    id: 'sideline',
    name: 'Sideline',
    analogy: 'Public Discard Pile',
    detail:
      'Sidelined Characters, resolved Events, and non-kept Life cards go here. Always public — click to browse as a visual card grid anytime!',
  },
  {
    id: 'raid-stack',
    name: 'Raid Stack',
    analogy: 'Instant Evolution Upgrade',
    detail:
      'Stack a [Raid] Character directly onto a matching named Character on either line. It leaps to the Front Line ACTIVE and can attack immediately!',
  },
];

/**
 * Rule 38 Lesson 1: Visual Card Anatomy (Character, Event, Site side-by-side with numbered pins)
 * AND interactive 2-Line Game Board Tour using plain-English TCG analogies!
 */
export const CardAnatomyLesson: React.FC<CardAnatomyLessonProps> = ({
  onComplete,
  onBack,
  onShowZoom,
  onHideZoom,
}) => {
  const [selectedZone, setSelectedZone] = useState(BOARD_ZONES[0]);

  return (
    <div className="uf-screen-scroll" data-testid="lesson-1-anatomy">
      <div className="uf-dojo-shell">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button className="uf-btn" onClick={onBack}>← Back to Dojo</button>
          <span className="uf-release-badge">LESSON 1 · VISUAL PRIMER</span>
          <button className="uf-btn uf-btn-primary" data-testid="complete-lesson-1-btn" onClick={onComplete}>
            Complete Primer &amp; Next Lesson →
          </button>
        </div>

        <h1 style={{ margin: 0, fontFamily: 'var(--uf-font-display)', fontSize: 'clamp(18px, 2.3vw, 26px)' }}>
          1. Card Anatomy — Three Card Types Side by Side
        </h1>

        <div className="uf-anatomy-grid">
          {/* Character Card */}
          <div className="uf-anatomy-card-col">
            <div className="uf-cta-kicker">CHARACTER CARD (RAID ACE)</div>
            <div className="uf-anatomy-sample">
              <CardFace cardId="UE01BT/BLC-1-041" onShowZoom={onShowZoom} onHideZoom={onHideZoom} />
            </div>
            <div className="uf-pin-list">
              <div className="uf-pin-item"><span className="uf-pin-num">1</span><span><strong>Top-Left Orb (5):</strong> Required Energy on your Energy Line (checked, never spent).</span></div>
              <div className="uf-pin-item"><span className="uf-pin-num">2</span><span><strong>AP Pill (1AP):</strong> Action Point cards rested to play this card.</span></div>
              <div className="uf-pin-item"><span className="uf-pin-num">3</span><span><strong>Top-Right (+1E):</strong> Colored Energy generated while on your Energy Line.</span></div>
              <div className="uf-pin-item"><span className="uf-pin-num">4</span><span><strong>Bottom-Right (4000):</strong> Battle Power (BP). Attacker ≥ Blocker sidelines the blocker!</span></div>
              <div className="uf-pin-item"><span className="uf-pin-num">5</span><span><strong>Badges (RAID / IMP / Trigger):</strong> Hover or long-press any card for its automatic Glossary!</span></div>
            </div>
          </div>

          {/* Event Card */}
          <div className="uf-anatomy-card-col">
            <div className="uf-cta-kicker">EVENT CARD (SPECIAL / FINAL)</div>
            <div className="uf-anatomy-sample">
              <CardFace cardId="UE01BT/BLC-1-064" onShowZoom={onShowZoom} onHideZoom={onHideZoom} />
            </div>
            <div className="uf-pin-list">
              <div className="uf-pin-item"><span className="uf-pin-num">1</span><span><strong>Instant Main Phase Effect:</strong> Drag onto the battlefield during Main Phase, resolve its effect, then send to Sideline.</span></div>
              <div className="uf-pin-item"><span className="uf-pin-num">2</span><span><strong>Special Trigger (max 4/deck):</strong> When flipped from Life, sidelines an enemy Front Line Character!</span></div>
              <div className="uf-pin-item"><span className="uf-pin-num">3</span><span><strong>Final Trigger (max 4/deck):</strong> Plays for +2 Active AP, and saves you at 0 Life from Life damage!</span></div>
            </div>
          </div>

          {/* Site Card */}
          <div className="uf-anatomy-card-col">
            <div className="uf-cta-kicker">SITE CARD (ENERGY LINE ONLY)</div>
            <div className="uf-anatomy-sample">
              <CardFace cardId="UE01BT/BLC-1-028" onShowZoom={onShowZoom} onHideZoom={onHideZoom} />
            </div>
            <div className="uf-pin-list">
              <div className="uf-pin-item"><span className="uf-pin-num">1</span><span><strong>Energy Line Only:</strong> Sites sit on your Energy Line (never Front Line) and cannot attack or block.</span></div>
              <div className="uf-pin-item"><span className="uf-pin-num">2</span><span><strong>Continuous Energy + Utility:</strong> Generates colored Energy every turn plus [When Played] or [Activate: Main] value.</span></div>
              <div className="uf-pin-item"><span className="uf-pin-num">3</span><span><strong>Get Trigger:</strong> Adds straight to your hand if flipped from Life!</span></div>
            </div>
          </div>
        </div>

        <h2 style={{ margin: '8px 0 0', fontFamily: 'var(--uf-font-display)', fontSize: 'clamp(16px, 2vw, 22px)' }}>
          2. Interactive 2-Line Board Tour (Click Any Zone)
        </h2>

        <div className="uf-tour-board">
          {BOARD_ZONES.map(z => (
            <button
              key={z.id}
              className={`uf-tour-zone-btn ${selectedZone.id === z.id ? 'is-active' : ''}`}
              onClick={() => setSelectedZone(z)}
            >
              <strong style={{ fontFamily: 'var(--uf-font-display)', fontSize: 12, color: '#7dd3fc' }}>{z.name}</strong>
              <span style={{ fontSize: 11.5, color: '#fde047' }}>{z.analogy}</span>
            </button>
          ))}
        </div>

        <div className="uf-bay-card" data-testid="board-tour-detail">
          <div style={{ fontFamily: 'var(--uf-font-display)', fontSize: 15, fontWeight: 900, color: '#fde047' }}>
            {selectedZone.name} — {selectedZone.analogy}
          </div>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: '#e2e8f0' }}>{selectedZone.detail}</p>
        </div>
      </div>
    </div>
  );
};
