import { CARDS, CARD_LIST } from '../src/data/cards';
import { DECKS } from '../src/data/decks';
import { DEFECTS } from '../src/data/defects';

const errors: string[] = [];

if (CARD_LIST.length === 0) errors.push('CARDS is empty');
if (DECKS.length !== 16) errors.push(`Expected 16 Wave-1 decks, got ${DECKS.length}`);

for (const c of CARD_LIST) {
  if (!c.summary || c.summary.length < 6) errors.push(`${c.id}: missing plain-English summary`);
  if (c.reqEnergy < 0 || c.apCost < 0 || c.bp < 0 || c.genEnergy < 0) {
    errors.push(`${c.id}: negative stat`);
  }
  if (c.type === 'Character' && c.bp <= 0) errors.push(`${c.id}: Character has 0 BP`);
}

for (const deck of DECKS) {
  let total = 0;
  let specialCount = 0;
  let finalCount = 0;
  let colorCount = 0;
  const seen = new Set<string>();

  if (!CARDS[deck.aceCardId]) errors.push(`${deck.id}: unknown aceCardId ${deck.aceCardId}`);

  for (const entry of deck.cards) {
    if (seen.has(entry.cardId)) errors.push(`${deck.id}: duplicate entry ${entry.cardId}`);
    seen.add(entry.cardId);

    const card = CARDS[entry.cardId];
    if (!card) {
      errors.push(`${deck.id}: unknown cardId ${entry.cardId}`);
      continue;
    }
    if (DEFECTS[entry.cardId]) {
      errors.push(`${deck.id}: contains defective card ${entry.cardId} (${DEFECTS[entry.cardId]})`);
    }
    if (entry.count < 1 || entry.count > 4) {
      errors.push(`${deck.id}: ${entry.cardId} has illegal copy count ${entry.count}`);
    }
    if (card.ip !== deck.ip) {
      errors.push(`${deck.id}: cross-IP card ${entry.cardId} (${card.ip} != ${deck.ip})`);
    }
    if (card.color !== deck.color) {
      errors.push(`${deck.id}: off-color card ${entry.cardId} (${card.color} != ${deck.color})`);
    }
    total += entry.count;
    if (card.trigger === 'Special') specialCount += entry.count;
    if (card.trigger === 'Final') finalCount += entry.count;
    if (card.trigger === 'Color') colorCount += entry.count;
  }

  if (total !== 50) errors.push(`${deck.id}: deck size ${total} !== 50`);
  if (specialCount > 4) errors.push(`${deck.id}: Special triggers ${specialCount} > 4`);
  if (finalCount > 4) errors.push(`${deck.id}: Final triggers ${finalCount} > 4`);
  if (colorCount > 4) errors.push(`${deck.id}: Color triggers ${colorCount} > 4`);
}

if (errors.length > 0) {
  console.error(`validate-data FAILED (${errors.length} errors):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(`validate-data OK: ${DECKS.length} official single-IP mono-color decks, ${CARD_LIST.length} unique cards, 0 defects.`);
