import React from 'react';
import { BANNER_SIZES, photoSource, type Photo } from '../data/photos';

interface PageBannerProps {
  title: React.ReactNode;
  photo?: Photo;
  /** Breadcrumb or back link, above the title */
  nav?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

/** Top of every inner page: a full-width photo, or solid black when there is none. */
export const PageBanner: React.FC<PageBannerProps> = ({ title, photo, nav, children, className = '' }) => (
  <section className={`banner on-dark ${photo ? 'has-photo' : ''} ${className}`}>
    {photo && (
      <div className="banner-photo">
        <img
          {...photoSource(photo, BANNER_SIZES)}
          alt={photo.alt}
          fetchPriority="high"
          className="photo"
          style={{ objectPosition: photo.focus }}
        />
      </div>
    )}
    <div className="container-page banner-body">
      {nav && <div className="banner-nav">{nav}</div>}
      <h1 className="title-page">{title}</h1>
      {children}
    </div>
  </section>
);
