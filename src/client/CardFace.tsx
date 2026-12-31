import React, { useEffect, useRef } from 'react';
import { CARDS } from '../data/cards';
import type { CardDef, FieldUnit } from '../engine';
import { getCardArtUrl } from './artManifest';

export interface ZoomRequest {
  card: CardDef;
  unit?: FieldUnit | null;
  effectiveBp?: number;
  rect: DOMRect;
  pointerX: number;
  pointerY: number;
  pointerType: string;
  pinned?: boolean;
}

interface CardFaceProps {
  cardId: string;
  unit?: FieldUnit | null;
  effectiveBp?: number;
  compact?: boolean;
  onShowZoom?: (req: ZoomRequest) => void;
  onHideZoom?: () => void;
  onCardClick?: () => void;
  onDragStart?: (e: React.PointerEvent<HTMLDivElement>) => void;
  className?: string;
}

export const CardFace: React.FC<CardFaceProps> = ({
  cardId,
  unit,
  effectiveBp,
  compact = false,
  onShowZoom,
  onHideZoom,
  onCardClick,
  onDragStart,
  className = '',
}) => {
  const card = CARDS[cardId];
  const rootRef = useRef<HTMLDivElement | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdTriggeredRef = useRef(false);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);

  const clearHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  // Clear transient hover/hold zoom on unmount (gotchas.md gundam-forge & poke-forge!)
  useEffect(() => {
    return () => {
      clearHold();
      onHideZoom?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!card) return null;

  const artUrl = getCardArtUrl(card.id);
  const displayBp = effectiveBp ?? card.bp;
  const bpClass =
    effectiveBp !== undefined && effectiveBp > card.bp
      ? 'is-buffed'
      : effectiveBp !== undefined && effectiveBp < card.bp
        ? 'is-debuffed'
        : '';

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    // Rule 32 & gotchas.md poke-forge: mouse-only hover zoom (NEVER mouseenter on touch!)
    if (e.pointerType !== 'mouse' || !onShowZoom || !rootRef.current) return;
    onShowZoom({
      card,
      unit,
      effectiveBp: displayBp,
      rect: rootRef.current.getBoundingClientRect(),
      pointerX: e.clientX,
      pointerY: e.clientY,
      pointerType: 'mouse',
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && onShowZoom && rootRef.current) {
      onShowZoom({
        card,
        unit,
        effectiveBp: displayBp,
        rect: rootRef.current.getBoundingClientRect(),
        pointerX: e.clientX,
        pointerY: e.clientY,
        pointerType: 'mouse',
      });
    } else if (startPosRef.current && holdTimerRef.current !== null) {
      const dx = e.clientX - startPosRef.current.x;
      const dy = e.clientY - startPosRef.current.y;
      if (Math.hypot(dx, dy) > 10) {
        clearHold();
      }
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      onHideZoom?.();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    onDragStart?.(e);
    if (e.pointerType !== 'mouse' && onShowZoom && rootRef.current) {
      holdTriggeredRef.current = false;
      startPosRef.current = { x: e.clientX, y: e.clientY };
      const px = e.clientX;
      const py = e.clientY;
      clearHold();
      holdTimerRef.current = window.setTimeout(() => {
        if (!rootRef.current) return;
        holdTriggeredRef.current = true;
        onShowZoom({
          card,
          unit,
          effectiveBp: displayBp,
          rect: rootRef.current.getBoundingClientRect(),
          pointerX: px,
          pointerY: py,
          pointerType: e.pointerType,
        });
      }, 380);

      const dismissTouch = () => {
        clearHold();
        startPosRef.current = null;
        if (holdTriggeredRef.current) {
          onHideZoom?.();
        }
        window.removeEventListener('pointerup', dismissTouch);
        window.removeEventListener('pointercancel', dismissTouch);
      };
      window.addEventListener('pointerup', dismissTouch, { passive: true });
      window.addEventListener('pointercancel', dismissTouch, { passive: true });
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (holdTriggeredRef.current) {
      // Suppress trailing click after long-press zoom (Rule 32)
      e.preventDefault();
      e.stopPropagation();
      holdTriggeredRef.current = false;
      return;
    }
    onCardClick?.();
  };

  const stateClasses = [
    'uf-card',
    `color-${card.color}`,
    unit?.rested ? 'is-rested' : '',
    unit?.frozenNextActive ? 'is-frozen' : '',
    unit?.isRaided ? 'is-raided' : '',
    compact ? 'is-compact' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={rootRef}
      className={stateClasses}
      data-card-id={card.id}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <div className="uf-card-art-wrap">
        <div className="uf-card-cost-strip">
          <span className="uf-energy-orb">{card.reqEnergy}</span>
          {!unit && <span className="uf-ap-pill">{card.apCost}AP</span>}
        </div>
        {card.genEnergy > 0 && (
          <div className="uf-gen-strip">+{card.genEnergy}E</div>
        )}
        {artUrl ? (
          <img src={artUrl} alt={card.name} className="uf-card-art-img" draggable={false} />
        ) : (
          <div className="uf-card-placeholder">
            <span className="uf-card-placeholder-ip">{card.ip} · {card.type.toUpperCase()}</span>
            <span className="uf-card-placeholder-name">{card.name}</span>
          </div>
        )}
      </div>

      <div className="uf-card-footer">
        <div className="uf-card-name-row">
          <span className="uf-card-name">{card.name}</span>
          {card.type === 'Character' && (
            <span className={`uf-card-bp ${bpClass}`}>{displayBp}</span>
          )}
        </div>
        {!compact && (
          <div className="uf-card-badges">
            {card.keywords.raidTarget && <span className="uf-kw-tag is-raid">RAID</span>}
            {(card.keywords.impact ?? 0) + (unit?.tempImpactTurn ?? 0) > 0 && (
              <span className="uf-kw-tag is-impact">
                IMP {(card.keywords.impact ?? 0) + (unit?.tempImpactTurn ?? 0)}
              </span>
            )}
            {(card.keywords.damage ?? 1) >= 2 && <span className="uf-kw-tag is-dmg2">DMG2</span>}
            {card.keywords.snipe && <span className="uf-kw-tag">SNIPE</span>}
            {card.keywords.step && <span className="uf-kw-tag">STEP</span>}
            {card.keywords.doubleBlock && <span className="uf-kw-tag">2×BLK</span>}
            {card.keywords.nullifyImpact && <span className="uf-kw-tag">NULL</span>}
            {card.trigger !== 'None' && (
              <span className="uf-kw-tag is-trigger">{card.trigger.toUpperCase()}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
