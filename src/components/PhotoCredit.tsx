import React from 'react';
import type { Photo } from '../data/photos';

/** One line under a banner photo. Most of the licences require the name, the source and the licence. */
export const PhotoCredit: React.FC<{ photo: Photo }> = ({ photo }) => (
  <p className="container-page pt-3 text-[14px] text-ink-muted">
    <span className="max-sm:hidden">{photo.alt}. </span>Photo, cropped, by{' '}
    <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="link">
      {photo.credit}
    </a>
    ,{' '}
    <a href={photo.licenseUrl} target="_blank" rel="noreferrer" className="link">
      {photo.license}
    </a>
    .
  </p>
);
