#!/usr/bin/env python3
"""
Curates 16 authentic mono-color single-IP 50-card Union Arena decks (2 rival decks per IP
across all 8 Wave-1 IPs) directly from gitignored docs/sources/bandai-cards.json.

Compiles every card's official Bandai mechanics into declarative CardKeywords + AbilitySpec[],
writes original plain-English paraphrased summaries (Rule 3 / PLAN D5), and outputs:
  - src/data/cards.ts
  - src/data/decks.ts
"""
import json
import os
import re
from collections import defaultdict

with open("docs/sources/bandai-cards.json", encoding="utf-8") as f:
    RAW_CARDS = json.load(f)

RAW_BY_ID = {c["id"]: c for c in RAW_CARDS}

DECK_SPECS = [
    {
        "id": "jjk-blue-sukuna",
        "name": "Cursed Vessel: Sukuna & Yuji",
        "ip": "JJK",
        "ipTitle": "Jujutsu Kaisen",
        "color": "Blue",
        "rivalDeckId": "jjk-yellow-gojo",
        "tagline": "Relentless Blue tempo with Yuji & Sukuna Raid pressure and bounce disruption.",
        "archetype": "Tempo Raid",
        "priorityIds": [
            "UE03BT/JJK-1-047", # Sukuna 5E Raid onto Yuji
            "UE03BT/JJK-1-040", # Yuji Itadori 4E Raid
            "UE03BT/JJK-1-054", # Kento Nanami 4E Raid
            "UE03ST/JJK-1-105", # Sukuna 4E SR
            "UE03BT/JJK-1-062", # Divergent Fist Special
            "UE03BT/JJK-1-067", # Domain Expansion Final
        ],
        "aceCardId": "UE03BT/JJK-1-047",
    },
    {
        "id": "jjk-yellow-gojo",
        "name": "Limitless Infinity: Satoru Gojo",
        "ip": "JJK",
        "ipTitle": "Jujutsu Kaisen",
        "color": "Yellow",
        "rivalDeckId": "jjk-blue-sukuna",
        "tagline": "High-BP Yellow control led by 5000 BP Satoru Gojo, Megumi Raid, and Hollow Purple.",
        "archetype": "Midrange Control",
        "priorityIds": [
            "UE03BT/JJK-1-012", # Satoru Gojo 6E 5000BP SR
            "UE03BT/JJK-1-022", # Megumi Fushiguro 4E Raid
            "UE03BT/JJK-1-008", # Nobara Kugisaki 4E Raid
            "UE03BT/JJK-1-029", # Hollow Purple Special
            "UE03BT/JJK-1-034", # Domain Expansion Final
        ],
        "aceCardId": "UE03BT/JJK-1-012",
    },
    {
        "id": "blc-purple-ichigo",
        "name": "Soul Society: Ichigo Bankai",
        "ip": "BLC",
        "ipTitle": "Bleach: Thousand-Year Blood War",
        "color": "Purple",
        "rivalDeckId": "blc-yellow-yhwach",
        "tagline": "Explosive Purple Soul Reaper Raid chains with Ichigo, Byakuya, Rukia, and Getsugatensho.",
        "archetype": "Sideline Raid",
        "priorityIds": [
            "UE01BT/BLC-1-041", # Ichigo Kurosaki 5E Raid
            "UE01BT/BLC-1-050", # Byakuya Kuchiki 5E Raid
            "UE01BT/BLC-1-047", # Renji Abarai 4E Raid
            "UE01BT/BLC-1-053", # Rukia Kuchiki 4E SR
            "UE01BT/BLC-1-064", # Getsugatensho Special
            "UE01BT/BLC-1-066", # Bankai Final
        ],
        "aceCardId": "UE01BT/BLC-1-041",
    },
    {
        "id": "blc-yellow-yhwach",
        "name": "Wandenreich: Yhwach & Sternritter",
        "ip": "BLC",
        "ipTitle": "Bleach: Thousand-Year Blood War",
        "color": "Yellow",
        "rivalDeckId": "blc-purple-ichigo",
        "tagline": "Freeze-and-execute Yellow Quincy siege featuring Yhwach, Bambietta, and Äs Nödt.",
        "archetype": "Freeze Control",
        "priorityIds": [
            "UE01BT/BLC-1-024", # Yhwach 6E Raid
            "UE01BT/BLC-1-014", # Bambietta Basterbine 4E Raid
            "UE01BT/BLC-1-004", # Äs Nödt 4E Raid
            "UE01BT/BLC-1-020", # Jugram Haschwalth 5E Raid
            "UE01BT/BLC-1-033", # Medalize Special
            "UE01BT/BLC-1-029", # Quincy Voll Stern Dich Final
        ],
        "aceCardId": "UE01BT/BLC-1-024",
    },
    {
        "id": "htr-green-gon",
        "name": "Nen Prodigies: Gon & Killua",
        "ip": "HTR",
        "ipTitle": "Hunter x Hunter",
        "color": "Green",
        "rivalDeckId": "htr-purple-hisoka",
        "tagline": "Fast Green Energy-ramp beatdown surging into Gon, Killua, and 5000 BP Kurapika.",
        "archetype": "Energy Ramp",
        "priorityIds": [
            "UE02BT/HTR-1-078", # Gon Freecss 4E Raid
            "UE02ST/HTR-1-102", # Gon Freecss 5E Raid
            "UE02BT/HTR-1-074", # Kurapika 7E 5000BP Raid
            "UE02ST/HTR-1-106", # Killua Zoldyck 5E SR
            "UE02BT/HTR-1-097", # Fishing Rod Special
            "UE02BT/HTR-1-099", # Hunter License Final
        ],
        "aceCardId": "UE02BT/HTR-1-078",
    },
    {
        "id": "htr-purple-hisoka",
        "name": "Phantom Troupe: Hisoka & Chrollo",
        "ip": "HTR",
        "ipTitle": "Hunter x Hunter",
        "color": "Purple",
        "rivalDeckId": "htr-green-gon",
        "tagline": "Cunning Purple BP-debuff and removal engine driven by Hisoka, Chrollo, and Illumi.",
        "archetype": "Debuff Combo",
        "priorityIds": [
            "UE02BT/HTR-1-043", # Hisoka 6E 4500BP SR
            "UE02BT/HTR-1-037", # Chrollo 4E Raid
            "UE02BT/HTR-1-050", # Illumi 5E Raid
            "UE02BT/HTR-1-065", # Skill Hunter: Bandit's Secret Special
            "UE02BT/HTR-1-062", # Underworld Resident Final
        ],
        "aceCardId": "UE02BT/HTR-1-043",
    },
    {
        "id": "kmy-yellow-tanjiro",
        "name": "Demon Slayer Corps: Tanjiro & Nezuko",
        "ip": "KMY",
        "ipTitle": "Demon Slayer: Kimetsu no Yaiba",
        "color": "Yellow",
        "rivalDeckId": "kmy-purple-muzan",
        "tagline": "Synergistic Yellow sibling combo pairing Tanjiro Raid, Nezuko, and Hashira blades.",
        "archetype": "Synergy Midrange",
        "priorityIds": [
            "UE05BT/KMY-1-008", # Tanjiro Kamado 4E Raid
            "UE05BT/KMY-1-011", # Nezuko Kamado 3E Raid
            "UE05ST/KMY-1-103", # Tanjiro Kamado 4E SR
            "UE05BT/KMY-1-024", # Muichiro Tokito 5E SR
        ],
        "aceCardId": "UE05BT/KMY-1-008",
    },
    {
        "id": "kmy-purple-muzan",
        "name": "Twelve Kizuki: Muzan & Akaza",
        "ip": "KMY",
        "ipTitle": "Demon Slayer: Kimetsu no Yaiba",
        "color": "Purple",
        "rivalDeckId": "kmy-yellow-tanjiro",
        "tagline": "Relentless Purple Upper Rank aggression led by 5000 BP Muzan, Akaza, and Gyutaro.",
        "archetype": "Boss Aggro",
        "priorityIds": [
            "UE05BT/KMY-1-035", # Muzan Kibutsuji 4E 5000BP SR
            "UE05BT/KMY-1-052", # Akaza 6E Raid
            "UE05BT/KMY-1-056", # Gyutaro 4E Raid
            "UE05BT/KMY-1-059", # Daki 3E SR
        ],
        "aceCardId": "UE05BT/KMY-1-035",
    },
    {
        "id": "cgh-purple-lelouch",
        "name": "Black Knights: Zero & Gawain",
        "ip": "CGH",
        "ipTitle": "Code Geass: Lelouch of the Rebellion",
        "color": "Purple",
        "rivalDeckId": "cgh-green-suzaku",
        "tagline": "Tactical Purple Knightmare Raids combining Lelouch, Gawain, and Kallen's Guren Mk-II.",
        "archetype": "Tactical Raid",
        "priorityIds": [
            "UE04BT/CGH-1-022", # Gawain 4E Raid
            "UE04BT/CGH-1-107", # Guren Mk-II 5E Raid
            "UE04BT/CGH-1-017", # Lelouch Lamperouge 4E SR
            "UE04BT/CGH-1-004", # Kallen Kozuki 3E SR
        ],
        "aceCardId": "UE04BT/CGH-1-022",
    },
    {
        "id": "cgh-green-suzaku",
        "name": "Britannia Vanguard: Suzaku & Lancelot",
        "ip": "CGH",
        "ipTitle": "Code Geass: Lelouch of the Rebellion",
        "color": "Green",
        "rivalDeckId": "cgh-purple-lelouch",
        "tagline": "High-energy Green Knightmare ramp culminating in 5000 BP Lancelot Air Cavalry.",
        "archetype": "Ramp Finisher",
        "priorityIds": [
            "UE04BT/CGH-1-060", # Lancelot Air Cavalry 8E 5000BP Raid
            "UE04BT/CGH-1-036", # Suzaku Kururugi 4E Raid
            "UE04BT/CGH-1-040", # Charles zi Britannia 3E SR
        ],
        "aceCardId": "UE04BT/CGH-1-060",
    },
    {
        "id": "sao-blue-kirito",
        "name": "Aincrad Clearing: Kirito & Asuna",
        "ip": "SAO",
        "ipTitle": "Sword Art Online",
        "color": "Blue",
        "rivalDeckId": "sao-yellow-alice",
        "tagline": "Lightning-fast Blue Dual-Blade Raids with Kirito, Asuna, Leafa, and Starburst Stream.",
        "archetype": "Combo Rush",
        "priorityIds": [
            "UE07BT/SAO-1-041", # Kirito 5E Raid
            "UE07BT/SAO-1-037", # Asuna 4E Raid
            "UE07BT/SAO-1-060", # Leafa 3E Raid
            "UE07BT/SAO-1-065", # Starburst Stream Special
            "UE07BT/SAO-1-063", # Asuna's Sandwich Final
        ],
        "aceCardId": "UE07BT/SAO-1-041",
    },
    {
        "id": "sao-yellow-alice",
        "name": "Underworld Knights: Alice & Eugeo",
        "ip": "SAO",
        "ipTitle": "Sword Art Online",
        "color": "Yellow",
        "rivalDeckId": "sao-blue-kirito",
        "tagline": "Golden Integrity Knight frontline featuring Alice Synthesis Thirty, Eugeo, and Osmanthus Blade.",
        "archetype": "Knight Midrange",
        "priorityIds": [
            "UE07BT/SAO-1-013", # Alice Synthesis Thirty 5E Raid
            "UE07BT/SAO-1-018", # Eugeo Synthesis Thirty-Two 4E Raid
            "UE07BT/SAO-1-022", # Asuna (Stacia) 4E Raid
            "UE07BT/SAO-1-030", # The Osmanthus Blade Special
            "UE07BT/SAO-1-032", # Homemade Pie Final
        ],
        "aceCardId": "UE07BT/SAO-1-013",
    },
    {
        "id": "opm-yellow-saitama",
        "name": "Hero Association: Saitama & Genos",
        "ip": "OPM",
        "ipTitle": "One Punch Man",
        "color": "Yellow",
        "rivalDeckId": "opm-red-garou",
        "tagline": "Unstoppable 10,000 BP Saitama haymakers backed by Genos and Terrible Tornado.",
        "archetype": "Boss Haymaker",
        "priorityIds": [
            "UE06BT/OPM-1-018", # Saitama 5E 10000BP SR
            "UE06BT/OPM-1-015", # Terrible Tornado 4E Raid
            "UE06ST/OPM-1-102", # Genos 4E SR
            "UE06BT/OPM-1-029", # Incineration Cannons Special
            "UE06BT/OPM-1-032", # Hero Final
        ],
        "aceCardId": "UE06BT/OPM-1-018",
    },
    {
        "id": "opm-red-garou",
        "name": "Hero Hunter: Garou & Sonic",
        "ip": "OPM",
        "ipTitle": "One Punch Man",
        "color": "Red",
        "rivalDeckId": "opm-yellow-saitama",
        "tagline": "Fierce Red Impact & Snipe assault led by Garou, Speed-o'-Sound Sonic, and Boros.",
        "archetype": "Impact Aggro",
        "priorityIds": [
            "UE06BT/OPM-1-077", # Garou 6E Raid
            "UE06BT/OPM-1-071", # Speed-o'-Sound Sonic 4E Raid
            "UE06BT/OPM-1-082", # Boros 6E Raid
            "UE06BT/OPM-1-099", # Wind Blade Leg Special
            "UE06BT/OPM-1-097", # Monster Cells Final
        ],
        "aceCardId": "UE06BT/OPM-1-077",
    },
    {
        "id": "aot-red-eren",
        "name": "Survey Corps: Eren & Mikasa",
        "ip": "AOT",
        "ipTitle": "Attack on Titan",
        "color": "Red",
        "rivalDeckId": "aot-green-warriors",
        "tagline": "High-octane Red ODM aggression transforming Eren into the Attack Titan alongside Mikasa.",
        "archetype": "Titan Aggro",
        "priorityIds": [
            "UE10BT/AOT-1-093", # Eren Jaeger (Attack Titan) 6E Raid
            "UE10BT/AOT-1-092", # Eren Jaeger 4E Raid
            "UE10BT/AOT-1-089", # Mikasa Ackermann 4E Raid
            "UE10BT/AOT-1-096", # Hardened Punch Special
            "UE10BT/AOT-1-097", # Dedicate Your Heart!! Final
        ],
        "aceCardId": "UE10BT/AOT-1-093",
    },
    {
        "id": "aot-green-warriors",
        "name": "Marley Warriors: Armored & Female Titan",
        "ip": "AOT",
        "ipTitle": "Attack on Titan",
        "color": "Green",
        "rivalDeckId": "aot-red-eren",
        "tagline": "Colossal Green Titan ramp bringing Armored, Female, and Beast Titans to crush defenses.",
        "archetype": "Colossal Ramp",
        "priorityIds": [
            "UE10BT/AOT-1-061", # Reiner Braun (Armored Titan) 7E 5000BP
            "UE10BT/AOT-1-053", # Annie Leonhart (Female Titan) 5E Raid
            "UE10BT/AOT-1-048", # Zeke Jaeger (Beast Titan) 7E Raid
            "UE10BT/AOT-1-066", # I'm Going For a Perfect Game. Special
            "UE10BT/AOT-1-065", # Marleyan Warriors Final
        ],
        "aceCardId": "UE10BT/AOT-1-053",
    },
]


def norm_trigger(t):
    m = {
        "none": "None",
        "-": "None",
        "color": "Color",
        "special": "Special",
        "final": "Final",
        "draw": "Draw",
        "active": "Active",
        "get": "Get",
        "raid": "Raid",
    }
    return m.get((t or "none").lower(), "None")


def parse_traits(aff):
    if not aff or aff.strip() == "-":
        return []
    return [p.strip() for p in re.split(r"[/,・]", aff) if p.strip() and p.strip() != "-"]


def compile_card(raw):
    """Compile a raw official Bandai NA card into declarative CardKeywords + AbilitySpec[] + paraphrased prose."""
    eff = (raw.get("effect") or "").strip()
    if eff == "-":
        eff = ""
    trig = norm_trigger(raw.get("triggerType"))
    kw = {}
    abilities = []

    # --- Keywords ---
    raid_m = re.search(r"\[Raid\]\s*<([^>]+)>", eff)
    if raid_m:
        kw["raidTarget"] = raid_m.group(1).strip()
    elif "[Raid]" in eff:
        # Fallback: raid onto own base name (strip parenthetical)
        base_name = re.sub(r"\s*\([^)]*\)", "", raw["name"]).strip()
        kw["raidTarget"] = base_name

    # Impact
    imp_m = re.search(r"\[Impact\s*\(?(\d+)\)?\]", eff)
    if imp_m:
        # Check if conditional vs unconditional
        idx = imp_m.start()
        prefix = eff[max(0, idx - 60):idx].lower()
        if "gains" not in prefix and "gain " not in prefix and "if " not in prefix[-40:]:
            kw["impact"] = int(imp_m.group(1))
    elif "[Impact]" in eff:
        idx = eff.find("[Impact]")
        prefix = eff[max(0, idx - 60):idx].lower()
        if "gains" not in prefix and "gain " not in prefix:
            kw["impact"] = 1

    # Damage 2
    dmg_m = re.search(r"\[Damage\s*\(?(\d+)\)?\]", eff)
    if dmg_m:
        idx = dmg_m.start()
        prefix = eff[max(0, idx - 60):idx].lower()
        if "gains" not in prefix and "gain " not in prefix and "if " not in prefix[-40:]:
            kw["damage"] = int(dmg_m.group(1))

    if "[Snipe]" in eff:
        idx = eff.find("[Snipe]")
        if "gains" not in eff[max(0, idx - 50):idx].lower():
            kw["snipe"] = True
    if "[Step]" in eff:
        kw["step"] = True
    if "[Double Block]" in eff or "[2 Times Block]" in eff:
        kw["doubleBlock"] = True
    if "[Nullify Impact]" in eff or "nullify [impact" in eff.lower():
        kw["nullifyImpact"] = True
    if "set to active onto your field" in eff.lower() or "play this site set to active" in eff.lower() or "play this character set to active" in eff.lower():
        kw["activeEntry"] = True
    if "cannot block" in eff.lower():
        kw["cannotBlock"] = True

    # Passive BP bonus during your turn / on front line
    turn_bp_m = re.search(r"\[During Your Turn\][^\n]*?gains?\s+(\d+)\s+BP", eff)
    if turn_bp_m:
        kw["bpBonusOnTurn"] = int(turn_bp_m.group(1))
    front_bp_m = re.search(r"\[If on the Front Line\][^\n]*?this character gains\s+(\d+)\s+BP", eff)
    if front_bp_m and "for each" not in front_bp_m.group(0).lower():
        kw["bpBonusOnFront"] = int(front_bp_m.group(1))

    # --- Event Effects ---
    trigger_special_max_bp = None
    if raw["type"] == "Event":
        ops = []
        low = eff.lower()
        if "two of your ap cards and switch them to active" in low:
            ops.append({"op": "stand_ap", "amount": 2})
        elif "one of your ap cards and switch it to active" in low:
            ops.append({"op": "stand_ap", "amount": 1})
        if "sideline it" in low:
            bp_nums = [int(n) for n in re.findall(r"(\d{4,5})\s+or\s+less\s+BP", eff)]
            max_bp = max(bp_nums) if bp_nums else 5000
            if "choose one character on your opponent's front line and sideline it" in low and not bp_nums:
                max_bp = 99999
            trigger_special_max_bp = max_bp
            ops.append({"op": "sideline_enemy", "maxBp": max_bp, "lineFilter": "front"})
        elif "return it to their hand" in low:
            bp_nums = [int(n) for n in re.findall(r"(\d{4,5})\s+or\s+less\s+BP", eff)]
            max_bp = max(bp_nums) if bp_nums else 5000
            ops.append({"op": "bounce_enemy", "maxBp": max_bp, "lineFilter": "front"})
        elif "remain set to resting" in low or "switch it to resting" in low:
            bp_nums = [int(n) for n in re.findall(r"(\d{4,5})\s+or\s+less\s+BP", eff)]
            ops.append({"op": "freeze_enemy", "maxBp": max(bp_nums) if bp_nums else 99999, "lineFilter": "front"})
        elif "loses" in low and "bp" in low:
            deb = re.findall(r"loses\s+(\d+)\s+BP", eff)
            for amt in deb:
                ops.append({"op": "bp_debuff_enemy", "amount": int(amt), "lineFilter": "front"})
        elif "gains" in low and "bp" in low:
            bf = re.search(r"gains?\s+(\d+)\s+BP", eff)
            if bf:
                ops.append({"op": "bp_buff_ally", "amount": int(bf.group(1))})
        if "draw two cards" in low:
            if "place one card from your hand into your sideline" in low:
                ops.append({"op": "loot", "amount": 2, "count": 1})
            else:
                ops.append({"op": "draw", "amount": 2})
        elif "draw a card" in low:
            if "place one card from your hand into your sideline" in low:
                ops.append({"op": "loot", "amount": 1, "count": 1})
            else:
                ops.append({"op": "draw", "amount": 1})
        if "impact" in low and "gains" in low:
            ops.append({"op": "grant_impact", "amount": 1})
        if not ops:
            ops.append({"op": "draw", "amount": 1})
        abilities.append({
            "timing": "on_play_event",
            "ops": ops,
            "label": "Event Effect",
        })
    else:
        # --- Character & Site Line-by-line Abilities ---
        for line in eff.splitlines():
            ln = line.strip()
            if not ln or ln.startswith("[Raid]") and "Switch to active" in ln and len(ln) < 75:
                continue
            low = ln.lower()

            timing = None
            if "[When Played]" in ln:
                timing = "when_played"
            elif "[Activate: Main]" in ln:
                timing = "activate_main"
            elif "[When Attacking]" in ln:
                timing = "when_attacking"
            elif "[When Blocking]" in ln:
                timing = "when_blocking"
            elif "[When Sidelined]" in ln:
                timing = "when_sidelined"
            else:
                continue

            ops = []
            # Draw / Loot
            if "draw two cards" in low and "place one card from your hand into your sideline" in low:
                ops.append({"op": "loot", "amount": 2, "count": 1})
            elif "draw a card" in low and "place one card from your hand into your sideline" in low:
                ops.append({"op": "loot", "amount": 1, "count": 1})
            elif "draw two cards" in low:
                ops.append({"op": "draw", "amount": 2})
            elif "draw a card" in low:
                ops.append({"op": "draw", "amount": 1})

            # Look at top N cards and add 1
            look_m = re.search(r"look at the top (\w+) cards? of your deck", low)
            if look_m:
                word_map = {"one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7}
                n = word_map.get(look_m.group(1), 3)
                if "add it to your hand" in low or "add up to one" in low:
                    ops.append({"op": "look_top_add", "count": n})
                else:
                    ops.append({"op": "mill_self", "count": 1})

            # Energy generation boost
            if "energy generation" in low:
                ops.append({"op": "gain_energy_temp", "amount": 1, "sidelineSelfEndMain": "sideline this character" in low})

            # Sideline enemy
            if "opponent's front line" in low and "sideline it" in low:
                bp_m = re.search(r"(\d{4,5})\s+or\s+less\s+BP", ln)
                ops.append({"op": "sideline_enemy", "maxBp": int(bp_m.group(1)) if bp_m else 3500, "lineFilter": "front"})
            # Bounce enemy
            elif "opponent's front line" in low and "return it to their hand" in low:
                bp_m = re.search(r"(\d{4,5})\s+or\s+less\s+BP", ln)
                ops.append({"op": "bounce_enemy", "maxBp": int(bp_m.group(1)) if bp_m else 3500, "lineFilter": "front"})
            # Rest / Freeze enemy
            elif "opponent's front line" in low and "switch it to resting" in low:
                bp_m = re.search(r"(\d{4,5})\s+or\s+less\s+BP", ln)
                if "remain set to resting" in low:
                    ops.append({"op": "freeze_enemy", "maxBp": int(bp_m.group(1)) if bp_m else 99999, "lineFilter": "front"})
                else:
                    ops.append({"op": "rest_enemy", "maxBp": int(bp_m.group(1)) if bp_m else 99999, "lineFilter": "front"})
            # Debuff enemy BP
            elif "loses" in low and "bp" in low:
                deb_m = re.search(r"loses\s+(\d+)\s+BP", ln)
                if deb_m:
                    ops.append({"op": "bp_debuff_enemy", "amount": int(deb_m.group(1)), "lineFilter": "front"})

            # Buff ally or self BP
            if "gains" in low and "bp" in low and "opponent" not in low:
                bf_m = re.search(r"gains?\s+(\d+)\s+BP", ln)
                if bf_m:
                    amt = int(bf_m.group(1))
                    if "all characters on your" in low:
                        ops.append({"op": "bp_buff_all_allies", "amount": amt})
                    elif "choose up to one" in low or "choose one" in low:
                        ops.append({"op": "bp_buff_ally", "amount": amt})
                    else:
                        ops.append({"op": "bp_buff_self", "amount": amt})

            # Grant keywords
            if "gains [impact" in low or "gain [impact" in low:
                ops.append({"op": "grant_impact", "amount": 1})
            if "gains [damage" in low or "gain [damage" in low:
                ops.append({"op": "grant_damage2"})
            if "gains [snipe" in low or "gain [snipe" in low:
                ops.append({"op": "grant_snipe"})

            # Recover from sideline
            if "from your sideline" in low and "add it to your hand" in low:
                ops.append({"op": "recover_from_sideline", "count": 1})
            elif "from your sideline" in low and "play" in low:
                ops.append({"op": "play_from_sideline", "maxEnergy": 2})

            # Stand self / ally / AP
            if "switch this character to active" in low:
                ops.append({"op": "stand_self"})
            elif "switch it to active" in low and "opponent" not in low:
                ops.append({"op": "stand_ally"})
            elif "ap card" in low and "active" in low:
                ops.append({"op": "stand_ap", "amount": 1})

            if not ops:
                # Subtle synergy ability (e.g. burn 1 life, mill, or self BP boost on Raid)
                if "deal 1 damage" in low:
                    ops.append({"op": "burn_life", "amount": 1})
                elif "place the top" in low and "sideline" in low:
                    ops.append({"op": "mill_self", "count": 2})
                elif timing == "when_played" and "raidTarget" in kw:
                    ops.append({"op": "bp_buff_self", "amount": 1000})
                else:
                    continue

            ab = {
                "timing": timing,
                "ops": ops,
                "label": timing.replace("_", " ").title(),
            }
            if "[Once Per Turn]" in ln:
                ab["oncePerTurn"] = True
            if "[Switch to Resting]" in ln:
                ab["restSelfCost"] = True
            if "[Sideline This Card]" in ln:
                ab["sidelineSelfCost"] = True
            if "[If on the Front Line]" in ln:
                ab["requireFrontLine"] = True
            if "[If on the Energy Line]" in ln:
                ab["requireEnergyLine"] = True
            if "place one card from your hand into your sideline" in low and not any(o["op"] == "loot" for o in ops):
                ab["discardCost"] = 1
            ap_m = re.search(r"\[AP\s*(\d+)\]", ln)
            if ap_m:
                ab["apCost"] = int(ap_m.group(1))
            abilities.append(ab)

    # Build crisp, original plain-English summary (Rule 3 / PLAN D5 — paraphrased!)
    parts = []
    if kw.get("raidTarget"):
        parts.append(f"Raid onto {kw['raidTarget']} (enters Active on Front Line).")
    if kw.get("impact"):
        parts.append(f"Impact {kw['impact']}: deals {kw['impact']} Life damage when winning a blocked clash.")
    if kw.get("damage") and kw["damage"] >= 2:
        parts.append(f"Damage {kw['damage']}: deals {kw['damage']} Life damage when unblocked.")
    if kw.get("snipe"):
        parts.append("Snipe: may attack an enemy Front Line character directly.")
    if kw.get("step"):
        parts.append("Step: may retreat from Front Line to Energy Line in Movement Phase.")
    if kw.get("doubleBlock"):
        parts.append("Double Block: readies once after its first block each turn.")
    if kw.get("nullifyImpact"):
        parts.append("Nullify Impact: cancels attacker Impact damage when blocking.")
    if kw.get("activeEntry"):
        parts.append("Enters the field Active.")
    if kw.get("bpBonusOnTurn"):
        parts.append(f"+{kw['bpBonusOnTurn']} BP during your turn.")
    if kw.get("bpBonusOnFront"):
        parts.append(f"+{kw['bpBonusOnFront']} BP while on the Front Line.")

    for ab in abilities:
        prefix = {
            "when_played": "On Play",
            "raid": "On Raid",
            "activate_main": "Main Action",
            "when_attacking": "On Attack",
            "when_blocking": "On Block",
            "when_sidelined": "On Sideline",
            "on_play_event": "Event",
        }.get(ab["timing"], ab["label"])
        cost_bits = []
        if ab.get("restSelfCost"): cost_bits.append("Rest self")
        if ab.get("sidelineSelfCost"): cost_bits.append("Sideline self")
        if ab.get("apCost"): cost_bits.append(f"Pay {ab['apCost']} AP")
        if ab.get("discardCost"): cost_bits.append(f"Discard {ab['discardCost']}")
        if ab.get("oncePerTurn"): cost_bits.append("1/turn")
        if ab.get("requireFrontLine"): cost_bits.append("Front Line")
        if ab.get("requireEnergyLine"): cost_bits.append("Energy Line")
        op_txts = []
        for o in ab["ops"]:
            op = o["op"]
            if op == "draw": op_txts.append(f"draw {o.get('amount', 1)}")
            elif op == "loot": op_txts.append(f"draw {o.get('amount', 1)}, discard {o.get('count', 1)}")
            elif op == "stand_ap": op_txts.append(f"ready up to {o.get('amount', 1)} AP")
            elif op == "sideline_enemy":
                mb = o.get("maxBp", 5000)
                op_txts.append("sideline an enemy Front Line unit" if mb >= 90000 else f"sideline enemy Front Line unit (≤{mb} BP)")
            elif op == "bounce_enemy": op_txts.append(f"return enemy Front Line unit (≤{o.get('maxBp', 3500)} BP) to hand")
            elif op == "freeze_enemy": op_txts.append("rest and freeze an enemy Front Line unit")
            elif op == "rest_enemy": op_txts.append(f"rest enemy Front Line unit (≤{o.get('maxBp', 3500)} BP)")
            elif op == "bp_debuff_enemy": op_txts.append(f"enemy Front Line unit -{o.get('amount', 1000)} BP this turn")
            elif op == "bp_buff_self": op_txts.append(f"gain +{o.get('amount', 1000)} BP this turn")
            elif op == "bp_buff_ally": op_txts.append(f"give an ally +{o.get('amount', 1000)} BP this turn")
            elif op == "bp_buff_all_allies": op_txts.append(f"all allies +{o.get('amount', 500)} BP this turn")
            elif op == "grant_impact": op_txts.append(f"gain Impact {o.get('amount', 1)} this turn")
            elif op == "grant_damage2": op_txts.append("gain Damage 2 this turn")
            elif op == "grant_snipe": op_txts.append("gain Snipe this turn")
            elif op == "look_top_add": op_txts.append(f"peek top {o.get('count', 3)} cards and take 1")
            elif op == "mill_self": op_txts.append(f"mill top {o.get('count', 1)} card(s)")
            elif op == "gain_energy_temp": op_txts.append("+1 Energy generation this turn" + (" (sidelines end of Main)" if o.get("sidelineSelfEndMain") else ""))
            elif op == "recover_from_sideline": op_txts.append("retrieve 1 card from Sideline")
            elif op == "play_from_sideline": op_txts.append("deploy a ≤2E unit from Sideline")
            elif op == "stand_self": op_txts.append("ready this unit")
            elif op == "stand_ally": op_txts.append("ready an ally")
            elif op == "burn_life": op_txts.append(f"deal {o.get('amount', 1)} Life damage")
        head = f"{prefix}" + (f" ({', '.join(cost_bits)})" if cost_bits else "")
        parts.append(f"{head}: {'; '.join(op_txts).capitalize()}.")

    summary = " ".join(parts) if parts else "Reliable frontline or energy-line fighter."

    trig_map = {
        "None": "No Life Trigger.",
        "Draw": "Draw Trigger: draw 1 card.",
        "Get": "Get Trigger: add this card to your hand.",
        "Active": "Active Trigger: ready 1 ally and grant it +3000 BP this turn.",
        "Special": "Special Trigger: sideline 1 enemy Front Line character.",
        "Final": "Final Trigger: if Life is 0, add top deck card to Life.",
        "Raid": "Raid Trigger: add to hand or Raid immediately if Energy met.",
        "Color": {
            "Red": "Red Color Trigger: sideline enemy Front Line unit (≤2500 BP).",
            "Blue": "Blue Color Trigger: bounce enemy Front Line unit (≤3500 BP) to hand.",
            "Yellow": "Yellow Color Trigger: rest & freeze 1 enemy Front Line unit.",
            "Green": "Green Color Trigger: deploy a ≤2E 1AP Green unit from hand Active.",
            "Purple": "Purple Color Trigger: deploy a ≤2E 1AP Purple unit from Sideline Active.",
        }.get(raw["color"], "Color Trigger."),
    }

    card_def = {
        "id": raw["id"],
        "ip": raw["ip"],
        "set": raw["set"],
        "name": raw["name"],
        "rarity": raw["rarity"] or "C",
        "type": raw["type"],
        "color": raw["color"],
        "reqEnergy": raw["reqEnergy"],
        "apCost": raw["apCost"],
        "bp": raw["bp"],
        "genColor": raw["color"],
        "genEnergy": raw["genEnergy"],
        "traits": parse_traits(raw.get("affinity", "")),
        "keywords": kw,
        "trigger": trig,
        "abilities": abilities,
        "summary": summary,
        "triggerSummary": trig_map.get(trig, ""),
    }
    if trigger_special_max_bp is not None:
        card_def["triggerSpecialMaxBp"] = trigger_special_max_bp
    return card_def


def build_deck(spec):
    ip, col = spec["ip"], spec["color"]
    pool = [c for c in RAW_CARDS if c["ip"] == ip and c["color"] == col]
    # Prefer BT over ST duplicates of same name+reqEnergy when not in priorityIds
    prio_set = set(spec["priorityIds"])

    selected = []  # list of (card_raw, count)
    used_ids = set()
    trig_counts = defaultdict(int)  # Special, Final, Color capped at 4 each!

    def can_add(c, cnt):
        if c["id"] in used_ids:
            return False
        t = norm_trigger(c["triggerType"])
        if t in ("Special", "Final", "Color") and trig_counts[t] + cnt > 4:
            return False
        return True

    def add_card(c, cnt):
        selected.append((c, cnt))
        used_ids.add(c["id"])
        t = norm_trigger(c["triggerType"])
        if t in ("Special", "Final", "Color"):
            trig_counts[t] += cnt

    # 1. Add Priority Aces / Raids / Iconic Specials / Finals
    raid_targets_needed = set()
    for cid in spec["priorityIds"]:
        if cid not in RAW_BY_ID:
            continue
        c = RAW_BY_ID[cid]
        cnt = 4 if c["id"] == spec["aceCardId"] or norm_trigger(c["triggerType"]) in ("Special", "Final") else 3
        if norm_trigger(c["triggerType"]) in ("Special", "Final"):
            cnt = min(4 - trig_counts[norm_trigger(c["triggerType"])], 4)
        if cnt > 0 and can_add(c, cnt):
            add_card(c, cnt)
            rm = re.search(r"\[Raid\]\s*<([^>]+)>", c["effect"] or "")
            if rm:
                raid_targets_needed.add(rm.group(1).strip())

    # 2. Ensure 1 Special Event (4x) and 1 Final Event (4x)
    if trig_counts["Special"] == 0:
        specs = [c for c in pool if norm_trigger(c["triggerType"]) == "Special" and c["type"] == "Event"]
        if specs and can_add(specs[0], 4):
            add_card(specs[0], 4)
    if trig_counts["Final"] == 0:
        fins = [c for c in pool if norm_trigger(c["triggerType"]) == "Final" and c["type"] == "Event"]
        if fins and can_add(fins[0], 4):
            add_card(fins[0], 4)

    # 3. Add Color Trigger (4x) — prefer 2-energy generator or iconic character!
    if trig_counts["Color"] == 0:
        cols = sorted(
            [c for c in pool if norm_trigger(c["triggerType"]) == "Color" and c["id"] not in used_ids],
            key=lambda c: (-c["genEnergy"], c["reqEnergy"]),
        )
        if cols and can_add(cols[0], 4):
            add_card(cols[0], 4)

    # 4. Add low-cost Raid bases (0E..3E) matching EVERY Raid card already added!
    for rt in sorted(raid_targets_needed):
        bases = sorted(
            [
                c for c in pool
                if c["type"] == "Character"
                and c["id"] not in used_ids
                and rt.lower() in c["name"].lower()
                and "[Raid]" not in (c["effect"] or "")
                and c["reqEnergy"] <= 3
            ],
            key=lambda c: (c["reqEnergy"], -c["genEnergy"], -c["bp"]),
        )
        # Always include at least 1 base per raid target (3-4 copies)
        for b in bases[:1]:
            if sum(n for _, n in selected) >= 46:
                break
            rem = 50 - sum(n for _, n in selected)
            cnt = min(4, rem)
            if cnt > 0 and can_add(b, cnt):
                add_card(b, cnt)

    # 5. Ensure at least 12 total 0-Energy starters (crucial for smooth Union Arena curve!)
    zero_count = sum(n for c, n in selected if c["type"] == "Character" and c["reqEnergy"] == 0)
    zero_cands = sorted(
        [c for c in pool if c["type"] == "Character" and c["reqEnergy"] == 0 and c["id"] not in used_ids],
        key=lambda c: (-c["bp"], -c["genEnergy"], c["id"]),
    )
    for z in zero_cands:
        if zero_count >= 12 or sum(n for _, n in selected) >= 46:
            break
        if can_add(z, 4):
            add_card(z, 4)
            zero_count += 4

    # 6. Ensure at least 8 total 2-Energy generators (crucial to hit 5E-7E bosses!)
    gen2_count = sum(n for c, n in selected if c["genEnergy"] >= 2)
    gen2_cands = sorted(
        [c for c in pool if c["genEnergy"] >= 2 and c["reqEnergy"] <= 3 and "[Raid]" not in (c["effect"] or "") and c["id"] not in used_ids],
        key=lambda c: (c["reqEnergy"], -c["bp"], c["id"]),
    )
    for g in gen2_cands:
        if gen2_count >= 8 or sum(n for _, n in selected) >= 48:
            break
        rem = 50 - sum(n for _, n in selected)
        cnt = min(4, rem)
        if cnt > 0 and can_add(g, cnt):
            add_card(g, cnt)
            gen2_count += cnt

    # 7. Fill remaining slots to exactly 50 with fun NON-RAID keyword characters (Step, Snipe, Impact, Damage 2, Double Block, Nullify Impact, Site)
    def score_filler(c):
        e = c["effect"] or ""
        sc = 0
        if "[Snipe]" in e:
            sc += 90
        if any(k in e for k in ("[Step]", "[Double Block]", "[Nullify Impact]", "[Impact", "[Damage")):
            sc += 50
        if c["type"] == "Site":
            sc += 35
        if c["reqEnergy"] in (1, 2, 3):
            sc += 25
        if c["genEnergy"] >= 2:
            sc += 15
        if c["reqEnergy"] >= 5:
            sc -= 20
        return -sc

    fillers = sorted(
        [c for c in pool if c["id"] not in used_ids and c["type"] in ("Character", "Site") and "[Raid]" not in (c["effect"] or "")],
        key=score_filler,
    )
    for fl in fillers:
        total = sum(n for _, n in selected)
        if total >= 50:
            break
        cnt = min(4, 50 - total)
        if can_add(fl, cnt):
            add_card(fl, cnt)

    # Trim if over 50 (shouldn't happen, safety guard)
    while sum(n for _, n in selected) > 50:
        # Reduce last non-ace entry
        for i in range(len(selected) - 1, -1, -1):
            c, n = selected[i]
            if c["id"] != spec["aceCardId"] and n > 1:
                selected[i] = (c, n - 1)
                break

    # Verify total == 50
    total = sum(n for _, n in selected)
    assert total == 50, f"Deck {spec['id']} has {total} cards!"
    return selected


def main():
    os.makedirs("src/data", exist_ok=True)
    all_cards = {}
    decks_out = []

    for spec in DECK_SPECS:
        sel = build_deck(spec)
        deck_entries = []
        for raw, cnt in sel:
            if raw["id"] not in all_cards:
                all_cards[raw["id"]] = compile_card(raw)
            deck_entries.append({"cardId": raw["id"], "count": cnt})
        decks_out.append({
            "id": spec["id"],
            "name": spec["name"],
            "ip": spec["ip"],
            "ipTitle": spec["ipTitle"],
            "color": spec["color"],
            "aceCardId": spec["aceCardId"],
            "rivalDeckId": spec["rivalDeckId"],
            "tagline": spec["tagline"],
            "archetype": spec["archetype"],
            "cards": deck_entries,
        })

    # Write src/data/cards.ts
    sorted_cards = dict(sorted(all_cards.items()))
    with open("src/data/cards.ts", "w", encoding="utf-8", newline="\n") as f:
        f.write("import type { CardDef } from '../engine/types';\n\n")
        f.write("export const CARDS: Record<string, CardDef> = ")
        f.write(json.dumps(sorted_cards, indent=2, ensure_ascii=False))
        f.write(";\n\n")
        f.write("export const CARD_LIST: CardDef[] = Object.values(CARDS);\n")

    # Write src/data/decks.ts
    with open("src/data/decks.ts", "w", encoding="utf-8", newline="\n") as f:
        f.write("import type { DeckDef } from '../engine/types';\n\n")
        f.write("export const DECKS: DeckDef[] = ")
        f.write(json.dumps(decks_out, indent=2, ensure_ascii=False))
        f.write(";\n\n")
        f.write("export const DECKS_BY_ID: Record<string, DeckDef> = Object.fromEntries(DECKS.map(d => [d.id, d]));\n")

    # Stats summary
    kw_counts = defaultdict(int)
    trig_counts = defaultdict(int)
    for c in sorted_cards.values():
        for k, v in c["keywords"].items():
            if v:
                kw_counts[k] += 1
        trig_counts[c["trigger"]] += 1

    print(f"Generated {len(sorted_cards)} unique official Bandai cards across {len(decks_out)} decks!")
    print("Keywords in pool:", dict(kw_counts))
    print("Triggers in pool:", dict(trig_counts))
    for d in decks_out:
        z = sum(e["count"] for e in d["cards"] if sorted_cards[e["cardId"]]["reqEnergy"] == 0 and sorted_cards[e["cardId"]]["type"] == "Character")
        g2 = sum(e["count"] for e in d["cards"] if sorted_cards[e["cardId"]]["genEnergy"] >= 2)
        rd = sum(e["count"] for e in d["cards"] if sorted_cards[e["cardId"]]["keywords"].get("raidTarget"))
        print(f"  {d['id']:20s} ({d['color']:6s}): {len(d['cards']):2d} unique | 0E={z:2d} | 2Gen={g2:2d} | Raid={rd:2d} | Ace={sorted_cards[d['aceCardId']]['name']}")


if __name__ == "__main__":
    main()
