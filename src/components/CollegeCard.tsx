import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import type { College } from '../data/colleges';
import { BANNER_SIZES, COLLEGE_PHOTOS, photoSource } from '../data/photos';
import { CollegeLogo } from './CollegeLogo';

interface CollegeCardProps {
  college: College;
  applied?: boolean;
  onEnquire: (college: College) => void;
}

export const CollegeCard: React.FC<CollegeCardProps> = ({ college, applied = false, onEnquire }) => {
  const photo = COLLEGE_PHOTOS[college.id];
  const coursesPreview = college.programs.slice(0, 3);
  const extraCourses = college.programs.length - coursesPreview.length;

  // Tag this card's picture so it grows into the college page banner
  const frameRef = useRef<HTMLAnchorElement>(null);
  const carryPhoto = () => {
    if (photo) frameRef.current?.style.setProperty('view-transition-name', 'college-photo');
  };

  // A mouse on the card means the page may open next, so fetch its larger photo
  const fetchBanner = (e: React.PointerEvent) => {
    if (!photo || e.pointerType !== 'mouse') return;
    const { sizes, srcSet } = photoSource(photo, BANNER_SIZES);
    Object.assign(new Image(), { sizes, srcset: srcSet });
  };

  return (
    <article onPointerEnter={fetchBanner} className="card card-link college-card">
      {/* One 4:3 frame for every card: the campus photo, or the official logo when there is none */}
      <Link ref={frameRef} onClick={carryPhoto} to={`/college/${college.slug}`} className="college-card-frame" tabIndex={-1} aria-hidden="true">
        {photo ? (
          <img
            loading="lazy"
            {...photoSource(photo, '(max-width: 767px) 92vw, 520px')}
            alt=""
            className="photo"
            style={{ objectPosition: photo.focus }}
          />
        ) : (
          <CollegeLogo college={college} size="lg" />
        )}
      </Link>

      <div className="college-card-body">
        <h3 className="title-card">
          <Link onClick={carryPhoto} to={`/college/${college.slug}`} className="hover:underline underline-offset-4">
            {college.name}
          </Link>
        </h3>
        <p className="mt-1 sm:mt-2 text-[15px] sm:text-[16px] text-ink-muted">
          {college.city}, {college.state}
        </p>

        <dl className="college-card-facts mt-1.5 sm:mt-5 text-[14px] sm:text-[15px] leading-normal sm:leading-relaxed space-y-2">
          <div>
            <dt className="inline font-semibold">Courses: </dt>
            <dd className="inline text-ink-muted">
              {coursesPreview.join(', ')}
              {extraCourses > 0 && ` and ${extraCourses} more`}
            </dd>
          </div>
          {college.admissionMode && (
            <div className="max-sm:hidden">
              <dt className="inline font-semibold">Admission: </dt>
              <dd className="inline text-ink-muted">{college.admissionMode}</dd>
            </div>
          )}
        </dl>
        {applied && (
          <p className="mt-2 sm:mt-4 text-[15px] font-medium text-primary">Enquiry saved on this device</p>
        )}

        <div className="college-card-actions mt-auto pt-3 sm:pt-6 grid grid-cols-2 gap-2.5">
          <Link onClick={carryPhoto} to={`/college/${college.slug}`} className="btn btn-sm btn-secondary">
            Overview
          </Link>
          <button type="button" onClick={() => onEnquire(college)} className="btn btn-sm btn-strong">
            Enquire Now
          </button>
        </div>
      </div>
    </article>
  );
};
