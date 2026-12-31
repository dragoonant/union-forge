#!/usr/bin/env python3
"""
Fetch official Bandai NA Union Arena card metadata for our 8 Wave-1 IPs
into gitignored docs/sources/bandai-cards.json.

Sources: https://www.unionarena-tcg.com/na/cardlist/
"""
import concurrent.futures
import html as html_lib
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

SETS = [
    ("BLC", "UE01ST", "591001", "BLEACH: Thousand-Year Blood War [UE01ST]"),
    ("BLC", "UE01BT", "591101", "BLEACH: Thousand-Year Blood War [UE01BT]"),
    ("HTR", "UE02ST", "591002", "HUNTER X HUNTER [UE02ST]"),
    ("HTR", "UE02BT", "591102", "HUNTER X HUNTER [UE02BT]"),
    ("JJK", "UE03ST", "591003", "JUJUTSU KAISEN [UE03ST]"),
    ("JJK", "UE03BT", "591103", "JUJUTSU KAISEN [UE03BT]"),
    ("CGH", "UE04BT", "591104", "CODE GEASS Lelouch of the Rebellion [UE04BT]"),
    ("KMY", "UE05ST", "591005", "Demon Slayer: Kimetsu no Yaiba [UE05ST]"),
    ("KMY", "UE05BT", "591105", "Demon Slayer: Kimetsu no Yaiba [UE05BT]"),
    ("OPM", "UE06ST", "591006", "ONE PUNCH MAN [UE06ST]"),
    ("OPM", "UE06BT", "591106", "ONE PUNCH MAN [UE06BT]"),
    ("SAO", "UE07ST", "591007", "Sword Art Online [UE07ST]"),
    ("SAO", "UE07BT", "591107", "Sword Art Online [UE07BT]"),
    ("AOT", "UE10ST", "591010", "Attack on Titan [UE10ST]"),
    ("AOT", "UE10BT", "591110", "Attack on Titan [UE10BT]"),
]

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}


def fetch(url, post_data=None, retries=3):
    data = urllib.parse.urlencode(post_data).encode("utf-8") if post_data else None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, data=data, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=25) as r:
                return r.read().decode("utf-8", errors="replace")
        except Exception as e:
            if attempt == retries - 1:
                raise
            time.sleep(0.8 * (attempt + 1))


def clean_html_with_icons(raw):
    # Replace <img ... alt="X"> with [X]
    def repl_img(m):
        tag = m.group(0)
        alt_m = re.search(r'alt="([^"]*)"', tag)
        src_m = re.search(r'src="([^"]*)"', tag)
        alt = alt_m.group(1).strip() if alt_m else ""
        src = src_m.group(1) if src_m else ""
        # Check numbered energy/impact icons
        if "ico_impact" in src:
            num = re.search(r"impact(\d+)", src)
            if num and not any(c.isdigit() for c in alt):
                return f"[Impact {num.group(1)}]"
        if "ico_damage" in src:
            num = re.search(r"damage(\d+)", src)
            if num and not any(c.isdigit() for c in alt):
                return f"[Damage {num.group(1)}]"
        if "ico_ap" in src:
            num = re.search(r"ap(\d+)", src)
            if num:
                return f"[AP {num.group(1)}]"
        return f"[{alt}]" if alt else ""

    text = re.sub(r"<img[^>]+>", repl_img, raw)
    text = re.sub(r"<br\s*/?>", "\n", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = html_lib.unescape(text)
    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in text.splitlines()]
    return "\n".join(ln for ln in lines if ln)


def parse_energy_icon(raw_dd):
    # e.g. ico_character_energy_blue4.png, ico_event_energy_red3.png, ico_field_energy_yellow3.png, ico_resource_energy_red2.png
    m = re.search(r"ico_[a-z]+_energy_([a-z]+)(\d+)\.png", raw_dd)
    if m:
        return m.group(1).capitalize(), int(m.group(2))
    m2 = re.search(r'alt="([A-Za-z]+)(\d*)[-+]?"', raw_dd)
    if m2:
        return m2.group(1).capitalize(), int(m2.group(2)) if m2.group(2) else 0
    return "Colorless", 0


def parse_card_detail(ip_code, set_code, card_no, detail_html):
    name_m = re.search(r'<h2 class="cardNameCol">(.*?)</h2>', detail_html, re.S)
    rarity_m = re.search(r'<span class="rareData">(.*?)</span>', detail_html, re.S)
    need_m = re.search(r'<dl class="cardDataCol needEnergyData">.*?<dd class="cardDataContents">(.*?)</dd>', detail_html, re.S)
    ap_m = re.search(r'<dl class="cardDataCol apData">.*?<dd class="cardDataContents">(.*?)</dd>', detail_html, re.S)
    cat_m = re.search(r'<dl class="cardDataCol categoryData">.*?<dd class="cardDataContents">(.*?)</dd>', detail_html, re.S)
    bp_m = re.search(r'<dl class="cardDataCol bpData">.*?<dd class="cardDataContents">(.*?)</dd>', detail_html, re.S)
    attr_m = re.search(r'<dl class="cardDataCol attributeData">.*?<dd class="cardDataContents">(.*?)</dd>', detail_html, re.S)
    gen_m = re.search(r'<dl class="cardDataCol generatedEnergyData">.*?<dd class="cardDataContents">(.*?)</dd>', detail_html, re.S)
    eff_m = re.search(r'<dl class="cardDataCol effectData">.*?<dd class="cardDataContents">(.*?)</dd>', detail_html, re.S)
    trig_m = re.search(r'<dl class="cardDataCol triggerData">.*?<dd class="cardDataContents">(.*?)</dd>', detail_html, re.S)

    name = html_lib.unescape(re.sub(r"<[^>]+>", "", name_m.group(1)).strip()) if name_m else card_no
    rarity = rarity_m.group(1).strip() if rarity_m else ""
    card_type = re.sub(r"<[^>]+>", "", cat_m.group(1)).strip() if cat_m else "Unknown"
    color, req_energy = parse_energy_icon(need_m.group(1)) if need_m else ("Colorless", 0)
    gen_color, gen_energy = parse_energy_icon(gen_m.group(1)) if gen_m else (color, 0)
    ap_str = re.sub(r"[^0-9]", "", ap_m.group(1)) if ap_m else "0"
    ap_cost = int(ap_str) if ap_str else 0
    bp_str = re.sub(r"[^0-9]", "", bp_m.group(1)) if bp_m else "0"
    bp = int(bp_str) if bp_str else 0
    affinity = html_lib.unescape(re.sub(r"<[^>]+>", "", attr_m.group(1)).strip()) if attr_m else "-"
    effect = clean_html_with_icons(eff_m.group(1)) if eff_m else ""
    trigger = clean_html_with_icons(trig_m.group(1)) if trig_m else ""

    # Parse trigger icon specifically
    trig_type = "None"
    if trig_m:
        t_raw = trig_m.group(1)
        tm = re.search(r'ico_([a-z_]+)_trigger\.png', t_raw)
        if tm:
            trig_type = tm.group(1)
        else:
            am = re.search(r'alt="([^"]+)"', t_raw)
            if am:
                trig_type = am.group(1)

    return {
        "id": card_no,
        "ip": ip_code,
        "set": set_code,
        "name": name,
        "rarity": rarity,
        "type": card_type,
        "color": color,
        "reqEnergy": req_energy,
        "apCost": ap_cost,
        "bp": bp,
        "genColor": gen_color if gen_energy > 0 else color,
        "genEnergy": gen_energy,
        "affinity": affinity,
        "effect": effect,
        "triggerType": trig_type,
        "trigger": trigger,
    }


def main():
    out_dir = os.path.join("docs", "sources")
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "bandai-cards.json")

    all_links = []
    for ip_code, set_code, series_id, label in SETS:
        html = fetch("https://www.unionarena-tcg.com/na/cardlist/index.php?search=true", {"series": series_id})
        links = list(dict.fromkeys(re.findall(r'detail_iframe\.php\?card_no=([^"\'&]+)', html)))
        # Skip Action Point cards (AP01..)
        links = [c for c in links if "-AP" not in c and "_p" not in c.lower()]
        print(f"{set_code} ({ip_code}): {len(links)} cards", flush=True)
        for c in links:
            all_links.append((ip_code, set_code, c))

    # Deduplicate by card_no
    seen = set()
    unique_jobs = []
    for item in all_links:
        if item[2] not in seen:
            seen.add(item[2])
            unique_jobs.append(item)
    print(f"Fetching {len(unique_jobs)} unique card detail pages...", flush=True)

    cards = []
    errors = []

    def worker(job):
        ip_code, set_code, card_no = job
        url = "https://www.unionarena-tcg.com/na/cardlist/detail_iframe.php?card_no=" + urllib.parse.quote(card_no)
        d = fetch(url)
        return parse_card_detail(ip_code, set_code, card_no, d)

    with concurrent.futures.ThreadPoolExecutor(max_workers=16) as ex:
        futs = {ex.submit(worker, j): j for j in unique_jobs}
        done = 0
        for fut in concurrent.futures.as_completed(futs):
            done += 1
            try:
                cards.append(fut.result())
            except Exception as e:
                errors.append((futs[fut][2], str(e)))
            if done % 150 == 0 or done == len(unique_jobs):
                print(f"  progress: {done}/{len(unique_jobs)} (errors: {len(errors)})", flush=True)

    cards.sort(key=lambda c: c["id"])
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(cards, f, indent=2, ensure_ascii=False)
    print(f"Wrote {len(cards)} cards to {out_path} ({len(errors)} errors)")
    if errors:
        print("Errors:", errors[:10])


if __name__ == "__main__":
    main()
