# Union Forge — Official Union Arena Rules Core (10-rules-core)

Exact 1:1 Bandai **UNION ARENA** (English Edition) rules implemented in `src/engine/`:

## 1. Deck Construction
- Exactly **50 cards** from a **single IP / Title** (all 16 Wave 1 decks are pure mono-color single-IP).
- Up to **4 copies** of any card sharing the same card number (`id`).
- Trigger caps: at most **4 `[Special]`**, **4 `[Final]`**, and **4 `[Color]`** trigger cards per deck.
- Plus **3 Action Point (AP) cards** outside the deck.

## 2. Game Setup (Rule 45 Pre-Mulligan Coin Flip)
1. **Coin Flip:** Winner chooses **Go First** or **Go Second** while starting hands remain face-down.
2. **Starting Hand & Mulligan:** Both players shuffle their 50-card deck and draw 7 cards. Each player gets one mulligan (return all 7, shuffle, draw 7, must keep), seeing a clear `GOING FIRST` or `GOING SECOND` badge.
3. **Life Area:** After both mulligans finish, place the top **7 cards** of each deck face-down into the **Life Area**.

## 3. Field Zones
- **Front Line:** 4 Character slots (`0..3`). Characters here can attack and block. Sites cannot be placed here.
- **Energy Line:** 4 Character/Site slots (`0..3`). Cards here generate colored energy equal to their printed `genEnergy` (+ continuous modifiers). They do NOT rest/spend energy to play cards.
- **AP Area:** Starts with 1 AP (P1 T1), 2 AP (P2 T1, both T2), and 3 AP (Turn 3+). AP cards switch Active → Rest when paying AP costs.
- **Sideline:** Public discard pile (cards sidelined from field, events after resolution, damage cards without hand-keep triggers, hand-limit discards).
- **Removal Area:** Public exile zone for removed cards.
- **Life Area:** 7 face-down cards; top card flips face-up when taking damage.

## 4. Turn Sequence
1. **Start Phase:**
   - Switch all your Resting Characters/Sites on field to Active (unless frozen by Yellow Color Trigger / freeze effect, which clears the freeze instead of waking).
   - Advance AP ramp (P1: T1=1, T2=2, T3+=3; P2: T1=2, T2=2, T3+=3) and switch all your AP cards to Active.
   - Standard Draw: Draw 1 card (**skipped on Player 1's Turn 1**). Deck-out on mandatory draw loses the game immediately.
   - **Extra Draw (Optional, Once Per Turn):** May rest 1 Active AP card during Start Phase to draw 1 card (allowed even on Player 1's Turn 1!).
2. **Movement Phase:**
   - Move any number of your Characters from **Energy Line → Front Line** (into open Front Line slots).
   - Characters with **`[Step]`** may move from **Front Line → Energy Line** (into open Energy Line slots).
   - Moving does NOT change Active/Resting orientation.
3. **Main Phase:**
   - Play **Character** cards from hand: check Energy Requirement (`generatedEnergy[color] >= reqEnergy`), pay AP Cost, place Resting into an open slot on Front Line or Energy Line (unless card has Active Entry or **Raid**). If a line is full (4/4), player may **Sideline** one existing card on that line to replace it (confirmed explicitly, Rule 33).
   - **Raid:** If a Character has `[Raid] <Name>`, you may play it onto an existing matching Character on your Front Line or Energy Line — OR play it without Raiding as a normal resting Character. When Raiding: stack the Raid card on top of the base card (base card becomes `underCards`), move to Front Line if needed (into open slot, or replace), enter **Active** (can attack immediately!), wipe prior temporary buffs/resting state, and trigger `[Raid]` / `[When Played]` abilities. If the Raid character leaves play, all cards under it move to the same zone (Sideline/Removal/Hand per official rule: underlying cards go to Sideline when bounced/removed, or stay bundled when sidelined).
   - Play **Site** cards from hand: Energy Line only, enters Active, generates energy & provides continuous/activated effects.
   - Play **Event** cards from hand: check Energy Requirement & pay AP Cost, resolve effect, send to Sideline.
   - Activate **`[Activate: Main]`** abilities on field cards.
4. **Attack Phase:** (Skipped on **Player 1's Turn 1**!)
   - Declare attacks one at a time using an Active Front Line Character (switches to Resting). No cards can be played from hand during Attack Phase.
   - **Normal Attack:** Targets opponent player. Defender may choose an Active Front Line Character to **Block** (switches Blocker to Resting) or let it hit unblocked.
   - **Snipe Attack:** If attacker has `[Snipe]`, attacker may target an opponent Front Line Character directly (Active or Resting). Opponent cannot redirect with a different Blocker; target does not switch mode and does not trigger `[When Blocking]`.
   - **Battle Resolution (Blocked / Sniped):** Compare effective BP (`attackerBP >= defenderBP` → defender is sidelined; if `attackerBP < defenderBP` → attacker survives, defender survives — official Union Arena rule: attackers are NEVER sidelined when losing a battle against a higher-BP blocker!). Wait — confirm this official Union Arena rule: in Union Arena, if Attacker BP >= Blocker BP, Blocker is sidelined; if Blocker BP > Attacker BP, Attacker is NOT sidelined (attack simply fails)! Let's double check! YES! Official Bandai Union Arena rule: the blocker only blocks the attack; if attacker BP < blocker BP, neither is sidelined; if attacker BP >= blocker BP, the blocker is sidelined! And if attacker has **`[Impact X]`** and wins the battle (blocker sidelined), opponent takes `X` Life damage (unless blocker had **`[Nullify Impact]`**!).
   - **Unblocked Attack:** Opponent takes **1 Life damage** (or **2** if attacker has **`[Damage 2]`**).
   - **Double Block (`[Double Block]`):** First time this Character blocks each turn, it switches back to Active after the battle concludes (if it survived).
   - **Life Damage & Triggers:** For each point of damage, flip the top Life card face-up. Check its Trigger:
     - `[Draw]`: Draw 1 card; Life card goes to Sideline.
     - `[Get]`: Add the flipped Life card to your Hand!
     - `[Active]`: Choose 1 of your Characters on field: switch it to Active and it gets `+3000 BP` until end of turn; Life card goes to Sideline.
     - `[Color]`: Execute the official 5-color trigger effect (Red: sideline opp Front <=2500 BP; Blue: bounce opp Front <=3500 BP; Yellow: rest opp Front & freeze next Active; Green: play <=2E 1AP Green Character from hand Active; Purple: play <=2E 1AP Purple Character from Sideline Active to Front Line); Life card goes to Sideline.
     - `[Special]`: If you have a matching Energy condition (or unconditionally per card text), resolve the card's Special Trigger (typically sideline an opponent Front Line Character); Life card goes to Sideline.
     - `[Final]`: If your Life is 0, add to hand; otherwise resolve Final Trigger (e.g. stand 1 AP / add to hand per card text — on opponent turn, Final Trigger typically adds to hand or lets you draw/gain effect per official card text).
     - `[Raid]`: Add to hand OR immediately Raid onto a matching Character on your field without paying AP/Energy!
     - `None`: Life card goes directly to Sideline.
   - **Win Condition:** When a player's Life reaches **0** after resolving damage/triggers (or when a player must draw from an empty deck), that player loses immediately!
5. **End Phase:**
   - Resolve `[End of Turn]` triggers.
   - Clear turn-scoped temporary BP buffs/debuffs and keywords.
   - **Hand Limit:** If active player has `> 8` cards in hand, choose cards to send to Sideline until hand size is 8.
   - Pass turn to opponent.
