import { readFileSync } from 'node:fs';

// Owner-confirmed destinations. Keep the visual and structured-data order identical.
export const profiles = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/manan-negi-556983224/' },
  { name: 'GitHub', url: 'https://github.com/MNegi17' },
  { name: 'HackerRank', url: 'https://www.hackerrank.com/profile/manannegi17' },
  { name: 'CodeChef', url: 'https://www.codechef.com/users/manann_17' }
];

// Simple Icons 13.21.0 (CC0 collection). Only embed the local 24×24 path.
// https://github.com/simple-icons/simple-icons/tree/13.21.0
export function profileLinks() {
  const links = profiles.map(({name, url}) => {
    const slug = name.toLowerCase();
    const svg = readFileSync(new URL('./icons/' + slug + '.svg', import.meta.url), 'utf8');
    const path = svg.match(/<path d="([a-zA-Z0-9., -]+)"\s*\/>/)?.[1];
    if (!path || !svg.includes('<title>' + name + '</title>') || !svg.includes('viewBox="0 0 24 24"'))
      throw Error('Unexpected profile icon for ' + name);
    return '<a class="' + slug + '" href="' + url + '" target="_blank" rel="noopener noreferrer" ' +
      'aria-label="Manan Negi on ' + name + ', opens in a new tab">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + path + '"/></svg>' +
      '<span aria-hidden="true">' + name + '</span></a>';
  });
  return '<span class="profiles" role="group" aria-label="Professional profiles">\n' + links.join('\n') + '\n</span>';
}
