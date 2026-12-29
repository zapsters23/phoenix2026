import { COLLEGES, getCollegeBySlug, getCollegesByHubSlug, type College } from '../data/colleges';
import { COLLEGE_PHOTOS } from '../data/photos';
import { LOCATION_HUBS, SITE_CONFIG, getLocationHub, type LocationHubConfig } from '../data/siteConfig';

/**
 * The one source of page metadata. The build writes it into the static HTML (src/entry-server.tsx)
 * and `applyHead` keeps the same tags in step while a visitor moves between pages.
 */

type JsonLd = Record<string, unknown>;

export interface PageMeta {
  /** Clean address of the page, or NOT_FOUND */
  path: string;
  title: string;
  description: string;
  /** Unknown addresses are not indexed and have no canonical link */
  found: boolean;
  image: { url: string; width: number; height: number; alt: string };
  jsonLd: JsonLd[];
}

export const NOT_FOUND = '404';

const { siteUrl, brandName, admissionYear: YEAR, contact } = SITE_CONFIG;
const ORGANIZATION_ID = `${siteUrl}/#organization`;
const WEBSITE_ID = `${siteUrl}/#website`;
const MAX_TITLE = 60;
const MAX_DESCRIPTION = 160;

export const absolute = (path: string) => (path === '/' ? `${siteUrl}/` : encodeURI(siteUrl + path));

/** First version that fits, longest first. The last one is used whatever its length, so names are never cut. */
const fit = (max: number, ...versions: string[]) =>
  versions.find((v) => v.length <= max) ?? versions[versions.length - 1];

const SITE_IMAGE = {
  url: `${siteUrl}/og-image.jpg`,
  width: 1200,
  height: 630,
  alt: `${brandName} logo`,
};

const breadcrumbs = (...trail: [name: string, path: string][]): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'] as [string, string], ...trail].map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: absolute(path),
  })),
});

const collegeList = (name: string, colleges: College[]): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  numberOfItems: colleges.length,
  itemListElement: colleges.map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.name,
    url: absolute(`/college/${c.slug}`),
  })),
});

const organization: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: brandName,
  url: absolute('/'),
  logo: { '@type': 'ImageObject', url: `${siteUrl}/images/phoenix-logo.png`, width: 408, height: 414 },
  telephone: `+${contact.whatsappNumber}`,
  email: contact.email,
  areaServed: LOCATION_HUBS.map((hub) => ({
    '@type': 'City',
    name: hub.fullName,
    containedInPlace: { '@type': 'State', name: hub.state },
  })),
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'admissions counselling',
    telephone: `+${contact.whatsappNumber}`,
    email: contact.email,
    areaServed: 'IN',
  },
};

const website: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: brandName,
  url: absolute('/'),
  inLanguage: 'en-IN',
  publisher: { '@id': ORGANIZATION_ID },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${siteUrl}/colleges?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
};

type PageText = Pick<PageMeta, 'title' | 'description'> & Partial<Pick<PageMeta, 'image' | 'jsonLd'>>;

const STATIC_PAGES: Record<string, PageText> = {
  '/': {
    title: `${brandName}: College Admission Guidance`,
    description: `Free ${YEAR} college admission counselling for students and parents. Search ${COLLEGES.length} colleges in Tamil Nadu and Bangalore by course, city or name.`,
    jsonLd: [organization, website],
  },
  '/colleges': {
    title: `Explore ${COLLEGES.length} Colleges for ${YEAR} Admissions | Phoenix`,
    description: `Search ${COLLEGES.length} colleges in Tamil Nadu and Bangalore by college, course or city for ${YEAR} admissions, then ask ${brandName} about the ones you like.`,
    jsonLd: [breadcrumbs(['Colleges', '/colleges']), collegeList(`Colleges for ${YEAR} admissions`, COLLEGES)],
  },
  '/about': {
    title: `About Us | ${brandName}`,
    description: `${brandName} guides students and families into colleges in Tamil Nadu and Bangalore. Read about our desks, information charter and privacy.`,
  },
  '/contact': {
    title: `Book Free Counselling | ${brandName}`,
    description: `Book a free ${YEAR} college admission counselling session with ${brandName}. Call ${contact.phoneFormatted}, use WhatsApp or send the enquiry form.`,
  },
};

const hubText = (hub: LocationHubConfig): PageText => {
  const colleges = getCollegesByHubSlug(hub.slug);
  return {
    title: `Colleges in ${hub.label}: ${YEAR} Admission Guidance | Phoenix`,
    description: `See ${colleges.length} colleges in and around ${hub.fullName}, ${hub.state}, with courses and admission routes for ${YEAR}. Free counselling from ${brandName}.`,
    jsonLd: [
      breadcrumbs(['Colleges', '/colleges'], [hub.label, `/colleges/${hub.slug}`]),
      collegeList(`Colleges in and around ${hub.fullName}`, colleges),
    ],
  };
};

const collegeText = (college: College): PageText => {
  const { name, city, state } = college;
  const path = `/college/${college.slug}`;
  const photo = COLLEGE_PHOTOS[college.id];
  const hub = getLocationHub(college.regionHub);
  const place = name.includes(city) ? name : `${name}, ${city}`;
  return {
    title: fit(
      MAX_TITLE,
      `${place}: ${YEAR} Admission Guidance | Phoenix`,
      `${name}: ${YEAR} Admission Guidance | Phoenix`,
      `${name}: ${YEAR} Admission Guidance`,
      `${name}: ${YEAR} Guidance`
    ),
    description: fit(
      MAX_DESCRIPTION,
      `${place}, ${state}: courses, eligibility and admission route for ${YEAR}. Ask ${brandName} for free counselling.`,
      `${place}: courses, eligibility and admission route for ${YEAR}. Free counselling from ${brandName}.`,
      `${place}: courses, eligibility and admission route for ${YEAR}. Free counselling from Phoenix.`
    ),
    image: photo && { url: absolute(photo.src), width: photo.w, height: photo.h, alt: photo.alt },
    jsonLd: [
      breadcrumbs(
        ['Colleges', '/colleges'],
        ...(hub ? [[hub.label, `/colleges/${hub.slug}`] as [string, string]] : []),
        [name, path]
      ),
      {
        // Our page is about the college; the college itself is a separate organisation
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': absolute(path),
        url: absolute(path),
        name: `${name}: ${YEAR} admission guidance`,
        publisher: { '@type': 'Organization', '@id': ORGANIZATION_ID, name: brandName, url: absolute('/') },
        about: {
          '@type': 'CollegeOrUniversity',
          name,
          address: {
            '@type': 'PostalAddress',
            addressLocality: city,
            addressRegion: state,
            addressCountry: 'IN',
          },
          ...(college.website && { url: college.website }),
        },
      },
    ],
  };
};

/** Every page that exists, taken from the data. The build and the sitemap both use this list. */
export const PAGE_PATHS: string[] = [
  ...Object.keys(STATIC_PAGES),
  ...LOCATION_HUBS.map((hub) => `/colleges/${hub.slug}`),
  ...COLLEGES.map((c) => `/college/${c.slug}`),
];

export function pageMeta(pathname: string): PageMeta {
  const clean = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const [, section, slug, extra] = clean.split('/');
  const page = (path: string, text: PageText): PageMeta => ({
    path,
    found: true,
    ...text,
    image: text.image ?? SITE_IMAGE,
    jsonLd: text.jsonLd ?? [],
  });

  if (Object.hasOwn(STATIC_PAGES, clean)) return page(clean, STATIC_PAGES[clean]);
  if (slug && extra === undefined) {
    const hub = section === 'colleges' ? getLocationHub(slug) : undefined;
    if (hub) return page(`/colleges/${hub.slug}`, hubText(hub));
    const college = section === 'college' ? getCollegeBySlug(slug) : undefined;
    if (college) return page(`/college/${college.slug}`, collegeText(college));
  }
  return {
    path: NOT_FOUND,
    found: false,
    title: `Page Not Found | ${brandName}`,
    description: 'This page does not exist. Browse the college directory or go to the home page.',
    image: SITE_IMAGE,
    jsonLd: [],
  };
}

export interface HeadTag {
  tag: 'meta' | 'link' | 'script';
  attributes: Record<string, string>;
  text?: string;
}

/** Everything in the head that belongs to one page, apart from the title */
export function headTags(meta: PageMeta): HeadTag[] {
  const { title, description, image, found } = meta;
  const url = absolute(meta.path);
  const name = (key: string, content: string): HeadTag => ({ tag: 'meta', attributes: { name: key, content } });
  const property = (key: string, content: string): HeadTag => ({
    tag: 'meta',
    attributes: { property: key, content },
  });
  return [
    name('description', description),
    name('robots', found ? 'index, follow, max-image-preview:large' : 'noindex'),
    ...(found ? [{ tag: 'link', attributes: { rel: 'canonical', href: url } } as HeadTag] : []),
    property('og:site_name', brandName),
    property('og:locale', 'en_IN'),
    property('og:type', 'website'),
    property('og:title', title),
    property('og:description', description),
    ...(found ? [property('og:url', url)] : []),
    property('og:image', image.url),
    property('og:image:width', String(image.width)),
    property('og:image:height', String(image.height)),
    property('og:image:alt', image.alt),
    name('twitter:card', 'summary_large_image'),
    name('twitter:title', title),
    name('twitter:description', description),
    name('twitter:image', image.url),
    name('twitter:image:alt', image.alt),
    ...meta.jsonLd.map(
      (data): HeadTag => ({
        tag: 'script',
        attributes: { type: 'application/ld+json' },
        // "<" must not be able to close the script element
        text: JSON.stringify(data).replace(/</g, '\\u003c'),
      })
    ),
  ];
}

/** Marks the tags that change with the page, so that navigation can replace them */
export const HEAD_MARK = 'data-page-head';

let applied: string | undefined;

/** The static HTML already carries the tags of this page */
export const headIsBuiltFor = (path: string) => {
  applied = path;
};

export function applyHead(pathname: string) {
  const meta = pageMeta(pathname);
  if (meta.path === applied) return;
  applied = meta.path;
  document.title = meta.title;
  document.head.querySelectorAll(`[${HEAD_MARK}]`).forEach((el) => el.remove());
  document.head.append(
    ...headTags(meta).map(({ tag, attributes, text }) => {
      const el = document.createElement(tag);
      for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
      el.setAttribute(HEAD_MARK, '');
      if (text) el.textContent = text;
      return el;
    })
  );
}
