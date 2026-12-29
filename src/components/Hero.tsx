import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { COLLEGES } from '../data/colleges';
import '../styles/hero.css';

/* Days and times, each kept whole when the card wraps */

const PANELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => `/images/hero/panel-${n}`);
const STRIPS = [0, 1, 2, 3, 4, 5];
const LAST = STRIPS.length - 1;

const stripStyle = (photo: string, panel: number, strip: number, slice: number) =>
  ({ '--photo': `url(${photo}.webp)`, '--photo-small': `url(${photo}-small.webp)`, '--i': panel, '--k': strip, '--slice': slice }) as React.CSSProperties;

const endClass = (slice: number) =>
  slice === 0 ? ' hero-strip-start' : slice === LAST ? ' hero-strip-end' : '';

/* The ring never changes after the first render, so it is built once.
   Each strip has an outer and an inner face, so photos read the right way round on the far side too. */
const RING = PANELS.flatMap((photo, i) =>
  STRIPS.flatMap((k) => [
    <span key={`${i}-${k}-out`} className={`hero-strip${endClass(k)}`} style={stripStyle(photo, i, k, k)} />,
    <span
      key={`${i}-${k}-in`}
      className={`hero-strip hero-strip-inner${endClass(LAST - k)}`}
      style={stripStyle(photo, i, k, LAST - k)}
    />,
  ])
);

export const Hero: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  // Stop the ring when it is off screen
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      hero.toggleAttribute('data-still', !entry.isIntersecting);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  // The ring leans slightly towards the pointer
  useEffect(() => {
    const hero = heroRef.current;
    const tilt = tiltRef.current;
    if (!hero || !tilt) return;
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;

    let frame = 0;
    let last = 0;
    let x = 0;
    let y = 0;
    let toX = 0;
    let toY = 0;

    const step = (now: number) => {
      const ease = 1 - Math.exp(-Math.min(now - last, 50) / 160);
      last = now;
      x += (toX - x) * ease;
      y += (toY - y) * ease;
      tilt.style.transform = `rotateX(${(-y * 3).toFixed(3)}deg) rotateY(${(x * 9).toFixed(3)}deg)`;
      frame = Math.abs(toX - x) + Math.abs(toY - y) > 0.002 ? requestAnimationFrame(step) : 0;
    };
    const aim = (nextX: number, nextY: number) => {
      toX = nextX;
      toY = nextY;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const box = hero.getBoundingClientRect();
      aim(((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
    };
    const onLeave = () => aim(0, 0);

    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <section ref={heroRef} className="hero">
      <div className="hero-text">
        <h1 className="title-hero">
          <span className="hero-line">
            <span>Your dream college.</span>
          </span>{' '}
          <span className="hero-line">
            <span className="hero-title-second">Our guidance.</span>
          </span>
        </h1>
        <p className="hero-lead">
          We help students and parents choose the right college in Tamil Nadu and Bangalore.
        </p>
        <div className="hero-actions">
          <Link to="/contact" className="btn btn-primary">
            Book Free Counselling
          </Link>
          <Link to="/colleges" className="btn btn-secondary">
            Explore Colleges
          </Link>
        </div>
      </div>

      <div className="hero-stage">
        <svg className="hero-thread hero-thread-left" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0C2 62 42 88 100 100" />
        </svg>
        <svg className="hero-thread hero-thread-right" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M100 0C98 62 58 88 0 100" />
        </svg>

        <div className="hero-scene">
          <div className="hero-rise">
            <img
              className="hero-person"
              sizes="(max-width: 639px) 85vw, (max-aspect-ratio: 1/1) 73vw, 40vw"
              srcSet="/images/hero/student-2-1000.webp 1000w, /images/hero/student-2.webp 1400w"
              src="/images/hero/student-2.webp"
              width={1400}
              height={1675}
              alt="Young woman in a white shirt with her arms crossed"
              fetchPriority="high"
            />
            <div ref={tiltRef} className="hero-tilt" aria-hidden="true">
              <div className="hero-axis">
                <div className="hero-open">
                  <div className="hero-ring">{RING}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card hero-card hero-card-left">
          <p className="hero-card-title">{COLLEGES.length} colleges</p>
          <p className="hero-card-text">Five cities, one shortlist.</p>
        </div>
        <div className="card hero-card hero-card-right">
          <p className="hero-card-title">Free counselling</p>
          <p className="hero-card-text">On WhatsApp or by phone.</p>
        </div>
      </div>
    </section>
  );
};
