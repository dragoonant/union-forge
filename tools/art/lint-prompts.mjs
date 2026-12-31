#!/usr/bin/env node
/**
 * Rule 41 & card-games.md §7 Prompt Diversity & Hygiene Linter (runs in gate.mjs).
 * Fails on:
 *  - Text-magnet nouns (sign, banner, logo, emblem, book, map, screen, magazine)
 *  - Franchise/publisher names (Bandai, Shonen Jump, Jujutsu Kaisen, Bleach, etc.)
 *  - Repeated identical settings across cards
 *  - Excessive 6-word n-gram boilerplate (>3 cards sharing a 6-word setting phrase)
 *  - Prompts over 900 characters
 */
import fs from 'node:fs';

const SCENES_PATH = 'tools/art/scenes.json';
if (!fs.existsSync(SCENES_PATH)) {
  console.error('lint-prompts FAILED: missing tools/art/scenes.json');
  process.exit(1);
}

const scenes = JSON.parse(fs.readFileSync(SCENES_PATH, 'utf8'));
const errors = [];

const BANNED_WORDS = [
  /\b(sign|banner|logo|emblem|book|map|screen|magazine|watermark|subtitle|lettering)\b/i,
  /\b(bandai|union arena|shueisha|jujutsu kaisen|bleach|hunter x hunter|demon slayer|code geass|sword art online|one punch man|attack on titan)\b/i,
];

const settingCounts = new Map();
const ngramCounts = new Map();

for (const s of scenes) {
  const txt = `${s.subject}`;
  if (txt.length > 900) {
    errors.push(`${s.cardId}: prompt length ${txt.length} > 900`);
  }
  for (const rx of BANNED_WORDS) {
    const m = txt.match(rx);
    if (m) {
      errors.push(`${s.cardId}: banned term "${m[0]}" in prompt`);
    }
  }
  const setKey = (s.setting || '').toLowerCase().trim();
  settingCounts.set(setKey, (settingCounts.get(setKey) || 0) + 1);

  // Check 6-word runs inside setting text
  const words = setKey.split(/\s+/).filter(Boolean);
  for (let i = 0; i <= words.length - 6; i++) {
    const ng = words.slice(i, i + 6).join(' ');
    ngramCounts.set(ng, (ngramCounts.get(ng) || 0) + 1);
  }
}

for (const [setting, cnt] of settingCounts.entries()) {
  if (cnt > 1) errors.push(`Repeated setting (${cnt}x): "${setting}" (Rule 41 violation)`);
}
for (const [ng, cnt] of ngramCounts.entries()) {
  if (cnt > 3) errors.push(`Repeated 6-word environmental n-gram (${cnt}x): "${ng}"`);
}

if (errors.length > 0) {
  console.error(`lint-prompts FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 20)) console.error('  -', e);
  process.exit(1);
}

console.log(`lint-prompts OK: ${scenes.length} unique Rule 41 scenes verified (0 repeated settings, 0 banned terms).`);
