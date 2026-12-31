import { CARDS } from '../data/cards';
import { apply, createGame, makeFieldUnit } from '../engine';
import type { Action, GameState } from '../engine';

export interface DojoStep {
  id: string;
  title: string;
  instruction: string;
  beaconSelector?: string;
  allow: (action: Action, state: GameState) => boolean;
  nudge: string;
  done: (state: GameState) => boolean;
}

export interface DojoLesson {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  mechanicTag: string;
  isVisualPrimer?: boolean;
  setup?: () => GameState;
  steps: DojoStep[];
}

function pullFromDeck(state: GameState, seat: 0 | 1, pred: (cardId: string) => boolean) {
  const p = state.players[seat];
  for (const zone of [p.hand, p.deck, p.life, p.sideline]) {
    const idx = zone.findIndex(c => pred(c.cardId));
    if (idx !== -1) return zone.splice(idx, 1)[0];
  }
  throw new Error(`Tutorial card not found for seat ${seat}`);
}

function makeBaseTutorialState(deck0Id: string, deck1Id: string, seed: number): GameState {
  let st = createGame({
    seed,
    deck0Id,
    deck1Id,
    skipCoinFlip: true,
    skipMulligan: true,
    firstSeat: 0,
  });
  st = apply(st, { type: 'SKIP_START_EXTRA_DRAW' });
  return st;
}

export const DOJO_LESSONS: DojoLesson[] = [
  {
    id: 'lesson-1-anatomy',
    number: 1,
    title: 'Card Anatomy & 2-Line Board Tour',
    subtitle: 'Visual primer: Required Energy, AP Cost, BP, Raid, Triggers, and every zone on the field.',
    mechanicTag: 'PRIMER',
    isVisualPrimer: true,
    steps: [],
  },
  {
    id: 'lesson-2-energy-ramp',
    number: 2,
    title: 'Energy Line & AP Ramp',
    subtitle: 'Deploy Characters to your Energy Line to generate colored Energy without spending it.',
    mechanicTag: 'ENERGY & AP',
    setup: () => {
      const st = makeBaseTutorialState('jjk-blue-sukuna', 'jjk-yellow-gojo', 1001);
      const p0 = st.players[0];
      // Guarantee a 0E character in hand
      if (!p0.hand.some(c => CARDS[c.cardId].type === 'Character' && CARDS[c.cardId].reqEnergy === 0)) {
        const z = pullFromDeck(st, 0, id => CARDS[id].type === 'Character' && CARDS[id].reqEnergy === 0);
        p0.deck.push(p0.hand.pop()!);
        p0.hand.push(z);
      }
      return st;
    },
    steps: [
      {
        id: 'play-to-energy',
        title: 'Build Your Energy Line',
        instruction:
          'Drag any 0-Energy Character from your hand onto an open Energy Line slot (the bottom row). Energy Line cards generate colored Energy continuously!',
        beaconSelector: '[data-zone="p0-energy"]',
        allow: a => a.type === 'PLAY_CHAR' && a.line === 'energy',
        nudge: 'Drag a 0-Energy Character from your hand onto an open Energy Line slot.',
        done: st => st.players[0].energyLine.some(u => u !== null),
      },
      {
        id: 'end-turn-ramp',
        title: 'Finish Turn 1',
        instruction:
          'Your 1 AP is spent and Player 1 cannot attack on Turn 1. Click End Turn — next turn you will ramp up to 2 Active AP!',
        beaconSelector: '[data-testid="end-turn-btn"]',
        allow: a => a.type === 'END_TURN',
        nudge: 'Click End Turn to finish Turn 1 and pass to your opponent.',
        done: st => st.activeSeat === 1 || st.turn >= 2,
      },
    ],
  },
  {
    id: 'lesson-3-movement',
    number: 3,
    title: 'Movement Phase & Step',
    subtitle: 'Advance fighters from Energy Line to Front Line — and retreat safely using [Step].',
    mechanicTag: 'MOVEMENT',
    setup: () => {
      const st = makeBaseTutorialState('htr-green-gon', 'htr-purple-hisoka', 1002);
      const p0 = st.players[0];
      const gen = pullFromDeck(st, 0, id => CARDS[id].type === 'Character' && CARDS[id].reqEnergy <= 1);
      const stepper = pullFromDeck(st, 0, id => Boolean(CARDS[id].keywords.step));
      p0.energyLine[0] = makeFieldUnit(gen, false, 1);
      p0.frontLine[0] = makeFieldUnit(stepper, false, 1);
      st.turn = 3;
      st.phase = 'movement';
      return st;
    },
    steps: [
      {
        id: 'advance-front',
        title: 'Advance to the Front Line',
        instruction:
          'During Movement Phase, click your Energy Line Character (or drag it up) to move it into an open Front Line slot so it can attack and block.',
        beaconSelector: '[data-zone="p0-energy"]',
        allow: a => a.type === 'MOVE_TO_FRONT',
        nudge: 'Move your Character from the Energy Line forward to the Front Line.',
        done: st => st.players[0].frontLine.filter(Boolean).length >= 2,
      },
      {
        id: 'step-back',
        title: 'Retreat with [Step]',
        instruction:
          'Characters with [Step] can retreat backward from Front Line to Energy Line! Click or drag your [Step] unit back to the Energy Line, then End Movement.',
        beaconSelector: '[data-zone="p0-front"]',
        allow: a => a.type === 'STEP_TO_ENERGY' || a.type === 'END_MOVEMENT',
        nudge: 'Use [Step] to move back to Energy Line or click End Movement.',
        done: st => st.phase === 'main',
      },
    ],
  },
  {
    id: 'lesson-4-raid',
    number: 4,
    title: 'Raid Evolution & Instant Strike',
    subtitle: 'Stack Raid Ichigo Kurosaki onto a base Ichigo to enter Active and attack immediately!',
    mechanicTag: 'RAID',
    setup: () => {
      const st = makeBaseTutorialState('blc-purple-ichigo', 'blc-yellow-yhwach', 1003);
      st.turn = 5;
      const p0 = st.players[0];
      p0.apTotal = 3;
      p0.apActive = 3;
      const baseIchigo = pullFromDeck(
        st,
        0,
        id => id !== 'UE01BT/BLC-1-041' && CARDS[id].name.includes('Ichigo Kurosaki') && !CARDS[id].keywords.raidTarget,
      );
      const raidIchigo = pullFromDeck(st, 0, id => id === 'UE01BT/BLC-1-041');
      const genA = pullFromDeck(st, 0, id => CARDS[id].genEnergy >= 2);
      const genB = pullFromDeck(st, 0, id => CARDS[id].genEnergy >= 2);
      p0.energyLine[0] = makeFieldUnit(baseIchigo, false, 1);
      p0.energyLine[1] = makeFieldUnit(genA, false, 1);
      p0.energyLine[2] = makeFieldUnit(genB, false, 1);
      p0.hand.unshift(raidIchigo);
      return st;
    },
    steps: [
      {
        id: 'perform-raid',
        title: 'Raid Onto Base Ichigo',
        instruction:
          'You have 5 Purple Energy! Drag Raid Ichigo Kurosaki (5E / 4000 BP) directly onto your base Ichigo on the Energy Line to Raid — he leaps to the Front Line ACTIVE!',
        beaconSelector: '[data-zone="p0-hand"]',
        allow: a => a.type === 'RAID_CHAR' || a.type === 'SELECT_OPTION',
        nudge: 'Drag Raid Ichigo Kurosaki onto your base Ichigo to perform a Raid!',
        done: st => st.players[0].frontLine.some(u => u?.isRaided) && !st.pending,
      },
      {
        id: 'attack-with-raid',
        title: 'Attack Immediately!',
        instruction:
          'Because Raided Characters enter Active, click Enter Attack Phase and strike immediately with Ichigo!',
        beaconSelector: '[data-testid="phase-action-btn"]',
        allow: a => a.type === 'ENTER_ATTACK' || a.type === 'DECLARE_ATTACK' || a.type === 'SELECT_OPTION',
        nudge: 'Enter Attack Phase, then click or drag Raided Ichigo to attack!',
        done: st => st.players[0].damageDealt >= 1 || st.players[1].life.length < 7,
      },
    ],
  },
  {
    id: 'lesson-5-combat-impact',
    number: 5,
    title: 'BP Clash, Blockers & Impact',
    subtitle: 'Win a blocked battle with [Impact 1] to punch damage straight through a Blocker!',
    mechanicTag: 'COMBAT & IMPACT',
    setup: () => {
      const st = makeBaseTutorialState('opm-red-garou', 'opm-yellow-saitama', 1004);
      st.turn = 5;
      st.phase = 'attack';
      const impactUnit = pullFromDeck(st, 0, id => (CARDS[id].keywords.impact ?? 0) >= 1 && CARDS[id].bp >= 4000);
      const smallBlocker = pullFromDeck(st, 1, id => CARDS[id].type === 'Character' && CARDS[id].bp <= 3000 && !CARDS[id].keywords.nullifyImpact);
      st.players[0].frontLine[0] = makeFieldUnit(impactUnit, false, 3);
      st.players[1].frontLine[0] = makeFieldUnit(smallBlocker, false, 3);
      return st;
    },
    steps: [
      {
        id: 'impact-strike',
        title: 'Break Through With Impact',
        instruction:
          'Attack with your 4000 BP [Impact 1] Character! Even if the opponent blocks with a smaller unit, winning the BP clash sidelines their blocker AND deals 1 Impact Life damage.',
        beaconSelector: '[data-zone="p0-front"]',
        allow: a => a.type === 'DECLARE_ATTACK' || a.type === 'SELECT_OPTION',
        nudge: 'Click or drag your Front Line [Impact 1] fighter to attack!',
        done: st => st.players[0].frontLine[0]?.attackedThisTurn === true && !st.pending && st.phase !== 'battle_block',
      },
    ],
  },
  {
    id: 'lesson-6-special-final',
    number: 6,
    title: 'Special Removal & Final AP Surge',
    subtitle: 'Clear an enemy blocker with a Special Event, ready 2 AP with a Final Event, and win!',
    mechanicTag: 'EVENTS & FINISH',
    setup: () => {
      const st = makeBaseTutorialState('jjk-yellow-gojo', 'jjk-blue-sukuna', 1005);
      st.turn = 7;
      const p0 = st.players[0];
      p0.apTotal = 3;
      p0.apActive = 2;
      const gojo = pullFromDeck(st, 0, id => id === 'UE03BT/JJK-1-012');
      const finalEv = pullFromDeck(st, 0, id => CARDS[id].trigger === 'Final');
      const g1 = pullFromDeck(st, 0, id => CARDS[id].genEnergy >= 2);
      const g2 = pullFromDeck(st, 0, id => CARDS[id].genEnergy >= 2);
      const g3 = pullFromDeck(st, 0, id => CARDS[id].genEnergy >= 2);
      p0.frontLine[0] = makeFieldUnit(gojo, false, 5);
      p0.energyLine[0] = makeFieldUnit(g1, false, 1);
      p0.energyLine[1] = makeFieldUnit(g2, false, 1);
      p0.energyLine[2] = makeFieldUnit(g3, false, 1);
      p0.hand.unshift(finalEv);

      // Opponent at 1 Life with a non-Final top Life card and no blockers!
      const noFinal = pullFromDeck(st, 1, id => CARDS[id].trigger === 'None');
      const excessLife = st.players[1].life.splice(0, st.players[1].life.length);
      st.players[1].sideline.push(...excessLife);
      st.players[1].life.push(noFinal);
      return st;
    },
    steps: [
      {
        id: 'play-final-event',
        title: 'Surge AP with Domain Expansion',
        instruction:
          'Drag Domain Expansion (Final Event) onto the battlefield to ready up to 2 AP cards!',
        beaconSelector: '[data-zone="p0-hand"]',
        allow: a => a.type === 'PLAY_EVENT',
        nudge: 'Drag your Final Event card from hand onto the battlefield.',
        done: st => st.players[0].apActive === 3,
      },
      {
        id: 'deliver-finisher',
        title: 'Deliver the Lethal Blow!',
        instruction:
          'Enter Attack Phase and swing with 5000 BP Satoru Gojo to shatter the opponent\'s final Life card!',
        beaconSelector: '[data-testid="phase-action-btn"]',
        allow: a => a.type === 'ENTER_ATTACK' || a.type === 'DECLARE_ATTACK',
        nudge: 'Click Enter Attack Phase, then attack with Satoru Gojo to win!',
        done: st => st.winner === 0,
      },
    ],
  },
];
