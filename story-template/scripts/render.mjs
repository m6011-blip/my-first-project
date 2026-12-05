// npm run render <slug>  ->  out/<slug>.mp4  (1080x1920, 30fps, H.264 + the voiceover)
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {ENTRY, ROOT, browserExecutable, slugArg, stage} from './lib.mjs';

const slug = slugArg();
if (!fs.existsSync(path.join(ROOT, 'stories', slug, 'words.json')))
  console.warn(`! stories/${slug}/words.json missing — text timing will be placeholder. Run: npm run transcribe ${slug}`);
if (!fs.existsSync(path.join(ROOT, 'assets', 'shadow.png')))
  console.warn('! assets/shadow.png missing — run `npm run assets` for a placeholder.');

const serveUrl = await bundle({entryPoint: ENTRY, publicDir: stage(slug)});
const inputProps = {slug};
const composition = await selectComposition({serveUrl, id: 'Story', inputProps, browserExecutable: browserExecutable()});
const secs = composition.durationInFrames / composition.fps;
console.log(`${slug}: ${secs.toFixed(1)}s`);
if (secs < 30 || secs > 45) console.warn(`! length ${secs.toFixed(1)}s is outside the 30–45s target.`);
if (!composition.props.hasVoice) console.warn('! no voice.mp3 found — video will be silent.');

fs.mkdirSync(path.join(ROOT, 'out'), {recursive: true});
const outputLocation = path.join(ROOT, 'out', `${slug}.mp4`);
let last = -1;
await renderMedia({
  serveUrl, composition, inputProps, outputLocation, codec: 'h264', crf: 20, pixelFormat: 'yuv420p',
  browserExecutable: browserExecutable(),
  // software GL: GPU tiling glitches (garbled single frames) showed up with 3D transforms + blur filters
  chromiumOptions: {gl: 'swangle'},
  concurrency: Number(process.env.CONCURRENCY) || 1, // too many parallel tabs caused garbled single frames
  onProgress: ({progress}) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; process.stdout.write(`\r${p * 5}%`); } },
});
console.log(`\nwrote ${path.relative(ROOT, outputLocation)}`);
