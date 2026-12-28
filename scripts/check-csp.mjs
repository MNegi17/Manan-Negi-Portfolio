// Keep the standalone Bug Run page working even at nested 404 URLs.
// After reviewing a change to an inline script, run this check and copy
// the updated script-src directive into vercel.json before deploying.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const config = JSON.parse(read('vercel.json'));
const policy = config.headers.find(rule => rule.source === '/(.*)').headers
  .find(header => header.key === 'Content-Security-Policy').value;
const hashes = new Set();
for (const file of ['index.html', 'profile.html', '404.html']) {
  // HTML parsers normalize Windows line endings before CSP checks.
  const html = read(file).replace(/\r\n?/g, '\n');
  for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=/i.test(attrs)) continue;
    hashes.add("'sha256-" + createHash('sha256').update(code).digest('base64') + "'");
  }
}
const expected = ["script-src 'self'", ...hashes].join(' ');
const actual = policy.split(';').map(s => s.trim()).find(s => s.startsWith('script-src '));
if (actual !== expected) {
  throw new Error('Review inline script changes before updating vercel.json. Expected directive\n' + expected);
}
console.log('CSP matches the inline scripts.');
