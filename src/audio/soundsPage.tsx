import React from 'react';
import { createRoot } from 'react-dom/client';
import { soundDirector } from './audio';
import { ARRANGED_BGM_TRACKS } from './bgmManifest';

function SoundsAuditionPage() {
  const catalog = soundDirector.getSfxCatalog();
  const [status, setStatus] = React.useState(soundDirector.getStatus());

  React.useEffect(() => soundDirector.subscribe(() => setStatus(soundDirector.getStatus())), []);

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", background: '#090b14', color: '#f1f5f9', minHeight: '100dvh', padding: '24px' }}>
      <h1 style={{ fontFamily: "'Orbitron', sans-serif", color: '#38bdf8', marginBottom: 8 }}>Union Forge — Audio Audition (Rule 9)</h1>
      <p style={{ color: '#94a3b8', marginBottom: 20 }}>
        Multi-take SFX &amp; 8 arranged ~60s instrumental BGM tracks (4.0s equal-power Auto-Blend + 3.5s Loop Current).
      </p>

      <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 18 }}>Arranged Soundtrack ({ARRANGED_BGM_TRACKS.length} Tracks)</h2>
      <div style={{ display: 'flex', gap: 10, margin: '10px 0 18px' }}>
        <button onClick={() => { void soundDirector.wake(); soundDirector.setBgmMode('auto-blend'); }}>
          Mode: Auto-Blend (4.0s Crossfade) {status.mode === 'auto-blend' ? '✓' : ''}
        </button>
        <button onClick={() => { void soundDirector.wake(); soundDirector.setBgmMode('loop-current'); }}>
          Mode: Loop Current (3.5s Loop) {status.mode === 'loop-current' ? '✓' : ''}
        </button>
        <button onClick={() => soundDirector.setMuted(!status.muted)}>
          {status.muted ? 'Unmute' : 'Mute'}
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12, marginBottom: 28 }}>
        {ARRANGED_BGM_TRACKS.map(t => (
          <button
            key={t.id}
            onClick={() => {
              void soundDirector.wake();
              soundDirector.selectTrack(t.id);
            }}
            style={{
              textAlign: 'left',
              padding: 12,
              borderRadius: 10,
              border: status.playingTrackId === t.id ? '2px solid #38bdf8' : '1px solid #334155',
              background: '#13182a',
              color: '#f8fafc',
              cursor: 'pointer',
            }}
          >
            <div style={{ fontWeight: 700 }}>{t.title}</div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>[{t.ipTag}] {t.subtitle}</div>
          </button>
        ))}
      </div>

      <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 18 }}>Multi-Take SFX ({catalog.reduce((s, c) => s + c.urls.length, 0)} Takes)</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
        {catalog.map(c => (
          <button
            key={c.kind}
            onClick={() => {
              void soundDirector.wake().then(() => soundDirector.playSfx(c.kind));
            }}
            style={{
              padding: '10px 14px',
              borderRadius: 8,
              border: '1px solid #475569',
              background: '#1e293b',
              color: '#f8fafc',
              cursor: 'pointer',
            }}
          >
            {c.kind} ({c.urls.length} takes)
          </button>
        ))}
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<SoundsAuditionPage />);
