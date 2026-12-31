export interface BgmTrack {
  id: string;
  title: string;
  subtitle: string;
  ipTag: string;
  url: string;
  durationSec: number;
}

export const ARRANGED_BGM_TRACKS: BgmTrack[] = [
  {
    "id": "prism-overture",
    "title": "Prism Crossover Overture",
    "subtitle": "High-Tempo Shonen Opening Anthem",
    "ipTag": "ARENA",
    "url": "./audio/bgm/prism-overture.mp3?v=079f47be",
    "durationSec": 54
  },
  {
    "id": "cursed-domain",
    "title": "Hollow Domain Surge",
    "subtitle": "Dark Urban Trap-Rock & Strings",
    "ipTag": "JJK",
    "url": "./audio/bgm/cursed-domain.mp3?v=754a808b",
    "durationSec": 54
  },
  {
    "id": "soul-blade",
    "title": "Bankai Resonance",
    "subtitle": "Flamenco Guitar & Heroic Metal",
    "ipTag": "BLC",
    "url": "./audio/bgm/soul-blade.mp3?v=cd295b19",
    "durationSec": 54
  },
  {
    "id": "crimson-breath",
    "title": "Hinokami Dance",
    "subtitle": "Taiko Drums, Shakuhachi & Strings",
    "ipTag": "KMY",
    "url": "./audio/bgm/crimson-breath.mp3?v=9b142090",
    "durationSec": 54
  },
  {
    "id": "geass-gambit",
    "title": "Checkmate Rebellion",
    "subtitle": "Virtuoso Piano, Strings & Breakbeat",
    "ipTag": "CGH",
    "url": "./audio/bgm/geass-gambit.mp3?v=a70667b6",
    "durationSec": 51
  },
  {
    "id": "titan-impact",
    "title": "Wings of Impact",
    "subtitle": "Epic Brass, Rock & Percussion",
    "ipTag": "AOT",
    "url": "./audio/bgm/titan-impact.mp3?v=fd1c33d5",
    "durationSec": 52
  }
];
