export type Seat = 0 | 1;

export type UaColor = 'Red' | 'Blue' | 'Yellow' | 'Green' | 'Purple';

export type UaIp = 'JJK' | 'BLC' | 'HTR' | 'KMY' | 'CGH' | 'SAO' | 'OPM' | 'AOT';

export type CardType = 'Character' | 'Event' | 'Site';

export type TriggerType =
  | 'None'
  | 'Color'
  | 'Special'
  | 'Final'
  | 'Draw'
  | 'Active'
  | 'Get'
  | 'Raid';

export type LineType = 'front' | 'energy';

export type Phase =
  | 'coin_flip'
  | 'mulligan'
  | 'start'
  | 'movement'
  | 'main'
  | 'attack'
  | 'battle_block'
  | 'end'
  | 'game_over';

export type AbilityTiming =
  | 'when_played'
  | 'raid'
  | 'activate_main'
  | 'when_attacking'
  | 'when_blocking'
  | 'when_sidelined'
  | 'on_play_event'
  | 'passive'
  | 'end_of_turn';

export interface AbilityOp {
  op:
    | 'draw'
    | 'discard'
    | 'loot' // draw X, discard Y
    | 'bp_buff_self'
    | 'bp_buff_ally'
    | 'bp_buff_all_allies'
    | 'bp_debuff_enemy'
    | 'sideline_enemy'
    | 'bounce_enemy'
    | 'freeze_enemy'
    | 'rest_enemy'
    | 'grant_impact'
    | 'grant_damage2'
    | 'grant_snipe'
    | 'grant_step'
    | 'grant_nullify_impact'
    | 'grant_double_block'
    | 'stand_self'
    | 'stand_ally'
    | 'stand_ap'
    | 'recover_from_sideline'
    | 'play_from_sideline'
    | 'play_from_hand_free'
    | 'look_top_add'
    | 'mill_self'
    | 'gain_energy_temp'
    | 'burn_life'
    | 'heal_life_top_deck';
  amount?: number;
  count?: number;
  maxBp?: number;
  minBp?: number;
  maxEnergy?: number;
  trait?: string;
  nameIncludes?: string;
  lineFilter?: 'front' | 'energy' | 'any';
  optional?: boolean;
  apCost?: number;
  restSelf?: boolean;
  sidelineSelfEndMain?: boolean;
  requireRaid?: boolean;
  requireFrontLine?: boolean;
  requireEnergyLine?: boolean;
  requireTraitCount?: { trait: string; count: number };
  requireSidelineCount?: number;
  duration?: 'turn' | 'battle' | 'permanent';
  note?: string;
}

export interface AbilitySpec {
  timing: AbilityTiming;
  oncePerTurn?: boolean;
  restSelfCost?: boolean;
  apCost?: number;
  discardCost?: number;
  sidelineSelfCost?: boolean;
  requireFrontLine?: boolean;
  requireEnergyLine?: boolean;
  requireRaid?: boolean;
  ops: AbilityOp[];
  label: string;
}

export interface CardKeywords {
  impact?: number;
  damage?: number; // 2 for Damage 2
  snipe?: boolean;
  step?: boolean;
  doubleBlock?: boolean;
  nullifyImpact?: boolean;
  activeEntry?: boolean;
  raidTarget?: string; // Character name substring required to Raid onto
  raidTargetTrait?: string;
  bpBonusOnTurn?: number; // Passive +BP during your turn
  bpBonusOnFront?: number;
  extraEnergyGen?: number; // Conditional extra energy
  cannotBlock?: boolean;
  cannotMoveFront?: boolean;
}

export interface CardDef {
  id: string; // Official Bandai EN card number, e.g. "UE03BT/JJK-1-045"
  ip: UaIp;
  set: string;
  name: string;
  rarity: string;
  type: CardType;
  color: UaColor;
  reqEnergy: number;
  apCost: number;
  bp: number; // 0 for Event / Site
  genColor: UaColor;
  genEnergy: number;
  traits: string[];
  keywords: CardKeywords;
  trigger: TriggerType;
  triggerSpecialMaxBp?: number; // For Special trigger / event removal threshold
  abilities: AbilitySpec[];
  summary: string; // Plain-English paraphrased effect summary (Rule 3 / PLAN D5)
  triggerSummary: string;
  auditNote?: string;
}

export interface DeckDef {
  id: string;
  name: string;
  ip: UaIp;
  ipTitle: string;
  color: UaColor;
  aceCardId: string;
  rivalDeckId: string;
  tagline: string;
  archetype: string;
  cards: { cardId: string; count: number }[];
}

export interface CardInstance {
  uid: string;
  cardId: string;
  owner: Seat;
}

export interface FieldUnit {
  uid: string;
  cardId: string;
  owner: Seat;
  rested: boolean;
  frozenNextActive: boolean;
  underCards: CardInstance[]; // Base character(s) stacked underneath a Raid character
  tempBpTurn: number;
  tempBpBattle: number;
  tempImpactTurn: number;
  tempDamageTurn: number;
  tempSnipeTurn: boolean;
  tempNullifyImpactTurn: boolean;
  tempDoubleBlockTurn: boolean;
  tempStepTurn: boolean;
  tempExtraEnergyTurn: number;
  sidelineAtEndMain: boolean;
  blockedCountThisTurn: number;
  attackedThisTurn: boolean;
  usedAbilitiesThisTurn: number[];
  deployedTurn: number;
  isRaided: boolean;
}

export interface PlayerState {
  seat: Seat;
  deckId: string;
  deckName: string;
  ip: UaIp;
  color: UaColor;
  deck: CardInstance[];
  hand: CardInstance[];
  life: CardInstance[]; // index 0 = top of Life Area
  frontLine: (FieldUnit | null)[]; // 4 slots: 0..3
  energyLine: (FieldUnit | null)[]; // 4 slots: 0..3
  sideline: CardInstance[];
  removal: CardInstance[];
  apTotal: number; // 1, 2, or 3
  apActive: number;
  extraDrawUsedThisTurn: boolean;
  mulliganDone: boolean;
  mulliganed: boolean;
  tempEnergyBonus: number;
  // Match telemetry (Rule 46)
  damageDealt: number;
  unitsDefeated: number;
  raidsPerformed: number;
  triggersFired: number;
}

export interface BattleState {
  attackerSeat: Seat;
  attackerUid: string;
  attackerSlot: number;
  attackerCardId: string;
  snipeTargetUid: string | null;
  snipeTargetSlot: number | null;
  blockerUid: string | null;
  blockerSlot: number | null;
  blockerCardId: string | null;
  damageResolved: boolean;
}

export interface ChoiceOption {
  id: string;
  label: string;
  cardId?: string;
  unitUid?: string;
  seat?: Seat;
  line?: LineType;
  slot?: number;
  zone?: 'hand' | 'sideline' | 'deck' | 'life' | 'field';
  detail?: string;
}

export interface ContinuationSpec {
  kind:
    | 'ability_op'
    | 'life_damage_queue'
    | 'trigger_active'
    | 'trigger_color_red'
    | 'trigger_color_blue'
    | 'trigger_color_yellow'
    | 'trigger_color_green'
    | 'trigger_color_purple'
    | 'trigger_special'
    | 'trigger_raid'
    | 'trigger_raid_slot'
    | 'hand_limit'
    | 'end_main_cleanup';
  data: Record<string, unknown>;
}

export interface PendingChoice {
  id: string;
  seat: Seat;
  kind:
    | 'target_unit'
    | 'target_card'
    | 'raid_trigger'
    | 'color_trigger'
    | 'hand_limit'
    | 'choose_slot'
    | 'choose_discard'
    | 'look_top';
  title: string;
  prompt: string;
  sourceCardId?: string;
  sourceSeat?: Seat;
  sourceLine?: LineType;
  sourceSlot?: number;
  min: number;
  max: number;
  options: ChoiceOption[];
  onBoardOnly?: boolean;
  heldCards?: CardInstance[]; // Cards temporarily in transit (deck conservation!)
  continuation: ContinuationSpec;
}

export type LogEventType =
  | 'game_start'
  | 'coin_flip'
  | 'mulligan'
  | 'turn_start'
  | 'draw'
  | 'extra_draw'
  | 'phase_change'
  | 'move_unit'
  | 'play_char'
  | 'raid_char'
  | 'play_site'
  | 'play_event'
  | 'activate_ability'
  | 'effect_resolve'
  | 'attack_declare'
  | 'block_declare'
  | 'battle_resolve'
  | 'unit_sidelined'
  | 'unit_bounced'
  | 'unit_buff'
  | 'unit_debuff'
  | 'unit_freeze'
  | 'life_damage'
  | 'trigger_activate'
  | 'hand_discard'
  | 'game_over';

export interface LogEntry {
  seq: number;
  turn: number;
  phase: Phase;
  type: LogEventType;
  seat: Seat;
  cardId?: string;
  targetCardId?: string;
  sourceSeat?: Seat;
  sourceLine?: LineType;
  sourceSlot?: number;
  targetSeat?: Seat;
  targetLine?: LineType;
  targetSlot?: number;
  targetZone?: 'front' | 'energy' | 'life' | 'hand' | 'sideline' | 'deck' | 'ap';
  value?: number;
  via?: string;
  detail?: string;
  message: string;
}

export type Action =
  | { type: 'COIN_CHOICE'; seat: Seat; goFirst: boolean }
  | { type: 'MULLIGAN'; seat: Seat; redraw: boolean }
  | { type: 'EXTRA_DRAW' }
  | { type: 'SKIP_START_EXTRA_DRAW' }
  | { type: 'MOVE_TO_FRONT'; cardUid: string; frontSlot: number }
  | { type: 'STEP_TO_ENERGY'; cardUid: string; energySlot: number }
  | { type: 'END_MOVEMENT' }
  | { type: 'PLAY_CHAR'; cardUid: string; line: LineType; slot: number; replaceUid?: string }
  | { type: 'RAID_CHAR'; cardUid: string; targetUid: string; frontSlot?: number; replaceUid?: string }
  | { type: 'PLAY_SITE'; cardUid: string; energySlot: number; replaceUid?: string }
  | { type: 'PLAY_EVENT'; cardUid: string }
  | { type: 'ACTIVATE_ABILITY'; sourceUid: string; abilityIdx: number }
  | { type: 'ENTER_ATTACK' }
  | { type: 'DECLARE_ATTACK'; attackerUid: string; snipeTargetUid?: string }
  | { type: 'DECLARE_BLOCK'; blockerUid: string | null }
  | { type: 'END_TURN' }
  | { type: 'SELECT_OPTION'; optionIds: string[] };

export interface CombatPreview {
  attackerUid: string;
  attackerCardId: string;
  attackerBp: number;
  defenderUid: string | null;
  defenderCardId: string | null;
  defenderBp: number;
  isSnipe: boolean;
  attackerWins: boolean;
  defenderDestroyed: boolean;
  attackerDestroyed: boolean; // Always false in Union Arena!
  impactDamage: number;
  impactNullified: boolean;
  unblockedDamage: number;
  attackerKeywords: string[];
  defenderKeywords: string[];
  notes: string[];
}

export interface GameConfig {
  seed: number;
  deck0Id: string;
  deck1Id: string;
  customDecks?: Record<string, DeckDef>;
  skipCoinFlip?: boolean;
  firstSeat?: Seat;
  skipMulligan?: boolean;
}

export interface GameState {
  version: number;
  seed: number;
  rngState: number;
  nextUid: number;
  turn: number; // 1, 2, 3... (individual player turns)
  round: number; // 1, 2, 3... (pair of turns)
  firstSeat: Seat;
  coinWinner: Seat;
  activeSeat: Seat;
  phase: Phase;
  players: [PlayerState, PlayerState];
  battle: BattleState | null;
  pending: PendingChoice | null;
  damageQueue: {
    targetSeat: Seat;
    remaining: number;
    sourceCardId?: string;
    sourceSeat?: Seat;
    sourceSlot?: number;
    reason: 'direct' | 'impact' | 'effect';
  } | null;
  winner: Seat | null;
  winReason: 'life_zero' | 'deck_out' | null;
  finishingCardId: string | null;
  log: LogEntry[];
  actionHistory: Action[];
}

export interface MatchTrace {
  version: number;
  config: GameConfig;
  actions: Action[];
}
