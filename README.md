# Phoenix Education Consultancy

The website of Phoenix Education Consultancy. Students and parents in Tamil Nadu and Bangalore search a directory of
colleges and ask for free admission counselling. It is a static site: there is no server and no database.

Built with React 19, React Router 7, TypeScript, Vite 8 and Tailwind CSS 4.

## Commands

Needs Node 20.19 or later in the 20 series, or 22.12 or later.

| Command | What it does |
| --- | --- |
| `npm install` | Installs the packages (`npm ci` for an exact copy of the lockfile) |
| `npm run dev` | Development server |
| `npm run build` | Checks the types, builds the site and writes every page as HTML into `dist` |
| `npm run preview` | Serves `dist` on this computer. It does not send the 404 page or the security headers |
| `npm run lint` | Checks the code with oxlint |

## Folders

| Path | Contents |
| --- | --- |
| `src/pages` | One file per kind of page |
| `src/components` | Shared parts: hero, city tour, cards, enquiry form, header and footer |
| `src/data` | Colleges, cities, contact details and photo credits |
| `src/lib/seo.ts` | Titles, descriptions, canonical links, social tags and structured data |
| `src/lib/applications.ts` | What happens to an enquiry |
| `src/styles` | `tokens.css` holds the colours and spacing, `components.css` the shared classes |
| `src/entry-server.tsx`, `scripts/prerender.mjs` | Write the HTML files at the end of the build |
| `public` | Images, icons and `_headers`, copied to `dist` as they are |

## Changing content

Phone, email, admission year and site address are in `src/data/siteConfig.ts`.

### Add a college

1. Put the logo in `public/colleges/<state>/<city>/`. About 800 pixels wide is enough.
2. Add an entry to a list in `src/data/newColleges.ts`, using an existing one as a pattern. The `id` must be unique.
   Leave `logo` empty if there is none.
3. Leave a value as an empty string if you have no source for it (`0` for `established`). The page leaves it out or says
   that the information is coming soon. `name`, `shortName`, `city`, `district`, `category` and `programs` are always needed.
4. `rankingBadge`, `avgPackage` and `recruiters` stay hidden on the site until someone has checked them and set
   `claimsVerified: true` on that college.

The college page, directory entry, sitemap and `llms.txt` follow from the data at the next build.

### Add a photo

1. Save a JPG about 1400 pixels wide as `public/photos/colleges/<name>.jpg`. Use only photos with a free licence.
2. Add it to `src/data/photos/tamil-nadu.json` or `karnataka.json`. The key is the college `id`. Fill in the real width
   and height, the photographer, the licence and the source. `focus` is the point that stays in view when it is cropped.
3. Recommended: make smaller copies and list their widths, for example `"webp": [700, 1080]`. Every width listed must exist
   as a file. With `cwebp`: `cwebp -q 78 -resize 700 0 name.jpg -o name-700.webp`.

City photos in `cities.json` also have an upright cut for phones, `name-tall.webp`, marked `"tall": true`. It has the full
height of the photo and a width of 0.8 times the height, starting at (photo width - cut width) x horizontal focus.

Browsers keep photos and logos for a week. When you replace a picture, give the new file a new name.

## Search engines

The build writes these into `dist`; do not edit them by hand:

- one HTML file per page, with its own title, description, canonical link, social tags and structured data
- `404.html`
- `sitemap.xml`, `robots.txt` and `llms.txt`

The build stops if a page is empty, has no title or description, or shares one with another page.

## Enquiries

| Setting | Meaning |
| --- | --- |
| `VITE_ENQUIRY_ENDPOINT` | Optional. An https address that receives each enquiry as a JSON POST |

Without it, the forms open WhatsApp with the details filled in, and the visitor presses send there. In both cases a copy is
kept in the visitor's own browser. The setting is read during the build, so build again after changing it. It becomes part of
the public JavaScript, so it must not contain a secret. See `.env.example`.

## Deploy

On every host the build command is `npm run build` and the output folder is `dist`. Set `VITE_ENQUIRY_ENDPOINT` in the host's
settings if you use it.

- **Vercel:** import the repository and choose the Vite preset. `vercel.json` sets the clean addresses and the headers.
- **Netlify:** import the repository. `_headers` and `404.html` are picked up from `dist`.
- **Cloudflare Pages:** create a Pages project from the repository. `_headers` and `404.html` are picked up from `dist`.

Do not add a rule that sends every address to `index.html`. Each page has its own file, and unknown addresses must return
`404.html` with status 404.

The security and cache headers are in two places, `public/_headers` and `vercel.json`. Change both. The content security
policy allows only this site's own scripts, so an outside script or embedded map needs a change there.

### Checklist

Before:

- [ ] `siteUrl` in `src/data/siteConfig.ts` is the real domain
- [ ] Phone and email are right
- [ ] `npm run lint` and `npm run build` pass

After:

- [ ] The domain opens over https, and only one of the `www` and plain addresses is used (redirect the other)
- [ ] `/about` and one college page open directly, and an unknown address shows the 404 page with status 404
- [ ] `/sitemap.xml`, `/robots.txt` and `/llms.txt` open
- [ ] A test enquiry from a phone arrives
- [ ] The owner has added the site to Google Search Console and submitted `https://<domain>/sitemap.xml`
