// npm run still <slug> [--scenes 0,3,5] [--frames 40,120]   -> out/stills/<slug>-sceneN.png
// Renders single frames (no video) so you can check each layout quickly.
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {ENTRY, ROOT, browserExecutable, flag, slugArg, stage} from './lib.mjs';

const slug = slugArg();
const serveUrl = await bundle({entryPoint: ENTRY, publicDir: stage(slug)});
const inputProps = {slug};
const composition = await selectComposition({serveUrl, id: 'Story', inputProps, browserExecutable: browserExecutable()});
const {timings} = composition.props;
const outDir = path.join(ROOT, 'out', 'stills');
fs.mkdirSync(outDir, {recursive: true});

const jobs = [];
const frames = flag('frames');
if (frames) frames.split(',').forEach((f) => jobs.push([`f${f}`, +f]));
else {
  const only = flag('scenes')?.split(',').map(Number);
  timings.forEach((t, i) => {
    if (only && !only.includes(i)) return;
    // late enough that every word of the scene has appeared
    const lastWord = Math.max(...t.tokens.map((k) => k.start));
    jobs.push([`scene${String(i).padStart(2, "0")}`, Math.min(t.start + lastWord + 36, t.end - 12, composition.durationInFrames - 1)]);
  });
}
for (const [name, frame] of jobs) {
  const output = path.join(outDir, `${slug}-${name}.png`);
  await renderStill({serveUrl, composition, inputProps, frame, output, imageFormat: 'png', browserExecutable: browserExecutable()});
  console.log('wrote', path.relative(ROOT, output), `(frame ${frame})`);
}
