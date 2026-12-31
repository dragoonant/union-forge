#!/usr/bin/env python3
"""
Batched 4K 3x3 Gemini Sheet Generator (Rule 41 & Rule 44: 9 cards per API call!)
Uses Modern Sakuga Anime Key-Visual style (PLAN D4) approved by owner.

Usage:
  python tools/art/gen-sheets.py --only=sheet-01-character   # 1-sheet smoke test first!
  python tools/art/gen-sheets.py                             # Generate all remaining sheets
  python tools/art/gen-sheets.py --playmat                   # Generate Prism Crossover Stadium playmat
"""
import base64
import concurrent.futures
import json
import os
import sys
import time
from pathlib import Path
from google import genai

REPO_ROOT = Path(__file__).resolve().parents[2]
ENV_PATH = REPO_ROOT / ".env"
PLAN_PATH = REPO_ROOT / "art" / "audition" / "sheets-plan.json"


def load_env(path: Path) -> None:
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ[k.strip()] = v.strip().strip('"').strip("'")


def build_sheet_prompt(sheet: dict) -> str:
    cards = sheet["cards"]
    cat = sheet["category"]

    if cat == "CHARACTER":
        style_note = (
            "Unified art style across all 9 panels: modern high-budget Japanese sakuga anime key-visual cel illustration, "
            "full heroic anime character proportions (tall athletic anime anatomy, NEVER chibi or super-deformed), "
            "razor-sharp tapered black cel ink linework, luminous multi-layered studio anime cel shading, vivid rim lighting, "
            "dynamic kinetic elemental energy effects, cinematic theatrical composition, completely wordless and untitled."
        )
    else:
        style_note = (
            "Unified art style across all 9 panels: dramatic modern Japanese sakuga anime theatrical key-visual scene illustration, "
            "full heroic anime proportions for all characters, crisp tapered cel ink outlines, rich cinematic lighting, "
            "sweeping multi-subject action choreography or grand atmospheric vistas, completely wordless and untitled."
        )

    lines = [
        "An exact, rigid, edge-to-edge 3 columns by 3 rows (3x3) grid sheet containing 9 completely separate, "
        "independent 4:3 rectangular 2D Japanese anime collector illustrations, separated strictly by razor-thin "
        "uniform solid black (#000000) straight grid divider lines (4 pixels wide) with zero outer margin, zero padding, "
        "zero borders, zero rounded corners, zero text, zero letters, zero numbers, wordless and untitled. Every single "
        "one of the 9 panels is an exact equal one-third width by one-third height rectangle filled edge-to-edge with its "
        "own completely distinct setting, lighting, camera angle, and action.",
        "",
        style_note,
        "",
        "Exact 9 panels (left-to-right, top-to-bottom):",
    ]

    for idx in range(9):
        row = idx // 3 + 1
        col = idx % 3 + 1
        if idx < len(cards):
            c = cards[idx]
            lines.append(f"Row {row} Column {col}: {c['subject']}.")
        else:
            lines.append(f"Row {row} Column {col}: Solid uniform flat pitch-black (#000000) empty panel.")

    return "\n".join(lines)


def call_gemini_image(prompt: str, aspect_ratio: str = "4:3", image_size: str = "4K") -> bytes:
    client = genai.Client(http_options={"api_version": "v1beta", "timeout": 300_000})
    last_err = None
    for attempt in range(1, 5):
        try:
            interaction = client.interactions.create(
                model="gemini-nano-banana-3",
                input=prompt,
                response_modalities=["image"],
                generation_config={"thinking_level": "medium"},
                response_format={
                    "type": "image",
                    "aspect_ratio": aspect_ratio,
                    "image_size": image_size,
                    "mime_type": "image/png",
                },
            )
            img = interaction.output_image
            if not img or not img.data:
                raise RuntimeError(f"No image returned (status={getattr(interaction, 'status', '?')})")
            return base64.b64decode(img.data)
        except Exception as e:
            last_err = e
            msg = str(e)
            if "429" in msg or "RESOURCE_EXHAUSTED" in msg or "quota" in msg.lower():
                if attempt >= 2:
                    raise
                time.sleep(8 * attempt)
            else:
                time.sleep(3 * attempt)
    raise RuntimeError(f"Gemini image call failed: {last_err}")


def generate_playmat(force: bool = False) -> None:
    out_path = REPO_ROOT / "art" / "masters" / "prism-stadium.png"
    if out_path.exists() and out_path.stat().st_size > 200_000 and not force:
        print(f"[CACHED] playmat -> {out_path}")
        return
    prompt = (
        "Top-down flat-perspective Japanese anime TCG tabletop playmat illustration for a futuristic obsidian-and-glass "
        "Prism Crossover Stadium arena, symmetrical top-and-bottom dual battle deck layout with subtle glowing five-color "
        "prismatic energy conduits (crimson, sapphire, gold, emerald, violet) converging toward a sleek dark glass central "
        "horizon line, refined subtle geometric manga speed-cuts and dark sapphire architectural floor tiling, rich atmospheric "
        "depth with clean low-noise dark center zones so trading cards remain effortlessly readable on top, completely wordless, "
        "zero text, zero letters, zero numbers, zero logos, pure 2D high-budget anime architectural backdrop."
    )
    t0 = time.time()
    raw = call_gemini_image(prompt, aspect_ratio="16:9", image_size="2K")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(raw)
    print(f"[OK] playmat -> {out_path} ({len(raw)//1024} KB in {time.time()-t0:.1f}s)", flush=True)


def generate_sheet(sheet: dict, force: bool = False) -> dict:
    out_path = REPO_ROOT / sheet["file"]
    if out_path.exists() and out_path.stat().st_size > 200_000 and not force:
        return {"id": sheet["id"], "status": "cached", "bytes": out_path.stat().st_size}
    t0 = time.time()
    raw = call_gemini_image(build_sheet_prompt(sheet), aspect_ratio="4:3", image_size="4K")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(raw)
    return {"id": sheet["id"], "status": "ok", "bytes": len(raw), "sec": round(time.time() - t0, 1)}


def main() -> None:
    load_env(ENV_PATH)
    args = sys.argv[1:]
    force = "--force" in args
    only = next((a.split("=", 1)[1] for a in args if a.startswith("--only=")), None)
    playmat_only = "--playmat" in args
    workers = next((int(a.split("=", 1)[1]) for a in args if a.startswith("--workers=")), 3)

    if playmat_only:
        generate_playmat(force=force)
        return

    plan = json.loads(PLAN_PATH.read_text(encoding="utf-8"))
    sheets = plan["sheets"]
    if only:
        sheets = [s for s in sheets if s["id"] == only]
        if not sheets:
            print(f"No sheet matching {only}", file=sys.stderr)
            sys.exit(1)

    print(f"Generating {len(sheets)} 3x3 sheets (workers={workers})...", flush=True)
    ok = 0
    failed = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {ex.submit(generate_sheet, s, force): s["id"] for s in sheets}
        for fut in concurrent.futures.as_completed(futs):
            sid = futs[fut]
            try:
                res = fut.result()
                ok += 1
                print(f"  [{res['status'].upper()}] {sid} ({res['bytes']//1024} KB)", flush=True)
            except Exception as e:
                failed += 1
                print(f"  [FAIL] {sid}: {e}", file=sys.stderr, flush=True)

    print(f"Done: {ok} ok/cached, {failed} failed.")
    if failed > 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
