#!/usr/bin/env python3
"""
Zero-cost Local Anime Kinetic Attack Cut-In Video Generator for Union Forge.
Renders 640x360 24fps 3.0s silent H.264 (+faststart, CRF 27) anime attack cut-ins directly
from each Raid/SR/Ace Character's high-resolution master art (art/masters/<slug>.png) with:
  - Dynamic anime camera zoom-push + dramatic impact recoil shake at t=1.15s
  - Color-keyed radiating anime speed lines matching the card's official Union Arena color
  - Crisp diagonal anime energy slash / beam discharge + controlled brightness punch (0.14*peak, NEVER blown out!)
  - Drifting glowing foreground energy sparks
Updates src/client/attackVideos.ts non-destructively with content-hashed ?v= URLs.
"""
import concurrent.futures
import hashlib
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

SCENES_PATH = Path("tools/art/scenes.json")
MASTERS_DIR = Path("art/masters")
OUT_DIR = Path("public/video/attacks")
MANIFEST_PATH = Path("src/client/attackVideos.ts")
OUT_DIR.mkdir(parents=True, exist_ok=True)

W, H = 640, 360
FPS = 24
FRAMES = 72  # 3.0s @ 24fps

COLOR_THEMES = {
    "Red":    ((255, 61, 110),  (254, 240, 138), (225, 29, 72)),
    "Blue":   ((41, 182, 255),  (224, 242, 254), (37, 99, 235)),
    "Yellow": ((255, 184, 46),  (254, 249, 195), (217, 119, 6)),
    "Green":  ((34, 211, 122),  (220, 252, 231), (16, 185, 129)),
    "Purple": ((168, 85, 247),  (243, 232, 255), (126, 34, 206)),
}


def build_speedlines_layer(accent_rgb: tuple[int, int, int], seed: int) -> np.ndarray:
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx, cy = W * 0.5, H * 0.48
    rng = np.random.default_rng(seed)
    for _ in range(44):
        ang = rng.uniform(0, 2 * math.pi)
        r0 = rng.uniform(135, 215)
        r1 = rng.uniform(360, 440)
        x0, y0 = cx + math.cos(ang) * r0, cy + math.sin(ang) * r0
        x1, y1 = cx + math.cos(ang) * r1, cy + math.sin(ang) * r1
        width = int(rng.choice([1, 2, 2, 3]))
        alpha = int(rng.uniform(75, 165))
        draw.line([(x0, y0), (x1, y1)], fill=(*accent_rgb, alpha), width=width)
    return np.asarray(img, dtype=np.float32)


def render_video(scene: dict, force: bool = False) -> tuple[str, str, int]:
    slug = scene["slug"]
    card_id = scene["cardId"]
    color = scene.get("color", "Blue")
    master_path = MASTERS_DIR / f"{slug}.png"
    out_path = OUT_DIR / f"{slug}.mp4"

    if out_path.exists() and out_path.stat().st_size > 15_000 and not force:
        return (card_id, slug, out_path.stat().st_size)

    base = Image.open(master_path).convert("RGB")
    bw, bh = base.size
    target_ar = W / H
    src_ar = bw / bh
    if src_ar < target_ar:
        crop_h = int(bw / target_ar)
        top = max(0, int((bh - crop_h) * 0.22))
        base = base.crop((0, top, bw, min(bh, top + crop_h)))
    else:
        crop_w = int(bh * target_ar)
        left = (bw - crop_w) // 2
        base = base.crop((left, 0, left + crop_w, bh))

    hi_w, hi_h = 896, 504
    base_hi = base.resize((hi_w, hi_h), Image.Resampling.LANCZOS)

    c_main, c_core, c_glow = COLOR_THEMES.get(color, COLOR_THEMES["Blue"])
    seed = int(hashlib.sha1(slug.encode()).hexdigest()[:8], 16)
    melee = (seed % 2) == 0
    rng = np.random.default_rng(seed)

    speed_a = build_speedlines_layer(c_main, seed)
    speed_b = build_speedlines_layer(c_core, seed + 77)
    sparks = [
        (
            rng.uniform(0.08 * W, 0.92 * W),
            rng.uniform(0.15 * H, 0.92 * H),
            rng.uniform(-95, 95),
            rng.uniform(-110, -25),
            rng.uniform(1.8, 4.0),
            rng.uniform(0.0, 1.0),
        )
        for _ in range(24)
    ]

    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-crf", "27", "-preset", "medium", "-movflags", "+faststart",
        str(out_path),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for f in range(FRAMES):
            t = f / (FRAMES - 1)
            if t < 0.35:
                zoom = 1.02 + 0.16 * ((t / 0.35) ** 2.1)
            elif t < 0.50:
                p = (t - 0.35) / 0.15
                zoom = 1.18 + 0.07 * math.sin(p * math.pi * 0.5)
            else:
                p = (t - 0.50) / 0.50
                zoom = 1.25 + 0.05 * p

            shake_x = shake_y = 0.0
            if 0.34 <= t <= 0.58:
                amp = 9.5 * (1.0 - (t - 0.34) / 0.24)
                shake_x = math.sin(f * 2.7) * amp
                shake_y = math.cos(f * 3.4) * amp * 0.7

            drift_x = (t - 0.5) * (22.0 if (seed & 1) == 0 else -22.0)
            crop_w = hi_w / zoom
            crop_h = hi_h / zoom
            cx = hi_w * 0.5 + drift_x + shake_x
            cy = hi_h * 0.46 + shake_y
            x0 = max(0.0, min(hi_w - crop_w, cx - crop_w * 0.5))
            y0 = max(0.0, min(hi_h - crop_h, cy - crop_h * 0.5))

            frame_img = base_hi.crop((x0, y0, x0 + crop_w, y0 + crop_h)).resize((W, H), Image.Resampling.BILINEAR)
            arr = np.asarray(frame_img, dtype=np.float32)

            # Controlled impact brightness punch (gotchas.md gundam-forge: 0.14*peak, never 26.0!)
            peak = math.exp(-((t - 0.40) / 0.13) ** 2)
            if peak > 0.02:
                arr = arr * (1.0 + 0.20 * peak) + np.array(c_main, dtype=np.float32) * (0.14 * peak)

            sl_strength = 0.34 + 0.60 * peak
            sl = speed_a if (f % 4) < 2 else speed_b
            sl_alpha = (sl[:, :, 3:4] / 255.0) * sl_strength
            arr = arr * (1.0 - sl_alpha * 0.38) + sl[:, :, :3] * sl_alpha

            if 0.28 <= t <= 0.74:
                fx = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                d = ImageDraw.Draw(fx)
                bt = (t - 0.28) / 0.46
                env = math.sin(bt * math.pi)
                if melee:
                    p0 = (int(-40 + bt * 180), int(H * 0.88 - bt * 90))
                    p1 = (int(W * 0.55 + bt * 260), int(H * 0.08 + bt * 110))
                    d.line([p0, p1], fill=(*c_glow, int(110 * env)), width=max(4, int(32 * env)))
                    d.line([p0, p1], fill=(*c_main, int(180 * env)), width=max(3, int(15 * env)))
                    d.line([p0, p1], fill=(*c_core, int(235 * env)), width=max(2, int(6 * env)))
                else:
                    ox, oy = int(W * 0.52), int(H * 0.46)
                    ex, ey = (W + 40, int(H * 0.26)) if (seed & 2) else (-40, int(H * 0.28))
                    d.line([(ox, oy), (ex, ey)], fill=(*c_glow, int(120 * env)), width=max(4, int(36 * env)))
                    d.line([(ox, oy), (ex, ey)], fill=(*c_main, int(190 * env)), width=max(3, int(17 * env)))
                    d.line([(ox, oy), (ex, ey)], fill=(255, 255, 255, int(240 * env)), width=max(2, int(6 * env)))
                fx_arr = np.asarray(fx, dtype=np.float32)
                fa = fx_arr[:, :, 3:4] / 255.0
                arr = arr + fx_arr[:, :, :3] * fa

            sp_img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            sd = ImageDraw.Draw(sp_img)
            for sx0, sy0, vx, vy, rad, phase in sparks:
                st = (t + phase) % 1.0
                sx = (sx0 + vx * st) % W
                sy = (sy0 + vy * st) % H
                a = int(185 * math.sin(st * math.pi))
                if a > 12:
                    sd.ellipse([sx - rad, sy - rad, sx + rad, sy + rad], fill=(*c_core, a))
            sp_arr = np.asarray(sp_img, dtype=np.float32)
            sa = sp_arr[:, :, 3:4] / 255.0
            arr = arr + sp_arr[:, :, :3] * sa

            proc.stdin.write(np.clip(arr, 0, 255).astype(np.uint8).tobytes())
    finally:
        proc.stdin.close()
        rc = proc.wait()
        if rc != 0:
            raise RuntimeError(f"ffmpeg failed for {slug} rc={rc}")

    return (card_id, slug, out_path.stat().st_size)


def hash_file(p: Path) -> str:
    return hashlib.sha1(p.read_bytes()).hexdigest()[:8]


def main() -> None:
    force = "--force" in sys.argv
    scenes = json.loads(SCENES_PATH.read_text(encoding="utf-8"))
    # Generate videos for all Raid / SR / 4000+ BP Ace Characters whose master art exists!
    targets = [
        s for s in scenes
        if s["type"] == "Character" and s.get("isAceOrRaid") and (MASTERS_DIR / f"{s['slug']}.png").exists()
    ]
    print(f"Generating {len(targets)} 3s 640x360 anime kinetic attack cut-ins...", flush=True)

    mapping = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        futs = [ex.submit(render_video, s, force) for s in targets]
        for fut in concurrent.futures.as_completed(futs):
            cid, slug, sz = fut.result()
            mp4 = OUT_DIR / f"{slug}.mp4"
            mapping[cid] = f"./video/attacks/{slug}.mp4?v={hash_file(mp4)}"

    sorted_map = dict(sorted(mapping.items()))
    ts = f"""/**
 * Generated 3-second 640x360 H.264 attack cut-in video manifest (verified by tools/check-art.mjs).
 */
export const ATTACK_VIDEO_MANIFEST: Record<string, string> = {json.dumps(sorted_map, indent=2)};

export function getAttackVideoUrl(cardId: string): string | null {{
  return ATTACK_VIDEO_MANIFEST[cardId] ?? null;
}}
"""
    MANIFEST_PATH.write_text(ts, encoding="utf-8", newline="\n")
    total_mb = sum((OUT_DIR / f"{s['slug']}.mp4").stat().st_size for s in targets) / (1024 * 1024)
    print(f"DONE: {len(sorted_map)} attack cut-in MP4s ({total_mb:.2f} MB total) written to src/client/attackVideos.ts.")


if __name__ == "__main__":
    main()
