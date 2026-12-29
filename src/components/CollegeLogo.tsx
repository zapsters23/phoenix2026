import React, { useState } from 'react';
import type { College } from '../data/colleges';

interface CollegeLogoProps {
  college: Pick<College, 'id' | 'name' | 'shortName' | 'logo' | 'logoDark'>;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const ROUNDED_DARK_IDS = new Set([
  'shridevi-institute-of-pharmaceutical-sciences',
]);

export const CollegeLogo: React.FC<CollegeLogoProps> = ({
  college,
  size = 'md',
  className = '',
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(college.logo) && failedSrc !== college.logo;

  if (showImage) {
    const imgSizeClass =
      size === 'sm'
        ? 'max-w-full max-h-full'
        : size === 'xl'
          ? 'max-h-[96px] max-w-[116px] sm:max-h-[108px] sm:max-w-[116px]'
          : size === 'lg'
            ? 'h-full w-full p-1.5 sm:p-0 sm:h-[112px] sm:w-[62%]'
            : 'h-full max-w-full';

    const isRoundedDark = ROUNDED_DARK_IDS.has(college.id);

    return (
      <img
        src={college.logo}
        alt={`${college.name} official logo`}
        loading="lazy"
        onError={() => setFailedSrc(college.logo)}
        className={`${size === 'lg' ? 'object-contain' : 'object-scale-down'} ${imgSizeClass} ${
          college.logoDark ? 'rounded-md p-1.5 bg-deep' : ''
        } ${isRoundedDark ? 'rounded-lg' : ''} ${
          college.id === 'gct-coimbatore' ? 'contrast-125 brightness-95' : ''
        } ${className}`}
      />
    );
  }

  // No logo: the big frame shows the name in plain type. Small slots always sit beside the name.
  if (size !== 'lg') return null;
  return (
    <span className={`title-card px-6 text-center ${className}`}>{college.shortName || college.name}</span>
  );
};
