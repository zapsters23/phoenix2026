import React from 'react';

interface PhoenixLogoProps {
  className?: string;
  /** Set on the deep ground so the wordmark switches to light text. */
  onDark?: boolean;
}

/** Horizontal lockup: the golden phoenix emblem with the wordmark beside it. */
export const PhoenixLogo: React.FC<PhoenixLogoProps> = ({ className = '', onDark = false }) => (
  <span className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`}>
    <img
      src="/images/phoenix-emblem-small.webp"
      width={239}
      height={200}
      alt=""
      className="h-12 max-[359px]:h-10 lg:h-[52px] xl:h-[60px] w-auto object-contain shrink-0"
    />
    <span className="flex flex-col leading-none">
      <span
        className={`font-display font-bold text-[22px] xl:text-[27px] tracking-[0.03em] uppercase ${
          onDark ? 'text-on-deep' : 'text-ink'
        }`}
      >
        Phoenix
      </span>
      <span
        className={`text-[12px] max-[359px]:text-[11px] xl:text-[14px] font-medium mt-1 whitespace-nowrap ${
          onDark ? 'text-on-deep-muted' : 'text-primary'
        }`}
      >
        Education Consultancy
      </span>
    </span>
  </span>
);
