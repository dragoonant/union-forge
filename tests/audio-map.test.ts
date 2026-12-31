import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARRANGED_BGM_TRACKS } from '../src/audio/bgmManifest';
import { soundDirector } from '../src/audio/audio';

describe('Audio Manifest & Arranged BGM Playlist (Rules 35 & 47)', () => {
  it('Has 6+ arranged ~54s BGM tracks and multi-take SFX files verified on disk', () => {
    expect(ARRANGED_BGM_TRACKS.length).toBeGreaterThanOrEqual(6);
    for (const track of ARRANGED_BGM_TRACKS) {
      expect(track.durationSec).toBeGreaterThanOrEqual(45);
      const rel = track.url.replace(/^\.\//, '').split('?')[0];
      const full = path.resolve('public', rel);
      expect(fs.existsSync(full), `Missing BGM file: ${full}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(100_000);
    }

    const sfx = soundDirector.getSfxCatalog();
    expect(sfx.length).toBeGreaterThanOrEqual(10);
    for (const group of sfx) {
      for (const url of group.urls) {
        const rel = url.replace(/^\.\//, '').split('?')[0];
        const full = path.resolve('public', rel);
        expect(fs.existsSync(full), `Missing SFX file: ${full}`).toBe(true);
        expect(fs.statSync(full).size).toBeGreaterThan(2000);
      }
    }
  });
});
