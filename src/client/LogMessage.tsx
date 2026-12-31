import React from 'react';
import { CARDS } from '../data/cards';
import type { LogEntry } from '../engine';
import type { ZoomRequest } from './CardFace';

interface LogMessageProps {
  entry: LogEntry;
  onInspect: (req: ZoomRequest) => void;
  onLeave: () => void;
}

export const LogMessage: React.FC<LogMessageProps> = ({ entry, onInspect, onLeave }) => {
  const card = entry.cardId ? CARDS[entry.cardId] : undefined;
  const target = entry.targetCardId ? CARDS[entry.targetCardId] : undefined;

  const triggerInspect = (c: typeof card, e: React.PointerEvent | React.MouseEvent, pinned: boolean) => {
    if (!c) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    onInspect({
      card: c,
      rect,
      pointerX: e.clientX,
      pointerY: e.clientY,
      pointerType: 'pointerType' in e ? e.pointerType : 'mouse',
      pinned,
    });
  };

  return (
    <div className={`uf-log-row ${entry.seat === 1 ? 'is-enemy' : ''}`}>
      <span style={{ opacity: 0.6, marginRight: 6, fontSize: 10 }}>T{entry.turn}</span>
      <span>{entry.message}</span>
      {(card || target) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 3 }}>
          {card && (
            <span
              className="uf-log-link"
              onPointerEnter={e => e.pointerType === 'mouse' && triggerInspect(card, e, false)}
              onPointerLeave={e => e.pointerType === 'mouse' && onLeave()}
              onClick={e => triggerInspect(card, e, true)}
            >
              {card.name}
            </span>
          )}
          {target && target.id !== card?.id && (
            <span
              className="uf-log-link"
              onPointerEnter={e => e.pointerType === 'mouse' && triggerInspect(target, e, false)}
              onPointerLeave={e => e.pointerType === 'mouse' && onLeave()}
              onClick={e => triggerInspect(target, e, true)}
            >
              → {target.name}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
