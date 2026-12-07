import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

let html = await readFile('index.html', 'utf8');
const siteUrl = process.env.SITE_URL || process.env.CF_PAGES_URL;
if (siteUrl) {
  const base = new URL(siteUrl);
  if (!['http:', 'https:'].includes(base.protocol)) {
    throw new Error('SITE_URL must be an HTTP or HTTPS site address.');
  }
  base.search = '';
  base.hash = '';
  if (!base.pathname.endsWith('/')) base.pathname += '/';
  const image = new URL('camden-town.png', base);
  const escape = (url) => url.href.replaceAll('&', '&amp;');
  html = html
    .replaceAll('content="./camden-town.png"', () => `content="${escape(image)}"`)
    .replace('    <title>', () => `    <link rel="canonical" href="${escape(base)}" />\n    <meta property="og:url" content="${escape(base)}" />\n    <title>`);
}

await mkdir('dist', { recursive: true });
await Promise.all(
  ['style.css', 'favicon.svg', 'camden-town.png', 'src', 'vendor'].map((asset) =>
    cp(asset, `dist/${asset}`, { recursive: true }),
  ),
);
await writeFile('dist/index.html', html);
