// npm run estimate <slug> [--seconds 40]
// Writes a PLACEHOLDER words.json (timing proportional to word length) so you can preview/render before
// you have a voiceover. Once you have voice.mp3, run `npm run transcribe <slug>` to replace it with real timing.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, flag, slugArg} from './lib.mjs';

const slug = slugArg();
const dir = path.join(ROOT, 'stories', slug);
const story = JSON.parse(fs.readFileSync(path.join(dir, 'story.json'), 'utf8'));
const target = +flag('seconds', 40);
const toks = story.scenes.flatMap((s) => s.text.split(/\s+/).filter(Boolean));
const weight = (w) => 0.35 + w.replace(/[^\p{L}\p{N}]/gu, '').length * 0.11 + (/[,،:]$/.test(w) ? 0.18 : 0) + (/[.!?…؟]$|…/.test(w) ? 0.45 : 0);
const total = toks.reduce((a, w) => a + weight(w), 0);
const k = (target - 1.4) / total;
let t = 0.35;
const words = toks.map((w) => {
  const d = weight(w) * k, o = {word: w, start: +t.toFixed(2), end: +(t + d * 0.8).toFixed(2)};
  t += d;
  return o;
});
fs.writeFileSync(path.join(dir, 'words.json'), JSON.stringify(words, null, 1));
console.log(`wrote stories/${slug}/words.json — placeholder timing, ${words.length} words, ~${(t + 0.8).toFixed(1)}s`);
