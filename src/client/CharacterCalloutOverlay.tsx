import React, { useEffect, useRef, useState } from 'react';
import { CARDS } from '../data/cards';
import { findCharacterProfile, findRivalClash } from '../data/characterQuotes';
import type { LogEntry, Seat } from '../engine';
import { getCardArtUrl } from './artManifest';

interface ActiveCallout {
  id: string;
  seat: Seat;
  cardId: string;
  displayName: string;
  accentColor: string;
  line: string;
  isRivalClash?: boolean;
  expiresAt: number;
}

interface CharacterCalloutOverlayProps {
  log: LogEntry[];
  humanSeat: Seat;
}

/**
 * Rule 47: Non-blocking Anime Commlink Callouts on Raid/Ace deploy + 2-Beat Diagonal Rival Clash Banter!
 */
export const CharacterCalloutOverlay: React.FC<CharacterCalloutOverlayProps> = ({ log, humanSeat }) => {
  const [callouts, setCallouts] = useState<ActiveCallout[]>([]);
  const seenSeq = useRef(0);
  const lastLineByChar = useRef(new Map<string, number>());

  useEffect(() => {
    const fresh = log.filter(e => e.seq > seenSeq.current);
    if (fresh.length === 0) return;
    seenSeq.current = fresh[fresh.length - 1].seq;

    for (const e of fresh) {
      // 1. Raid or SR/Ace Character Deploy -> single non-blocking commlink callout
      if ((e.type === 'raid_char' || e.type === 'play_char') && e.cardId) {
        const card = CARDS[e.cardId];
        if (!card) continue;
        if (e.type === 'play_char' && card.rarity !== 'SR' && card.bp < 4000) continue;
        const prof = findCharacterProfile(card.name);
        if (!prof) continue;
        const pool = e.type === 'raid_char' ? prof.raidLines : prof.deployLines;
        const prevIdx = lastLineByChar.current.get(prof.key) ?? -1;
        const nextIdx = (prevIdx + 1) % pool.length;
        lastLineByChar.current.set(prof.key, nextIdx);
        const now = Date.now();
        setCallouts(prev => [
          ...prev.filter(c => c.seat !== e.seat),
          {
            id: `co-${e.seq}`,
            seat: e.seat,
            cardId: card.id,
            displayName: prof.displayName,
            accentColor: prof.accentColor,
            line: pool[nextIdx].text,
            expiresAt: now + 4400,
          },
        ]);
      }

      // 2. Rival Clash Banter on Attack / Block! (2-beat diagonal exchange ~1s apart!)
      if ((e.type === 'block_declare' || e.type === 'battle_resolve') && e.cardId && e.targetCardId) {
        const c1 = CARDS[e.cardId];
        const c2 = CARDS[e.targetCardId];
        if (!c1 || !c2) continue;
        const rival = findRivalClash(c1.name, c2.name);
        if (!rival) continue;
        const ex = rival.pair.exchanges[e.seq % rival.pair.exchanges.length];
        const line1 = rival.attackerIsA ? ex.lineA.text : ex.lineB.text;
        const line2 = rival.attackerIsA ? ex.lineB.text : ex.lineA.text;
        const p1 = findCharacterProfile(c1.name);
        const p2 = findCharacterProfile(c2.name);
        const now = Date.now();
        const seat1 = e.seat;
        const seat2: Seat = e.targetSeat ?? (e.seat === 0 ? 1 : 0);

        setCallouts([
          {
            id: `rc1-${e.seq}`,
            seat: seat1,
            cardId: c1.id,
            displayName: p1?.displayName ?? c1.name,
            accentColor: p1?.accentColor ?? '#38bdf8',
            line: line1,
            isRivalClash: true,
            expiresAt: now + 5200,
          },
        ]);

        window.setTimeout(() => {
          setCallouts(prev => [
            ...prev.filter(c => c.seat !== seat2),
            {
              id: `rc2-${e.seq}`,
              seat: seat2,
              cardId: c2.id,
              displayName: p2?.displayName ?? c2.name,
              accentColor: p2?.accentColor ?? '#f43f5e',
              line: line2,
              isRivalClash: true,
              expiresAt: Date.now() + 4600,
            },
          ]);
        }, 950);
      }
    }
  }, [log]);

  useEffect(() => {
    const iv = window.setInterval(() => {
      const now = Date.now();
      setCallouts(prev => (prev.some(c => c.expiresAt <= now) ? prev.filter(c => c.expiresAt > now) : prev));
    }, 250);
    return () => window.clearInterval(iv);
  }, []);

  if (callouts.length === 0) return null;

  return (
    <>
      {callouts.map(c => {
        const art = getCardArtUrl(c.cardId);
        const posClass = c.seat === humanSeat ? 'pos-player' : 'pos-enemy';
        return (
          <div
            key={c.id}
            className={`uf-callout-box ${posClass}`}
            data-testid="character-callout"
            style={{ '--callout-accent': c.accentColor } as React.CSSProperties}
            onClick={() => setCallouts(prev => prev.filter(x => x.id !== c.id))}
          >
            <div className="uf-callout-portrait">
              {art ? <img src={art} alt={c.displayName} /> : <span>{c.displayName.slice(0, 2).toUpperCase()}</span>}
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="uf-callout-name">
                {c.isRivalClash ? '⚡ RIVAL CLASH · ' : ''}{c.displayName}
              </div>
              <div className="uf-callout-line">“{c.line}”</div>
            </div>
          </div>
        );
      })}
    </>
  );
};
