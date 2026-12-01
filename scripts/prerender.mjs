import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { build } from 'vite';

// Reuse the real React pages and their data. No second copy of project content.
// Client rendering progressively replaces this HTML with the interactive app.
//
// Render from a production SSR bundle, not the dev server: only a production build gives
// imported images their hashed /assets/ URLs. The dev server's /src/... paths 404 once deployed.
const outDir = resolve('node_modules/.cache/prerender');
await rm(outDir, { recursive: true, force: true });
await build({
  logLevel: 'warn',
  // react-icons 4 ships ESM that Node cannot import directly (directory imports); bundle it.
  ssr: { noExternal: ['react-icons'] },
  build: {
    ssr: 'src/server-entry.jsx',
    outDir,
    emptyOutDir: true,
    // Same file names as the client build; the client build already emitted the assets.
    ssrEmitAssets: false,
    rollupOptions: { output: { format: 'es', entryFileNames: 'server-entry.mjs' } },
  },
});

const { render, SEO, SITE_URL, PERSONAL_INFO } = await import(pathToFileURL(resolve(outDir, 'server-entry.mjs')).href);
const template = await readFile('dist/index.html', 'utf8');
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

for (const path of ['/', '/projects']) {
  const title = path === '/' ? SEO.title : `Projects | ${PERSONAL_INFO.name}`;
  const description = path === '/' ? SEO.description : `Explore how ${PERSONAL_INFO.name} builds APIs, web applications, AWS infrastructure, automation, and GIS projects, with honest notes on the thinking behind each one.`;
  const canonical = new URL(path, SITE_URL).href;
  const body = render(path);
  if (body.includes('"/src/')) throw new Error(`Prerendered ${path} still references a /src/ dev path`);
  let html = template.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  html = html.replace(/<title>.*?<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description")\s+content=")[^"]*"/g, `$1${escape(description)}"`)
    .replace(/(<meta (?:property="og:title"|name="twitter:title")\s+content=")[^"]*"/g, `$1${escape(title)}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${canonical}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${canonical}"`);
  const directory = path === '/' ? 'dist' : 'dist/projects';
  await mkdir(directory, { recursive: true });
  await writeFile(`${directory}/index.html`, html);
  console.log(`Prerendered ${path}: ${Buffer.byteLength(html)} bytes of HTML`);
}
