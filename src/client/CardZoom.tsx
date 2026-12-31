import React from 'react';
import { getCardArtUrl } from './artManifest';
import { getCardGlossary } from './keywordGlossary';
import type { ZoomRequest } from './CardFace';

interface CardZoomProps {
  zoom: ZoomRequest | null;
  onDismissPinned?: () => void;
}

/**
 * Rule 32 & Rule 43: Zoomed card preview ALWAYS appears strictly AWAY from the cursor or finger,
 * with an automatic Keyword & Trigger Glossary panel clamped safely inside the viewport!
 */
export const CardZoom: React.FC<CardZoomProps> = ({ zoom, onDismissPinned }) => {
  if (!zoom) return null;

  const { card, unit, effectiveBp, rect, pointerX, pointerY, pointerType, pinned } = zoom;
  const glossary = getCardGlossary(card, unit);
  const artUrl = getCardArtUrl(card.id);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
  const isNarrow = vw < 600;
  const cardW = isNarrow ? Math.min(228, vw - 24) : 248;
  const glossaryW = glossary.length > 0 && !isNarrow ? 230 : 0;
  const totalW = cardW + (glossaryW > 0 ? glossaryW + 12 : 0);
  const estH = isNarrow ? (glossary.length > 0 ? 440 : 320) : 385;
  const gutter = pointerType === 'mouse' ? 24 : 34;

  let left = 12;
  let top = 12;

  if (pointerType !== 'mouse') {
    // Touch long-press: place strictly ABOVE the finger if room, else BELOW, else opposite side!
    left = Math.max(10, Math.min(vw - totalW - 10, rect.left + rect.width / 2 - totalW / 2));
    const aboveTop = Math.min(rect.top, pointerY - gutter) - estH - 12;
    const belowTop = Math.max(rect.bottom, pointerY + gutter) + 12;
    if (aboveTop >= 8) {
      top = aboveTop;
    } else if (belowTop + estH <= vh - 8) {
      top = belowTop;
    } else {
      // Landscape phone / constrained height: place on opposite horizontal half away from finger
      top = Math.max(8, Math.min(vh - estH - 8, 12));
      left = pointerX < vw / 2 ? Math.max(pointerX + gutter, vw - totalW - 10) : Math.min(pointerX - gutter - totalW, 10);
      left = Math.max(8, Math.min(vw - totalW - 8, left));
    }
  } else {
    // Desktop mouse: place to the RIGHT if pointer/card on left half, else LEFT — never under cursor!
    const rightSpace = vw - Math.max(rect.right, pointerX + gutter) - 12;
    const leftSpace = Math.min(rect.left, pointerX - gutter) - 12;

    if (pointerX < vw / 2 && rightSpace >= totalW) {
      left = Math.max(rect.right, pointerX + gutter) + 4;
      top = Math.max(10, Math.min(vh - estH - 10, rect.top - 20));
    } else if (leftSpace >= totalW) {
      left = Math.min(rect.left, pointerX - gutter) - totalW - 4;
      top = Math.max(10, Math.min(vh - estH - 10, rect.top - 20));
    } else if (rightSpace >= cardW) {
      left = Math.max(rect.right, pointerX + gutter) + 4;
      top = Math.max(10, Math.min(vh - estH - 10, rect.top - 20));
    } else {
      // Tight horizontal room (e.g. centered bottom hand card): place cleanly ABOVE pointer!
      left = Math.max(10, Math.min(vw - totalW - 10, rect.left + rect.width / 2 - totalW / 2));
      const aboveTop = Math.min(rect.top, pointerY - gutter) - estH - 8;
      top = aboveTop >= 8 ? aboveTop : Math.max(8, Math.min(vh - estH - 8, Math.max(rect.bottom, pointerY + gutter) + 8));
    }
  }

  return (
    <div
      className={`uf-zoom-layer ${pinned ? 'is-pinned' : ''}`}
      data-testid="card-zoom"
      style={{ left: `${Math.round(left)}px`, top: `${Math.round(top)}px` }}
      onClick={pinned ? onDismissPinned : undefined}
    >
      <div className={`uf-zoom-card color-${card.color}`}>
        <div className="uf-zoom-art">
          {artUrl ? (
            <img src={artUrl} alt={card.name} />
          ) : (
            <div className="uf-card-placeholder">
              <span className="uf-card-placeholder-ip">{card.ip} · {card.id}</span>
              <span className="uf-card-placeholder-name" style={{ fontSize: 16 }}>{card.name}</span>
            </div>
          )}
        </div>
        <div className="uf-zoom-body">
          <div className="uf-zoom-head">
            <span className="uf-zoom-name">{card.name}</span>
            <span className="uf-kw-tag">{card.color}</span>
          </div>
          <div className="uf-zoom-stats">
            <span>Req: {card.reqEnergy}E</span>
            <span>AP: {card.apCost}</span>
            {card.genEnergy > 0 && <span>Gen: +{card.genEnergy}E</span>}
            {card.type === 'Character' && (
              <span style={{ color: '#fde047' }}>
                BP: {effectiveBp ?? card.bp}
                {effectiveBp !== undefined && effectiveBp !== card.bp ? ` (base ${card.bp})` : ''}
              </span>
            )}
          </div>
          {card.traits.length > 0 && (
            <div style={{ fontSize: 10.5, color: '#94a3b8' }}>Traits: {card.traits.join(' · ')}</div>
          )}
          <div className="uf-zoom-text">{card.summary}</div>
          {card.trigger !== 'None' && (
            <div className="uf-zoom-trigger">
              <strong>[{card.trigger.toUpperCase()} TRIGGER]</strong> {card.triggerSummary}
            </div>
          )}
          {pinned && (
            <button className="uf-btn" style={{ padding: '5px 10px', fontSize: 11 }} onClick={onDismissPinned}>
              Close Preview
            </button>
          )}
        </div>
      </div>

      {glossary.length > 0 && (
        <div className="uf-zoom-glossary" data-testid="card-zoom-glossary">
          <div className="uf-glossary-title">Keyword &amp; Trigger Guide</div>
          {glossary.map(item => (
            <div key={item.term} className="uf-glossary-item">
              <div className="uf-glossary-term">[{item.badge}] {item.term}</div>
              <div>{item.explanation}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
