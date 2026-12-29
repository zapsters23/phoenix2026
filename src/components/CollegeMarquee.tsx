import React from 'react';
import { Link } from 'react-router-dom';
import { COLLEGES, VERIFIED_LOGO_COLLEGES, type College } from '../data/colleges';
import { CollegeLogo } from './CollegeLogo';

const half = Math.ceil(VERIFIED_LOGO_COLLEGES.length / 2);
const ROWS = [
  { colleges: VERIFIED_LOGO_COLLEGES.slice(0, half), motion: 'animate-marquee-left' },
  { colleges: VERIFIED_LOGO_COLLEGES.slice(half), motion: 'animate-marquee-right' },
];

const LogoTile: React.FC<{ college: College; copy: boolean }> = ({ college, copy }) => (
  <Link
    to={`/college/${college.slug}`}
    className="logo-tile"
    tabIndex={copy ? -1 : undefined}
    aria-hidden={copy}
  >
    <span className="logo-tile-mark">
      <CollegeLogo college={college} size="md" />
    </span>
    <span className="logo-tile-name">{college.shortName}</span>
  </Link>
);

export const CollegeMarquee: React.FC = () => (
  <section className="w-full overflow-hidden pt-[var(--section)] pb-[var(--section)]" aria-label="Colleges in our directory">
    <div className="container-page flex flex-col lg:flex-row lg:items-end justify-between gap-7">
      <h2 className="title-section max-w-[15ch]">
        {COLLEGES.length} colleges, one free conversation
      </h2>
      <Link to="/colleges" className="btn btn-strong self-start lg:self-auto shrink-0">
        Explore All Colleges
      </Link>
    </div>

    <div className="marquee-wrapper logo-rows">
      {ROWS.map((row) => (
        <div key={row.motion} className="overflow-hidden">
          <div className={row.motion}>
            {[...row.colleges, ...row.colleges].map((college, i) => (
              <LogoTile key={i} college={college} copy={i >= row.colleges.length} />
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);
