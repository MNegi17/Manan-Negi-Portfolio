import { mkdirSync, readdirSync, readFileSync, watch, writeFileSync } from 'node:fs';

const folder = new URL('../photos/', import.meta.url);
const manifest = new URL('../gallery.js', import.meta.url);
const order = new Intl.Collator('en', { numeric: true });
mkdirSync(folder, { recursive: true });

function sync() {
  const photos = readdirSync(folder, { withFileTypes: true })
    .filter(file => file.isFile() && !file.name.startsWith('.') && /\.(jpe?g|png|webp|avif|gif)$/i.test(file.name))
    .map(file => file.name)
    .sort(order.compare)
    .map(name => ({ src: 'photos/' + encodeURIComponent(name) }));
  const text = '// Generated from photos/ by scripts/gallery.mjs\nwindow.journeyPhotos = ' +
    JSON.stringify(photos, null, 2) + ';\n';
  let old = '';
  try { old = readFileSync(manifest, 'utf8'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (text !== old.replaceAll('\r\n', '\n')) writeFileSync(manifest, text);
  console.log('Journey photos:', photos.length);
}

sync();
if (process.argv.includes('--watch')) {
  console.log('Watching photos/. Refresh the page after changes. Close this window to stop.');
  let timer;
  watch(folder, () => {
    clearTimeout(timer);
    timer = setTimeout(sync, 200);
  });
}
