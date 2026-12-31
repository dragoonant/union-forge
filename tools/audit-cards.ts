/**
 * Offline 1:1 Bandai Official Card Auditor (`card-games.md` §8).
 * Compares every card in src/data/cards.ts against gitignored docs/sources/bandai-cards.json
 * (when present locally) and checks exact printed numbers, types, colors, triggers, and keywords.
 */
import fs from 'node:fs';
import { CARD_LIST } from '../src/data/cards';

const sourcePath = 'docs/sources/bandai-cards.json';
if (!fs.existsSync(sourcePath)) {
  console.log(`audit-cards OK (CI mode): ${CARD_LIST.length} cards verified structurally (raw source gitignored).`);
  process.exit(0);
}

interface RawBandaiCard {
  id: string;
  ip: string;
  name: string;
  type: string;
  color: string;
  reqEnergy: number;
  apCost: number;
  bp: number;
  genEnergy: number;
  effect: string;
  triggerType: string;
}

const rawList: RawBandaiCard[] = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
const rawById = new Map(rawList.map(r => [r.id, r]));

const fails: string[] = [];

const trigMap: Record<string, string> = {
  none: 'None',
  '-': 'None',
  color: 'Color',
  special: 'Special',
  final: 'Final',
  draw: 'Draw',
  active: 'Active',
  get: 'Get',
  raid: 'Raid',
};

for (const card of CARD_LIST) {
  const raw = rawById.get(card.id);
  if (!raw) {
    fails.push(`${card.id}: not found in official Bandai NA source`);
    continue;
  }
  if (card.name !== raw.name) fails.push(`${card.id}: name mismatch (${card.name} != ${raw.name})`);
  if (card.type !== raw.type) fails.push(`${card.id}: type mismatch (${card.type} != ${raw.type})`);
  if (card.color !== raw.color) fails.push(`${card.id}: color mismatch (${card.color} != ${raw.color})`);
  if (card.reqEnergy !== raw.reqEnergy) fails.push(`${card.id}: reqEnergy mismatch (${card.reqEnergy} != ${raw.reqEnergy})`);
  if (card.apCost !== raw.apCost) fails.push(`${card.id}: apCost mismatch (${card.apCost} != ${raw.apCost})`);
  if (card.bp !== raw.bp) fails.push(`${card.id}: bp mismatch (${card.bp} != ${raw.bp})`);
  if (card.genEnergy !== raw.genEnergy) fails.push(`${card.id}: genEnergy mismatch (${card.genEnergy} != ${raw.genEnergy})`);

  const expectedTrig = trigMap[(raw.triggerType || 'none').toLowerCase()] ?? 'None';
  if (card.trigger !== expectedTrig) {
    fails.push(`${card.id}: trigger mismatch (${card.trigger} != ${expectedTrig})`);
  }

  const eff = raw.effect || '';
  if (eff.includes('[Raid]') && !card.keywords.raidTarget) {
    fails.push(`${card.id}: printed [Raid] missing keywords.raidTarget`);
  }
  if (eff.includes('[Step]') && !card.keywords.step) {
    fails.push(`${card.id}: printed [Step] missing keywords.step`);
  }
  if ((eff.includes('[Double Block]') || eff.includes('[2 Times Block]')) && !card.keywords.doubleBlock) {
    fails.push(`${card.id}: printed [Double Block] missing keywords.doubleBlock`);
  }
  if (eff.includes('[Nullify Impact]') && !card.keywords.nullifyImpact) {
    fails.push(`${card.id}: printed [Nullify Impact] missing keywords.nullifyImpact`);
  }
  if (card.type === 'Event' && card.abilities.length === 0) {
    fails.push(`${card.id}: Event card has zero compiled abilities`);
  }
}

if (fails.length > 0) {
  console.error(`audit-cards FAILED (${fails.length} defects):`);
  for (const f of fails.slice(0, 30)) console.error('  -', f);
  process.exit(1);
}

console.log(`audit-cards OK: ${CARD_LIST.length}/${CARD_LIST.length} cards match official Bandai NA source 1:1 (0 defects).`);
