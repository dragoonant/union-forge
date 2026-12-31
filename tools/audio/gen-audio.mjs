#!/usr/bin/env node
/**
 * ElevenLabs Multi-Take SFX & Arranged ~55s Anime Battle BGM Generator for Union Forge.
 * - Multi-take SFX: eleven_text_to_sound_v2 (-17 dB mean, peak <= -1.2 dB via linear volumedetect gain per gotchas.md!)
 * - 6 Arranged ~55s strictly instrumental anime battle tracks (-16 LUFS stereo, zero dead air, 25ms micro-fades)
 * - Updates src/audio/bgmManifest.ts with exact content-hashed ?v= URLs.
 */
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

dns.setDefaultResultOrder('ipv4first');

const envPath = path.resolve('.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const args = process.argv.slice(2);
const sfxOnly = args.includes('--sfx-only');
const bgmOnly = args.includes('--bgm-only');
const force = args.includes('--force');

const RAW_SFX = path.resolve('audio/raw-sfx');
const RAW_BGM = path.resolve('audio/raw-bgm');
const OUT_SFX = path.resolve('public/audio/sfx');
const OUT_BGM = path.resolve('public/audio/bgm');
fs.mkdirSync(RAW_SFX, { recursive: true });
fs.mkdirSync(RAW_BGM, { recursive: true });
fs.mkdirSync(OUT_SFX, { recursive: true });
fs.mkdirSync(OUT_BGM, { recursive: true });

const SFX_SPECS = [
  { id: 'card-play', takes: 3, sec: 0.9, prompt: 'Crisp sleeved trading card snapping decisively onto a sleek glass stadium tabletop with a clean holographic lock click, close microphone, loud, full volume, no music, no voices' },
  { id: 'raid', takes: 2, sec: 1.4, prompt: 'Dramatic Japanese shonen anime power-up evolution surge with rising crystalline prism chime and explosive electric aura burst, loud, full volume, no voices' },
  { id: 'attack', takes: 3, sec: 1.1, prompt: 'High-speed Japanese anime sword slash and kinetic energy wave impact whoosh with sharp thunder crack, loud, full volume, no music, no voices' },
  { id: 'block', takes: 2, sec: 1.0, prompt: 'Resonant energy barrier clash and metallic blade parry spark deflecting a heavy strike, anime combat foley, loud, full volume, no voices' },
  { id: 'ko', takes: 2, sec: 1.4, prompt: 'Crystalline anime shatter explosion with punchy sub-bass detonation and sparkling prism shards scattering, loud, full volume, no voices' },
  { id: 'life-hit', takes: 2, sec: 1.2, prompt: 'Glowing glass life barrier cracking and shattering with a dramatic anime impact chime and deep bass thump, loud, full volume, no voices' },
  { id: 'trigger', takes: 2, sec: 1.2, prompt: 'Bright heroic anime comeback counter-trigger flash chime with ascending prism arpeggio and crisp snap, loud, full volume, no voices' },
  { id: 'ui-click', takes: 2, sec: 0.5, prompt: 'Clean crisp futuristic glass UI confirmation click with subtle crystalline ping, close microphone, full volume, no music, no voices' },
  { id: 'coin', takes: 1, sec: 1.1, prompt: 'Spinning metallic gold tournament coin flipping cleanly through the air with a bright shimmering ring landing, full volume, no voices' },
  { id: 'victory', takes: 1, sec: 2.2, prompt: 'Triumphant Japanese anime victory orchestral brass and shimmering synth fanfare sting chord, crisp studio mix, full volume, no voices' },
  { id: 'defeat', takes: 1, sec: 1.8, prompt: 'Dramatic sci-fi arena visor crack followed by a descending low-pass electronic power-down drop, full volume, no voices' },
];

const BGM_SPECS = [
  {
    id: 'prism-overture',
    title: 'Prism Crossover Overture',
    subtitle: 'High-Tempo Shonen Opening Anthem',
    ipTag: 'ARENA',
    durationSec: 54,
    prompt: 'High-energy modern Japanese shonen anime opening rock-electronic instrumental arrangement in A minor at 138 BPM, dazzling twin distorted guitars, bright soaring synth brass lead melody, punchy driving anime rock drums with rapid snare fills, glittering prism synth arpeggios, continuous full energy from first beat to last beat for seamless looping and DJ crossfading, strictly instrumental, no vocals, no singing, no fade-out',
  },
  {
    id: 'cursed-domain',
    title: 'Hollow Domain Surge',
    subtitle: 'Dark Urban Trap-Rock & Strings',
    ipTag: 'JJK',
    durationSec: 54,
    prompt: 'Sleek modern urban dark-fantasy Japanese anime battle instrumental arrangement in D minor at 132 BPM, sharp urgent staccato orchestral strings over punchy modern hip-hop rock drums and deep bassline, dramatic electric guitar riffs and eerie shimmering bell synth motif, relentless driving momentum from start to finish for seamless looping and crossfading, strictly instrumental, no vocals, no singing, no fade-out',
  },
  {
    id: 'soul-blade',
    title: 'Bankai Resonance',
    subtitle: 'Flamenco Guitar & Heroic Metal',
    ipTag: 'BLC',
    durationSec: 54,
    prompt: 'Fierce stylish Japanese sword-battle anime instrumental arrangement in E minor at 136 BPM, passionate rapid Spanish flamenco acoustic guitar flourishes trading riffs with blistering distorted electric metal guitar, heroic soaring lead melody, tight energetic rock drums and driving bass, continuous steady intensity from first bar to last bar for seamless looping and crossfading, strictly instrumental, no vocals, no singing, no fade-out',
  },
  {
    id: 'crimson-breath',
    title: 'Hinokami Dance',
    subtitle: 'Taiko Drums, Shakuhachi & Strings',
    ipTag: 'KMY',
    durationSec: 54,
    prompt: 'Passionate sweeping Japanese historical fantasy anime battle instrumental arrangement in D minor at 134 BPM, thundering taiko drums fused with modern rock percussion, soaring expressive shakuhachi flute and fiery solo violin lead melody, urgent sweeping orchestral strings and koto plucks, continuous exhilarating groove from first beat to last beat for seamless looping and crossfading, strictly instrumental, no vocals, no singing, no fade-out',
  },
  {
    id: 'geass-gambit',
    title: 'Checkmate Rebellion',
    subtitle: 'Virtuoso Piano, Strings & Breakbeat',
    ipTag: 'CGH',
    durationSec: 54,
    prompt: 'Dramatic theatrical Japanese strategy anime orchestral-rock instrumental arrangement in C minor at 132 BPM, virtuosic rapid classical grand piano arpeggios, urgent soaring cello and violin theme, bold heroic French horns, crisp kinetic electronic breakbeat layered with rock drums, continuous mastermind battle momentum from start to finish for seamless looping and crossfading, strictly instrumental, no vocals, no singing, no fade-out',
  },
  {
    id: 'titan-impact',
    title: 'Wings of Impact',
    subtitle: 'Epic Brass, Rock & Percussion',
    ipTag: 'AOT',
    durationSec: 54,
    prompt: 'Monumental high-stakes Japanese action anime symphonic-rock battle instrumental arrangement in E minor at 136 BPM, thunderous cinematic war drums and pounding double-kick rock kit, heroic soaring brass fanfare and aggressive distorted power-chord guitars, blazing string ostinato driving relentlessly from start to finish for seamless looping and crossfading, strictly instrumental, no vocals, no singing, no fade-out',
  },
];

function probeDuration(filePath) {
  const res = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath], { encoding: 'utf8' });
  const v = Number(String(res.stdout || '').trim());
  return Number.isFinite(v) ? v : 0;
}

function measureVol(filePath) {
  const volRes = spawnSync('ffmpeg', ['-hide_banner', '-i', filePath, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
  const stderr = String(volRes.stderr || '');
  const meanM = stderr.match(/mean_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
  const peakM = stderr.match(/max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
  return {
    meanDb: meanM ? Number(meanM[1]) : -90,
    peakDb: peakM ? Number(peakM[1]) : -90,
  };
}

function measureLufs(filePath) {
  const res = spawnSync('ffmpeg', ['-hide_banner', '-i', filePath, '-af', 'aresample=48000,ebur128=framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = [...String(res.stderr || '').matchAll(/I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g)];
  return m.length > 0 ? Number(m[m.length - 1][1]) : -70;
}

// gotchas.md ember-obsidian-protocol: NEVER single-pass loudnorm short SFX! Use linear volumedetect gain!
function levelSfx(inFile, outMp3) {
  const raw = measureVol(inFile);
  if (raw.peakDb < -28) return { failed: true, ...raw };
  // Target mean ~ -17 dB while clamping peak <= -1.2 dB
  const wantedGain = -17.0 - raw.meanDb;
  const maxSafeGain = -1.2 - raw.peakDb;
  const gainDb = Math.max(-18, Math.min(18, Math.min(wantedGain, maxSafeGain)));
  const af = [
    'aresample=48000',
    'pan=mono|c0=0.5*c0+0.5*c1',
    `volume=${gainDb.toFixed(2)}dB`,
    'silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB',
    'alimiter=limit=0.89:level=false',
  ].join(',');
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', inFile, '-af', af, '-c:a', 'libmp3lame', '-b:a', '128k', outMp3]);
  const out = measureVol(outMp3);
  return { failed: false, ...out, bytes: fs.statSync(outMp3).size };
}

function masterBgm(inFile, outMp3) {
  const lufs = measureLufs(inFile);
  const vol = measureVol(inFile);
  if (lufs < -42 || vol.peakDb < -25) return { failed: true, lufs };
  const tmpWav = `${outMp3}.trim.wav`;
  const trimFilter = [
    'aresample=48000',
    'silenceremove=start_periods=1:start_duration=0.05:start_threshold=-42dB',
    'areverse',
    'silenceremove=start_periods=1:start_duration=0.05:start_threshold=-42dB',
    'areverse',
    'loudnorm=I=-16:TP=-1.5:LRA=8',
    'alimiter=limit=0.95:level=false',
  ].join(',');
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', inFile, '-af', trimFilter, '-c:a', 'pcm_s16le', tmpWav]);
  const dur = probeDuration(tmpWav);
  const targetDur = Math.min(dur, 60.0);
  const fadeOut = Math.max(0.5, targetDur - 0.03);
  const edge = `atrim=0:${targetDur.toFixed(3)},afade=t=in:st=0:d=0.025,afade=t=out:st=${fadeOut.toFixed(3)}:d=0.03`;
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', tmpWav, '-af', edge, '-c:a', 'libmp3lame', '-b:a', '128k', outMp3]);
  fs.unlinkSync(tmpWav);
  return {
    failed: false,
    outLufs: measureLufs(outMp3),
    outDur: probeDuration(outMp3),
    bytes: fs.statSync(outMp3).size,
  };
}

async function callElevenLabsSfx(prompt, seconds) {
  const resp = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: prompt, duration_seconds: seconds, prompt_influence: 0.45 }),
  });
  if (!resp.ok) throw new Error(`ElevenLabs SFX HTTP ${resp.status}: ${await resp.text()}`);
  return Buffer.from(await resp.arrayBuffer());
}

async function callElevenLabsMusic(prompt, durationSec) {
  for (const modelId of ['music_v2_5', 'music_v2', 'music_v1']) {
    const resp = await fetch('https://api.elevenlabs.io/v1/music', {
      method: 'POST',
      headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, music_length_ms: durationSec * 1000, force_instrumental: true, model_id: modelId }),
    });
    if (resp.ok) return Buffer.from(await resp.arrayBuffer());
    const txt = await resp.text();
    if (resp.status !== 400 && resp.status !== 422) throw new Error(`ElevenLabs Music HTTP ${resp.status}: ${txt}`);
  }
  throw new Error('All ElevenLabs music model IDs rejected');
}

function hashFile(p) {
  return crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
}

async function main() {
  if (!process.env.ELEVENLABS_API_KEY) {
    console.error('Missing ELEVENLABS_API_KEY in .env');
    process.exit(1);
  }

  if (!bgmOnly) {
    console.log('=== Generating Multi-Take SFX ===');
    for (const sp of SFX_SPECS) {
      for (let t = 1; t <= sp.takes; t++) {
        const outMp3 = path.join(OUT_SFX, `${sp.id}-${t}.mp3`);
        const rawMp3 = path.join(RAW_SFX, `${sp.id}-${t}.mp3`);
        if (fs.existsSync(outMp3) && fs.statSync(outMp3).size > 2000 && !force) {
          console.log(`  [CACHED] sfx/${sp.id}-${t}.mp3`);
          continue;
        }
        let ok = false;
        for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
          const buf = await callElevenLabsSfx(sp.prompt, sp.sec);
          fs.writeFileSync(rawMp3, buf);
          const res = levelSfx(rawMp3, outMp3);
          if (!res.failed) {
            console.log(`  [OK] sfx/${sp.id}-${t}.mp3 (mean=${res.meanDb}dB peak=${res.peakDb}dB ${Math.round(res.bytes/1024)}KB)`);
            ok = true;
          } else {
            console.warn(`  [REROLL] sfx/${sp.id}-${t} near-silent (peak=${res.peakDb}dB)`);
          }
        }
      }
    }
  }

  if (!sfxOnly) {
    console.log('=== Generating 6 Arranged ~54s Instrumental BGM Tracks ===');
    const manifestEntries = [];
    for (const tr of BGM_SPECS) {
      const outMp3 = path.join(OUT_BGM, `${tr.id}.mp3`);
      const rawMp3 = path.join(RAW_BGM, `${tr.id}.mp3`);
      if (fs.existsSync(outMp3) && fs.statSync(outMp3).size > 100_000 && !force) {
        const dur = Math.round(probeDuration(outMp3));
        console.log(`  [CACHED] bgm/${tr.id}.mp3 (${dur}s)`);
        manifestEntries.push({ ...tr, url: `./audio/bgm/${tr.id}.mp3?v=${hashFile(outMp3)}`, durationSec: dur });
        continue;
      }
      const buf = await callElevenLabsMusic(tr.prompt, tr.durationSec);
      fs.writeFileSync(rawMp3, buf);
      const res = masterBgm(rawMp3, outMp3);
      if (res.failed) throw new Error(`Track ${tr.id} failed mastering (LUFS=${res.lufs})`);
      console.log(`  [OK] bgm/${tr.id}.mp3 (${res.outDur.toFixed(1)}s, ${res.outLufs.toFixed(1)} LUFS, ${Math.round(res.bytes/1024)}KB)`);
      manifestEntries.push({
        id: tr.id,
        title: tr.title,
        subtitle: tr.subtitle,
        ipTag: tr.ipTag,
        url: `./audio/bgm/${tr.id}.mp3?v=${hashFile(outMp3)}`,
        durationSec: Math.round(res.outDur),
      });
    }

    const ts = `export interface BgmTrack {
  id: string;
  title: string;
  subtitle: string;
  ipTag: string;
  url: string;
  durationSec: number;
}

export const ARRANGED_BGM_TRACKS: BgmTrack[] = ${JSON.stringify(manifestEntries, null, 2)};
`;
    fs.writeFileSync('src/audio/bgmManifest.ts', ts, 'utf8');
    console.log(`Updated src/audio/bgmManifest.ts (${manifestEntries.length} mastered tracks).`);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
