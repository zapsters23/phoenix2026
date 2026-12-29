import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App.tsx';
import { COLLEGES, COLLEGE_CITIES } from './data/colleges';
import { COLLEGE_PHOTOS } from './data/photos';
import { LOCATION_HUBS, SITE_CONFIG } from './data/siteConfig';
import { HEAD_MARK, NOT_FOUND, PAGE_PATHS, absolute, headTags, pageMeta } from './lib/seo';

/** Used only by scripts/prerender.mjs, at build time */

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface BuiltPage {
  path: string;
  /** Flat files, so /about works without a trailing slash on every host */
  file: string;
  title: string;
  description: string;
  head: string;
  html: string;
}

const buildPage = (path: string): BuiltPage => {
  const location = path === NOT_FOUND ? '/404' : path;
  const meta = pageMeta(location);
  if (meta.path !== path) throw new Error(`${path} resolves to ${meta.path}`);

  // React puts its image preloads in front of the markup; keep the one for the main picture, in the head
  let preloads = '';
  const html = renderToString(
    <StrictMode>
      <StaticRouter location={location}>
        <App />
      </StaticRouter>
    </StrictMode>
  ).replace(/^(?:<link [^>]*>)+/, (links) => {
    preloads = (links.match(/<link [^>]*>/g) ?? []).filter((l) => /fetchpriority="high"/i.test(l)).join('');
    return '';
  });

  const scripts = /^\/colleges(\/|$)/.test(path) ? ['<script src="/restore-list.js"></script>'] : [];
  const tags = headTags(meta).map(({ tag, attributes, text }) => {
    const list = Object.entries(attributes).map(([key, value]) => ` ${key}="${escape(value)}"`);
    return `<${tag}${list.join('')} ${HEAD_MARK}="">${tag === 'script' ? `${text}</script>` : ''}`;
  });
  return {
    path,
    file: path === '/' ? 'index.html' : `${path.replace(/^\//, '')}.html`,
    title: meta.title,
    description: meta.description,
    head: [`<title>${escape(meta.title)}</title>`, ...tags, ...(preloads ? [preloads] : []), ...scripts].join('\n    '),
    html,
  };
};

const sitemap = () => {
  const urls = PAGE_PATHS.map((path) => {
    const college = COLLEGES.find((c) => `/college/${c.slug}` === path);
    const photo = college && COLLEGE_PHOTOS[college.id];
    const image = photo
      ? `<image:image><image:loc>${escape(absolute(photo.src))}</image:loc></image:image>`
      : '';
    return `  <url><loc>${escape(absolute(path))}</loc>${image}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`;
};

const robots = () => `User-agent: *
Allow: /

Sitemap: ${absolute('/sitemap.xml')}
`;

/** https://llmstxt.org */
const llms = () => {
  const { brandName, contact, admissionYear } = SITE_CONFIG;
  const link = (name: string, path: string, note: string) => `- [${name}](${absolute(path)}): ${note}`;
  return `# ${brandName}

> ${brandName} gives free ${admissionYear} college admission counselling to students and parents choosing a college in Tamil Nadu or Bangalore, India. Its website is a directory of ${COLLEGES.length} colleges.

What it does:

- Goes through colleges, admission routes and fees with students and their parents.
- Helps a student make a shortlist. The student then applies through the official authority or college.
- Offers the counselling free for students and parents.

What it does not do:

- It does not set application dates, counselling registrations, fees or seat matrices. These are set only by the respective admission authorities and universities.
- It does not fabricate rankings, logos, placements, testimonials or official registration dates. Details that have not been verified are left out or marked as coming soon.
- It is not any of the colleges listed here. Each college page is a guidance page about that college.

Contact:

- Phone and WhatsApp: ${contact.phoneFormatted}
- Email: ${contact.email}

## Main pages

${link('Home', '/', 'college finder and how free counselling works')}
${link('All colleges', '/colleges', 'search by college, course or city')}
${link('Contact', '/contact', 'book free counselling')}
${link('About', '/about', 'counselling desks, information charter and privacy')}

## City directories

${LOCATION_HUBS.map((hub) =>
  link(hub.fullName, `/colleges/${hub.slug}`, `colleges in and around ${hub.label}, ${hub.state}`)
).join('\n')}

${COLLEGE_CITIES.slice(1)
  .map(
    (city) =>
      `## Colleges in ${city}\n\n${COLLEGES.filter((c) => c.city === city)
        .map((c) => link(c.name, `/college/${c.slug}`, c.category))
        .join('\n')}`
  )
  .join('\n\n')}
`;
};

export const pages = () => [...PAGE_PATHS, NOT_FOUND].map(buildPage);

export const textFiles = () => ({ 'sitemap.xml': sitemap(), 'robots.txt': robots(), 'llms.txt': llms() });
