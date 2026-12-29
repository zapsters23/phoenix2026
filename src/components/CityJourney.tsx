import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LOCATION_HUBS } from '../data/siteConfig';
import { getCollegesByHubSlug } from '../data/colleges';
import { CITY_PHOTOS, photoSource, tallSource } from '../data/photos';
import { useHydrated } from '../lib/hydration';
import '../styles/city-journey.css';

const CITIES = LOCATION_HUBS.map((hub) => {
  const photo = CITY_PHOTOS[hub.slug];
  return {
    ...hub,
    count: getCollegesByHubSlug(hub.slug).length,
    // The photo covers the whole stage, so on a tall screen it is wider than the screen
    image: photo ? photoSource(photo, 'max(100vw, 160vh)') : { src: hub.image },
    tall: photo && tallSource(photo),
    focus: photo?.focus ?? '50% 50%',
  };
});
const COUNT = CITIES.length;
const LAST = COUNT - 1;

/** Scroll distance spent on the cities, leaving out the tail where the next section slides over */
const travelOf = (section: HTMLElement, stage: HTMLElement) =>
  section.offsetHeight - stage.clientHeight + parseFloat(getComputedStyle(section).marginBottom);

// The card row wraps round, so the last city still has the others queued beside it
const ITEMS = [...CITIES, ...CITIES.slice(0, LAST)];

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Scroll distance to step: rests on each city, then moves through the change */
const toStep = (raw: number) => {
  const base = Math.floor(raw);
  return base + smooth(clamp((raw - base - 0.2) / 0.6));
};

/**
 * Pinned, scroll-driven tour of the five cities. The front card opens on both axes until it
 * fills the display. All geometry is measured from the stage, so it fits any screen.
 */
export const CityJourney: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const hydrated = useHydrated();

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const row = rowRef.current;
    if (!section || !stage || !row) return;

    const all = (selector: string) => Array.from(stage.querySelectorAll<HTMLElement>(selector));
    const photos = all('[data-photo]');
    const cards = all('[data-card]');
    const texts = all('[data-text]');
    const bar = stage.querySelector<HTMLElement>('[data-bar]');
    const focus = ITEMS.map((c) => c.focus.split(' ').map((v) => clamp(parseFloat(v) / 100 || 0)));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');

    let W = 0, H = 0, cardW = 0, cardH = 0, rowX = 0, rowY = 0, gap = 0;
    let shown = -1;
    let frame = 0;
    let lastScroll = 0;
    let idleTimer = 0;

    const measure = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      rowX = row.offsetLeft;
      rowY = row.offsetTop;
      cardH = row.offsetHeight;
      const style = getComputedStyle(row);
      cardW = cardH * parseFloat(style.getPropertyValue('--ratio'));
      gap = parseFloat(style.columnGap) || 16;
      shown = -1;
      request();
    };

    const draw = (p: number) => {
      ITEMS.forEach((_, i) => {
        const d = i - p;
        const open = clamp(1 - d); // 0 is a card in the row, 1 fills the stage
        const slotX = rowX + Math.max(0, d - 1) * (cardW + gap);
        const visible = d > -1 && (d <= 1 || slotX < W);
        const photo = photos[i];
        const card = cards[i];
        photo.style.visibility = card.style.visibility = visible ? 'visible' : 'hidden';
        if (texts[i]) texts[i].style.visibility = Math.abs(d) < 1 ? 'visible' : 'hidden';
        if (!visible) return;

        const x = mix(slotX, 0, open);
        const y = mix(rowY, 0, open);
        const w = mix(cardW, W, open);
        const h = mix(cardH, H, open);
        // A slow push in while a city is on screen and as the next one covers it
        const zoom = 1 + 0.1 * clamp(-d);
        const s = Math.max(w / W, h / H) * zoom;
        const [fx, fy] = focus[i];
        const img = photo.querySelector('img')!;
        img.style.transform = `translate3d(${x - (W * s - w) * fx}px, ${y - (H * s - h) * fy}px, 0) scale(${s})`;
        photo.style.clipPath =
          open === 1
            ? 'none'
            : `inset(${y}px ${W - x - w}px ${H - y - h}px ${x}px round ${mix(18, 0, open)}px)`;
        (photo.lastElementChild as HTMLElement).style.opacity = String(open);

        card.style.transform = `translate3d(${x}px, ${y + h - cardH}px, 0)`;
        card.style.opacity = String(clamp(1 - open * 4));
        card.style.pointerEvents = open > 0.05 ? 'none' : 'auto';

        if (texts[i]) {
          // Title lines rise out of their masks once the photo is nearly open
          const rise = d >= 0 ? smooth(clamp((open - 0.6) / 0.4)) : 1;
          texts[i].style.setProperty('--rise', String(1 - rise));
          texts[i].style.opacity = String(d < 0 ? clamp(1 + d * 2.5) : rise);
          texts[i].style.transform = `translate3d(${Math.min(0, d) * W * 0.12}px, 0, 0)`;
        }
      });
      if (bar) bar.style.transform = `scaleX(${(p + 1) / COUNT})`;
    };

    const tick = () => {
      frame = 0;
      const travel = travelOf(section, stage);
      const top = stage.getBoundingClientRect().top - section.getBoundingClientRect().top;
      const raw = clamp(top / travel) * LAST;
      let target = toStep(raw);
      // Never rest on a half-open card: once scrolling stops, finish the move
      const idle = performance.now() - lastScroll > 160;
      if (idle || still.matches) target = Math.round(target);
      const next = still.matches || shown < 0 ? target : mix(shown, target, idle ? 0.1 : 0.22);
      const done = Math.abs(next - target) < 0.003;
      const value = done ? target : next;
      if (value !== shown) draw(value);
      shown = value;
      setActive(Math.round(value));
      if (!done) request();
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      lastScroll = performance.now();
      clearTimeout(idleTimer);
      idleTimer = window.setTimeout(request, 180);
      request();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    window.addEventListener('scroll', onScroll, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
      clearTimeout(idleTimer);
    };
  }, []);

  const goTo = (step: number) => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const pinTop = parseFloat(getComputedStyle(stage).top) || 0;
    const start = section.getBoundingClientRect().top + window.scrollY - pinTop;
    const travel = travelOf(section, stage);
    window.scrollTo({ top: start + (travel * clamp(step, 0, LAST)) / LAST });
  };

  return (
    <section
      ref={sectionRef}
      className="journey on-dark"
      style={{ '--steps': LAST } as React.CSSProperties}
      aria-label="Colleges by city"
    >
      <div ref={stageRef} className="journey-stage">
        {ITEMS.map((city, i) => (
          <div key={i} data-photo className="journey-photo" style={{ zIndex: i * 2 }} aria-hidden="true">
            <picture>
              {city.tall && <source media="(max-aspect-ratio: 7/10)" srcSet={city.tall} width={960} height={1200} />}
              <img loading="lazy" fetchPriority="low" {...city.image} alt="" style={{ objectPosition: city.focus }} />
            </picture>
            <div className="journey-scrim" />
          </div>
        ))}

        {CITIES.map((city, i) => (
          <div
            key={city.slug}
            data-text
            className="journey-text"
            style={{ zIndex: i * 2 + 1 }}
            inert={hydrated && active !== i}
          >
            <h2 className="journey-title">
              <span className="journey-mask">
                <span>{city.label}</span>
              </span>
            </h2>
            <p className="journey-copy">
              {city.count} colleges in {city.state}, around {city.highlights.replace(/ & /g, ' and ')}.
            </p>
            <Link to={`/colleges/${city.slug}`} className="btn btn-primary">
              View {city.label} Colleges
            </Link>
          </div>
        ))}

        <div ref={rowRef} className="journey-row" aria-hidden="true" />
        {ITEMS.map((city, i) => (
          <button
            key={i}
            type="button"
            data-card
            className="journey-card"
            style={{ zIndex: i * 2 + 1 }}
            tabIndex={i < COUNT && i > active ? 0 : -1}
            aria-hidden={i >= COUNT || i <= active}
            onClick={() => goTo(i % COUNT)}
          >
            <span className="journey-card-title">{city.label}</span>
            <span className="journey-card-note">{city.count} colleges</span>
          </button>
        ))}

        <div className="journey-controls">
          <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous city">
            <ArrowLeft aria-hidden="true" />
          </button>
          <button type="button" onClick={() => goTo(active + 1)} disabled={active === LAST} aria-label="Next city">
            <ArrowRight aria-hidden="true" />
          </button>
          <span className="journey-track" aria-hidden="true">
            <span data-bar />
          </span>
        </div>
      </div>
    </section>
  );
};
