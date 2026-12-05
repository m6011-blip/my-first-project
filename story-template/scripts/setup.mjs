// Copies the fonts out of node_modules and links stories/ + assets/ into public/ for `npm run studio`.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './lib.mjs';

const fonts = [
  ['poppins', 'poppins-latin-800-normal.woff2'],
  ['poppins', 'poppins-latin-600-normal.woff2'],
  ['great-vibes', 'great-vibes-latin-400-normal.woff2'],
  ['cairo', 'cairo-arabic-800-normal.woff2'],
  ['aref-ruqaa', 'aref-ruqaa-arabic-700-normal.woff2'],
];
fs.mkdirSync(path.join(ROOT, 'public', 'fonts'), {recursive: true});
for (const [pkg, file] of fonts) {
  const src = path.join(ROOT, 'node_modules', '@fontsource', pkg, 'files', file);
  const dst = path.join(ROOT, 'public', 'fonts', file);
  if (fs.existsSync(src) && !fs.existsSync(dst)) fs.copyFileSync(src, dst);
}
for (const name of ['stories', 'assets']) {
  fs.mkdirSync(path.join(ROOT, name), {recursive: true});
  const link = path.join(ROOT, 'public', name);
  if (!fs.existsSync(link)) fs.symlinkSync(path.join('..', name), link);
}
