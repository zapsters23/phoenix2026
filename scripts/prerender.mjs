/* Second half of `npm run build`: renders every page of the site into its own HTML file in dist,
   and writes sitemap.xml, robots.txt and llms.txt from the same list of pages. */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const serverDir = resolve(root, 'dist-ssr');
const HEAD = '<!--page-head-->';
const ROOT = '<div id="root"></div>';
const SCRIPT = '<script type="module"';

const fail = (message) => {
  throw new Error(`Prerender: ${message}`);
};

try {
  await build({
    root,
    logLevel: 'warn',
    build: { ssr: 'src/entry-server.tsx', outDir: serverDir, emptyOutDir: true, copyPublicDir: false },
  });
  const { pages, textFiles } = await import(pathToFileURL(resolve(serverDir, 'entry-server.js')).href);

  const template = await readFile(resolve(dist, 'index.html'), 'utf8');
  for (const part of [HEAD, ROOT, SCRIPT]) if (!template.includes(part)) fail(`index.html must contain ${part}`);

  const seen = { file: new Map(), title: new Map(), description: new Map() };
  const built = pages();
  for (const page of built) {
    for (const [field, values] of Object.entries(seen)) {
      const value = page[field]?.trim().toLowerCase();
      if (!value) fail(`${page.path} has no ${field}`);
      if (values.has(value)) fail(`${page.path} and ${values.get(value)} share the ${field} "${page[field]}"`);
      values.set(value, page.path);
    }
    const main = page.html.match(/<main[\s>][\s\S]*<\/main>/)?.[0] ?? '';
    if (main.replace(/<[^>]*>/g, '').trim().length < 40) fail(`${page.path} rendered empty`);
    const headings = page.html.match(/<h1[\s>]/g)?.length ?? 0;
    if (headings !== 1) fail(`${page.path} has ${headings} h1 headings`);
    if (page.path !== '404' && page.html.includes('>Page not found<')) fail(`${page.path} rendered the 404 page`);
  }

  for (const page of built) {
    const file = resolve(dist, page.file);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(
      file,
      template
        // The page is complete without the app, so a link to #enquiry must not wait for it.
        .replace(SCRIPT, `${SCRIPT} async`)
        .replace(HEAD, () => page.head)
        .replace(ROOT, () => `<div id="root" data-page="${page.path}">${page.html}</div>`)
    );
  }
  for (const [name, text] of Object.entries(textFiles())) await writeFile(resolve(dist, name), text);
  console.log(`Prerendered ${built.length} pages, sitemap.xml, robots.txt and llms.txt`);
} finally {
  await rm(serverDir, { recursive: true, force: true });
}
