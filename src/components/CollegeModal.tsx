import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import type { College } from '../data/colleges';
import type { CollegeApplication } from '../lib/applications';
import { ADMISSION_STATUS_LABELS } from '../data/siteConfig';
import { CollegeLogo } from './CollegeLogo';
import { EnquiryForm } from './EnquiryForm';

interface CollegeModalProps {
  college: College | null;
  onClose: () => void;
  onApplicationSubmitted: (app: CollegeApplication) => void;
}

export const CollegeModal: React.FC<CollegeModalProps> = ({
  college,
  onClose,
  onApplicationSubmitted,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  // Focus moves into the window, and back to the button that opened it on closing
  useEffect(() => {
    if (!college) return;
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => opener?.focus({ preventScroll: true });
  }, [college]);

  useEffect(() => {
    if (!college) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      const panel = panelRef.current;
      if (e.key !== 'Tab' || !panel) return;
      // Tab goes round inside the window
      const items = panel.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input, select, textarea, summary');
      const first = items[0];
      const last = items[items.length - 1];
      const now = document.activeElement;
      const outside = !panel.contains(now);
      if (e.shiftKey && (now === first || now === panel || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (now === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [college, onClose]);

  if (!college) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-deep/80 p-2.5 sm:p-6 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="college-modal-title"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="outline-none bg-page rounded-xl w-full max-w-[780px] max-h-[94vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-surface border-b border-line px-4 sm:px-6 py-3.5 sm:py-5 flex items-center gap-4">
          {college.logo && (
            <div className="hidden sm:flex w-20 h-20 items-center justify-center shrink-0">
              <CollegeLogo college={college} size="sm" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h2 id="college-modal-title" className="title-card">
              {college.name}
            </h2>
            <p className="hidden sm:block text-[14px] text-ink-muted mt-1">
              {college.category}, {college.city}. {ADMISSION_STATUS_LABELS[college.admissionStatus]}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-secondary self-start shrink-0"
            aria-label="Close enquiry dialog"
          >
            Close
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto overscroll-contain flex-1 px-3 py-3 sm:px-7 sm:py-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 max-sm:hidden">
            <p className="text-[14px] text-ink-muted">
              Want complete campus, eligibility, and admission route details?
            </p>
            <Link
              to={`/college/${college.slug}`}
              onClick={onClose}
              className="link text-[14px]"
            >
              Open Full Overview Page
            </Link>
          </div>

          <EnquiryForm
            compact
            heading={`Enquire for ${college.shortName} (2027)`}
            subheading="Free admission guidance from Phoenix Education Consultancy."
            defaultCity={
              college.regionHub === 'bangalore'
                ? 'Bangalore (Bengaluru)'
                : college.regionHub === 'trichy'
                  ? 'Tiruchirappalli (Trichy)'
                  : college.city
            }
            defaultCollegeId={college.id}
            defaultCollegeName={college.name}
            courseOptions={college.programs}
            onSuccess={onApplicationSubmitted}
          />
        </div>
      </div>
    </div>
  );
};
