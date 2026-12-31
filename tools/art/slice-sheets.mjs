#!/usr/bin/env node
/**
 * Smart 3x3 Grid Auto-Slicer + Non-Destructive Content-Hashed Art Manifest Builder.
 * Detects exact solid-black divider bands on each 4K 3x3 sheet, slices safely inside every cell
 * (trimming bottom 4% anti-signature margin per card-games.md §7), writes PNG masters to
 * art/masters/<slug>.png and 512x384 WebP (q88) to public/art/cards/<slug>.webp,
 * encodes playmat if present, and non-destructively merges src/client/artManifest.ts.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const PLAN_PATH = path.resolve('art/audition/sheets-plan.json');
const MASTERS_DIR = path.resolve('art/masters');
const OUT_DIR = path.resolve('public/art/cards');
const PLAYMAT_MASTER = path.resolve('art/masters/prism-stadium.png');
const PLAYMAT_OUT = path.resolve('public/art/playmat/prism-stadium.webp');
const MANIFEST_PATH = path.resolve('src/client/artManifest.ts');

fs.mkdirSync(MASTERS_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(PLAYMAT_OUT), { recursive: true });

function findDividerBand(means, searchStart, searchEnd, fallbackCenter) {
  let minVal = Infinity;
  let minIdx = fallbackCenter;
  for (let i = searchStart; i <= searchEnd; i++) {
    if (means[i] < minVal) {
      minVal = means[i];
      minIdx = i;
    }
  }
  if (minVal < 28) {
    let lo = minIdx;
    let hi = minIdx;
    const maxLo = Math.max(searchStart, minIdx - 14);
    const maxHi = Math.min(searchEnd, minIdx + 14);
    while (lo > maxLo && means[lo - 1] < 28) lo--;
    while (hi < maxHi && means[hi + 1] < 28) hi++;
    return { lo, hi, minVal, found: true };
  }
  return { lo: fallbackCenter - 2, hi: fallbackCenter + 2, minVal, found: false };
}

function findOuterTrim(means, fromStart, maxScan) {
  const n = means.length;
  if (fromStart) {
    let i = 0;
    while (i < maxScan && means[i] < 28) i++;
    return i;
  } else {
    let i = n - 1;
    while (i > n - 1 - maxScan && means[i] < 28) i--;
    return i + 1;
  }
}

async function detectGridBounds(filePath) {
  const { data, info } = await sharp(filePath).greyscale().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const colMeans = new Float64Array(W);
  const rowMeans = new Float64Array(H);

  for (let y = 0; y < H; y++) {
    let rSum = 0;
    const rowOff = y * W;
    for (let x = 0; x < W; x++) {
      const v = data[rowOff + x];
      rSum += v;
      colMeans[x] += v;
    }
    rowMeans[y] = rSum / W;
  }
  for (let x = 0; x < W; x++) colMeans[x] /= H;

  const x0 = findOuterTrim(colMeans, true, Math.floor(W * 0.03));
  const x3 = findOuterTrim(colMeans, false, Math.floor(W * 0.03));
  const y0 = findOuterTrim(rowMeans, true, Math.floor(H * 0.03));
  const y3 = findOuterTrim(rowMeans, false, Math.floor(H * 0.03));
  const effW = x3 - x0;
  const effH = y3 - y0;

  const v1 = findDividerBand(colMeans, x0 + Math.floor(effW * 0.29), x0 + Math.floor(effW * 0.375), x0 + Math.round(effW / 3));
  const v2 = findDividerBand(colMeans, x0 + Math.floor(effW * 0.625), x0 + Math.floor(effW * 0.71), x0 + Math.round((effW * 2) / 3));
  const h1 = findDividerBand(rowMeans, y0 + Math.floor(effH * 0.29), y0 + Math.floor(effH * 0.375), y0 + Math.round(effH / 3));
  const h2 = findDividerBand(rowMeans, y0 + Math.floor(effH * 0.625), y0 + Math.floor(effH * 0.71), y0 + Math.round((effH * 2) / 3));

  const inset = Math.max(8, Math.round(W * 0.004));
  return {
    W,
    H,
    colRanges: [
      [x0 + inset, v1.lo - inset],
      [v1.hi + inset, v2.lo - inset],
      [v2.hi + inset, x3 - inset],
    ],
    rowRanges: [
      [y0 + inset, h1.lo - inset],
      [h1.hi + inset, h2.lo - inset],
      [h2.hi + inset, y3 - inset],
    ],
    dividers: { v1, v2, h1, h2 },
  };
}

function hashFile(p) {
  return crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
}

function parseExistingRecord(src, marker) {
  const idx = src.indexOf(marker);
  if (idx === -1) return {};
  const open = src.indexOf('{', idx);
  const close = src.indexOf('};', open);
  if (open === -1 || close === -1) return {};
  try {
    return JSON.parse(src.slice(open, close + 1));
  } catch {
    return {};
  }
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(PLAN_PATH, 'utf8'));
  const existingSrc = fs.existsSync(MANIFEST_PATH) ? fs.readFileSync(MANIFEST_PATH, 'utf8') : '';
  const playmatMap = parseExistingRecord(existingSrc, 'export const PLAYMAT_ART_MANIFEST');
  const cardMap = parseExistingRecord(existingSrc, 'export const CARD_ART_MANIFEST');

  if (fs.existsSync(PLAYMAT_MASTER)) {
    await sharp(PLAYMAT_MASTER)
      .resize(1920, 1080, { fit: 'cover' })
      .webp({ quality: 86 })
      .toFile(PLAYMAT_OUT);
    playmatMap['prism-stadium'] = `./art/playmat/prism-stadium.webp?v=${hashFile(PLAYMAT_OUT)}`;
    console.log('[OK] Encoded playmat -> public/art/playmat/prism-stadium.webp');
  }

  let sliced = 0;
  let exactSheets = 0;
  let totalSheetsFound = 0;

  for (const sh of plan.sheets) {
    const sheetPath = path.resolve(sh.file);
    if (!fs.existsSync(sheetPath)) continue;
    totalSheetsFound++;
    const { colRanges, rowRanges, dividers } = await detectGridBounds(sheetPath);
    const exact = dividers.v1.found && dividers.v2.found && dividers.h1.found && dividers.h2.found;
    if (exact) exactSheets++;

    for (let idx = 0; idx < sh.cards.length; idx++) {
      const card = sh.cards[idx];
      const r = Math.floor(idx / 3);
      const c = idx % 3;
      const [x1, x2] = colRanges[c];
      const [y1, y2] = rowRanges[r];
      const cw = Math.max(64, x2 - x1);
      // Trim bottom 4% inside cell to prevent stray artist signatures (card-games.md §7)
      const ch = Math.max(64, Math.round((y2 - y1) * 0.96));

      const masterOut = path.join(MASTERS_DIR, `${card.slug}.png`);
      const webpOut = path.join(OUT_DIR, `${card.slug}.webp`);

      await sharp(sheetPath).extract({ left: x1, top: y1, width: cw, height: ch }).png().toFile(masterOut);
      await sharp(masterOut)
        .resize(512, 384, { fit: 'cover', position: 'attention' })
        .webp({ quality: 88 })
        .toFile(webpOut);

      cardMap[card.cardId] = `./art/cards/${card.slug}.webp?v=${hashFile(webpOut)}`;
      sliced++;
    }
    console.log(`  [SLICED] ${sh.id}: ${sh.cards.length} cards (dividers=${exact ? 'EXACT' : 'FALLBACK'})`);
  }

  const sortedCards = Object.fromEntries(Object.entries(cardMap).sort((a, b) => a[0].localeCompare(b[0])));
  const sortedPlaymat = Object.fromEntries(Object.entries(playmatMap).sort((a, b) => a[0].localeCompare(b[0])));

  const outTs = `/**
 * Generated WebP card & playmat art manifest (verified by tools/check-art.mjs).
 * All paths resolve relative to index.html (\`./art/...\`) with content-hashed ?v= cache busting.
 */
export const PLAYMAT_ART_MANIFEST: Record<string, string> = ${JSON.stringify(sortedPlaymat, null, 2)};

export const CARD_ART_MANIFEST: Record<string, string> = ${JSON.stringify(sortedCards, null, 2)};

export function getCardArtUrl(cardId: string): string | null {
  return CARD_ART_MANIFEST[cardId] ?? null;
}

export function getPlaymatArtUrl(key = 'prism-stadium'): string | null {
  return PLAYMAT_ART_MANIFEST[key] ?? null;
}
`;
  fs.writeFileSync(MANIFEST_PATH, outTs, 'utf8');
  console.log(`Slicer DONE: ${sliced} cards sliced across ${totalSheetsFound} sheets (${exactSheets}/${totalSheetsFound} dividers=EXACT), ${Object.keys(sortedCards).length} manifest entries.`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
