import React, { useEffect, useState } from 'react';
import type { LineType, Seat } from '../engine';

export interface ArrowSpec {
  id: string;
  fromAnchor: string;
  toAnchor: string;
  color: string;
  dashed?: boolean;
  label?: string;
}

interface ResolvedArrow {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  dashed?: boolean;
  label?: string;
}

export function anchorForSlot(seat: Seat, line: LineType, slot: number): string {
  return `slot-${seat}-${line}-${slot}`;
}

export function anchorForLife(seat: Seat): string {
  return `life-${seat}`;
}

export const CombatArrows: React.FC<{ arrows: ArrowSpec[] }> = ({ arrows }) => {
  const [resolved, setResolved] = useState<ResolvedArrow[]>([]);

  useEffect(() => {
    const compute = () => {
      const out: ResolvedArrow[] = [];
      for (const a of arrows) {
        const fromEl = document.querySelector(`[data-fx-anchor="${a.fromAnchor}"]`);
        const toEl = document.querySelector(`[data-fx-anchor="${a.toAnchor}"]`);
        if (!fromEl || !toEl) continue;
        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();
        out.push({
          id: a.id,
          x1: r1.left + r1.width / 2,
          y1: r1.top + r1.height / 2,
          x2: r2.left + r2.width / 2,
          y2: r2.top + r2.height / 2,
          color: a.color,
          dashed: a.dashed,
          label: a.label,
        });
      }
      setResolved(out);
    };
    compute();
    window.addEventListener('resize', compute);
    const id = window.setInterval(compute, 250);
    return () => {
      window.removeEventListener('resize', compute);
      window.clearInterval(id);
    };
  }, [arrows]);

  if (resolved.length === 0) return null;

  return (
    <svg
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 148,
        pointerEvents: 'none',
      }}
      data-testid="combat-arrows-svg"
    >
      <defs>
        <marker id="uf-arrow-head" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#fde047" />
        </marker>
      </defs>
      {resolved.map(a => {
        const mx = (a.x1 + a.x2) / 2;
        const my = (a.y1 + a.y2) / 2 - 26;
        const d = `M ${a.x1} ${a.y1} Q ${mx} ${my} ${a.x2} ${a.y2}`;
        return (
          <g key={a.id}>
            <path
              d={d}
              fill="none"
              stroke={a.color}
              strokeWidth={a.dashed ? 3 : 4.5}
              strokeDasharray={a.dashed ? '8 6' : undefined}
              strokeLinecap="round"
              markerEnd="url(#uf-arrow-head)"
              opacity={0.92}
            />
            <circle cx={a.x2} cy={a.y2} r="14" fill="none" stroke={a.color} strokeWidth="2.5" opacity="0.85" />
            {a.label && (
              <text
                x={mx}
                y={my - 8}
                textAnchor="middle"
                fill="#fef08a"
                fontSize="11"
                fontWeight="800"
                fontFamily="Orbitron, sans-serif"
              >
                {a.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
