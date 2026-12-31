import React, { useEffect, useState } from 'react';
import { soundDirector } from '../audio/audio';
import { ARRANGED_BGM_TRACKS } from '../audio/bgmManifest';

interface BgmJukeboxModalProps {
  onClose: () => void;
}

export const BgmJukeboxModal: React.FC<BgmJukeboxModalProps> = ({ onClose }) => {
  const [status, setStatus] = useState(soundDirector.getStatus());

  useEffect(() => soundDirector.subscribe(() => setStatus(soundDirector.getStatus())), []);

  return (
    <div className="uf-modal-backdrop" data-testid="bgm-jukebox-modal" onClick={onClose}>
      <div className="uf-modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="uf-modal-title">PRISM SOUNDTRACK JUKEBOX</h2>
          <button className="uf-btn" style={{ padding: '6px 12px' }} onClick={onClose}>
            Close
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`uf-btn ${status.mode === 'auto-blend' ? 'uf-btn-primary' : ''}`}
            onClick={() => {
              void soundDirector.wake();
              soundDirector.setBgmMode('auto-blend');
            }}
          >
            Auto-Blend All 8 (4.0s Crossfade)
          </button>
          <button
            className={`uf-btn ${status.mode === 'loop-current' ? 'uf-btn-primary' : ''}`}
            onClick={() => {
              void soundDirector.wake();
              soundDirector.setBgmMode('loop-current');
            }}
          >
            Loop Current (3.5s Loop)
          </button>
          <button
            className="uf-btn"
            onClick={() => {
              void soundDirector.wake();
              soundDirector.setMuted(!status.muted);
            }}
          >
            {status.muted ? 'Unmute Audio' : 'Mute Audio'}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label style={{ fontSize: 12, color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: 4 }}>
            Music Volume ({Math.round(status.musicVolume * 100)}%)
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={status.musicVolume}
              onChange={e => soundDirector.setVolumes(Number(e.target.value), status.sfxVolume)}
            />
          </label>
          <label style={{ fontSize: 12, color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: 4 }}>
            SFX Volume ({Math.round(status.sfxVolume * 100)}%)
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={status.sfxVolume}
              onChange={e => soundDirector.setVolumes(status.musicVolume, Number(e.target.value))}
            />
          </label>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 300, overflowY: 'auto' }}>
          {ARRANGED_BGM_TRACKS.map(track => {
            const active = status.trackId === track.id;
            return (
              <button
                key={track.id}
                className="uf-btn"
                style={{
                  justifyContent: 'space-between',
                  borderColor: active ? '#29b6ff' : undefined,
                  background: active ? 'rgba(41,182,255,0.2)' : undefined,
                }}
                onClick={() => {
                  void soundDirector.wake();
                  soundDirector.selectTrack(track.id);
                }}
              >
                <span style={{ textAlign: 'left' }}>
                  <strong>{track.title}</strong>
                  <span style={{ display: 'block', fontSize: 11, color: '#94a3b8' }}>{track.subtitle}</span>
                </span>
                <span className="uf-kw-tag is-trigger">{track.ipTag}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
