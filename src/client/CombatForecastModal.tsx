import React, { useEffect } from 'react';
import { CARDS } from '../data/cards';
import type { CombatPreview } from '../engine';
import { CardFace } from './CardFace';

interface CombatForecastModalProps {
  preview: CombatPreview;
  mode: 'attack' | 'block';
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Pre-commit Unit-vs-Unit Combat Forecast computed from pure engine rules (`previewUnitCombat`).
 */
export const CombatForecastModal: React.FC<CombatForecastModalProps> = ({
  preview,
  mode,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onConfirm();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onConfirm, onCancel]);

  const atkCard = CARDS[preview.attackerCardId];
  const defCard = preview.defenderCardId ? CARDS[preview.defenderCardId] : null;

  return (
    <div className="uf-modal-backdrop" data-testid="combat-forecast-modal">
      <div className="uf-modal" style={{ maxWidth: 620 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="uf-modal-title">
            {mode === 'block' ? 'BLOCK FORECAST' : preview.isSnipe ? 'SNIPE COMBAT FORECAST' : 'COMBAT FORECAST'}
          </h2>
          <span className="uf-release-badge">
            {preview.attackerWins ? 'ATTACKER WINS CLASH' : 'DEFENSE HOLDS'}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 14, alignItems: 'center' }}>
          {/* Attacker */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div style={{ position: 'relative', width: 136, aspectRatio: '5 / 7' }}>
              <CardFace cardId={preview.attackerCardId} effectiveBp={preview.attackerBp} compact />
              <div
                style={{
                  position: 'absolute',
                  inset: 'auto 6px 8px 6px',
                  padding: '3px 6px',
                  borderRadius: 6,
                  background: 'rgba(21,128,61,0.94)',
                  border: '1px solid #4ade80',
                  fontFamily: 'var(--uf-font-display)',
                  fontSize: 10,
                  fontWeight: 900,
                  textAlign: 'center',
                }}
              >
                SURVIVES · {preview.attackerBp} BP
              </div>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, textAlign: 'center' }}>{atkCard?.name}</div>
            {preview.attackerKeywords.length > 0 && (
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
                {preview.attackerKeywords.map(k => (
                  <span key={k} className="uf-kw-tag is-impact">{k}</span>
                ))}
              </div>
            )}
          </div>

          <div style={{ fontFamily: 'var(--uf-font-display)', fontSize: 22, fontWeight: 900, color: '#fde047' }}>
            VS
          </div>

          {/* Defender */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            {preview.defenderCardId && defCard ? (
              <>
                <div style={{ position: 'relative', width: 136, aspectRatio: '5 / 7' }}>
                  <CardFace cardId={preview.defenderCardId} effectiveBp={preview.defenderBp} compact />
                  <div
                    data-testid="forecast-defender-outcome"
                    style={{
                      position: 'absolute',
                      inset: preview.defenderDestroyed ? '34% 4px auto 4px' : 'auto 6px 8px 6px',
                      padding: '4px 6px',
                      borderRadius: 6,
                      background: preview.defenderDestroyed ? 'rgba(220,38,38,0.95)' : 'rgba(21,128,61,0.94)',
                      border: `1.5px solid ${preview.defenderDestroyed ? '#fde047' : '#4ade80'}`,
                      fontFamily: 'var(--uf-font-display)',
                      fontSize: 10,
                      fontWeight: 900,
                      textAlign: 'center',
                    }}
                  >
                    {preview.defenderDestroyed ? 'WILL BE SIDELINED!' : `HOLDS · ${preview.defenderBp} BP`}
                  </div>
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, textAlign: 'center' }}>{defCard.name}</div>
                {preview.defenderKeywords.length > 0 && (
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {preview.defenderKeywords.map(k => (
                      <span key={k} className="uf-kw-tag is-trigger">{k}</span>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div style={{ padding: 14, borderRadius: 12, background: 'rgba(255,61,110,0.16)', border: '1px solid #ff3d6e', textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--uf-font-display)', fontWeight: 900, color: '#fda4af' }}>
                  DIRECT LIFE STRIKE
                </div>
                <div style={{ fontSize: 13, marginTop: 4 }}>Deals {preview.unblockedDamage} Life damage</div>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.05)', fontSize: 12.5 }}>
          {preview.notes.map((n, i) => (
            <div key={i}>• {n}</div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button className="uf-btn" data-testid="forecast-cancel" onClick={onCancel}>
            Cancel (Esc)
          </button>
          <button className="uf-btn uf-btn-primary" data-testid="forecast-confirm" onClick={onConfirm}>
            {mode === 'block' ? 'Confirm Block (Enter)' : 'Proceed Attack (Enter)'}
          </button>
        </div>
      </div>
    </div>
  );
};
