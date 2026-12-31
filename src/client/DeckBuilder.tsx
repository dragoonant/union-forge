import React, { useMemo, useState } from 'react';
import { CARDS, CARD_LIST } from '../data/cards';
import { DECKS } from '../data/decks';
import type { DeckDef, UaIp } from '../engine';
import { CardFace } from './CardFace';
import type { ZoomRequest } from './CardFace';

interface DeckBuilderProps {
  customDecks: Record<string, DeckDef>;
  onSaveDeck: (deck: DeckDef) => void;
  onDeleteDeck: (deckId: string) => void;
  onBack: () => void;
  onShowZoom: (req: ZoomRequest) => void;
  onHideZoom: () => void;
}

const IP_TITLES: Record<UaIp, string> = {
  JJK: 'Jujutsu Kaisen',
  BLC: 'Bleach: TYBW',
  HTR: 'Hunter x Hunter',
  KMY: 'Demon Slayer',
  CGH: 'Code Geass',
  SAO: 'Sword Art Online',
  OPM: 'One Punch Man',
  AOT: 'Attack on Titan',
};

export const DeckBuilder: React.FC<DeckBuilderProps> = ({
  customDecks,
  onSaveDeck,
  onDeleteDeck,
  onBack,
  onShowZoom,
  onHideZoom,
}) => {
  const [selectedIp, setSelectedIp] = useState<UaIp>('JJK');
  const [deckName, setDeckName] = useState('Custom JJK Build');
  const [counts, setCounts] = useState<Record<string, number>>(() => {
    const base = DECKS[0];
    return Object.fromEntries(base.cards.map(c => [c.cardId, c.count]));
  });
  const [notice, setNotice] = useState<string | null>(null);

  const ipCards = useMemo(
    () => CARD_LIST.filter(c => c.ip === selectedIp).sort((a, b) => a.color.localeCompare(b.color) || a.reqEnergy - b.reqEnergy),
    [selectedIp],
  );

  const stats = useMemo(() => {
    let total = 0;
    let special = 0;
    let finalT = 0;
    let colorT = 0;
    const colors = new Set<string>();
    for (const [cid, cnt] of Object.entries(counts)) {
      if (cnt <= 0) continue;
      const c = CARDS[cid];
      if (!c || c.ip !== selectedIp) continue;
      total += cnt;
      colors.add(c.color);
      if (c.trigger === 'Special') special += cnt;
      if (c.trigger === 'Final') finalT += cnt;
      if (c.trigger === 'Color') colorT += cnt;
    }
    return { total, special, finalT, colorT, colors: [...colors] };
  }, [counts, selectedIp]);

  const adjust = (cardId: string, delta: number) => {
    const c = CARDS[cardId];
    if (!c) return;
    const cur = counts[cardId] ?? 0;
    const next = Math.max(0, Math.min(4, cur + delta));
    if (delta > 0) {
      if (c.trigger === 'Special' && stats.special + delta > 4) {
        setNotice('Official Rule: Max 4 [Special] triggers per deck.');
        return;
      }
      if (c.trigger === 'Final' && stats.finalT + delta > 4) {
        setNotice('Official Rule: Max 4 [Final] triggers per deck.');
        return;
      }
      if (c.trigger === 'Color' && stats.colorT + delta > 4) {
        setNotice('Official Rule: Max 4 [Color] triggers per deck.');
        return;
      }
      if (stats.total + delta > 50) {
        setNotice('Deck already has 50 cards.');
        return;
      }
    }
    setNotice(null);
    setCounts(prev => {
      const copy = { ...prev };
      if (next === 0) delete copy[cardId];
      else copy[cardId] = next;
      return copy;
    });
  };

  const loadTemplate = (deck: DeckDef) => {
    setSelectedIp(deck.ip);
    setDeckName(`${deck.name} (Custom)`);
    setCounts(Object.fromEntries(deck.cards.map(c => [c.cardId, c.count])));
    setNotice(null);
  };

  const handleSave = () => {
    if (stats.total !== 50) {
      setNotice(`Deck must have exactly 50 cards (currently ${stats.total}).`);
      return;
    }
    const entries = Object.entries(counts)
      .filter(([cid, cnt]) => cnt > 0 && CARDS[cid]?.ip === selectedIp)
      .map(([cardId, count]) => ({ cardId, count }));
    const ace = entries
      .map(e => CARDS[e.cardId])
      .sort((a, b) => b.bp - a.bp || b.reqEnergy - a.reqEnergy)[0];
    const primaryColor = ace?.color ?? 'Blue';
    const deckId = `custom-${selectedIp.toLowerCase()}-${Date.now().toString(36)}`;
    onSaveDeck({
      id: deckId,
      name: deckName.trim() || `Custom ${selectedIp}`,
      ip: selectedIp,
      ipTitle: IP_TITLES[selectedIp],
      color: primaryColor,
      aceCardId: ace.id,
      rivalDeckId: DECKS.find(d => d.ip === selectedIp)?.rivalDeckId ?? DECKS[0].id,
      tagline: `Custom 50-card ${IP_TITLES[selectedIp]} build.`,
      archetype: 'Custom Build',
      cards: entries,
    });
    setNotice(`Saved "${deckName}"! Available now in Deck Picker.`);
  };

  return (
    <div className="uf-screen-scroll" data-testid="deck-builder-screen">
      <div className="uf-picker-shell">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button className="uf-btn" onClick={onBack}>← Back to Title</button>
          <h1 style={{ margin: 0, fontFamily: 'var(--uf-font-display)', fontSize: 20 }}>UNION ARENA DECK BUILDER</h1>
          <button className="uf-btn uf-btn-primary" disabled={stats.total !== 50} onClick={handleSave}>
            Save 50-Card Deck ({stats.total}/50)
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <input
            type="text"
            value={deckName}
            onChange={e => setDeckName(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid rgba(125,211,252,0.4)',
              background: '#0f162c',
              color: '#f8fafc',
              minWidth: 220,
            }}
          />
          <select
            value={selectedIp}
            onChange={e => {
              const ip = e.target.value as UaIp;
              const tpl = DECKS.find(d => d.ip === ip);
              if (tpl) loadTemplate(tpl);
              else setSelectedIp(ip);
            }}
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid rgba(125,211,252,0.4)',
              background: '#0f162c',
              color: '#f8fafc',
            }}
          >
            {(Object.keys(IP_TITLES) as UaIp[]).map(ip => (
              <option key={ip} value={ip}>{IP_TITLES[ip]}</option>
            ))}
          </select>

          <span className="uf-release-badge">
            Cards: {stats.total}/50 · Spec: {stats.special}/4 · Final: {stats.finalT}/4 · Color: {stats.colorT}/4
          </span>
        </div>

        {notice && (
          <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(41,182,255,0.16)', border: '1px solid #38bdf8', fontSize: 13 }}>
            {notice}
          </div>
        )}

        {Object.values(customDecks).length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>Saved Custom Decks:</span>
            {Object.values(customDecks).map(cd => (
              <span key={cd.id} style={{ display: 'inline-flex', gap: 4 }}>
                <button className="uf-btn" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => loadTemplate(cd)}>
                  {cd.name}
                </button>
                <button className="uf-btn uf-btn-danger" style={{ padding: '5px 8px', fontSize: 11 }} onClick={() => onDeleteDeck(cd.id)}>
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="uf-card-grid">
          {ipCards.map(c => {
            const cnt = counts[c.id] ?? 0;
            return (
              <div key={c.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div className={`uf-grid-tile ${cnt > 0 ? 'is-selected' : ''}`}>
                  <CardFace cardId={c.id} onShowZoom={onShowZoom} onHideZoom={onHideZoom} />
                  {cnt > 0 && <span className="uf-count-pill">×{cnt}</span>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                  <button className="uf-btn" style={{ padding: '4px', fontSize: 13 }} disabled={cnt <= 0} onClick={() => adjust(c.id, -1)}>
                    −
                  </button>
                  <button className="uf-btn" style={{ padding: '4px', fontSize: 13 }} disabled={cnt >= 4} onClick={() => adjust(c.id, 1)}>
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
