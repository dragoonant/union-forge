import { describe, expect, it } from 'vitest';
import pkg from '../package.json';
import { RELEASE } from '../src/release';

describe('Release Metadata (Rule 42)', () => {
  it('src/release.ts stays synced with package.json version', () => {
    expect(RELEASE.version).toBe(pkg.version);
    expect(RELEASE.title.length).toBeGreaterThan(3);
  });
});
