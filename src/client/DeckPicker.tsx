import React, { useMemo, useState } from 'react';
import type { AiDifficulty } from '../ai';
import { CARDS } from '../data/cards';
import { DECKS } from '../data/decks';
import type { DeckDef } from '../engine';
import { getCardArtUrl } from './artManifest';
import { getAttackVideoUrl } from './attackVideos';
import { CardFace } from './CardFace';
import type { ZoomRequest } from './CardFace';

interface DeckPickerProps {
  customDecks: Record<string, DeckDef>;
  initialDeck0: string;
  initialDeck1: string;
  initialDifficulty: AiDifficulty;
  onStartMatch: (deck0Id: string, deck1Id: string, difficulty: AiDifficulty) => void;
  onBack: () => void;
  onShowZoom: (req: ZoomRequest) => void;
  onHideZoom: () => void;
}

function computeDeckRadar(deck: DeckDef) {
  let lowCurve = 0;
  let gen2 = 0;
  let raids = 0;
  let removal = 0;
  let defense = 0;

  for (const e of deck.cards) {
    const c = CARDS[e.cardId];
    if (!c) continue;
    if (c.reqEnergy <= 1) lowCurve += e.count;
    if (c.genEnergy >= 2) gen2 += e.count;
    if (c.keywords.raidTarget) raids += e.count;
    if (
      c.trigger === 'Special' ||
      c.abilities.some(a =>
        a.ops.some(o => ['sideline_enemy', 'bounce_enemy', 'bp_debuff_enemy', 'freeze_enemy'].includes(o.op)),
      )
    ) {
      removal += e.count;
    }
    if (c.keywords.doubleBlock || c.keywords.nullifyImpact || c.trigger === 'Active' || c.bp >= 4000) {
      defense += e.count;
    }
  }

  return [
    { label: 'Speed', val: Math.min(100, Math.round((lowCurve / 22) * 100)) },
    { label: 'Energy Ramp', val: Math.min(100, Math.round((gen2 / 14) * 100)) },
    { label: 'Raid Power', val: Math.min(100, Math.round((raids / 14) * 100)) },
    { label: 'Removal', val: Math.min(100, Math.round((removal / 14) * 100)) },
    { label: 'Frontline BP', val: Math.min(100, Math.round((defense / 20) * 100)) },
  ];
}

export const DeckPicker: React.FC<DeckPickerProps> = ({
  customDecks,
  initialDeck0,
  initialDeck1,
  initialDifficulty,
  onStartMatch,
  onBack,
  onShowZoom,
  onHideZoom,
}) => {
  const allDecks = useMemo(() => [...DECKS, ...Object.values(customDecks)], [customDecks]);
  const [deck0Id, setDeck0Id] = useState(initialDeck0);
  const [deck1Id, setDeck1Id] = useState(initialDeck1);
  const [difficulty, setDifficulty] = useState<AiDifficulty>(initialDifficulty);
  const [peekDeck, setPeekDeck] = useState<DeckDef | null>(null);

  const deck0 = allDecks.find(d => d.id === deck0Id) ?? allDecks[0];
  const deck1 = allDecks.find(d => d.id === deck1Id) ?? allDecks[1];
  const radar0 = useMemo(() => computeDeckRadar(deck0), [deck0]);
  const radar1 = useMemo(() => computeDeckRadar(deck1), [deck1]);

  const stepDeck = (which: 0 | 1, delta: number) => {
    const cur = which === 0 ? deck0.id : deck1.id;
    const idx = allDecks.findIndex(d => d.id === cur);
    const next = allDecks[(idx + delta + allDecks.length) % allDecks.length];
    if (which === 0) setDeck0Id(next.id);
    else setDeck1Id(next.id);
  };

  const renderBay = (deck: DeckDef, side: 0 | 1) => {
    const ace = CARDS[deck.aceCardId];
    const art = ace ? getCardArtUrl(ace.id) : null;
    const video = ace ? getAttackVideoUrl(ace.id) : null;
    return (
      <div className="uf-bay-card" data-testid={`picker-bay-${side}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <span className="uf-release-badge" style={{ borderColor: side === 0 ? '#38bdf8' : '#fb7185', color: side === 0 ? '#7dd3fc' : '#fda4af' }}>
            {side === 0 ? 'YOUR DECK (P1)' : 'OPPONENT AI (P2)'}
          </span>
          <span className="uf-kw-tag is-trigger">{deck.ip} · {deck.color.toUpperCase()}</span>
        </div>

        {/* Ace Showcase with instant WebP poster & looping attack video */}
        <div className="uf-ace-stage">
          {art && <img src={art} alt={ace?.name ?? deck.name} />}
          {video && <video src={video} poster={art ?? undefined} autoPlay muted playsInline loop />}
          {!art && !video && (
            <div className="uf-card-placeholder">
              <span className="uf-card-placeholder-ip">{deck.ipTitle}</span>
              <span className="uf-card-placeholder-name" style={{ fontSize: 18 }}>{ace?.name ?? deck.name}</span>
            </div>
          )}
          <div className="uf-ace-overlay">
            <div>
              <div style={{ fontFamily: 'var(--uf-font-display)', fontSize: 15, fontWeight: 900 }}>{deck.name}</div>
              <div style={{ fontSize: 11.5, color: '#cbd5e1' }}>Ace: {ace?.name} ({ace?.bp} BP) · {deck.archetype}</div>
            </div>
            <button className="uf-btn" style={{ padding: '5px 10px', fontSize: 11 }} onClick={() => setPeekDeck(deck)}>
              Peek 50
            </button>
          </div>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: '#cbd5e1', lineHeight: 1.4 }}>{deck.tagline}</p>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <button className="uf-btn" style={{ flex: 1 }} onClick={() => stepDeck(side, -1)}>
            ← Prev Deck
          </button>
          <button className="uf-btn" style={{ flex: 1 }} onClick={() => stepDeck(side, 1)}>
            Next Deck →
          </button>
        </div>

        {/* Quick-Jump Filmstrip */}
        <div className="uf-filmstrip">
          {allDecks.map(d => (
            <button
              key={d.id}
              className={`uf-film-chip ${d.id === deck.id ? 'is-active' : ''}`}
              onClick={() => (side === 0 ? setDeck0Id(d.id) : setDeck1Id(d.id))}
            >
              {d.ip} {d.color}: {d.name.split(':')[0]}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="uf-screen-scroll" data-testid="deck-picker-screen">
      <div className="uf-picker-shell">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button className="uf-btn" onClick={onBack}>← Back to Title</button>
          <h1 style={{ margin: 0, fontFamily: 'var(--uf-font-display)', fontSize: 'clamp(16px, 2.2vw, 24px)', fontWeight: 900 }}>
            DUAL-PANE CROSSOVER DECK PICKER
          </h1>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="uf-btn" onClick={() => { setDeck0Id(deck1.id); setDeck1Id(deck0.id); }}>
              Swap
            </button>
            <button className="uf-btn" onClick={() => setDeck1Id(deck0.id)}>
              Mirror
            </button>
            <button
              className="uf-btn"
              onClick={() => {
                const r0 = allDecks[Math.floor(Math.random() * allDecks.length)];
                const r1 = allDecks[Math.floor(Math.random() * allDecks.length)];
                setDeck0Id(r0.id);
                setDeck1Id(r1.id);
              }}
            >
              Surprise Me
            </button>
          </div>
        </div>

        <div className="uf-picker-grid">
          {renderBay(deck0, 0)}

          {/* Center Matchup Telemetry & Launch Panel */}
          <div className="uf-bay-card" style={{ justifyContent: 'space-between' }}>
            <div>
              <div className="uf-cta-kicker" style={{ textAlign: 'center', marginBottom: 10 }}>
                5-AXIS MATCHUP RADAR
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {radar0.map((axis, idx) => (
                  <div key={axis.label} className="uf-radar-bar-row">
                    <div className="uf-radar-labels">
                      <span style={{ color: '#7dd3fc' }}>{axis.val}</span>
                      <span>{axis.label}</span>
                      <span style={{ color: '#fda4af' }}>{radar1[idx].val}</span>
                    </div>
                    <div className="uf-radar-track">
                      <div className="uf-radar-half left">
                        <div className="uf-radar-fill-p0" style={{ width: `${axis.val}%` }} />
                      </div>
                      <div className="uf-radar-half">
                        <div className="uf-radar-fill-p1" style={{ width: `${radar1[idx].val}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94a3b8', textAlign: 'center', letterSpacing: '0.08em' }}>
                AI DIFFICULTY
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                {(['easy', 'normal', 'hard'] as AiDifficulty[]).map(lvl => (
                  <button
                    key={lvl}
                    className={`uf-btn ${difficulty === lvl ? 'uf-btn-primary' : ''}`}
                    style={{ padding: '8px 6px', fontSize: 12, textTransform: 'capitalize' }}
                    onClick={() => setDifficulty(lvl)}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <button
                className="uf-btn"
                style={{ fontSize: 12 }}
                onClick={() => setDeck1Id(deck0.rivalDeckId)}
              >
                Pair Iconic Rival ({allDecks.find(d => d.id === deck0.rivalDeckId)?.name.split(':')[0] ?? 'Rival'})
              </button>

              <button
                className="uf-btn uf-btn-primary uf-btn-hero"
                data-testid="start-duel-btn"
                style={{ whiteSpace: 'nowrap', fontSize: 15 }}
                onClick={() => onStartMatch(deck0.id, deck1.id, difficulty)}
              >
                Launch Duel →
              </button>
            </div>
          </div>

          {renderBay(deck1, 1)}
        </div>
      </div>

      {/* Peek 50 Visual Card Grid Modal (Rule 33) */}
      {peekDeck && (
        <div className="uf-modal-backdrop" onClick={() => setPeekDeck(null)}>
          <div className="uf-modal uf-modal-wide" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="uf-modal-title">{peekDeck.name} — 50-Card Decklist</h2>
              <button className="uf-btn" onClick={() => setPeekDeck(null)}>Close</button>
            </div>
            <div className="uf-card-grid">
              {peekDeck.cards.map(e => (
                <div key={e.cardId} className="uf-grid-tile">
                  <CardFace cardId={e.cardId} onShowZoom={onShowZoom} onHideZoom={onHideZoom} />
                  <span className="uf-count-pill">×{e.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
