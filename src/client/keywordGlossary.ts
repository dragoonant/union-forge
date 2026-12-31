import type { CardDef, FieldUnit } from '../engine';

export interface GlossaryItem {
  term: string;
  badge: string;
  explanation: string;
}

export function getCardGlossary(card: CardDef, unit?: FieldUnit | null): GlossaryItem[] {
  const items: GlossaryItem[] = [];
  const seen = new Set<string>();
  const add = (term: string, badge: string, explanation: string) => {
    if (seen.has(term)) return;
    seen.add(term);
    items.push({ term, badge, explanation });
  };

  if (card.keywords.raidTarget) {
    add(
      `Raid <${card.keywords.raidTarget}>`,
      'RAID',
      `Stack directly onto a friendly ${card.keywords.raidTarget} on either line. Enters Active on the Front Line and can attack immediately!`,
    );
  }

  const impactVal = (card.keywords.impact ?? 0) + (unit?.tempImpactTurn ?? 0);
  if (impactVal > 0) {
    add(
      `Impact ${impactVal}`,
      'KEYWORD',
      `When this Character attacks and wins a blocked battle (BP ≥ blocker), deal ${impactVal} extra Life damage to your opponent.`,
    );
  }

  const dmgVal = Math.max(card.keywords.damage ?? 1, 1 + (unit?.tempDamageTurn ?? 0));
  if (dmgVal >= 2) {
    add(
      `Damage ${dmgVal}`,
      'KEYWORD',
      `When this Character's attack goes unblocked, deal ${dmgVal} Life damage instead of 1.`,
    );
  }

  if (card.keywords.snipe || unit?.tempSnipeTurn) {
    add(
      'Snipe',
      'KEYWORD',
      'May target an opponent Front Line Character directly (Active or Resting). Opponent cannot intercept with another Blocker.',
    );
  }

  if (card.keywords.step || unit?.tempStepTurn) {
    add(
      'Step',
      'KEYWORD',
      'During your Movement Phase, may retreat backward from your Front Line to an open Energy Line slot.',
    );
  }

  if (card.keywords.doubleBlock || unit?.tempDoubleBlockTurn) {
    add(
      'Double Block',
      'KEYWORD',
      'The first time this Character blocks each turn, it switches back to Active after the battle so it can block a second time.',
    );
  }

  if (card.keywords.nullifyImpact || unit?.tempNullifyImpactTurn) {
    add(
      'Nullify Impact',
      'KEYWORD',
      "When blocking an attacker with Impact, cancels the attacker's Impact Life damage.",
    );
  }

  if (card.keywords.activeEntry) {
    add('Active Entry', 'ENTRY', 'Enters the battlefield upright (Active) instead of Resting.');
  }

  if (card.type === 'Site') {
    add('Site Card', 'SITE', 'Placed on your Energy Line only. Generates colored Energy continuously and provides field abilities.');
  }

  if (card.trigger !== 'None') {
    const trigInfo: Record<string, string> = {
      Draw: 'When flipped from Life damage, draw 1 card (this card goes to Sideline).',
      Get: 'When flipped from Life damage, add this card directly to your Hand.',
      Active: 'When flipped from Life damage, ready 1 friendly Character and give it +3000 BP this turn.',
      Special: 'When flipped from Life damage, sideline 1 enemy Front Line Character! (Max 4 Special triggers per deck.)',
      Final: 'When flipped as your last Life (0 Life remaining), place the top card of your deck into your Life Area to survive! (Max 4 Final triggers per deck.)',
      Raid: 'When flipped from Life damage, add to hand OR immediately Raid onto a matching Character if your Energy meets its requirement!',
      Color:
        card.color === 'Red'
          ? 'Red Color Trigger: Sideline 1 enemy Front Line Character with ≤2500 BP. (Max 4 Color triggers per deck.)'
          : card.color === 'Blue'
            ? 'Blue Color Trigger: Return 1 enemy Front Line Character with ≤3500 BP to hand. (Max 4 Color triggers per deck.)'
            : card.color === 'Yellow'
              ? 'Yellow Color Trigger: Rest 1 enemy Front Line Character and freeze it next Start Phase. (Max 4 Color triggers per deck.)'
              : card.color === 'Green'
                ? 'Green Color Trigger: Deploy a ≤2 Energy, 1 AP Green Character from hand Active. (Max 4 Color triggers per deck.)'
                : 'Purple Color Trigger: Deploy a ≤2 Energy, 1 AP Purple Character from Sideline Active onto Front Line. (Max 4 Color triggers per deck.)',
    };
    add(`${card.trigger} Trigger`, 'TRIGGER', trigInfo[card.trigger] ?? card.triggerSummary);
  }

  return items;
}
