import { mkdirSync, readdirSync, readFileSync, watch, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Match the actual photograph so reusing a filename never gives a new photo an old description.
const captions = {
  afd00a04b6dc298f: 'Group gathered around a celebration cake in the office',
  '3441c052ffefa9a2': 'Group portrait under palm trees outside an office building',
  '87f3e407c2f345a6': 'Team holding orange gift boxes at an indoor event',
  '779d65008c586dfc': 'A person standing beside a white horse in a field',
  '0fc2ca19bf0cb6ec': 'Group in colourful holiday sweaters posing together',
  bbb2a934935b1540: 'Manan Negi beside the Cognizant sign'
};

const folder = new URL('../photos/', import.meta.url);
const manifest = new URL('../gallery.js', import.meta.url);
const order = new Intl.Collator('en', { numeric: true });

// Only this photograph has been approved for the Person entity.
export function readGallery() {
  let portrait;
  const photos = readdirSync(folder, { withFileTypes: true })
    .filter(file => file.isFile() && !file.name.startsWith('.') && /\.(jpe?g|png|webp|avif|gif)$/i.test(file.name))
    .map(file => file.name)
    .sort(order.compare)
    .map(name => {
      const file = readFileSync(join(fileURLToPath(folder),name));
      const hash = createHash('sha256').update(file).digest('hex');
      const photo = { src: 'photos/' + encodeURIComponent(name), caption: captions[hash.slice(0,16)] };
      if (hash === 'bbb2a934935b1540447a0be74af266eb2895fd2afaa60f902c9982702136e779') portrait = photo;
      return photo;
    });
  return { photos, portrait };
}

export function sync() {
  mkdirSync(folder, { recursive: true });
  const gallery = readGallery();
  const photos = gallery.photos;
  const text = '// Generated from photos/ by scripts/gallery.mjs\nwindow.journeyPhotos = ' +
    JSON.stringify(photos, null, 2) + ';\n';
  let old = '';
  try { old = readFileSync(manifest, 'utf8'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (text !== old.replaceAll('\r\n', '\n')) writeFileSync(manifest, text);
  console.log('Journey photos:', photos.length);
  return gallery;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) sync();
if (process.argv.includes('--watch')) {
  console.log('Watching photos/. Refresh the page after changes. Close this window to stop.');
  let timer;
  watch(folder, () => {
    clearTimeout(timer);
    timer = setTimeout(sync, 200);
  });
}
