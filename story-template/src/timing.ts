import {FPS} from './constants';
import type {Scene, SceneTiming, Story, Token, Word} from './types';

const LEAD = 8; // frames a scene starts before its first spoken word
const TAIL = 24; // frames of silence kept after the last word

export const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, '');

function sim(a: string, b: string): number {
  if (!a || !b) return -1;
  if (a === b) return 3;
  if (a.length >= 3 && b.length >= 3 && (a.startsWith(b) || b.startsWith(a))) return 2;
  return -1;
}

/** Needleman-Wunsch: script token index -> transcript index (or -1). Tolerates Whisper mishearings. */
function align(script: string[], heard: string[]): number[] {
  const n = script.length, m = heard.length, GAP = -1;
  const dp: number[][] = Array.from({length: n + 1}, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) dp[i][0] = i * GAP;
  for (let j = 1; j <= m; j++) dp[0][j] = j * GAP;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      dp[i][j] = Math.max(dp[i - 1][j - 1] + sim(script[i - 1], heard[j - 1]), dp[i - 1][j] + GAP, dp[i][j - 1] + GAP);
  const map = new Array(n).fill(-1);
  let i = n, j = m;
  while (i > 0 && j > 0) {
    if (dp[i][j] === dp[i - 1][j - 1] + sim(script[i - 1], heard[j - 1])) { map[i - 1] = j - 1; i--; j--; }
    else if (dp[i][j] === dp[i - 1][j] + GAP) i--;
    else j--;
  }
  return map;
}

/** Evenly spread fake words, used when there is no words.json yet (so the template still previews). */
export function fakeWords(story: Story, wps = 2.6): Word[] {
  const out: Word[] = [];
  let t = 0.3;
  for (const sc of story.scenes)
    for (const w of sc.text.split(/\s+/).filter(Boolean)) {
      const d = 1 / wps;
      out.push({word: w, start: t, end: t + d * 0.85});
      t += d + (/[.!?]$/.test(w) ? 0.35 : 0);
    }
  return out;
}

function keyMask(tokens: string[], keyWord?: string): boolean[] {
  const mask = tokens.map(() => false);
  if (!keyWord) return mask;
  const k = keyWord.split(/\s+/).map(norm).filter(Boolean);
  const t = tokens.map(norm);
  for (let i = 0; i + k.length <= t.length; i++)
    if (k.every((x, q) => t[i + q] === x)) { for (let q = 0; q < k.length; q++) mask[i + q] = true; return mask; }
  return mask;
}

export function computeTimings(story: Story, wordsIn: Word[], fps = FPS) {
  const words = wordsIn.filter((w) => norm(w.word));
  const scriptRaw: {text: string; scene: number}[] = [];
  story.scenes.forEach((sc, si) => sc.text.split(/\s+/).filter(Boolean).forEach((text) => scriptRaw.push({text, scene: si})));
  const map = align(scriptRaw.map((s) => norm(s.text)), words.map((w) => norm(w.word)));

  // seconds per script token; unmatched tokens are interpolated between matched neighbours
  const sec: (number | null)[] = map.map((j) => (j >= 0 ? words[j].start : null));
  const endSec: (number | null)[] = map.map((j) => (j >= 0 ? words[j].end : null));
  const firstKnown = sec.findIndex((s) => s !== null);
  if (firstKnown === -1) return computeTimings(story, fakeWords(story), fps);
  for (let i = 0; i < sec.length; i++) {
    if (sec[i] !== null) continue;
    let a = i - 1; while (a >= 0 && sec[a] === null) a--;
    let b = i + 1; while (b < sec.length && sec[b] === null) b++;
    const ta = a >= 0 ? (sec[a] as number) : 0;
    const tb = b < sec.length ? (sec[b] as number) : (endSec[a] ?? ta) + 0.4 * (i - a);
    sec[i] = ta + ((tb - ta) * (i - a)) / (b - a || 1);
  }
  const lastEnd = Math.max(...endSec.filter((e): e is number => e !== null), sec[sec.length - 1] as number + 0.4);
  const total = Math.ceil(lastEnd * fps) + TAIL;

  const timings: SceneTiming[] = [];
  let cursor = 0;
  story.scenes.forEach((sc: Scene, si) => {
    const mine = scriptRaw.map((s, i) => ({...s, i})).filter((s) => s.scene === si);
    const first = Math.round((sec[mine[0].i] as number) * fps);
    const start = si === 0 ? 0 : Math.max(cursor + 1, first - LEAD);
    const mask = keyMask(mine.map((m) => m.text), sc.keyWord);
    const tokens: Token[] = mine.map((m, q) => ({
      text: m.text,
      start: Math.max(0, Math.round((sec[m.i] as number) * fps) - start),
      key: mask[q],
    }));
    timings.push({start, end: total, tokens});
    cursor = start;
  });
  for (let i = 0; i < timings.length - 1; i++) timings[i].end = timings[i + 1].start;
  return {timings, durationInFrames: total};
}
