import { describe, expect, it } from 'vitest';
import { CHARACTER_PROFILES, RIVAL_CLASH_PAIRS, findCharacterProfile, findRivalClash } from '../src/data/characterQuotes';
import { DECKS } from '../src/data/decks';
import { CARDS } from '../src/data/cards';

describe('Character Callouts & Rival Clash Banter (Rule 47)', () => {
  it('Covers every Wave-1 Ace card with 3+ varied deploy/raid lines and 20+ bidirectional rivalries', () => {
    expect(CHARACTER_PROFILES.length).toBeGreaterThanOrEqual(30);
    expect(RIVAL_CLASH_PAIRS.length).toBeGreaterThanOrEqual(20);

    for (const p of CHARACTER_PROFILES) {
      expect(p.deployLines.length).toBeGreaterThanOrEqual(3);
      expect(p.raidLines.length).toBeGreaterThanOrEqual(3);
    }

    for (const deck of DECKS) {
      const ace = CARDS[deck.aceCardId];
      const profile = findCharacterProfile(ace.name);
      expect(profile, `Ace ${ace.name} (${deck.id}) must have a character quote profile`).not.toBeNull();
    }

    // Check iconic rivalries fire bidirectionally
    expect(findRivalClash('Satoru Gojo', 'Sukuna')).not.toBeNull();
    expect(findRivalClash('Sukuna', 'Satoru Gojo')).not.toBeNull();
    expect(findRivalClash('Ichigo Kurosaki', 'Yhwach')).not.toBeNull();
    expect(findRivalClash('Gon Freecss', 'Hisoka')).not.toBeNull();
    expect(findRivalClash('Eren Jaeger (Attack Titan)', 'Reiner Braun (Armored Titan)')).not.toBeNull();
  });
});
