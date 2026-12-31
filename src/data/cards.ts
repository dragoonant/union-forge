import type { CardDef } from '../engine/types';

export const CARDS: Record<string, CardDef> = {
  "UE01BT/BLC-1-002": {
    "id": "UE01BT/BLC-1-002",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Äs Nödt",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {},
    "trigger": "Active",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE01BT/BLC-1-004": {
    "id": "UE01BT/BLC-1-004",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Äs Nödt",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {
      "raidTarget": "Äs Nödt",
      "impact": 1
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "rest_enemy",
            "maxBp": 3000,
            "lineFilter": "front"
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true,
        "requireFrontLine": true
      }
    ],
    "summary": "Raid onto Äs Nödt (enters Active on Front Line). Impact 1: deals 1 Life damage when winning a blocked clash. Main Action (1/turn, Front Line): Rest enemy front line unit (≤3000 bp).",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE01BT/BLC-1-008": {
    "id": "UE01BT/BLC-1-008",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Cang Du",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 2500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "No Life Trigger."
  },
  "UE01BT/BLC-1-009": {
    "id": "UE01BT/BLC-1-009",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Driscoll Berci",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {
      "impact": 1
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash.",
    "triggerSummary": "No Life Trigger."
  },
  "UE01BT/BLC-1-012": {
    "id": "UE01BT/BLC-1-012",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Bambietta Basterbine",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE01BT/BLC-1-014": {
    "id": "UE01BT/BLC-1-014",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Bambietta Basterbine",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {
      "raidTarget": "Bambietta Basterbine"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 3500,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Bambietta Basterbine (enters Active on Front Line). On Play: Sideline enemy front line unit (≤3500 bp).",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE01BT/BLC-1-017": {
    "id": "UE01BT/BLC-1-017",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Mask De Masculine",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 2,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE01BT/BLC-1-018": {
    "id": "UE01BT/BLC-1-018",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Jugram Haschwalth",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE01BT/BLC-1-020": {
    "id": "UE01BT/BLC-1-020",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Jugram Haschwalth",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 5,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {
      "raidTarget": "Jugram Haschwalth",
      "impact": 1
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Jugram Haschwalth (enters Active on Front Line). Impact 1: deals 1 Life damage when winning a blocked clash. On Play: Gain +1000 bp this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE01BT/BLC-1-021": {
    "id": "UE01BT/BLC-1-021",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Yhwach",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE01BT/BLC-1-022": {
    "id": "UE01BT/BLC-1-022",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Yhwach",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Yellow",
    "genEnergy": 2,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {},
    "trigger": "Color",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Yellow Color Trigger: rest & freeze 1 enemy Front Line unit."
  },
  "UE01BT/BLC-1-024": {
    "id": "UE01BT/BLC-1-024",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Yhwach",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 6,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Stern Ritters"
    ],
    "keywords": {
      "raidTarget": "Yhwach",
      "bpBonusOnTurn": 1000
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Yhwach (enters Active on Front Line). +1000 BP during your turn. On Play: Gain +1000 bp this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE01BT/BLC-1-029": {
    "id": "UE01BT/BLC-1-029",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Quincy Voll Stern Dich",
    "rarity": "U",
    "type": "Event",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Yellow",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE01BT/BLC-1-033": {
    "id": "UE01BT/BLC-1-033",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Medalize",
    "rarity": "R",
    "type": "Event",
    "color": "Yellow",
    "reqEnergy": 5,
    "apCost": 1,
    "bp": 0,
    "genColor": "Yellow",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE01BT/BLC-1-035": {
    "id": "UE01BT/BLC-1-035",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Orihime Inoue",
    "rarity": "U",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Purple",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE01BT/BLC-1-039": {
    "id": "UE01BT/BLC-1-039",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Ichigo Kurosaki",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE01BT/BLC-1-041": {
    "id": "UE01BT/BLC-1-041",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Ichigo Kurosaki",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 5,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Ichigo Kurosaki"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_debuff_enemy",
            "amount": 500,
            "lineFilter": "front"
          },
          {
            "op": "play_from_sideline",
            "maxEnergy": 2
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Ichigo Kurosaki (enters Active on Front Line). On Play: Enemy front line unit -500 bp this turn; deploy a ≤2e unit from sideline.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE01BT/BLC-1-045": {
    "id": "UE01BT/BLC-1-045",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Renji Abarai",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Thirteen Court Guard Squads"
    ],
    "keywords": {},
    "trigger": "Active",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE01BT/BLC-1-047": {
    "id": "UE01BT/BLC-1-047",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Renji Abarai",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Thirteen Court Guard Squads"
    ],
    "keywords": {
      "raidTarget": "Renji Abarai"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "grant_damage2"
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true,
        "apCost": 1
      },
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_debuff_enemy",
            "amount": 3000,
            "lineFilter": "front"
          },
          {
            "op": "play_from_sideline",
            "maxEnergy": 2
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Renji Abarai (enters Active on Front Line). Main Action (Pay 1 AP, 1/turn): Gain damage 2 this turn. On Play: Enemy front line unit -3000 bp this turn; deploy a ≤2e unit from sideline.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE01BT/BLC-1-048": {
    "id": "UE01BT/BLC-1-048",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Byakuya Kuchiki",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Thirteen Court Guard Squads"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE01BT/BLC-1-049": {
    "id": "UE01BT/BLC-1-049",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Byakuya Kuchiki",
    "rarity": "U",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Purple",
    "genEnergy": 2,
    "traits": [
      "Thirteen Court Guard Squads"
    ],
    "keywords": {},
    "trigger": "Color",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_debuff_enemy",
            "amount": 500,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Enemy front line unit -500 bp this turn.",
    "triggerSummary": "Purple Color Trigger: deploy a ≤2E 1AP Purple unit from Sideline Active."
  },
  "UE01BT/BLC-1-050": {
    "id": "UE01BT/BLC-1-050",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Byakuya Kuchiki",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 5,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Thirteen Court Guard Squads"
    ],
    "keywords": {
      "raidTarget": "Byakuya Kuchiki"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "play_from_sideline",
            "maxEnergy": 2
          }
        ],
        "label": "When Played"
      },
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "grant_impact",
            "amount": 1
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true
      },
      {
        "timing": "when_attacking",
        "ops": [
          {
            "op": "bp_debuff_enemy",
            "amount": 1000,
            "lineFilter": "front"
          }
        ],
        "label": "When Attacking"
      }
    ],
    "summary": "Raid onto Byakuya Kuchiki (enters Active on Front Line). On Play: Deploy a ≤2e unit from sideline. Main Action (1/turn): Gain impact 1 this turn. On Attack: Enemy front line unit -1000 bp this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE01BT/BLC-1-052": {
    "id": "UE01BT/BLC-1-052",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Rukia Kuchiki",
    "rarity": "R",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Thirteen Court Guard Squads"
    ],
    "keywords": {},
    "trigger": "Draw",
    "abilities": [
      {
        "timing": "when_attacking",
        "ops": [
          {
            "op": "loot",
            "amount": 1,
            "count": 1
          }
        ],
        "label": "When Attacking"
      }
    ],
    "summary": "On Attack: Draw 1, discard 1.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE01BT/BLC-1-053": {
    "id": "UE01BT/BLC-1-053",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Rukia Kuchiki",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Thirteen Court Guard Squads"
    ],
    "keywords": {
      "raidTarget": "Rukia Kuchiki"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "When Played"
      },
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "bp_buff_ally",
            "amount": 500
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true
      }
    ],
    "summary": "Raid onto Rukia Kuchiki (enters Active on Front Line). On Play: Gain +1000 bp this turn. Main Action (1/turn): Give an ally +500 bp this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE01BT/BLC-1-061": {
    "id": "UE01BT/BLC-1-061",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "The Royal Palace",
    "rarity": "U",
    "type": "Site",
    "color": "Purple",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 0,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "activeEntry": true
    },
    "trigger": "Get",
    "abilities": [],
    "summary": "Enters the field Active.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE01BT/BLC-1-064": {
    "id": "UE01BT/BLC-1-064",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Getsugatensho",
    "rarity": "R",
    "type": "Event",
    "color": "Purple",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 0,
    "genColor": "Purple",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE01BT/BLC-1-066": {
    "id": "UE01BT/BLC-1-066",
    "ip": "BLC",
    "set": "UE01BT",
    "name": "Bankai",
    "rarity": "U",
    "type": "Event",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Purple",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE01ST/BLC-1-101": {
    "id": "UE01ST/BLC-1-101",
    "ip": "BLC",
    "set": "UE01ST",
    "name": "Orihime Inoue",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "doubleBlock": true
    },
    "trigger": "Active",
    "abilities": [],
    "summary": "Double Block: readies once after its first block each turn.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE02BT/HTR-1-034": {
    "id": "UE02BT/HTR-1-034",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Uvogin",
    "rarity": "R",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 3500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Phantom Troupe"
    ],
    "keywords": {
      "damage": 2,
      "bpBonusOnTurn": 1500
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Damage 2: deals 2 Life damage when unblocked. +1500 BP during your turn.",
    "triggerSummary": "No Life Trigger."
  },
  "UE02BT/HTR-1-035": {
    "id": "UE02BT/HTR-1-035",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Chrollo",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Phantom Troupe"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE02BT/HTR-1-037": {
    "id": "UE02BT/HTR-1-037",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Chrollo",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Phantom Troupe"
    ],
    "keywords": {
      "raidTarget": "Chrollo",
      "impact": 1
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Chrollo (enters Active on Front Line). Impact 1: deals 1 Life damage when winning a blocked clash. On Play: Gain +1000 bp this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE02BT/HTR-1-043": {
    "id": "UE02BT/HTR-1-043",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Hisoka",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 6,
    "apCost": 2,
    "bp": 4500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Phantom Troupe"
    ],
    "keywords": {
      "impact": 1
    },
    "trigger": "Draw",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE02BT/HTR-1-044": {
    "id": "UE02BT/HTR-1-044",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Phinks",
    "rarity": "U",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Phantom Troupe"
    ],
    "keywords": {},
    "trigger": "Active",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "loot",
            "amount": 1,
            "count": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Draw 1, discard 1.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE02BT/HTR-1-048": {
    "id": "UE02BT/HTR-1-048",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Machi",
    "rarity": "U",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Purple",
    "genEnergy": 2,
    "traits": [
      "Phantom Troupe"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE02BT/HTR-1-049": {
    "id": "UE02BT/HTR-1-049",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Illumi",
    "rarity": "R",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Purple",
    "genEnergy": 2,
    "traits": [
      "Zoldyck Family"
    ],
    "keywords": {},
    "trigger": "Color",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "draw",
            "amount": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Draw 1.",
    "triggerSummary": "Purple Color Trigger: deploy a ≤2E 1AP Purple unit from Sideline Active."
  },
  "UE02BT/HTR-1-050": {
    "id": "UE02BT/HTR-1-050",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Illumi",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 5,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Zoldyck Family"
    ],
    "keywords": {
      "raidTarget": "Illumi",
      "damage": 2
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "draw",
            "amount": 2
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Illumi (enters Active on Front Line). Damage 2: deals 2 Life damage when unblocked. On Play: Draw 2.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE02BT/HTR-1-056": {
    "id": "UE02BT/HTR-1-056",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Silva",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 5,
    "apCost": 2,
    "bp": 4000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Zoldyck Family"
    ],
    "keywords": {
      "impact": 1,
      "cannotBlock": true
    },
    "trigger": "Get",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "grant_snipe"
          }
        ],
        "label": "Activate Main"
      }
    ],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Main Action: Gain snipe this turn.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE02BT/HTR-1-059": {
    "id": "UE02BT/HTR-1-059",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Mike",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Zoldyck Family"
    ],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "No Life Trigger."
  },
  "UE02BT/HTR-1-061": {
    "id": "UE02BT/HTR-1-061",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Testing Gate",
    "rarity": "U",
    "type": "Site",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "loot",
            "amount": 1,
            "count": 1
          }
        ],
        "label": "Activate Main",
        "restSelfCost": true
      }
    ],
    "summary": "Main Action (Rest self): Draw 1, discard 1.",
    "triggerSummary": "No Life Trigger."
  },
  "UE02BT/HTR-1-062": {
    "id": "UE02BT/HTR-1-062",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Underworld Resident",
    "rarity": "U",
    "type": "Event",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Purple",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE02BT/HTR-1-065": {
    "id": "UE02BT/HTR-1-065",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Skill Hunter: Bandit's Secret",
    "rarity": "R",
    "type": "Event",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Purple",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "bp_debuff_enemy",
            "amount": 3000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Enemy front line unit -3000 bp this turn.",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character."
  },
  "UE02BT/HTR-1-071": {
    "id": "UE02BT/HTR-1-071",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Kurapika",
    "rarity": "C",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE02BT/HTR-1-074": {
    "id": "UE02BT/HTR-1-074",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Kurapika",
    "rarity": "SR",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 7,
    "apCost": 1,
    "bp": 5000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Kurapika",
      "impact": 1,
      "cannotBlock": true
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Kurapika (enters Active on Front Line). Impact 1: deals 1 Life damage when winning a blocked clash. On Play: Gain +1000 bp this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE02BT/HTR-1-075": {
    "id": "UE02BT/HTR-1-075",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Gon Freecss",
    "rarity": "C",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE02BT/HTR-1-077": {
    "id": "UE02BT/HTR-1-077",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Gon Freecss",
    "rarity": "R",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 3,
    "apCost": 2,
    "bp": 3000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Color",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 3500,
            "lineFilter": "front"
          }
        ],
        "label": "When Played",
        "requireFrontLine": true
      }
    ],
    "summary": "On Play (Front Line): Sideline enemy front line unit (≤3500 bp).",
    "triggerSummary": "Green Color Trigger: deploy a ≤2E 1AP Green unit from hand Active."
  },
  "UE02BT/HTR-1-078": {
    "id": "UE02BT/HTR-1-078",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Gon Freecss",
    "rarity": "SR",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Gon Freecss"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Gon Freecss (enters Active on Front Line). On Play: Gain +1000 bp this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE02BT/HTR-1-080": {
    "id": "UE02BT/HTR-1-080",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Johness",
    "rarity": "U",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 2500,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "impact": 1
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash.",
    "triggerSummary": "No Life Trigger."
  },
  "UE02BT/HTR-1-086": {
    "id": "UE02BT/HTR-1-086",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Basho",
    "rarity": "C",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Green",
    "genEnergy": 2,
    "traits": [],
    "keywords": {
      "step": true
    },
    "trigger": "Active",
    "abilities": [],
    "summary": "Step: may retreat from Front Line to Energy Line in Movement Phase.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE02BT/HTR-1-088": {
    "id": "UE02BT/HTR-1-088",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Pokkle",
    "rarity": "C",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "No Life Trigger."
  },
  "UE02BT/HTR-1-090": {
    "id": "UE02BT/HTR-1-090",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Leorio",
    "rarity": "U",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Green",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE02BT/HTR-1-097": {
    "id": "UE02BT/HTR-1-097",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Fishing Rod",
    "rarity": "R",
    "type": "Event",
    "color": "Green",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Green",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE02BT/HTR-1-099": {
    "id": "UE02BT/HTR-1-099",
    "ip": "HTR",
    "set": "UE02BT",
    "name": "Hunter License",
    "rarity": "U",
    "type": "Event",
    "color": "Green",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Green",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE02ST/HTR-1-090": {
    "id": "UE02ST/HTR-1-090",
    "ip": "HTR",
    "set": "UE02ST",
    "name": "Leorio",
    "rarity": "U",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Green",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE02ST/HTR-1-102": {
    "id": "UE02ST/HTR-1-102",
    "ip": "HTR",
    "set": "UE02ST",
    "name": "Gon Freecss",
    "rarity": "SR",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 5,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Gon Freecss",
      "impact": 1
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Gon Freecss (enters Active on Front Line). Impact 1: deals 1 Life damage when winning a blocked clash. On Play: Gain +1000 bp this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE02ST/HTR-1-106": {
    "id": "UE02ST/HTR-1-106",
    "ip": "HTR",
    "set": "UE02ST",
    "name": "Killua Zoldyck",
    "rarity": "SR",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 5,
    "apCost": 2,
    "bp": 4000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "Zoldyck Family"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 3500,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Sideline enemy front line unit (≤3500 bp).",
    "triggerSummary": "No Life Trigger."
  },
  "UE03BT/JJK-1-002": {
    "id": "UE03BT/JJK-1-002",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Yuji Itadori",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "Draw",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE03BT/JJK-1-003": {
    "id": "UE03BT/JJK-1-003",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Toge Inumaki",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE03BT/JJK-1-005": {
    "id": "UE03BT/JJK-1-005",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Toge Inumaki",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "Draw",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE03BT/JJK-1-006": {
    "id": "UE03BT/JJK-1-006",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Nobara Kugisaki",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE03BT/JJK-1-008": {
    "id": "UE03BT/JJK-1-008",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Nobara Kugisaki",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Nobara Kugisaki"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "grant_damage2"
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true,
        "apCost": 1
      },
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "freeze_enemy",
            "maxBp": 99999,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Nobara Kugisaki (enters Active on Front Line). Main Action (Pay 1 AP, 1/turn): Gain damage 2 this turn. On Play: Rest and freeze an enemy front line unit.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE03BT/JJK-1-012": {
    "id": "UE03BT/JJK-1-012",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Satoru Gojo",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 6,
    "apCost": 2,
    "bp": 5000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "impact": 1
    },
    "trigger": "Get",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "draw",
            "amount": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. On Play: Draw 1.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE03BT/JJK-1-013": {
    "id": "UE03BT/JJK-1-013",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Maki Zen'in",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Active",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE03BT/JJK-1-016": {
    "id": "UE03BT/JJK-1-016",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Panda",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Yellow",
    "genEnergy": 2,
    "traits": [],
    "keywords": {
      "step": true
    },
    "trigger": "Active",
    "abilities": [],
    "summary": "Step: may retreat from Front Line to Energy Line in Movement Phase.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE03BT/JJK-1-019": {
    "id": "UE03BT/JJK-1-019",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Megumi Fushiguro",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE03BT/JJK-1-021": {
    "id": "UE03BT/JJK-1-021",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Megumi Fushiguro",
    "rarity": "R",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 2,
    "bp": 3000,
    "genColor": "Yellow",
    "genEnergy": 2,
    "traits": [],
    "keywords": {
      "activeEntry": true
    },
    "trigger": "Color",
    "abilities": [],
    "summary": "Enters the field Active.",
    "triggerSummary": "Yellow Color Trigger: rest & freeze 1 enemy Front Line unit."
  },
  "UE03BT/JJK-1-022": {
    "id": "UE03BT/JJK-1-022",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Megumi Fushiguro",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Megumi Fushiguro"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "look_top_add",
            "count": 5
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Megumi Fushiguro (enters Active on Front Line). On Play: Peek top 5 cards and take 1.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE03BT/JJK-1-029": {
    "id": "UE03BT/JJK-1-029",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Hollow Purple",
    "rarity": "R",
    "type": "Event",
    "color": "Yellow",
    "reqEnergy": 5,
    "apCost": 2,
    "bp": 0,
    "genColor": "Yellow",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "draw",
            "amount": 1
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Draw 1.",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character."
  },
  "UE03BT/JJK-1-034": {
    "id": "UE03BT/JJK-1-034",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Domain Expansion",
    "rarity": "U",
    "type": "Event",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Yellow",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE03BT/JJK-1-037": {
    "id": "UE03BT/JJK-1-037",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Yuji Itadori",
    "rarity": "C",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE03BT/JJK-1-039": {
    "id": "UE03BT/JJK-1-039",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Yuji Itadori",
    "rarity": "R",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 3,
    "apCost": 2,
    "bp": 3000,
    "genColor": "Blue",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "Color",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Blue Color Trigger: bounce enemy Front Line unit (≤3500 BP) to hand."
  },
  "UE03BT/JJK-1-040": {
    "id": "UE03BT/JJK-1-040",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Yuji Itadori",
    "rarity": "SR",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Yuji Itadori"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bounce_enemy",
            "maxBp": 4000,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Yuji Itadori (enters Active on Front Line). On Play: Return enemy front line unit (≤4000 bp) to hand.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE03BT/JJK-1-042": {
    "id": "UE03BT/JJK-1-042",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Takuma Ino",
    "rarity": "C",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Draw",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE03BT/JJK-1-044": {
    "id": "UE03BT/JJK-1-044",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Nobara Kugisaki",
    "rarity": "U",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Blue",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE03BT/JJK-1-047": {
    "id": "UE03BT/JJK-1-047",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Sukuna",
    "rarity": "R",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 5,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Yuji Itadori"
    },
    "trigger": "Get",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "look_top_add",
            "count": 5
          },
          {
            "op": "freeze_enemy",
            "maxBp": 99999,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Yuji Itadori (enters Active on Front Line). On Play: Peek top 5 cards and take 1; rest and freeze an enemy front line unit.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE03BT/JJK-1-051": {
    "id": "UE03BT/JJK-1-051",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Kento Nanami",
    "rarity": "C",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE03BT/JJK-1-054": {
    "id": "UE03BT/JJK-1-054",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Kento Nanami",
    "rarity": "SR",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Kento Nanami"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_sidelined",
        "ops": [
          {
            "op": "rest_enemy",
            "maxBp": 99999,
            "lineFilter": "front"
          }
        ],
        "label": "When Sidelined"
      }
    ],
    "summary": "Raid onto Kento Nanami (enters Active on Front Line). On Sideline: Rest enemy front line unit (≤99999 bp).",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE03BT/JJK-1-055": {
    "id": "UE03BT/JJK-1-055",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Panda",
    "rarity": "U",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 2500,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "No Life Trigger."
  },
  "UE03BT/JJK-1-061": {
    "id": "UE03BT/JJK-1-061",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Malevolent Shrine",
    "rarity": "U",
    "type": "Site",
    "color": "Blue",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 0,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "damage": 2,
      "snipe": true,
      "activeEntry": true,
      "cannotBlock": true
    },
    "trigger": "Get",
    "abilities": [],
    "summary": "Damage 2: deals 2 Life damage when unblocked. Snipe: may attack an enemy Front Line character directly. Enters the field Active.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE03BT/JJK-1-062": {
    "id": "UE03BT/JJK-1-062",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Divergent Fist",
    "rarity": "R",
    "type": "Event",
    "color": "Blue",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 0,
    "genColor": "Blue",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE03BT/JJK-1-067": {
    "id": "UE03BT/JJK-1-067",
    "ip": "JJK",
    "set": "UE03BT",
    "name": "Domain Expansion",
    "rarity": "U",
    "type": "Event",
    "color": "Blue",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Blue",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE03ST/JJK-1-105": {
    "id": "UE03ST/JJK-1-105",
    "ip": "JJK",
    "set": "UE03ST",
    "name": "Sukuna",
    "rarity": "SR",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Yuji Itadori",
      "bpBonusOnTurn": 1000
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "loot",
            "amount": 2,
            "count": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Yuji Itadori (enters Active on Front Line). +1000 BP during your turn. On Play: Draw 2, discard 1.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE03ST/JJK-1-108": {
    "id": "UE03ST/JJK-1-108",
    "ip": "JJK",
    "set": "UE03ST",
    "name": "Tokyo Jujutsu High School",
    "rarity": "U",
    "type": "Site",
    "color": "Blue",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "activeEntry": true
    },
    "trigger": "Get",
    "abilities": [],
    "summary": "Enters the field Active.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE04BT/CGH-1-002": {
    "id": "UE04BT/CGH-1-002",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Kallen Kozuki",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Order of the Black Knights"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE04BT/CGH-1-003": {
    "id": "UE04BT/CGH-1-003",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Kallen Kozuki",
    "rarity": "R",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Order of the Black Knights"
    ],
    "keywords": {
      "bpBonusOnTurn": 1000
    },
    "trigger": "Color",
    "abilities": [],
    "summary": "+1000 BP during your turn.",
    "triggerSummary": "Purple Color Trigger: deploy a ≤2E 1AP Purple unit from Sideline Active."
  },
  "UE04BT/CGH-1-004": {
    "id": "UE04BT/CGH-1-004",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Kallen Kozuki",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Order of the Black Knights"
    ],
    "keywords": {},
    "trigger": "Draw",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "look_top_add",
            "count": 5
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Peek top 5 cards and take 1.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE04BT/CGH-1-006": {
    "id": "UE04BT/CGH-1-006",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "C.C.",
    "rarity": "U",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Order of the Black Knights"
    ],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "None",
    "abilities": [
      {
        "timing": "when_sidelined",
        "ops": [
          {
            "op": "draw",
            "amount": 1
          }
        ],
        "label": "When Sidelined"
      }
    ],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking. On Sideline: Draw 1.",
    "triggerSummary": "No Life Trigger."
  },
  "UE04BT/CGH-1-008": {
    "id": "UE04BT/CGH-1-008",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Kaguya Sumeragi",
    "rarity": "U",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Purple",
    "genEnergy": 2,
    "traits": [
      "Order of the Black Knights"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE04BT/CGH-1-010": {
    "id": "UE04BT/CGH-1-010",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Shinichiro Tamaki",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Purple",
    "genEnergy": 2,
    "traits": [
      "Order of the Black Knights"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE04BT/CGH-1-011": {
    "id": "UE04BT/CGH-1-011",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Diethard Ried",
    "rarity": "U",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Order of the Black Knights"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE04BT/CGH-1-016": {
    "id": "UE04BT/CGH-1-016",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Lelouch Lamperouge",
    "rarity": "R",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 2500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Order of the Black Knights"
    ],
    "keywords": {},
    "trigger": "Draw",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_debuff_enemy",
            "amount": 1000,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Enemy front line unit -1000 bp this turn.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE04BT/CGH-1-017": {
    "id": "UE04BT/CGH-1-017",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Lelouch Lamperouge",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 4,
    "apCost": 2,
    "bp": 3500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Order of the Black Knights"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [
      {
        "timing": "when_sidelined",
        "ops": [
          {
            "op": "draw",
            "amount": 2
          }
        ],
        "label": "When Sidelined"
      }
    ],
    "summary": "On Sideline: Draw 2.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE04BT/CGH-1-022": {
    "id": "UE04BT/CGH-1-022",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Gawain",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Order of the Black Knights／KMF"
    ],
    "keywords": {
      "raidTarget": "Lelouch Lamperouge"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Lelouch Lamperouge (enters Active on Front Line). On Play: Gain +1000 bp this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE04BT/CGH-1-029": {
    "id": "UE04BT/CGH-1-029",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "United States of Japan",
    "rarity": "U",
    "type": "Event",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Purple",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE04BT/CGH-1-030": {
    "id": "UE04BT/CGH-1-030",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Power of Absolute Obedience",
    "rarity": "R",
    "type": "Event",
    "color": "Purple",
    "reqEnergy": 4,
    "apCost": 2,
    "bp": 0,
    "genColor": "Purple",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 1
          },
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 1 ap; sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE04BT/CGH-1-034": {
    "id": "UE04BT/CGH-1-034",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Suzaku Kururugi",
    "rarity": "C",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "Holy Britannian Empire"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE04BT/CGH-1-035": {
    "id": "UE04BT/CGH-1-035",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Suzaku Kururugi",
    "rarity": "R",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Green",
    "genEnergy": 2,
    "traits": [
      "Holy Britannian Empire"
    ],
    "keywords": {},
    "trigger": "Color",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "draw",
            "amount": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Draw 1.",
    "triggerSummary": "Green Color Trigger: deploy a ≤2E 1AP Green unit from hand Active."
  },
  "UE04BT/CGH-1-036": {
    "id": "UE04BT/CGH-1-036",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Suzaku Kururugi",
    "rarity": "SR",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 3500,
    "genColor": "Green",
    "genEnergy": 2,
    "traits": [
      "Holy Britannian Empire"
    ],
    "keywords": {
      "step": true
    },
    "trigger": "Active",
    "abilities": [],
    "summary": "Step: may retreat from Front Line to Energy Line in Movement Phase.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE04BT/CGH-1-040": {
    "id": "UE04BT/CGH-1-040",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Charles zi Britannia",
    "rarity": "SR",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 3,
    "apCost": 2,
    "bp": 3000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "Holy Britannian Empire"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "mill_self",
            "count": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Mill top 1 card(s).",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE04BT/CGH-1-043": {
    "id": "UE04BT/CGH-1-043",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "V.V.",
    "rarity": "U",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Green",
    "genEnergy": 2,
    "traits": [
      "Holy Britannian Empire"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE04BT/CGH-1-044": {
    "id": "UE04BT/CGH-1-044",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Britannian Soldiers",
    "rarity": "C",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "Holy Britannian Empire"
    ],
    "keywords": {},
    "trigger": "Draw",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE04BT/CGH-1-047": {
    "id": "UE04BT/CGH-1-047",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Euphemia li Britannia",
    "rarity": "SR",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 4,
    "apCost": 2,
    "bp": 2000,
    "genColor": "Green",
    "genEnergy": 2,
    "traits": [
      "Holy Britannian Empire"
    ],
    "keywords": {
      "step": true
    },
    "trigger": "Draw",
    "abilities": [],
    "summary": "Step: may retreat from Front Line to Energy Line in Movement Phase.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE04BT/CGH-1-050": {
    "id": "UE04BT/CGH-1-050",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Kewell",
    "rarity": "C",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "Holy Britannian Empire／Pureblood Faction"
    ],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "No Life Trigger."
  },
  "UE04BT/CGH-1-052": {
    "id": "UE04BT/CGH-1-052",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Jeremiah Gottwald",
    "rarity": "R",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Green",
    "genEnergy": 2,
    "traits": [
      "Holy Britannian Empire／Pureblood Faction"
    ],
    "keywords": {
      "step": true,
      "doubleBlock": true
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Step: may retreat from Front Line to Energy Line in Movement Phase. Double Block: readies once after its first block each turn.",
    "triggerSummary": "No Life Trigger."
  },
  "UE04BT/CGH-1-060": {
    "id": "UE04BT/CGH-1-060",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Lancelot Air Cavalry",
    "rarity": "SR",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 8,
    "apCost": 1,
    "bp": 5000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "Holy Britannian Empire／KMF"
    ],
    "keywords": {
      "raidTarget": "Suzaku Kururugi",
      "impact": 1,
      "damage": 2
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Suzaku Kururugi (enters Active on Front Line). Impact 1: deals 1 Life damage when winning a blocked clash. Damage 2: deals 2 Life damage when unblocked. On Play: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE04BT/CGH-1-061": {
    "id": "UE04BT/CGH-1-061",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Special Corps Head Trailer",
    "rarity": "U",
    "type": "Site",
    "color": "Green",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "gain_energy_temp",
            "amount": 1,
            "sidelineSelfEndMain": false
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true
      }
    ],
    "summary": "Main Action (1/turn): +1 energy generation this turn.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE04BT/CGH-1-062": {
    "id": "UE04BT/CGH-1-062",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Live!",
    "rarity": "U",
    "type": "Event",
    "color": "Green",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Green",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE04BT/CGH-1-063": {
    "id": "UE04BT/CGH-1-063",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "V.A.R.I.S.",
    "rarity": "R",
    "type": "Event",
    "color": "Green",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 0,
    "genColor": "Green",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE04BT/CGH-1-104": {
    "id": "UE04BT/CGH-1-104",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Shinichiro Tamaki",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Order of the Black Knights"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE04BT/CGH-1-107": {
    "id": "UE04BT/CGH-1-107",
    "ip": "CGH",
    "set": "UE04BT",
    "name": "Guren Mk-II",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 5,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Order of the Black Knights／KMF"
    ],
    "keywords": {
      "raidTarget": "Kallen Kozuki"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 3000,
            "lineFilter": "front"
          },
          {
            "op": "grant_impact",
            "amount": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Kallen Kozuki (enters Active on Front Line). On Play: Sideline enemy front line unit (≤3000 bp); gain impact 1 this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE05BT/KMY-1-005": {
    "id": "UE05BT/KMY-1-005",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Tanjiro Kamado",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE05BT/KMY-1-007": {
    "id": "UE05BT/KMY-1-007",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Tanjiro Kamado",
    "rarity": "R",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 2,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Color",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 3000,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Sideline enemy front line unit (≤3000 bp).",
    "triggerSummary": "Yellow Color Trigger: rest & freeze 1 enemy Front Line unit."
  },
  "UE05BT/KMY-1-008": {
    "id": "UE05BT/KMY-1-008",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Tanjiro Kamado",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Tanjiro Kamado",
      "impact": 1
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "play_from_sideline",
            "maxEnergy": 2
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Tanjiro Kamado (enters Active on Front Line). Impact 1: deals 1 Life damage when winning a blocked clash. On Play: Deploy a ≤2e unit from sideline.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE05BT/KMY-1-009": {
    "id": "UE05BT/KMY-1-009",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Nezuko Kamado",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "bpBonusOnTurn": 1000
    },
    "trigger": "None",
    "abilities": [],
    "summary": "+1000 BP during your turn.",
    "triggerSummary": "No Life Trigger."
  },
  "UE05BT/KMY-1-011": {
    "id": "UE05BT/KMY-1-011",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Nezuko Kamado",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Nezuko Kamado",
      "bpBonusOnTurn": 500
    },
    "trigger": "Raid",
    "abilities": [],
    "summary": "Raid onto Nezuko Kamado (enters Active on Front Line). +500 BP during your turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE05BT/KMY-1-012": {
    "id": "UE05BT/KMY-1-012",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Genya Shinazugawa",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "No Life Trigger."
  },
  "UE05BT/KMY-1-015": {
    "id": "UE05BT/KMY-1-015",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Inosuke Hashibira",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 2500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "impact": 1
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash.",
    "triggerSummary": "No Life Trigger."
  },
  "UE05BT/KMY-1-018": {
    "id": "UE05BT/KMY-1-018",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Tengen Uzui",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Yellow",
    "genEnergy": 2,
    "traits": [
      "Hashira"
    ],
    "keywords": {
      "step": true
    },
    "trigger": "Draw",
    "abilities": [],
    "summary": "Step: may retreat from Front Line to Energy Line in Movement Phase.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE05BT/KMY-1-019": {
    "id": "UE05BT/KMY-1-019",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Mitsuri Kanroji",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 2,
    "traits": [
      "Hashira"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE05BT/KMY-1-024": {
    "id": "UE05BT/KMY-1-024",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Muichiro Tokito",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 5,
    "apCost": 2,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Hashira"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "freeze_enemy",
            "maxBp": 99999,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      },
      {
        "timing": "when_sidelined",
        "ops": [
          {
            "op": "rest_enemy",
            "maxBp": 99999,
            "lineFilter": "front"
          }
        ],
        "label": "When Sidelined"
      }
    ],
    "summary": "On Play: Rest and freeze an enemy front line unit. On Sideline: Rest enemy front line unit (≤99999 bp).",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE05BT/KMY-1-029": {
    "id": "UE05BT/KMY-1-029",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Total Concentration Breathing",
    "rarity": "U",
    "type": "Event",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Yellow",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE05BT/KMY-1-031": {
    "id": "UE05BT/KMY-1-031",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Hashira Trial",
    "rarity": "U",
    "type": "Event",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 0,
    "genColor": "Yellow",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE05BT/KMY-1-035": {
    "id": "UE05BT/KMY-1-035",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Muzan Kibutsuji",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 5000,
    "genColor": "Purple",
    "genEnergy": 2,
    "traits": [],
    "keywords": {
      "impact": 2,
      "damage": 2
    },
    "trigger": "Get",
    "abilities": [],
    "summary": "Impact 2: deals 2 Life damage when winning a blocked clash. Damage 2: deals 2 Life damage when unblocked.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE05BT/KMY-1-039": {
    "id": "UE05BT/KMY-1-039",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Kyogai",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Purple",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE05BT/KMY-1-040": {
    "id": "UE05BT/KMY-1-040",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Susamaru",
    "rarity": "U",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "No Life Trigger."
  },
  "UE05BT/KMY-1-042": {
    "id": "UE05BT/KMY-1-042",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Nakime",
    "rarity": "U",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Purple",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE05BT/KMY-1-049": {
    "id": "UE05BT/KMY-1-049",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Lower Six",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Lower Rank Demon"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [
      {
        "timing": "when_sidelined",
        "ops": [
          {
            "op": "loot",
            "amount": 1,
            "count": 1
          }
        ],
        "label": "When Sidelined"
      }
    ],
    "summary": "On Sideline: Draw 1, discard 1.",
    "triggerSummary": "No Life Trigger."
  },
  "UE05BT/KMY-1-050": {
    "id": "UE05BT/KMY-1-050",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Rui",
    "rarity": "R",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 2500,
    "genColor": "Purple",
    "genEnergy": 2,
    "traits": [
      "Lower Rank Demon"
    ],
    "keywords": {},
    "trigger": "Active",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_debuff_enemy",
            "amount": 1500,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Enemy front line unit -1500 bp this turn.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE05BT/KMY-1-052": {
    "id": "UE05BT/KMY-1-052",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Akaza",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 6,
    "apCost": 2,
    "bp": 4000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Upper Rank Demon"
    ],
    "keywords": {
      "activeEntry": true
    },
    "trigger": "Get",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "grant_snipe"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Enters the field Active. On Play: Gain snipe this turn.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE05BT/KMY-1-053": {
    "id": "UE05BT/KMY-1-053",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Gyutaro",
    "rarity": "C",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Upper Rank Demon"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "draw",
            "amount": 1
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true,
        "apCost": 1
      }
    ],
    "summary": "Main Action (Pay 1 AP, 1/turn): Draw 1.",
    "triggerSummary": "No Life Trigger."
  },
  "UE05BT/KMY-1-056": {
    "id": "UE05BT/KMY-1-056",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Gyutaro",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 4,
    "apCost": 2,
    "bp": 4000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Upper Rank Demon"
    ],
    "keywords": {},
    "trigger": "Color",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 3000,
            "lineFilter": "front"
          }
        ],
        "label": "When Played",
        "requireFrontLine": true
      },
      {
        "timing": "when_sidelined",
        "ops": [
          {
            "op": "look_top_add",
            "count": 3
          }
        ],
        "label": "When Sidelined",
        "discardCost": 1
      }
    ],
    "summary": "On Play (Front Line): Sideline enemy front line unit (≤3000 bp). On Sideline (Discard 1): Peek top 3 cards and take 1.",
    "triggerSummary": "Purple Color Trigger: deploy a ≤2E 1AP Purple unit from Sideline Active."
  },
  "UE05BT/KMY-1-057": {
    "id": "UE05BT/KMY-1-057",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Daki",
    "rarity": "U",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Upper Rank Demon"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [
      {
        "timing": "when_sidelined",
        "ops": [
          {
            "op": "look_top_add",
            "count": 6
          }
        ],
        "label": "When Sidelined",
        "discardCost": 1
      }
    ],
    "summary": "On Sideline (Discard 1): Peek top 6 cards and take 1.",
    "triggerSummary": "No Life Trigger."
  },
  "UE05BT/KMY-1-059": {
    "id": "UE05BT/KMY-1-059",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Daki",
    "rarity": "SR",
    "type": "Character",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3500,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [
      "Upper Rank Demon"
    ],
    "keywords": {
      "raidTarget": "Daki",
      "bpBonusOnTurn": 500
    },
    "trigger": "Raid",
    "abilities": [],
    "summary": "Raid onto Daki (enters Active on Front Line). +500 BP during your turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE05BT/KMY-1-061": {
    "id": "UE05BT/KMY-1-061",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Kyogoku House",
    "rarity": "U",
    "type": "Site",
    "color": "Purple",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 0,
    "genColor": "Purple",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE05BT/KMY-1-063": {
    "id": "UE05BT/KMY-1-063",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Lower Your Heads and Crouch Down. Prostrate Yourselves.",
    "rarity": "R",
    "type": "Event",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Purple",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          },
          {
            "op": "draw",
            "amount": 1
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp); draw 1.",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE05BT/KMY-1-067": {
    "id": "UE05BT/KMY-1-067",
    "ip": "KMY",
    "set": "UE05BT",
    "name": "Muzan's Blood",
    "rarity": "U",
    "type": "Event",
    "color": "Purple",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Purple",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE05ST/KMY-1-015": {
    "id": "UE05ST/KMY-1-015",
    "ip": "KMY",
    "set": "UE05ST",
    "name": "Inosuke Hashibira",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 2500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "impact": 1
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash.",
    "triggerSummary": "No Life Trigger."
  },
  "UE05ST/KMY-1-103": {
    "id": "UE05ST/KMY-1-103",
    "ip": "KMY",
    "set": "UE05ST",
    "name": "Tanjiro Kamado",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Tanjiro Kamado"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "burn_life",
            "amount": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Tanjiro Kamado (enters Active on Front Line). On Play: Deal 1 life damage.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE06BT/OPM-1-002": {
    "id": "UE06BT/OPM-1-002",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Bomb",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Active",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "grant_impact",
            "amount": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Gain impact 1 this turn.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE06BT/OPM-1-003": {
    "id": "UE06BT/OPM-1-003",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "King",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 2,
    "traits": [
      "Hero"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE06BT/OPM-1-004": {
    "id": "UE06BT/OPM-1-004",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "King",
    "rarity": "R",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 5000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Hero"
    ],
    "keywords": {},
    "trigger": "Draw",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "freeze_enemy",
            "maxBp": 99999,
            "lineFilter": "front"
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true,
        "restSelfCost": true,
        "requireFrontLine": true
      }
    ],
    "summary": "Main Action (Rest self, 1/turn, Front Line): Rest and freeze an enemy front line unit.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE06BT/OPM-1-005": {
    "id": "UE06BT/OPM-1-005",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Genos",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Hero"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE06BT/OPM-1-007": {
    "id": "UE06BT/OPM-1-007",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Genos",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Yellow",
    "genEnergy": 2,
    "traits": [
      "Hero"
    ],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "Color",
    "abilities": [
      {
        "timing": "when_sidelined",
        "ops": [
          {
            "op": "stand_ally"
          }
        ],
        "label": "When Sidelined"
      }
    ],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking. On Sideline: Ready an ally.",
    "triggerSummary": "Yellow Color Trigger: rest & freeze 1 enemy Front Line unit."
  },
  "UE06BT/OPM-1-012": {
    "id": "UE06BT/OPM-1-012",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Terrible Tornado",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Hero"
    ],
    "keywords": {
      "step": true
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Step: may retreat from Front Line to Energy Line in Movement Phase.",
    "triggerSummary": "No Life Trigger."
  },
  "UE06BT/OPM-1-015": {
    "id": "UE06BT/OPM-1-015",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Terrible Tornado",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Hero"
    ],
    "keywords": {
      "raidTarget": "Terrible Tornado"
    },
    "trigger": "Raid",
    "abilities": [],
    "summary": "Raid onto Terrible Tornado (enters Active on Front Line).",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE06BT/OPM-1-018": {
    "id": "UE06BT/OPM-1-018",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Saitama",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 5,
    "apCost": 2,
    "bp": 10000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Hero"
    ],
    "keywords": {
      "activeEntry": true
    },
    "trigger": "Get",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "grant_impact",
            "amount": 1
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true
      }
    ],
    "summary": "Enters the field Active. Main Action (1/turn): Gain impact 1 this turn.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE06BT/OPM-1-029": {
    "id": "UE06BT/OPM-1-029",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Incineration Cannons",
    "rarity": "R",
    "type": "Event",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 0,
    "genColor": "Yellow",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE06BT/OPM-1-032": {
    "id": "UE06BT/OPM-1-032",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Hero",
    "rarity": "U",
    "type": "Event",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Yellow",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE06BT/OPM-1-068": {
    "id": "UE06BT/OPM-1-068",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Speed-o'-Sound Sonic",
    "rarity": "C",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE06BT/OPM-1-069": {
    "id": "UE06BT/OPM-1-069",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Speed-o'-Sound Sonic",
    "rarity": "U",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Red",
    "genEnergy": 2,
    "traits": [],
    "keywords": {
      "step": true
    },
    "trigger": "None",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true
      }
    ],
    "summary": "Step: may retreat from Front Line to Energy Line in Movement Phase. Main Action (1/turn): Gain +1000 bp this turn.",
    "triggerSummary": "No Life Trigger."
  },
  "UE06BT/OPM-1-070": {
    "id": "UE06BT/OPM-1-070",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Speed-o'-Sound Sonic",
    "rarity": "R",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "bpBonusOnTurn": 1000
    },
    "trigger": "Color",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "draw",
            "amount": 1
          },
          {
            "op": "play_from_sideline",
            "maxEnergy": 2
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "+1000 BP during your turn. On Play: Draw 1; deploy a ≤2e unit from sideline.",
    "triggerSummary": "Red Color Trigger: sideline enemy Front Line unit (≤2500 BP)."
  },
  "UE06BT/OPM-1-071": {
    "id": "UE06BT/OPM-1-071",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Speed-o'-Sound Sonic",
    "rarity": "SR",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Speed-o'-Sound Sonic"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "draw",
            "amount": 1
          },
          {
            "op": "play_from_sideline",
            "maxEnergy": 2
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Speed-o'-Sound Sonic (enters Active on Front Line). On Play: Draw 1; deploy a ≤2e unit from sideline.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE06BT/OPM-1-073": {
    "id": "UE06BT/OPM-1-073",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Garou",
    "rarity": "C",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Active",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE06BT/OPM-1-077": {
    "id": "UE06BT/OPM-1-077",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Garou",
    "rarity": "SR",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 6,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Garou"
    },
    "trigger": "Raid",
    "abilities": [],
    "summary": "Raid onto Garou (enters Active on Front Line).",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE06BT/OPM-1-078": {
    "id": "UE06BT/OPM-1-078",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Deep Sea King",
    "rarity": "C",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 2500,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "Draw",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE06BT/OPM-1-080": {
    "id": "UE06BT/OPM-1-080",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Boros",
    "rarity": "C",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Active",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "loot",
            "amount": 1,
            "count": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Draw 1, discard 1.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE06BT/OPM-1-082": {
    "id": "UE06BT/OPM-1-082",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Boros",
    "rarity": "R",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 6,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [],
    "keywords": {
      "raidTarget": "Boros",
      "impact": 1
    },
    "trigger": "Get",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 3500,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Boros (enters Active on Front Line). Impact 1: deals 1 Life damage when winning a blocked clash. On Play: Sideline enemy front line unit (≤3500 bp).",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE06BT/OPM-1-086": {
    "id": "UE06BT/OPM-1-086",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Tempest Wind",
    "rarity": "U",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Red",
    "genEnergy": 2,
    "traits": [
      "Monster Association"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE06BT/OPM-1-096": {
    "id": "UE06BT/OPM-1-096",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Monster Association",
    "rarity": "U",
    "type": "Site",
    "color": "Red",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Red",
    "genEnergy": 2,
    "traits": [
      "Monster Association"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "mill_self",
            "count": 2
          }
        ],
        "label": "Activate Main",
        "restSelfCost": true
      }
    ],
    "summary": "Main Action (Rest self): Mill top 2 card(s).",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE06BT/OPM-1-097": {
    "id": "UE06BT/OPM-1-097",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Monster Cells",
    "rarity": "U",
    "type": "Event",
    "color": "Red",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Red",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE06BT/OPM-1-099": {
    "id": "UE06BT/OPM-1-099",
    "ip": "OPM",
    "set": "UE06BT",
    "name": "Wind Blade Leg",
    "rarity": "U",
    "type": "Event",
    "color": "Red",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 0,
    "genColor": "Red",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE06ST/OPM-1-101": {
    "id": "UE06ST/OPM-1-101",
    "ip": "OPM",
    "set": "UE06ST",
    "name": "Genos",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Hero"
    ],
    "keywords": {
      "doubleBlock": true
    },
    "trigger": "Draw",
    "abilities": [],
    "summary": "Double Block: readies once after its first block each turn.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE06ST/OPM-1-102": {
    "id": "UE06ST/OPM-1-102",
    "ip": "OPM",
    "set": "UE06ST",
    "name": "Genos",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Hero"
    ],
    "keywords": {
      "raidTarget": "Genos"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "grant_impact",
            "amount": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Genos (enters Active on Front Line). On Play: Gain impact 1 this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE06ST/OPM-1-103": {
    "id": "UE06ST/OPM-1-103",
    "ip": "OPM",
    "set": "UE06ST",
    "name": "Silverfang",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Hero"
    ],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "Active",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE07BT/SAO-1-004": {
    "id": "UE07BT/SAO-1-004",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Eugeo",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [],
    "keywords": {},
    "trigger": "Active",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_buff_ally",
            "amount": 1000
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Give an ally +1000 bp this turn.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE07BT/SAO-1-006": {
    "id": "UE07BT/SAO-1-006",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Ronie Arabel",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE07BT/SAO-1-010": {
    "id": "UE07BT/SAO-1-010",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Alice Synthesis Thirty",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Integrity Knights"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE07BT/SAO-1-011": {
    "id": "UE07BT/SAO-1-011",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Alice Synthesis Thirty",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 2500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Integrity Knights"
    ],
    "keywords": {
      "step": true
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Step: may retreat from Front Line to Energy Line in Movement Phase.",
    "triggerSummary": "No Life Trigger."
  },
  "UE07BT/SAO-1-012": {
    "id": "UE07BT/SAO-1-012",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Alice Synthesis Thirty",
    "rarity": "R",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Yellow",
    "genEnergy": 2,
    "traits": [
      "Integrity Knights"
    ],
    "keywords": {
      "step": true,
      "bpBonusOnTurn": 1000
    },
    "trigger": "Color",
    "abilities": [],
    "summary": "Step: may retreat from Front Line to Energy Line in Movement Phase. +1000 BP during your turn.",
    "triggerSummary": "Yellow Color Trigger: rest & freeze 1 enemy Front Line unit."
  },
  "UE07BT/SAO-1-013": {
    "id": "UE07BT/SAO-1-013",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Alice Synthesis Thirty",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 5,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Integrity Knights"
    ],
    "keywords": {
      "raidTarget": "Alice"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 2000,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Alice (enters Active on Front Line). On Play: Sideline enemy front line unit (≤2000 bp).",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE07BT/SAO-1-018": {
    "id": "UE07BT/SAO-1-018",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Eugeo Synthesis Thirty-Two",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Integrity Knights"
    ],
    "keywords": {
      "raidTarget": "Eugeo",
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "Raid",
    "abilities": [],
    "summary": "Raid onto Eugeo (enters Active on Front Line). Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE07BT/SAO-1-019": {
    "id": "UE07BT/SAO-1-019",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Asuna (Stacia, the Goddess of Creation)",
    "rarity": "C",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Goddess"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE07BT/SAO-1-022": {
    "id": "UE07BT/SAO-1-022",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Asuna (Stacia, the Goddess of Creation)",
    "rarity": "SR",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Goddess"
    ],
    "keywords": {
      "raidTarget": "Asuna (Stacia, the Goddess of Creation)"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "gain_energy_temp",
            "amount": 1,
            "sidelineSelfEndMain": false
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Asuna (Stacia, the Goddess of Creation) (enters Active on Front Line). On Play: +1 energy generation this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE07BT/SAO-1-024": {
    "id": "UE07BT/SAO-1-024",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Sinon (Sun Goddess, Solus)",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Goddess"
    ],
    "keywords": {
      "cannotBlock": true
    },
    "trigger": "None",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "grant_snipe"
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true
      }
    ],
    "summary": "Main Action (1/turn): Gain snipe this turn.",
    "triggerSummary": "No Life Trigger."
  },
  "UE07BT/SAO-1-027": {
    "id": "UE07BT/SAO-1-027",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Leafa (Earth Goddess, Terraria)",
    "rarity": "U",
    "type": "Character",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3500,
    "genColor": "Yellow",
    "genEnergy": 1,
    "traits": [
      "Goddess"
    ],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "Active",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE07BT/SAO-1-030": {
    "id": "UE07BT/SAO-1-030",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "The Osmanthus Blade",
    "rarity": "R",
    "type": "Event",
    "color": "Yellow",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 0,
    "genColor": "Yellow",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE07BT/SAO-1-032": {
    "id": "UE07BT/SAO-1-032",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Homemade Pie",
    "rarity": "U",
    "type": "Event",
    "color": "Yellow",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Yellow",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE07BT/SAO-1-035": {
    "id": "UE07BT/SAO-1-035",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Asuna",
    "rarity": "C",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [
      "Aincrad"
    ],
    "keywords": {},
    "trigger": "Active",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE07BT/SAO-1-037": {
    "id": "UE07BT/SAO-1-037",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Asuna",
    "rarity": "SR",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [
      "Aincrad"
    ],
    "keywords": {
      "raidTarget": "Asuna"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_attacking",
        "ops": [
          {
            "op": "draw",
            "amount": 1
          }
        ],
        "label": "When Attacking",
        "oncePerTurn": true
      }
    ],
    "summary": "Raid onto Asuna (enters Active on Front Line). On Attack (1/turn): Draw 1.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE07BT/SAO-1-038": {
    "id": "UE07BT/SAO-1-038",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Agil",
    "rarity": "C",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 2500,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [
      "Aincrad"
    ],
    "keywords": {
      "doubleBlock": true
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Double Block: readies once after its first block each turn.",
    "triggerSummary": "No Life Trigger."
  },
  "UE07BT/SAO-1-039": {
    "id": "UE07BT/SAO-1-039",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Kirito",
    "rarity": "C",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [
      "Aincrad"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE07BT/SAO-1-041": {
    "id": "UE07BT/SAO-1-041",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Kirito",
    "rarity": "SR",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 5,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [
      "Aincrad"
    ],
    "keywords": {
      "raidTarget": "Kirito"
    },
    "trigger": "Raid",
    "abilities": [],
    "summary": "Raid onto Kirito (enters Active on Front Line).",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE07BT/SAO-1-046": {
    "id": "UE07BT/SAO-1-046",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Yui",
    "rarity": "U",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Blue",
    "genEnergy": 2,
    "traits": [
      "Aincrad"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE07BT/SAO-1-051": {
    "id": "UE07BT/SAO-1-051",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Kirito",
    "rarity": "C",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [
      "ALO"
    ],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true,
      "bpBonusOnTurn": 1000
    },
    "trigger": "None",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking. +1000 BP during your turn.",
    "triggerSummary": "No Life Trigger."
  },
  "UE07BT/SAO-1-058": {
    "id": "UE07BT/SAO-1-058",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Leafa",
    "rarity": "C",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [
      "ALO"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE07BT/SAO-1-060": {
    "id": "UE07BT/SAO-1-060",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Leafa",
    "rarity": "SR",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3500,
    "genColor": "Blue",
    "genEnergy": 1,
    "traits": [
      "ALO"
    ],
    "keywords": {
      "raidTarget": "Leafa"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "bp_buff_ally",
            "amount": 1000
          },
          {
            "op": "stand_ally"
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true,
        "requireFrontLine": true
      }
    ],
    "summary": "Raid onto Leafa (enters Active on Front Line). Main Action (1/turn, Front Line): Give an ally +1000 bp this turn; ready an ally.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE07BT/SAO-1-062": {
    "id": "UE07BT/SAO-1-062",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "World Tree",
    "rarity": "U",
    "type": "Site",
    "color": "Blue",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Blue",
    "genEnergy": 2,
    "traits": [
      "ALO"
    ],
    "keywords": {
      "activeEntry": true
    },
    "trigger": "Get",
    "abilities": [],
    "summary": "Enters the field Active.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE07BT/SAO-1-063": {
    "id": "UE07BT/SAO-1-063",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Asuna's Sandwich",
    "rarity": "U",
    "type": "Event",
    "color": "Blue",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Blue",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE07BT/SAO-1-065": {
    "id": "UE07BT/SAO-1-065",
    "ip": "SAO",
    "set": "UE07BT",
    "name": "Starburst Stream",
    "rarity": "R",
    "type": "Event",
    "color": "Blue",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 0,
    "genColor": "Blue",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE07ST/SAO-1-103": {
    "id": "UE07ST/SAO-1-103",
    "ip": "SAO",
    "set": "UE07ST",
    "name": "Kirito",
    "rarity": "U",
    "type": "Character",
    "color": "Blue",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Blue",
    "genEnergy": 2,
    "traits": [
      "Aincrad"
    ],
    "keywords": {},
    "trigger": "Color",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Blue Color Trigger: bounce enemy Front Line unit (≤3500 BP) to hand."
  },
  "UE10BT/AOT-1-035": {
    "id": "UE10BT/AOT-1-035",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Kenny Ackermann",
    "rarity": "C",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Green",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE10BT/AOT-1-039": {
    "id": "UE10BT/AOT-1-039",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Cart Titan",
    "rarity": "U",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Green",
    "genEnergy": 2,
    "traits": [
      "Inheritor of the Titan"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE10BT/AOT-1-044": {
    "id": "UE10BT/AOT-1-044",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Ymir",
    "rarity": "U",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Inheritor of the Titan"
    ],
    "keywords": {
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "Active",
    "abilities": [],
    "summary": "Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE10BT/AOT-1-045": {
    "id": "UE10BT/AOT-1-045",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Zeke Jaeger",
    "rarity": "C",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "Marleyan Warrior／Inheritor of the Titan"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE10BT/AOT-1-048": {
    "id": "UE10BT/AOT-1-048",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Zeke Jaeger (Beast Titan)",
    "rarity": "SR",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 7,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "Marleyan Warrior／Inheritor of the Titan"
    ],
    "keywords": {
      "raidTarget": "Zeke Jaeger"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "When Played"
      },
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "bp_buff_ally",
            "amount": 1000
          },
          {
            "op": "grant_impact",
            "amount": 1
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true
      }
    ],
    "summary": "Raid onto Zeke Jaeger (enters Active on Front Line). On Play: Gain +1000 bp this turn. Main Action (1/turn): Give an ally +1000 bp this turn; gain impact 1 this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE10BT/AOT-1-050": {
    "id": "UE10BT/AOT-1-050",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Annie Leonhart",
    "rarity": "C",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Marleyan Warrior／Inheritor of the Titan"
    ],
    "keywords": {},
    "trigger": "Draw",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "loot",
            "amount": 1,
            "count": 1
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "On Play: Draw 1, discard 1.",
    "triggerSummary": "Draw Trigger: draw 1 card."
  },
  "UE10BT/AOT-1-053": {
    "id": "UE10BT/AOT-1-053",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Annie Leonhart (Female Titan)",
    "rarity": "SR",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 5,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Marleyan Warrior／Inheritor of the Titan"
    ],
    "keywords": {
      "raidTarget": "Annie Leonhart"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Annie Leonhart (enters Active on Front Line). On Play: Gain +1000 bp this turn.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE10BT/AOT-1-056": {
    "id": "UE10BT/AOT-1-056",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Bertholdt Hoover",
    "rarity": "R",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Marleyan Warrior／Inheritor of the Titan"
    ],
    "keywords": {},
    "trigger": "Color",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Green Color Trigger: deploy a ≤2E 1AP Green unit from hand Active."
  },
  "UE10BT/AOT-1-058": {
    "id": "UE10BT/AOT-1-058",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Reiner Braun",
    "rarity": "C",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Marleyan Warrior／Inheritor of the Titan"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE10BT/AOT-1-061": {
    "id": "UE10BT/AOT-1-061",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Reiner Braun (Armored Titan)",
    "rarity": "SR",
    "type": "Character",
    "color": "Green",
    "reqEnergy": 7,
    "apCost": 1,
    "bp": 5000,
    "genColor": "Green",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Marleyan Warrior／Inheritor of the Titan"
    ],
    "keywords": {
      "raidTarget": "Reiner Braun",
      "impact": 1,
      "nullifyImpact": true
    },
    "trigger": "Raid",
    "abilities": [],
    "summary": "Raid onto Reiner Braun (enters Active on Front Line). Impact 1: deals 1 Life damage when winning a blocked clash. Nullify Impact: cancels attacker Impact damage when blocking.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE10BT/AOT-1-062": {
    "id": "UE10BT/AOT-1-062",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Titan Forest",
    "rarity": "U",
    "type": "Site",
    "color": "Green",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 0,
    "genColor": "Green",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "Get",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "gain_energy_temp",
            "amount": 1,
            "sidelineSelfEndMain": false
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true,
        "restSelfCost": true
      }
    ],
    "summary": "Main Action (Rest self, 1/turn): +1 energy generation this turn.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE10BT/AOT-1-065": {
    "id": "UE10BT/AOT-1-065",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Marleyan Warriors",
    "rarity": "U",
    "type": "Event",
    "color": "Green",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Green",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE10BT/AOT-1-066": {
    "id": "UE10BT/AOT-1-066",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "I'm Going For a Perfect Game.",
    "rarity": "U",
    "type": "Event",
    "color": "Green",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 0,
    "genColor": "Green",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE10BT/AOT-1-070": {
    "id": "UE10BT/AOT-1-070",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Hannes",
    "rarity": "U",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Red",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  },
  "UE10BT/AOT-1-071": {
    "id": "UE10BT/AOT-1-071",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Eren Kruger",
    "rarity": "C",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [
      "Inheritor of the Titan"
    ],
    "keywords": {},
    "trigger": "None",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "loot",
            "amount": 2,
            "count": 1
          }
        ],
        "label": "Activate Main",
        "restSelfCost": true,
        "sidelineSelfCost": true
      }
    ],
    "summary": "Main Action (Rest self, Sideline self): Draw 2, discard 1.",
    "triggerSummary": "No Life Trigger."
  },
  "UE10BT/AOT-1-081": {
    "id": "UE10BT/AOT-1-081",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Sasha Braus",
    "rarity": "U",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3500,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Levi Squad"
    ],
    "keywords": {
      "bpBonusOnTurn": 500
    },
    "trigger": "Active",
    "abilities": [],
    "summary": "+500 BP during your turn.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE10BT/AOT-1-085": {
    "id": "UE10BT/AOT-1-085",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Mikasa Ackermann",
    "rarity": "C",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 2000,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Levi Squad"
    ],
    "keywords": {},
    "trigger": "Active",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE10BT/AOT-1-088": {
    "id": "UE10BT/AOT-1-088",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Mikasa Ackermann",
    "rarity": "R",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 3500,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Levi Squad"
    ],
    "keywords": {
      "bpBonusOnTurn": 500
    },
    "trigger": "Color",
    "abilities": [],
    "summary": "+500 BP during your turn.",
    "triggerSummary": "Red Color Trigger: sideline enemy Front Line unit (≤2500 BP)."
  },
  "UE10BT/AOT-1-089": {
    "id": "UE10BT/AOT-1-089",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Mikasa Ackermann",
    "rarity": "SR",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Levi Squad"
    ],
    "keywords": {
      "raidTarget": "Mikasa Ackermann"
    },
    "trigger": "Raid",
    "abilities": [
      {
        "timing": "when_played",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 3500,
            "lineFilter": "front"
          }
        ],
        "label": "When Played"
      }
    ],
    "summary": "Raid onto Mikasa Ackermann (enters Active on Front Line). On Play: Sideline enemy front line unit (≤3500 bp).",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE10BT/AOT-1-090": {
    "id": "UE10BT/AOT-1-090",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Eren Jaeger",
    "rarity": "C",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 0,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Levi Squad／Inheritor of the Titan"
    ],
    "keywords": {},
    "trigger": "Get",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE10BT/AOT-1-091": {
    "id": "UE10BT/AOT-1-091",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Eren Jaeger",
    "rarity": "R",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 2,
    "apCost": 1,
    "bp": 3000,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Levi Squad／Inheritor of the Titan"
    ],
    "keywords": {
      "step": true,
      "bpBonusOnFront": 1000
    },
    "trigger": "Active",
    "abilities": [
      {
        "timing": "activate_main",
        "ops": [
          {
            "op": "bp_buff_self",
            "amount": 1000
          }
        ],
        "label": "Activate Main",
        "oncePerTurn": true,
        "requireFrontLine": true
      }
    ],
    "summary": "Step: may retreat from Front Line to Energy Line in Movement Phase. +1000 BP while on the Front Line. Main Action (1/turn, Front Line): Gain +1000 bp this turn.",
    "triggerSummary": "Active Trigger: ready 1 ally and grant it +3000 BP this turn."
  },
  "UE10BT/AOT-1-092": {
    "id": "UE10BT/AOT-1-092",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Eren Jaeger",
    "rarity": "SR",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 4,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Levi Squad／Inheritor of the Titan"
    ],
    "keywords": {
      "raidTarget": "Eren Jaeger",
      "impact": 1
    },
    "trigger": "Raid",
    "abilities": [],
    "summary": "Raid onto Eren Jaeger (enters Active on Front Line). Impact 1: deals 1 Life damage when winning a blocked clash.",
    "triggerSummary": "Raid Trigger: add to hand or Raid immediately if Energy met."
  },
  "UE10BT/AOT-1-093": {
    "id": "UE10BT/AOT-1-093",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Eren Jaeger (Attack Titan)",
    "rarity": "U",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 6,
    "apCost": 1,
    "bp": 4000,
    "genColor": "Red",
    "genEnergy": 1,
    "traits": [
      "104th Cadet Corps／Levi Squad／Inheritor of the Titan"
    ],
    "keywords": {
      "raidTarget": "Eren Jaeger",
      "damage": 2,
      "bpBonusOnTurn": 1000
    },
    "trigger": "Get",
    "abilities": [],
    "summary": "Raid onto Eren Jaeger (enters Active on Front Line). Damage 2: deals 2 Life damage when unblocked. +1000 BP during your turn.",
    "triggerSummary": "Get Trigger: add this card to your hand."
  },
  "UE10BT/AOT-1-096": {
    "id": "UE10BT/AOT-1-096",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Hardened Punch",
    "rarity": "U",
    "type": "Event",
    "color": "Red",
    "reqEnergy": 5,
    "apCost": 2,
    "bp": 0,
    "genColor": "Red",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Special",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "sideline_enemy",
            "maxBp": 5000,
            "lineFilter": "front"
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Sideline enemy front line unit (≤5000 bp).",
    "triggerSummary": "Special Trigger: sideline 1 enemy Front Line character.",
    "triggerSpecialMaxBp": 5000
  },
  "UE10BT/AOT-1-097": {
    "id": "UE10BT/AOT-1-097",
    "ip": "AOT",
    "set": "UE10BT",
    "name": "Dedicate Your Heart!!",
    "rarity": "U",
    "type": "Event",
    "color": "Red",
    "reqEnergy": 3,
    "apCost": 1,
    "bp": 0,
    "genColor": "Red",
    "genEnergy": 0,
    "traits": [],
    "keywords": {},
    "trigger": "Final",
    "abilities": [
      {
        "timing": "on_play_event",
        "ops": [
          {
            "op": "stand_ap",
            "amount": 2
          }
        ],
        "label": "Event Effect"
      }
    ],
    "summary": "Event: Ready up to 2 ap.",
    "triggerSummary": "Final Trigger: if Life is 0, add top deck card to Life."
  },
  "UE10ST/AOT-1-070": {
    "id": "UE10ST/AOT-1-070",
    "ip": "AOT",
    "set": "UE10ST",
    "name": "Hannes",
    "rarity": "U",
    "type": "Character",
    "color": "Red",
    "reqEnergy": 1,
    "apCost": 1,
    "bp": 1500,
    "genColor": "Red",
    "genEnergy": 2,
    "traits": [],
    "keywords": {},
    "trigger": "None",
    "abilities": [],
    "summary": "Reliable frontline or energy-line fighter.",
    "triggerSummary": "No Life Trigger."
  }
};

export const CARD_LIST: CardDef[] = Object.values(CARDS);
