import React, { useState } from 'react';
import type { AiDifficulty } from '../ai';
import { DECKS, DECKS_BY_ID } from '../data/decks';
import { createCup, getActivePlayerCupMatch } from '../engine';
import type { CupState } from '../engine';

interface CupBracketProps {
  cup: CupState | null;
  onUpdateCup: (cup: CupState | null) => void;
  onPlayCupMatch: (deck0Id: string, deck1Id: string, difficulty: AiDifficulty) => void;
  onBack: () => void;
}

export const CupBracket: React.FC<CupBracketProps> = ({
  cup,
  onUpdateCup,
  onPlayCupMatch,
  onBack,
}) => {
  const [pickDeck, setPickDeck] = useState(DECKS[0].id);
  const [difficulty, setDifficulty] = useState<AiDifficulty>('normal');

  const activeMatch = cup ? getActivePlayerCupMatch(cup) : null;

  return (
    <div className="uf-screen-scroll" data-testid="cup-bracket-screen">
      <div className="uf-picker-shell">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button className="uf-btn" onClick={onBack}>← Back to Title</button>
          <h1 style={{ margin: 0, fontFamily: 'var(--uf-font-display)', fontSize: 22 }}>PRISM CHAMPIONSHIP CUP</h1>
          {cup && (
            <button className="uf-btn uf-btn-danger" onClick={() => onUpdateCup(null)}>
              Reset Bracket
            </button>
          )}
        </div>

        {!cup ? (
          <div className="uf-bay-card" style={{ maxWidth: 680, margin: '0 auto', width: '100%' }}>
            <h2 className="uf-modal-title">Start New 8-Deck Elimination Tournament</h2>
            <p style={{ margin: 0, fontSize: 13, color: '#cbd5e1' }}>
              Win 3 straight matches (Quarterfinal → Semifinal → Grand Final) to claim the Prism Championship trophy!
            </p>
            <label style={{ fontSize: 12, color: '#94a3b8' }}>
              Your Tournament Deck
              <select
                value={pickDeck}
                onChange={e => setPickDeck(e.target.value)}
                style={{ width: '100%', marginTop: 6, padding: 10, borderRadius: 8, background: '#0e152b', color: '#fff', border: '1px solid rgba(125,211,252,0.4)' }}
              >
                {DECKS.map(d => (
                  <option key={d.id} value={d.id}>
                    [{d.ip} · {d.color}] {d.name}
                  </option>
                ))}
              </select>
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {(['easy', 'normal', 'hard'] as AiDifficulty[]).map(lvl => (
                <button
                  key={lvl}
                  className={`uf-btn ${difficulty === lvl ? 'uf-btn-primary' : ''}`}
                  style={{ textTransform: 'capitalize' }}
                  onClick={() => setDifficulty(lvl)}
                >
                  {lvl} AI
                </button>
              ))}
            </div>
            <button
              className="uf-btn uf-btn-primary uf-btn-hero"
              onClick={() => onUpdateCup(createCup(pickDeck, difficulty, Date.now() & 0xffff))}
            >
              Generate Tournament Bracket →
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {cup.championDeckId && (
              <div className="uf-continue-banner">
                <div className="uf-continue-title">🏆 CHAMPION: {DECKS_BY_ID[cup.championDeckId]?.name}!</div>
                <button className="uf-btn uf-btn-primary" onClick={() => onUpdateCup(null)}>
                  Start New Cup
                </button>
              </div>
            )}
            {cup.eliminated && (
              <div className="uf-continue-banner" style={{ borderColor: '#fb7185' }}>
                <div className="uf-continue-title" style={{ color: '#fda4af' }}>
                  Eliminated in Round {cup.currentRound} — Better luck next run!
                </div>
                <button className="uf-btn uf-btn-primary" onClick={() => onUpdateCup(null)}>
                  Try Again
                </button>
              </div>
            )}
            {activeMatch && (
              <div className="uf-continue-banner">
                <div>
                  <div className="uf-continue-title">
                    NEXT MATCH — {activeMatch.round === 1 ? 'QUARTERFINAL' : activeMatch.round === 2 ? 'SEMIFINAL' : 'GRAND FINAL'}
                  </div>
                  <div className="uf-continue-detail">
                    {DECKS_BY_ID[activeMatch.deckA!]?.name} vs {DECKS_BY_ID[activeMatch.deckB!]?.name} ({cup.difficulty.toUpperCase()} AI)
                  </div>
                </div>
                <button
                  className="uf-btn uf-btn-primary"
                  onClick={() => {
                    const opp = activeMatch.deckA === cup.playerDeckId ? activeMatch.deckB! : activeMatch.deckA!;
                    onPlayCupMatch(cup.playerDeckId, opp, cup.difficulty);
                  }}
                >
                  Play Round {activeMatch.round} →
                </button>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
              {[1, 2, 3].map(r => (
                <div key={r} className="uf-bay-card">
                  <div className="uf-cta-kicker">
                    {r === 1 ? 'QUARTERFINALS' : r === 2 ? 'SEMIFINALS' : 'GRAND FINAL'}
                  </div>
                  {cup.matches
                    .filter(m => m.round === r)
                    .map(m => (
                      <div
                        key={m.id}
                        style={{
                          padding: 10,
                          borderRadius: 10,
                          background: m.playerInMatch ? 'rgba(41,182,255,0.14)' : 'rgba(255,255,255,0.04)',
                          border: m.playerInMatch ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.1)',
                          fontSize: 12,
                        }}
                      >
                        <div style={{ fontWeight: m.winnerDeck === m.deckA ? 800 : 500, color: m.winnerDeck === m.deckA ? '#4ade80' : '#f1f5f9' }}>
                          {m.deckA ? DECKS_BY_ID[m.deckA]?.name : 'TBD'}
                        </div>
                        <div style={{ fontSize: 10, color: '#94a3b8', margin: '2px 0' }}>vs</div>
                        <div style={{ fontWeight: m.winnerDeck === m.deckB ? 800 : 500, color: m.winnerDeck === m.deckB ? '#4ade80' : '#f1f5f9' }}>
                          {m.deckB ? DECKS_BY_ID[m.deckB]?.name : 'TBD'}
                        </div>
                      </div>
                    ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
