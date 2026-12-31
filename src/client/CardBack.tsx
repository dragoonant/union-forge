import React from 'react';

export const CardBack: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 100 140"
    className={className}
    style={{ width: '100%', height: '100%', display: 'block' }}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="uf-back-prism" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ff3d6e" />
        <stop offset="25%" stopColor="#ffb82e" />
        <stop offset="50%" stopColor="#22d37a" />
        <stop offset="75%" stopColor="#29b6ff" />
        <stop offset="100%" stopColor="#a855f7" />
      </linearGradient>
      <radialGradient id="uf-back-glow" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stopColor="#1e2952" />
        <stop offset="100%" stopColor="#070a16" />
      </radialGradient>
    </defs>
    <rect x="2" y="2" width="96" height="136" rx="8" fill="url(#uf-back-glow)" stroke="url(#uf-back-prism)" strokeWidth="3.5" />
    <rect x="8" y="8" width="84" height="124" rx="5" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
    <polygon points="50,24 78,50 67,104 33,104 22,50" fill="none" stroke="url(#uf-back-prism)" strokeWidth="2.5" opacity="0.9" />
    <polygon points="50,36 68,54 61,92 39,92 32,54" fill="url(#uf-back-prism)" opacity="0.24" />
    <polygon points="50,48 61,60 56,82 44,82 39,60" fill="#090d1c" stroke="#7dd3fc" strokeWidth="1.5" />
    <circle cx="50" cy="67" r="5" fill="url(#uf-back-prism)" />
  </svg>
);
