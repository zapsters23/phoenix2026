import React, { useLayoutEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { STUDY_HUBS } from '../data/siteData';
import { LOCATION_HUBS } from '../data/siteConfig';
import { COLLEGES, COLLEGE_CATEGORIES } from '../data/colleges';
import { COLLEGE_PHOTOS, photoSource } from '../data/photos';
import { Hero } from '../components/Hero';
import { CommunityBand } from '../components/CommunityBand';
import { CityJourney } from '../components/CityJourney';
import { CollegeMarquee } from '../components/CollegeMarquee';
import { useHydrated } from '../lib/hydration';

const COURSE_CATEGORIES = COLLEGE_CATEGORIES.filter((c) => c !== 'All');

/** One campus per city, none of them in the hero ring, so no picture appears twice on this page */
const HUB_CAMPUS: Record<string, string> = {
  chennai: 'ssn',
  coimbatore: 'amrita',
  trichy: 'bishop-heber',
  madurai: 'tce',
  bangalore: 'christ-university',
};

const STEPS = [
  {
    title: 'Tell us what you want',
    text: 'Send your course, city and marks through the form, WhatsApp or a call.',
  },
  {
    title: 'Talk to a counsellor',
    text: 'We go through colleges, admission routes and fees with you and your parents.',
  },
  {
    title: 'Apply with a shortlist',
    text: 'You apply through the official authority or college, knowing which options fit.',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const hydrated = useHydrated();

  // Finder state
  const [finderStream, setFinderStream] = useState('All');
  const [finderCity, setFinderCity] = useState('All Cities');
  const [finderQuery, setFinderQuery] = useState('');

  // The static HTML can be filled in before the app starts, so take over what the fields already hold
  useLayoutEffect(() => {
    const adopt = (field: string, set: (value: string) => void) => {
      const el = document.querySelector<HTMLInputElement>(`#finder-${field}`);
      if (el) set(el.value);
    };
    adopt('stream', setFinderStream);
    adopt('city', setFinderCity);
    adopt('query', setFinderQuery);
  }, []);

  // Study hubs tab state
  const [hubIdx, setHubIdx] = useState(0);

  const currentHub = STUDY_HUBS[hubIdx];
  const hubPhoto = COLLEGE_PHOTOS[HUB_CAMPUS[currentHub.id]];

  const handleFinderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (finderStream && finderStream !== 'All') params.set('category', finderStream);
    if (finderQuery.trim()) params.set('q', finderQuery.trim());

    const hubMatch = LOCATION_HUBS.find(
      (h) => h.slug === finderCity.toLowerCase() || h.fullName === finderCity || h.label === finderCity
    );

    if (hubMatch) {
      const qs = params.toString();
      navigate(`/colleges/${hubMatch.slug}${qs ? `?${qs}` : ''}#results`);
      return;
    }

    if (finderCity && finderCity !== 'All Cities') params.set('city', finderCity);
    const qs = params.toString();
    navigate(`/colleges${qs ? `?${qs}` : ''}#results`);
  };

  return (
    <main className="w-full overflow-x-clip">
      <Hero />
      <CityJourney />

      <div className="slide-over">
      {/* Course and college finder */}
      <section className="container-page pt-[var(--section)]">
        <h2 className="title-section">Find your college</h2>
        <p className="lead mt-3">
          Search {COLLEGES.length} colleges by course, city or name.
        </p>

        <form data-enquiry onSubmit={handleFinderSubmit} className="mt-8">
          {/* Until the app starts, a search would only reload the page. This stops the Enter key too. */}
          {!hydrated && <button type="submit" disabled hidden />}
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto] items-end">
            <div>
              <label htmlFor="finder-stream" className="field-label">
                Course
              </label>
              <select
                id="finder-stream"
                value={finderStream}
                onChange={(e) => setFinderStream(e.target.value)}
                className="field"
              >
                <option value="All">All categories</option>
                {COURSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="finder-city" className="field-label">
                Preferred location
              </label>
              <select
                id="finder-city"
                value={finderCity}
                onChange={(e) => setFinderCity(e.target.value)}
                className="field"
              >
                <option value="All Cities">All locations</option>
                {LOCATION_HUBS.map((h) => (
                  <option key={h.slug} value={h.slug}>
                    {h.label} ({h.state})
                  </option>
                ))}
                <option value="Vellore">Vellore (Tamil Nadu)</option>
                <option value="Thanjavur">Thanjavur (Tamil Nadu)</option>
              </select>
            </div>

            <div>
              <label htmlFor="finder-query" className="field-label">
                College name, course or exam
              </label>
              <input
                id="finder-query"
                type="text"
                value={finderQuery}
                onChange={(e) => setFinderQuery(e.target.value)}
                placeholder="Christ, Panimalar, NEET"
                className="field"
              />
            </div>

            <button type={hydrated ? 'submit' : 'button'} className="btn btn-strong md:col-span-3 lg:col-span-1 lg:px-10">
              Search
            </button>
          </div>
        </form>

      </section>

      {/* How it works */}
      <section className="container-page pt-[var(--section)]">
        <h2 className="title-section">How free counselling works</h2>
        <ol className="mt-9 grid md:grid-cols-3 gap-x-[clamp(28px,4vw,72px)] gap-y-8">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-t border-line pt-5">
              <h3 className="title-card">
                <span className="text-primary mr-2.5">{i + 1}</span>
                {step.title}
              </h3>
              <p className="mt-2.5 text-[17px] leading-relaxed text-ink-muted max-w-[40ch]">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-x-5 gap-y-3">
          <Link to="/contact" className="btn btn-primary">
            Book Free Counselling
          </Link>
          <p className="cta-note">Free for students and parents.</p>
        </div>
      </section>

      <CommunityBand />

      {/* Areas within each city */}
      <section className="container-page pt-[var(--section)]">
        <h2 className="title-section max-w-[24ch]">
          Start with the right part of the city
        </h2>

        <div className="flex flex-wrap gap-x-8 gap-y-1 mt-9 mb-8">
          {STUDY_HUBS.map((hub, idx) => (
            <button
              key={hub.id}
              type="button"
              onClick={() => setHubIdx(idx)}
              aria-pressed={hubIdx === idx}
              className="tab"
            >
              {hub.regionLabel}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-[var(--gap)]">
          <div className="lg:col-span-6 frame rounded-lg open-photo aspect-[4/3] lg:aspect-auto lg:min-h-[clamp(360px,30vw,600px)] relative">
            <img
              key={currentHub.id}
              loading="lazy"
              {...(hubPhoto ? photoSource(hubPhoto, '(max-width: 1023px) 92vw, 46vw') : { src: currentHub.image })}
              alt={hubPhoto?.alt ?? ''}
              className="photo absolute inset-0 animate-fade-in"
              style={{ objectPosition: hubPhoto?.focus }}
            />
          </div>
          <ul className="rise-items lg:col-span-6 border-t border-ink">
            {currentHub.cities.map((row) => (
              <li key={row.name} className="border-b border-line">
                <Link to={row.to} className="block py-6 sm:py-7 hover:underline underline-offset-4">
                  <span className="block font-display font-semibold text-[21px] sm:text-[clamp(22px,1.7vw,30px)] leading-[1.12] tracking-[-0.02em]">
                    {row.name}
                  </span>
                  <span className="block mt-3 text-[17px] sm:text-[18px]">{row.colleges}</span>
                  <span className="block mt-1 text-[16px] text-ink-muted">{row.highlight}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Official logos */}
      <CollegeMarquee />
      </div>
    </main>
  );
};
