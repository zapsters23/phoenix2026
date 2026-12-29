import React, { useState, useMemo, useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useSearchParams, useParams, Link } from 'react-router-dom';
import {
  COLLEGES,
  COLLEGE_CATEGORIES,
  getCollegesByHubSlug,
  type College,
  type CollegeCategory,
} from '../data/colleges';
import { LOCATION_HUBS, getLocationHub } from '../data/siteConfig';
import { PageBanner } from '../components/PageBanner';
import { PhotoCredit } from '../components/PhotoCredit';
import { CollegeCard } from '../components/CollegeCard';
import { CollegeModal } from '../components/CollegeModal';
import { getApplications, type CollegeApplication } from '../lib/applications';
import { CITY_PHOTOS } from '../data/photos';
import { useHydrated } from '../lib/hydration';
import { plain, teaches } from '../lib/courses';
import { NotFoundPage } from './NotFoundPage';

const PAGE_SIZE = 12;

/** Words of an ordinary question that say nothing about which college is meant */
const FILLER = new Set(
  'a an and at best course courses college colleges campus campuses degree find for in list near of offering or show the to top with'.split(' ')
);

/** Some records name the field and not the degree, so a degree also finds its field */
const DEGREE_FIELDS: Record<string, string> = {
  be: 'engineering',
  btech: 'engineering',
  bba: 'management',
  mba: 'management',
  llb: 'law',
  bpharm: 'pharmacy',
  pharmd: 'pharmacy',
  bcom: 'commerce',
  bsc: 'science',
  ba: 'arts',
  bca: 'computer applications',
  mca: 'computer applications',
};

/** Every word must match. A degree is a whole word in the courses, or its field; short words start a word. */
const matches = (haystack: string, courses: string, query: string) => {
  const text = ` ${plain(haystack)} `;
  const taught = ` ${plain(courses)} `;
  return plain(query)
    .split(' ')
    .every((word) => {
      if (!word || FILLER.has(word)) return true;
      if (word === 'universities') return text.includes('university');
      const field = DEGREE_FIELDS[word];
      if (field) return taught.includes(` ${word} `) || taught.includes(field);
      return text.includes(word.length > 2 ? word : ` ${word}`);
    });
};

/** What the address and this browser ask for */
const readRequest = (params: URLSearchParams, state: { show?: number } | null, onHub: boolean) => {
  const category = params.get('category') as 'All' | CollegeCategory;
  const college = params.get('college') ?? '';
  return {
    query: params.get('q') || '',
    category: COLLEGE_CATEGORIES.includes(category) ? category : ('All' as const),
    city: (!onHub && params.get('city')) || 'All Cities',
    show: state?.show ?? PAGE_SIZE,
    college: COLLEGES.find((c) => [c.id, c.slug].includes(college)) ?? null,
    applications: getApplications(),
  };
};

/** A search or filter used in the static HTML before the app started */
const readFields = () => {
  const value = (id: string) => document.querySelector<HTMLInputElement>(`#colleges-${id}`)?.value;
  return {
    query: value('search') || '',
    category: (value('category') || 'All') as 'All' | CollegeCategory,
    city: value('city-filter') || 'All Cities',
  };
};

/** What the static HTML shows, so the first render in the browser is the same */
const PLAIN: ReturnType<typeof readRequest> = {
  query: '',
  category: 'All',
  city: 'All Cities',
  show: PAGE_SIZE,
  college: null,
  applications: [],
};

export const CollegesPage: React.FC = () => {
  const { locationSlug } = useParams<{ locationSlug?: string }>();
  return locationSlug && !getLocationHub(locationSlug) ? <NotFoundPage /> : <Directory />;
};

const Directory: React.FC = () => {
  const { locationSlug } = useParams<{ locationSlug?: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const activeHub = getLocationHub(locationSlug);
  const hubPhoto = activeHub && CITY_PHOTOS[activeHub.slug];

  // On a phone the cities are one row that slides sideways: start with the current one in view
  const tabsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const row = tabsRef.current;
    const current = row?.querySelector<HTMLElement>('[aria-current]');
    if (row && current) row.scrollLeft = current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2;
  }, []);

  const hydrated = useHydrated();
  const [ready, setReady] = useState(hydrated);
  const [start] = useState(() =>
    hydrated ? readRequest(searchParams, location.state, Boolean(activeHub)) : PLAIN
  );
  const [searchQuery, setSearchQuery] = useState(start.query);
  const [selectedCategory, setSelectedCategory] = useState<'All' | CollegeCategory>(start.category);
  const [selectedCity, setSelectedCity] = useState<string>(start.city);
  const [visibleCount, setVisibleCount] = useState<number>(start.show);
  const [activeCollege, setActiveCollege] = useState<College | null>(start.college);
  const [applications, setApplications] = useState<CollegeApplication[]>(start.applications);

  // Opened straight from its static HTML: now apply what the address asks for, or what was entered meanwhile
  if (hydrated && !ready) {
    const request = readRequest(searchParams, location.state, Boolean(activeHub));
    const entered = readFields();
    const query = entered.query || request.query;
    const category = entered.category !== 'All' ? entered.category : request.category;
    const city = entered.city !== 'All Cities' ? entered.city : request.city;
    const asAsked = query === request.query && category === request.category && city === request.city;
    setReady(true);
    setSearchQuery(query);
    setSelectedCategory(category);
    setSelectedCity(city);
    setVisibleCount(asAsked ? request.show : PAGE_SIZE);
    setActiveCollege(request.college);
    setApplications(request.applications);
  }

  // The right list is in place; public/restore-list.js may have been holding it back
  useLayoutEffect(() => {
    if (!ready) return;
    // Lay out the longer list while the page is still held tall, so the scroll position stays put
    document.documentElement.getBoundingClientRect();
    document.documentElement.removeAttribute('data-restoring');
  }, [ready]);

  // Keep the filters on this history entry, so Back, reload and a shared link show the same list.
  // The page mounts afresh for every navigation, so the URL is only read once.
  useEffect(() => {
    if (!ready) return;
    // Another page may already own the address while this one is still on screen
    if ((window.history.state?.key ?? 'default') !== location.key) return;
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCategory !== 'All') params.set('category', selectedCategory);
    if (selectedCity !== 'All Cities') params.set('city', selectedCity);
    const query = params.toString();
    try {
      window.history.replaceState(
        { ...window.history.state, usr: { show: visibleCount } },
        '',
        window.location.pathname + (query ? `?${query}` : '')
      );
    } catch {
      // Some browsers limit how often the address may change; the list itself still works
    }
  }, [ready, location.key, searchQuery, selectedCategory, selectedCity, visibleCount]);

  // Base scope respects dedicated location page isolation (Bangalore strictly separate from TN!)
  const basePool = useMemo(() => {
    if (activeHub) {
      return getCollegesByHubSlug(activeHub.slug);
    }
    return COLLEGES;
  }, [activeHub]);

  const availableCities = useMemo(() => {
    return ['All Cities', ...Array.from(new Set(basePool.map((c) => c.city))).sort()];
  }, [basePool]);

  const appliedMap = useMemo(() => {
    const map = new Map<string, CollegeApplication>();
    for (const app of applications) {
      if (!map.has(app.collegeId)) map.set(app.collegeId, app);
    }
    return map;
  }, [applications]);

  const filteredColleges = useMemo(() => {
    const found = basePool.filter((c) => {
      if (selectedCategory !== 'All' && !teaches(c, selectedCategory)) return false;
      if (selectedCity !== 'All Cities' && c.city !== selectedCity) return false;
      const haystack = [
        c.name,
        c.shortName,
        c.city,
        c.district,
        c.state,
        c.category,
        c.type,
        c.admissionMode,
        c.tagline,
        ...c.programs,
      ]
        .join(' ');
      return matches(haystack, `${c.category} ${c.programs.join(' ')}`, searchQuery);
    });
    // Colleges known mainly for this category come first
    const main = (c: College) => Number(c.category === selectedCategory);
    return found.sort((a, b) => main(b) - main(a));
  }, [basePool, searchQuery, selectedCategory, selectedCity]);

  // On Bangalore hub, clearly separate Bengaluru city campuses from nearby Tumakuru campuses
  const isBangaloreHub = activeHub?.slug === 'bangalore';
  const isChennaiHub = activeHub?.slug === 'chennai';

  const primaryColleges = useMemo(() => {
    if (isBangaloreHub) {
      return filteredColleges.filter((c) => c.city.toLowerCase() === 'bengaluru');
    }
    if (isChennaiHub) {
      return filteredColleges.filter((c) => c.city.toLowerCase() === 'chennai');
    }
    return filteredColleges;
  }, [filteredColleges, isBangaloreHub, isChennaiHub]);

  const nearbyColleges = useMemo(() => {
    if (isBangaloreHub) {
      return filteredColleges.filter((c) => c.city.toLowerCase() !== 'bengaluru');
    }
    if (isChennaiHub) {
      return filteredColleges.filter((c) => c.city.toLowerCase() !== 'chennai');
    }
    return [];
  }, [filteredColleges, isBangaloreHub, isChennaiHub]);

  const displayedPrimary = primaryColleges.slice(0, visibleCount);
  const remainingPrimary = Math.max(0, primaryColleges.length - displayedPrimary.length);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedCity('All Cities');
    setVisibleCount(PAGE_SIZE);
  };

  const handleCloseModal = () => setActiveCollege(null);

  const handleApplicationSubmitted = (app: CollegeApplication) => {
    setApplications((prev) => [app, ...prev]);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'All' || selectedCity !== 'All Cities';

  return (
    <main className="directory w-full overflow-x-clip">
      <PageBanner
        photo={hubPhoto}
        title={<>{activeHub ? `${activeHub.label} colleges` : 'Explore colleges'} for 2027 admissions</>}
        nav={
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            {activeHub ? (
              <>
                <Link to="/colleges">Colleges</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{activeHub.label}</span>
              </>
            ) : (
              <span aria-current="page">Colleges</span>
            )}
          </nav>
        }
      >
        <p className="lead mt-5 max-w-[680px] max-sm:hidden">
          {activeHub
            ? activeHub.description
            : 'Search by college, course or city, then ask us about the ones you like.'}
        </p>
      </PageBanner>
      {hubPhoto && <PhotoCredit photo={hubPhoto} />}

      <section data-enquiry className="container-page">
        {/* Location tabs */}
        <nav ref={tabsRef} className="tab-row mt-4 sm:mt-8" aria-label="Location directory tabs">
          <Link to="/colleges" aria-current={activeHub ? undefined : 'page'} className="tab">
            All locations
          </Link>
          {LOCATION_HUBS.map((hub) => (
            <Link
              key={hub.slug}
              to={`/colleges/${hub.slug}`}
              aria-current={activeHub?.slug === hub.slug ? 'page' : undefined}
              className="tab"
            >
              {hub.label}
            </Link>
          ))}
        </nav>

        {/* Search and filters */}
        <div className="card mt-4 sm:mt-6 p-4 sm:p-6 grid grid-cols-2 gap-x-3 gap-y-3 sm:gap-4 md:grid-cols-3">
          <div className={availableCities.length > 2 ? 'col-span-2 md:col-span-1' : 'col-span-2'}>
            <label htmlFor="colleges-search" className="field-label">
              College, course or location
            </label>
            <input
              id="colleges-search"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="B.Tech, nursing, PSG"
              className="field"
            />
          </div>

          <div className={availableCities.length > 2 ? '' : 'col-span-2 md:col-span-1'}>
            <label htmlFor="colleges-category" className="field-label">
              Category
            </label>
            <select
              id="colleges-category"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value as 'All' | CollegeCategory);
                setVisibleCount(PAGE_SIZE);
              }}
              className="field"
            >
              {COLLEGE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All' : cat}
                </option>
              ))}
            </select>
          </div>

          {availableCities.length > 2 && (
            <div>
              <label htmlFor="colleges-city-filter" className="field-label">
                Campus city
              </label>
              <select
                id="colleges-city-filter"
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="field"
              >
                {availableCities.map((city) => (
                  <option key={city} value={city}>
                    {city === 'All Cities' ? 'All' : city}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <p id="results" className="scroll-mt-4 mt-4 text-[15px] text-ink-muted" aria-live="polite">
          Showing {filteredColleges.length} of {basePool.length} institutions
          {hasActiveFilters && (
            <button type="button" onClick={clearFilters} className="link ml-3 cursor-pointer">
              Reset filters
            </button>
          )}
        </p>
      </section>

      <section className="container-page py-5 sm:py-10">
        {isBangaloreHub && (
          <p className="mb-8 text-[15px] leading-relaxed text-ink-muted max-w-[780px]">
            This directory is separate from the Tamil Nadu listings. Campuses outside Bengaluru city
            limits, such as those in Tumakuru, are labelled with their actual city and grouped below.
          </p>
        )}

        {applications.length > 0 && (
          <div className="mb-8 card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="title-card">
                Saved enquiries on this device ({applications.length})
              </h2>
              <p className="text-[15px] text-ink-muted mt-1 break-words">
                Latest:{' '}
                {applications[0].collegeName}, {applications[0].course} ({applications[0].refId})
              </p>
            </div>
            <Link
              to="/contact"
              className="btn btn-secondary shrink-0"
            >
              Speak to Advisor
            </Link>
          </div>
        )}

        {/* Cities with a nearby group show their own headings */}
        {!isBangaloreHub && !(isChennaiHub && nearbyColleges.length > 0) && (
          <h2 className="sr-only">Colleges</h2>
        )}

        {/* Primary Cards Grid */}
        {primaryColleges.length > 0 ? (
          <>
            {isBangaloreHub && (
              <h2 className="text-[26px] sm:text-[30px] mb-5">
                Bengaluru institutions ({primaryColleges.length})
              </h2>
            )}
            {isChennaiHub && nearbyColleges.length > 0 && (
              <h2 className="text-[26px] sm:text-[30px] mb-5">
                Chennai institutions ({primaryColleges.length})
              </h2>
            )}
            <div className="college-grid">
              {displayedPrimary.map((college) => (
                <CollegeCard
                  key={college.id}
                  college={college}
                  applied={appliedMap.has(college.id)}
                  onEnquire={setActiveCollege}
                />
              ))}
            </div>

            {remainingPrimary > 0 && (
              <div className="mt-10 text-center space-y-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="btn btn-strong"
                >
                  Load More Colleges
                </button>
                <p className="text-[14px] text-ink-muted">
                  Showing {displayedPrimary.length} of {primaryColleges.length}
                </p>
              </div>
            )}
            {remainingPrimary > 0 && (
              // The button needs JavaScript, so without it the rest are plain links
              <noscript>
                <ul className="mt-6 text-left">
                  {primaryColleges.slice(visibleCount).map((college) => (
                    <li key={college.id}>
                      <a href={`/college/${college.slug}`} className="link inline-block py-2.5">
                        {college.name}, {college.city}
                      </a>
                    </li>
                  ))}
                </ul>
              </noscript>
            )}
          </>
        ) : nearbyColleges.length === 0 ? (
          <div data-enquiry className="card py-16 sm:py-20 px-6 text-center space-y-4">
            <h3 className="text-[26px]">
              No matching colleges found
            </h3>
            <p className="text-[15px] text-ink-muted max-w-[460px] mx-auto">
              Try clearing a category or search filter, or explore all {basePool.length} institutions
              in this view.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="btn btn-strong"
            >
              Show All {basePool.length} Colleges
            </button>
          </div>
        ) : null}

        {/* Nearby accurately-labeled city section (Tumakuru on Bangalore hub, Tiruvallur on Chennai hub) */}
        {nearbyColleges.length > 0 && (
          <div className="mt-14 pt-10 border-t border-line">
            <div className="mb-6 space-y-1.5">
              <h2 className="text-[26px] sm:text-[30px]">
                {isBangaloreHub
                  ? 'Nearby in Tumakuru, Karnataka'
                  : 'Nearby in Tiruvallur district'}
              </h2>
              <p className="text-[15px] text-ink-muted max-w-[740px]">
                {isBangaloreHub
                  ? 'These campuses are in Tumakuru, not in Bengaluru city.'
                  : 'These campuses are outside Chennai city limits.'}
              </p>
            </div>

            <div className="college-grid">
              {nearbyColleges.map((college) => (
                <CollegeCard
                  key={college.id}
                  college={college}
                  applied={appliedMap.has(college.id)}
                  onEnquire={setActiveCollege}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Quick Enquiry Modal */}
      <CollegeModal
        college={activeCollege}
        onClose={handleCloseModal}
        onApplicationSubmitted={handleApplicationSubmitted}
      />
    </main>
  );
};
