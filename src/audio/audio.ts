import { ARRANGED_BGM_TRACKS } from './bgmManifest';
import { readBgmPrefs, readUserPrefs, writeBgmPrefs } from '../client/storage';

export type SfxKind =
  | 'card_play'
  | 'raid_evolve'
  | 'attack_strike'
  | 'block_clang'
  | 'unit_sidelined'
  | 'life_hit'
  | 'trigger_chime'
  | 'ui_click'
  | 'coin_flip'
  | 'victory_fanfare'
  | 'defeat_powerdown';

const SFX_VARIANTS: Record<SfxKind, string[]> = {
  card_play: ['./audio/sfx/card-play-1.mp3', './audio/sfx/card-play-2.mp3', './audio/sfx/card-play-3.mp3'],
  raid_evolve: ['./audio/sfx/raid-1.mp3', './audio/sfx/raid-2.mp3'],
  attack_strike: ['./audio/sfx/attack-1.mp3', './audio/sfx/attack-2.mp3', './audio/sfx/attack-3.mp3'],
  block_clang: ['./audio/sfx/block-1.mp3', './audio/sfx/block-2.mp3'],
  unit_sidelined: ['./audio/sfx/ko-1.mp3', './audio/sfx/ko-2.mp3'],
  life_hit: ['./audio/sfx/life-hit-1.mp3', './audio/sfx/life-hit-2.mp3'],
  trigger_chime: ['./audio/sfx/trigger-1.mp3', './audio/sfx/trigger-2.mp3'],
  ui_click: ['./audio/sfx/ui-click-1.mp3', './audio/sfx/ui-click-2.mp3'],
  coin_flip: ['./audio/sfx/coin-1.mp3'],
  victory_fanfare: ['./audio/sfx/victory-1.mp3'],
  defeat_powerdown: ['./audio/sfx/defeat-1.mp3'],
};

const CROSSFADE_SEC = 4.0;
const LOOP_CROSSFADE_SEC = 3.5;

/**
 * Single-AudioContext SoundDirector (Rule 35, Rule 47, gotchas.md ember-obsidian-protocol & gundam-forge):
 * - NEVER constructs AudioContext before a user gesture!
 * - Multi-take SFX variety (never repeats the same take twice in a row).
 * - Seamless 4.0s equal-power sin/cos Auto-Blend crossfade between arranged ~60s BGM tracks
 *   AND 3.5s baked equal-power Loop Current mode.
 */
class SoundDirector {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private rawCache = new Map<string, ArrayBuffer>();
  private decodedCache = new Map<string, AudioBuffer>();
  private bakedLoopCache = new Map<string, AudioBuffer>();
  private lastTakeIdx = new Map<SfxKind, number>();
  private lastPlayAt = new Map<SfxKind, number>();

  private activeSource: AudioBufferSourceNode | null = null;
  private activeSourceGain: GainNode | null = null;
  private crossfadeTimer: number | null = null;
  private loadSeq = 0;

  private desiredTrackId: string;
  private currentTrackId: string | null = null;
  private bgmMode: 'auto-blend' | 'loop-current';
  private muted: boolean;
  private musicVolume: number;
  private sfxVolume: number;
  private unlocked = false;
  private listenersAttached = false;
  private listeners = new Set<() => void>();

  constructor() {
    const prefs = readUserPrefs();
    const bgm = readBgmPrefs();
    this.muted = prefs.muted;
    this.musicVolume = prefs.musicVolume;
    this.sfxVolume = prefs.sfxVolume;
    this.bgmMode = bgm.mode;
    this.desiredTrackId = bgm.trackId;
    this.attachUnlockListeners();
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  public getStatus() {
    return {
      unlocked: this.unlocked,
      muted: this.muted,
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
      mode: this.bgmMode,
      trackId: this.desiredTrackId,
      playingTrackId: this.currentTrackId,
    };
  }

  private attachUnlockListeners(): void {
    if (this.listenersAttached || typeof window === 'undefined') return;
    this.listenersAttached = true;
    const wakeHandler = () => {
      void this.wake();
    };
    for (const ev of ['pointerdown', 'pointerup', 'click', 'touchend', 'keydown']) {
      window.addEventListener(ev, wakeHandler, { capture: true, passive: true });
    }
  }

  public async wake(): Promise<void> {
    if (typeof window === 'undefined') return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;

    if (!this.ctx) {
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyGains();
    }

    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return;
      }
    }

    if (this.ctx.state === 'running') {
      const wasUnlocked = this.unlocked;
      this.unlocked = true;
      if (!wasUnlocked) this.emit();
      if (!this.muted && this.currentTrackId !== this.desiredTrackId) {
        void this.startTrack(this.desiredTrackId);
      }
    }
  }

  private applyGains(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.03);
    this.musicGain.gain.setTargetAtTime(this.musicVolume, now, 0.05);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume, now, 0.03);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyGains();
    if (!muted && this.unlocked && this.currentTrackId !== this.desiredTrackId) {
      void this.startTrack(this.desiredTrackId);
    }
    this.emit();
  }

  public setVolumes(music: number, sfx: number): void {
    this.musicVolume = Math.max(0, Math.min(1, music));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    this.applyGains();
    this.emit();
  }

  public setBgmMode(mode: 'auto-blend' | 'loop-current'): void {
    this.bgmMode = mode;
    writeBgmPrefs({ mode, trackId: this.desiredTrackId });
    if (this.unlocked && !this.muted) {
      void this.startTrack(this.desiredTrackId, true);
    }
    this.emit();
  }

  public selectTrack(trackId: string): void {
    this.desiredTrackId = trackId;
    writeBgmPrefs({ mode: this.bgmMode, trackId });
    if (this.unlocked && !this.muted) {
      void this.startTrack(trackId, true);
    }
    this.emit();
  }

  public nextTrack(): void {
    const idx = ARRANGED_BGM_TRACKS.findIndex(t => t.id === this.desiredTrackId);
    const next = ARRANGED_BGM_TRACKS[(idx + 1) % ARRANGED_BGM_TRACKS.length];
    this.selectTrack(next.id);
  }

  private async loadBuffer(url: string): Promise<AudioBuffer | null> {
    if (!this.ctx) return null;
    if (this.decodedCache.has(url)) return this.decodedCache.get(url)!;
    try {
      let ab = this.rawCache.get(url);
      if (!ab) {
        const res = await fetch(url);
        if (!res.ok) return null;
        ab = await res.arrayBuffer();
        this.rawCache.set(url, ab);
      }
      const decoded = await this.ctx.decodeAudioData(ab.slice(0));
      this.decodedCache.set(url, decoded);
      return decoded;
    } catch {
      return null;
    }
  }

  /**
   * Trims leading/trailing silence (< -34 dB RMS) and bakes a 3.5s equal-power sin/cos loop seam.
   */
  private getTrimmedBuffer(buf: AudioBuffer): AudioBuffer {
    if (!this.ctx) return buf;
    const sr = buf.sampleRate;
    const ch = buf.numberOfChannels;
    const data0 = buf.getChannelData(0);
    const win = Math.floor(sr * 0.05);
    const thresh = 0.018;

    let start = 0;
    for (let i = 0; i < data0.length - win; i += win) {
      let sum = 0;
      for (let j = 0; j < win; j++) sum += data0[i + j] * data0[i + j];
      if (Math.sqrt(sum / win) > thresh) {
        start = Math.max(0, i - Math.floor(sr * 0.02));
        break;
      }
    }
    let end = data0.length;
    for (let i = data0.length - win; i > start; i -= win) {
      let sum = 0;
      for (let j = 0; j < win; j++) sum += data0[i + j] * data0[i + j];
      if (Math.sqrt(sum / win) > thresh) {
        end = Math.min(data0.length, i + win);
        break;
      }
    }
    const len = Math.max(sr, end - start);
    const out = this.ctx.createBuffer(ch, len, sr);
    for (let c = 0; c < ch; c++) {
      out.getChannelData(c).set(buf.getChannelData(c).subarray(start, start + len));
    }
    return out;
  }

  private getBakedLoopBuffer(url: string, raw: AudioBuffer): AudioBuffer {
    if (this.bakedLoopCache.has(url)) return this.bakedLoopCache.get(url)!;
    if (!this.ctx) return raw;
    const trimmed = this.getTrimmedBuffer(raw);
    const sr = trimmed.sampleRate;
    const fadeLen = Math.min(Math.floor(sr * LOOP_CROSSFADE_SEC), Math.floor(trimmed.length / 4));
    const loopLen = trimmed.length - fadeLen;
    const out = this.ctx.createBuffer(trimmed.numberOfChannels, loopLen, sr);

    for (let c = 0; c < trimmed.numberOfChannels; c++) {
      const src = trimmed.getChannelData(c);
      const dst = out.getChannelData(c);
      dst.set(src.subarray(0, loopLen));
      for (let i = 0; i < fadeLen; i++) {
        const t = i / fadeLen;
        const fadeIn = Math.sin(t * Math.PI * 0.5);
        const fadeOut = Math.cos(t * Math.PI * 0.5);
        dst[i] = src[i] * fadeIn + src[loopLen + i] * fadeOut;
      }
    }
    this.bakedLoopCache.set(url, out);
    return out;
  }

  private async startTrack(trackId: string, forceRestart = false): Promise<void> {
    if (!this.ctx || !this.musicGain) return;
    if (!forceRestart && this.currentTrackId === trackId && this.activeSource) return;

    const seq = ++this.loadSeq;
    const track = ARRANGED_BGM_TRACKS.find(t => t.id === trackId) ?? ARRANGED_BGM_TRACKS[0];
    if (!track) return;

    const rawBuf = await this.loadBuffer(track.url);
    if (seq !== this.loadSeq || !rawBuf || !this.ctx || !this.musicGain) return;

    if (this.crossfadeTimer !== null) {
      window.clearTimeout(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }

    const now = this.ctx.currentTime;
    const fadeDur = this.activeSource ? CROSSFADE_SEC : 0.6;
    const steps = 64;
    const fadeInCurve = new Float32Array(steps);
    const fadeOutCurve = new Float32Array(steps);
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      fadeInCurve[i] = Math.sin(t * Math.PI * 0.5);
      fadeOutCurve[i] = Math.cos(t * Math.PI * 0.5);
    }

    // Equal-power fade-out of previous track
    if (this.activeSource && this.activeSourceGain) {
      const oldSrc = this.activeSource;
      const oldGain = this.activeSourceGain;
      try {
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueCurveAtTime(fadeOutCurve, now, fadeDur);
        oldSrc.stop(now + fadeDur + 0.08);
      } catch {
        // already stopped
      }
    }

    const buf =
      this.bgmMode === 'loop-current'
        ? this.getBakedLoopBuffer(track.url, rawBuf)
        : this.getTrimmedBuffer(rawBuf);

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = this.bgmMode === 'loop-current';

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.setValueCurveAtTime(fadeInCurve, now, fadeDur);
    src.connect(gain);
    gain.connect(this.musicGain);
    src.start(now);

    this.activeSource = src;
    this.activeSourceGain = gain;
    this.currentTrackId = track.id;
    this.desiredTrackId = track.id;
    this.emit();

    if (this.bgmMode === 'auto-blend') {
      const idx = ARRANGED_BGM_TRACKS.findIndex(t => t.id === track.id);
      const nextTrack = ARRANGED_BGM_TRACKS[(idx + 1) % ARRANGED_BGM_TRACKS.length];
      // Preload next track early
      void this.loadBuffer(nextTrack.url);
      const triggerMs = Math.max(4000, (buf.duration - CROSSFADE_SEC - 0.15) * 1000);
      this.crossfadeTimer = window.setTimeout(() => {
        if (this.bgmMode === 'auto-blend' && this.currentTrackId === track.id) {
          void this.startTrack(nextTrack.id, true);
        }
      }, triggerMs);
    }
  }

  public playSfx(kind: SfxKind): void {
    if (this.muted || !this.unlocked || !this.ctx || !this.sfxGain) return;
    const nowMs = Date.now();
    const minGap = kind === 'ui_click' ? 45 : 70;
    if (nowMs - (this.lastPlayAt.get(kind) ?? 0) < minGap) return;
    this.lastPlayAt.set(kind, nowMs);

    const takes = SFX_VARIANTS[kind];
    if (!takes || takes.length === 0) return;
    let idx = Math.floor(Math.random() * takes.length);
    if (takes.length > 1 && idx === this.lastTakeIdx.get(kind)) {
      idx = (idx + 1) % takes.length;
    }
    this.lastTakeIdx.set(kind, idx);
    const url = takes[idx];

    void this.loadBuffer(url).then(buf => {
      if (!buf || !this.ctx || !this.sfxGain) {
        this.playFallbackTone(kind);
        return;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.sfxGain);
      src.start();
    });
  }

  private playFallbackTone(kind: SfxKind): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const freqMap: Record<SfxKind, number> = {
      card_play: 340,
      raid_evolve: 620,
      attack_strike: 220,
      block_clang: 480,
      unit_sidelined: 140,
      life_hit: 180,
      trigger_chime: 780,
      ui_click: 520,
      coin_flip: 880,
      victory_fanfare: 660,
      defeat_powerdown: 120,
    };
    osc.type = kind === 'trigger_chime' || kind === 'coin_flip' ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(freqMap[kind] ?? 320, now);
    if (kind === 'defeat_powerdown') {
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.45);
    } else if (kind === 'raid_evolve') {
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.25);
    }
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public getSfxCatalog(): { kind: SfxKind; urls: string[] }[] {
    return (Object.keys(SFX_VARIANTS) as SfxKind[]).map(kind => ({
      kind,
      urls: SFX_VARIANTS[kind],
    }));
  }
}

export const soundDirector = new SoundDirector();
