// Generates placeholder art + a silent example voice so `npm run render example` works out of the box.
// Your own files always win: nothing is overwritten unless you pass --force.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {ENTRY, ROOT, browserExecutable} from './lib.mjs';

const force = process.argv.includes('--force');
const jobs = [
  ['AssetShadow', {}, 'assets/shadow.png'],
  ['AssetPhoto', {variant: 0}, 'stories/example/images/photo1.png'],
  ['AssetPhoto', {variant: 1}, 'stories/example/images/photo2.png'],
  ['AssetPhoto', {variant: 2}, 'stories/example/images/photo3.png'],
  ['AssetCutout', {variant: 0}, 'stories/example/images/cutout-phone.png'],
  ['AssetCutout', {variant: 1}, 'stories/example/images/cutout-rocket.png'],
  ['AssetPhoto', {variant: 3}, 'stories/airbnb/images/mattress.png'],
  ['AssetPhoto', {variant: 4}, 'stories/airbnb/images/cereal.png'],
  ['AssetCard', {variant: 0}, 'stories/airbnb/images/card-blue.png'],
  ['AssetCard', {variant: 1}, 'stories/airbnb/images/card-gold.png'],
  ['AssetBill', {}, 'stories/airbnb/images/bill.png'],
].filter(([, , out]) => force || !fs.existsSync(path.join(ROOT, out)));

if (jobs.length) {
  const serveUrl = await bundle({entryPoint: ENTRY, publicDir: path.join(ROOT, 'public')});
  for (const [id, inputProps, out] of jobs) {
    const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable: browserExecutable()});
    const output = path.join(ROOT, out);
    fs.mkdirSync(path.dirname(output), {recursive: true});
    await renderStill({serveUrl, composition, inputProps, output, imageFormat: 'png', browserExecutable: browserExecutable()});
    console.log('wrote', out);
  }
}

// example words.json (evenly spaced placeholder timing) + silent voice.mp3
const ex = path.join(ROOT, 'stories', 'example');
const wordsPath = path.join(ex, 'words.json');
if (force || !fs.existsSync(wordsPath)) {
  const story = JSON.parse(fs.readFileSync(path.join(ex, 'story.json'), 'utf8'));
  const words = [];
  let t = 0.3;
  for (const sc of story.scenes)
    for (const w of sc.text.split(/\s+/).filter(Boolean)) {
      words.push({word: w, start: +t.toFixed(2), end: +(t + 0.33).toFixed(2)});
      t += 0.39 + (/[.!?]$/.test(w) ? 0.45 : 0);
    }
  fs.writeFileSync(wordsPath, JSON.stringify(words, null, 1));
  console.log('wrote stories/example/words.json (placeholder timing)');
  const voice = path.join(ex, 'voice.mp3');
  if (force || !fs.existsSync(voice)) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(Math.ceil(t + 1)), '-q:a', '9', voice]);
    console.log('wrote stories/example/voice.mp3 (silent placeholder)');
  }
}
