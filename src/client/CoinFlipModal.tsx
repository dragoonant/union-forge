import React from 'react';
import { CardBack } from './CardBack';
import type { GameState, Seat } from '../engine';

interface CoinFlipModalProps {
  state: GameState;
  humanSeat: Seat;
  onChoose: (goFirst: boolean) => void;
}

/**
 * Rule 45: Pre-Mulligan Coin Flip before seeing starting 7 cards!
 * Renders all 7 starting hand cards strictly face-down as holographic Prism card backs.
 */
export const CoinFlipModal: React.FC<CoinFlipModalProps> = ({ state, humanSeat, onChoose }) => {
  const humanWon = state.coinWinner === humanSeat;
  const winnerName = state.players[state.coinWinner].deckName;

  return (
    <div className="uf-modal-backdrop" data-testid="coin-flip-modal">
      <div className="uf-modal" style={{ textAlign: 'center', maxWidth: 560 }}>
        <div className="uf-release-badge" style={{ margin: '0 auto' }}>
          OFFICIAL UNION ARENA SETUP · COIN FLIP
        </div>
        <h2 className="uf-modal-title">
          {humanWon ? 'YOU WON THE COIN FLIP!' : 'OPPONENT WON THE COIN FLIP'}
        </h2>
        <p style={{ margin: 0, fontSize: 13.5, color: '#cbd5e1' }}>
          {humanWon
            ? 'Choose turn order BEFORE viewing your starting 7 cards.'
            : `${winnerName} is choosing whether to go First or Second...`}
        </p>

        {/* Face-down starting 7 hand backs (Rule 45) */}
        <div
          style={{ display: 'flex', justifyContent: 'center', gap: 6, padding: '8px 0' }}
          data-testid="coin-flip-facedown-hand"
        >
          {Array.from({ length: 7 }).map((_, idx) => (
            <div key={idx} style={{ width: 46, aspectRatio: '5 / 7' }}>
              <CardBack />
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, textAlign: 'left' }}>
          <div style={{ padding: 10, borderRadius: 10, background: 'rgba(41,182,255,0.1)', border: '1px solid rgba(41,182,255,0.35)' }}>
            <div style={{ fontFamily: 'var(--uf-font-display)', fontSize: 12, fontWeight: 900, color: '#7dd3fc' }}>
              GO FIRST (P1)
            </div>
            <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4, lineHeight: 1.4 }}>
              Turn 1: <strong>1 AP</strong>, no standard draw (Extra Draw allowed), no Turn 1 attack. First to hit 3 AP on Turn 5!
            </div>
          </div>
          <div style={{ padding: 10, borderRadius: 10, background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.4)' }}>
            <div style={{ fontFamily: 'var(--uf-font-display)', fontSize: 12, fontWeight: 900, color: '#d8b4fe' }}>
              GO SECOND (P2)
            </div>
            <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4, lineHeight: 1.4 }}>
              Turn 1: <strong>2 AP</strong>, normal Start Phase draw, and <strong>may attack on Turn 1</strong>!
            </div>
          </div>
        </div>

        {humanWon ? (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 6 }}>
            <button
              className="uf-btn uf-btn-primary"
              data-testid="coin-go-first"
              onClick={() => onChoose(true)}
            >
              Go First (1 AP T1)
            </button>
            <button
              className="uf-btn uf-btn-gold"
              data-testid="coin-go-second"
              onClick={() => onChoose(false)}
            >
              Go Second (2 AP + Draw)
            </button>
          </div>
        ) : (
          <div style={{ fontSize: 12.5, color: '#94a3b8' }}>Waiting for opponent decision...</div>
        )}
      </div>
    </div>
  );
};
