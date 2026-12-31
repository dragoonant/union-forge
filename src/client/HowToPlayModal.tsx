import React from 'react';

export const HowToPlayModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="uf-modal-backdrop" data-testid="how-to-play-modal" onClick={onClose}>
    <div className="uf-modal" style={{ maxWidth: 680 }} onClick={e => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="uf-modal-title">HOW TO PLAY — UNION ARENA RULES</h2>
        <button className="uf-btn" onClick={onClose}>Close</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, lineHeight: 1.5, color: '#e2e8f0' }}>
        <div>
          <strong style={{ color: '#7dd3fc' }}>1. Setup &amp; Victory:</strong> 50-card single-IP mono-color deck, 7-card starting hand (1 free mulligan after Coin Flip), and 7 face-down Life cards. Reduce your opponent to 0 Life (or deck them out) to win!
        </div>
        <div>
          <strong style={{ color: '#7dd3fc' }}>2. Turn Phases:</strong>{' '}
          <strong>Start Phase</strong> (ready units, AP ramps 1→2→3, draw 1 [skipped P1 T1], optional 1 AP Extra Draw) →{' '}
          <strong>Movement Phase</strong> (advance Energy Line → Front Line; [Step] may retreat) →{' '}
          <strong>Main Phase</strong> (drag cards from hand to play Characters, Raids, Sites, Events) →{' '}
          <strong>Attack Phase</strong> (skipped P1 T1; attack with Active Front Line fighters) →{' '}
          <strong>End Phase</strong> (discard down to 8 cards in hand).
        </div>
        <div>
          <strong style={{ color: '#7dd3fc' }}>3. Controls (Desktop &amp; Mobile Touch):</strong>{' '}
          <strong>Drag from hand</strong> onto any open Energy Line or Front Line slot (or onto a glowing gold matching Character to <strong>Raid</strong>!).{' '}
          <strong>Drag from an Active Front Line unit</strong> (or click it) to attack.{' '}
          <strong>Mouse hover</strong> (desktop) or <strong>tap-and-hold</strong> (mobile) any card to inspect full details &amp; Keyword Guide without accidentally playing it.
        </div>
        <div>
          <strong style={{ color: '#7dd3fc' }}>4. BP Battle &amp; Keywords:</strong>{' '}
          If Attacker BP ≥ Blocker BP, the Blocker is sidelined (and <strong>Impact</strong> punches Life damage through unless blocked by <strong>Nullify Impact</strong>). If Blocker BP &gt; Attacker BP, the attack is stopped and <strong>neither unit is sidelined</strong>! Unblocked hits deal 1 Life (or 2 with <strong>Damage 2</strong>).
        </div>
        <div>
          <strong style={{ color: '#7dd3fc' }}>5. Saves &amp; Origins:</strong>{' '}
          Matches autosave after every action under <code>ua-save</code> in your browser&apos;s localStorage. Local servers and GitHub Pages are separate origins with separate saves.
        </div>
        <div style={{ fontSize: 11.5, color: '#94a3b8', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 8 }}>
          Unofficial, non-commercial fan project by <strong>evilgouki</strong>. Not affiliated with BANDAI Co., Ltd.
        </div>
      </div>
    </div>
  </div>
);
