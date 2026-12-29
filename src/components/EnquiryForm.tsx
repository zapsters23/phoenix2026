import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import { CommunityLink } from './CommunityLink';
import { WhatsAppIcon } from './WhatsAppIcon';
import { useHydrated } from '../lib/hydration';
import { submitEnquiry, type CollegeApplication } from '../lib/applications';
import {
  SITE_CONFIG,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from '../data/siteConfig';

interface EnquiryFormProps {
  defaultCity?: string;
  defaultCollegeId?: string;
  defaultCollegeName?: string;
  defaultCourse?: string;
  courseOptions?: string[];
  compact?: boolean;
  /** Short lead form: name, mobile and course only */
  quick?: boolean;
  heading?: string;
  /** Heading level that fits the page around the form */
  headingTag?: 'h2' | 'h3';
  subheading?: string;
  onSuccess?: (entry: CollegeApplication) => void;
}

const CITY_OPTIONS = [
  'Chennai',
  'Coimbatore',
  'Tiruchirappalli (Trichy)',
  'Madurai',
  'Bangalore (Bengaluru)',
  'Other Location',
  'Online (Phone / Video)',
];

const DEFAULT_COURSES = [
  'Engineering (B.E. / B.Tech)',
  'Medical / Dental (MBBS / BDS)',
  'Arts & Science',
  'Management (BBA / MBA)',
  'Law (LL.B)',
  'Agriculture',
  'Pharmacy (B.Pharm / Pharm.D)',
  'Nursing (B.Sc Nursing)',
  'Allied Health Sciences',
];

const NOT_SURE = 'Not sure yet, need guidance';
/** Our course lists are not complete, so a student can always type a course instead */
const OTHER_COURSE = 'Another course (type it)';

/** An Indian mobile number: 10 digits from 6 to 9, with or without 0 or +91 in front */
const isMobile = (value: string) => /^(\+?91|0)?[6-9]\d{9}$/.test(value.replace(/[\s()-]/g, ''));

const summarise = (entry: CollegeApplication) =>
  [
    'Hello Phoenix Education Consultancy, I would like free counselling.',
    `Student Name: ${entry.studentName}`,
    `Mobile: ${entry.phone}`,
    entry.email && `Email: ${entry.email}`,
    entry.preferredCity && `Preferred City: ${entry.preferredCity}`,
    `Preferred Course: ${entry.course}`,
    `Preferred College: ${entry.collegeName}`,
    `Admission Year: ${entry.intake}`,
    entry.notes && `Requirements: ${entry.notes}`,
    `Ref ID: ${entry.refId}`,
  ]
    .filter(Boolean)
    .join('\n');

export const EnquiryForm: React.FC<EnquiryFormProps> = ({
  defaultCity = 'Chennai',
  defaultCollegeId = 'general-counselling',
  defaultCollegeName = '',
  defaultCourse = '',
  courseOptions,
  compact = false,
  quick = false,
  heading = 'Request Free Counselling',
  headingTag: Heading = 'h3',
  subheading = 'Share your preferences for 2027 admissions guidance across Tamil Nadu and Bangalore.',
  onSuccess,
}) => {
  const id = quick ? 'lead' : 'enq';
  const [studentName, setStudentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredCity, setPreferredCity] = useState(defaultCity);
  const [preferredCourse, setPreferredCourse] = useState(
    // Never guess a course for the student: the full form asks, the short one starts at "not sure"
    defaultCourse || (quick ? NOT_SURE : '')
  );
  const [typedCourse, setTypedCourse] = useState('');
  const [preferredCollege, setPreferredCollege] = useState(defaultCollegeName);
  const [admissionYear, setAdmissionYear] = useState(String(SITE_CONFIG.admissionYear));
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<{ field?: 'name' | 'phone' | 'email' | 'course' | 'other-course'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<CollegeApplication | null>(null);

  const hydrated = useHydrated();
  const formRef = useRef<HTMLFormElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);
  const cityOptions = CITY_OPTIONS.includes(defaultCity) ? CITY_OPTIONS : [defaultCity, ...CITY_OPTIONS];

  // Take the visitor to the field that needs attention
  useEffect(() => {
    const field = error?.field && formRef.current?.querySelector<HTMLElement>(`#${id}-${error.field}`);
    if (!field) return;
    field.focus({ preventScroll: true });
    field.scrollIntoView({ block: 'center' });
  }, [error, id]);

  // The receipt is shorter than the form it replaces, so bring its heading into view
  useEffect(() => {
    if (!receipt) return;
    receiptRef.current?.querySelector<HTMLElement>('h2, h3')?.focus({ preventScroll: true });
    receiptRef.current?.scrollIntoView({ block: 'start' });

    // The second click of a double click must not press whatever has just moved under the pointer
    const ignore = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const stop = () => window.removeEventListener('click', ignore, true);
    window.addEventListener('click', ignore, true);
    const timer = window.setTimeout(stop, 600);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [receipt]);

  // The static HTML can be filled in before the app starts, so take over what the fields already hold
  useLayoutEffect(() => {
    const adopt = (field: string, set: (value: string) => void) => {
      const el = formRef.current?.querySelector<HTMLInputElement>(`#${id}-${field}`);
      if (el) set(el.value);
    };
    adopt('name', setStudentName);
    adopt('phone', setPhone);
    adopt('email', setEmail);
    adopt('city', setPreferredCity);
    adopt('course', setPreferredCourse);
    adopt('other-course', setTypedCourse);
    adopt('year', setAdmissionYear);
    adopt('college', setPreferredCollege);
    adopt('notes', setNotes);
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!studentName.trim()) {
      setError({ field: 'name', text: 'Please enter the student name.' });
      return;
    }
    if (!isMobile(phone)) {
      setError({ field: 'phone', text: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    // Many parents do not use email, so it is optional; a mistyped one is still worth catching
    if (!quick && email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError({ field: 'email', text: 'Please check the email address, or leave it empty.' });
      return;
    }

    if (!preferredCourse) {
      setError({ field: 'course', text: 'Please choose a course, or "Not sure yet".' });
      return;
    }
    if (preferredCourse === OTHER_COURSE && !typedCourse.trim()) {
      setError({ field: 'other-course', text: 'Please type the course you want.' });
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const saved = await submitEnquiry({
        collegeId: defaultCollegeId,
        collegeName: preferredCollege.trim() || 'General Counselling Enquiry',
        studentName: studentName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        preferredCity: quick ? '' : preferredCity,
        course: preferredCourse === OTHER_COURSE ? typedCourse.trim() : preferredCourse,
        score: '',
        intake: `${admissionYear} Academic Year`,
        notes: notes.trim(),
      });
      setReceipt(saved);
      // No server is connected, so hand the enquiry straight to WhatsApp, ready to send
      if (saved.deliveryMode !== 'backend') window.open(buildWhatsAppUrl(summarise(saved)), '_blank');
      onSuccess?.(saved);
    } catch (err) {
      setError({
        text:
          err instanceof Error
            ? err.message
            : 'Unable to submit right now. Please contact us directly on WhatsApp or phone.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const invalid = (field: string) =>
    error?.field === field
      ? { 'aria-invalid': true, 'aria-describedby': `${id}-${field}-error` }
      : undefined;
  const fieldError = (field: string) =>
    error?.field === field && (
      <p id={`${id}-${field}-error`} role="alert" className="field-error">{error.text}</p>
    );

  if (receipt) {
    const summaryText = summarise(receipt);
    const waHref = buildWhatsAppUrl(summaryText);
    const mailHref = buildMailtoUrl(
      `2027 Counselling Enquiry: ${receipt.studentName} (${receipt.refId})`,
      summaryText
    );

    return (
      <div ref={receiptRef} data-enquiry className="card p-6 sm:p-9 space-y-5">
        <Heading tabIndex={-1} className="outline-none text-[24px] sm:text-[28px] leading-[1.2]">
          {receipt.deliveryMode === 'backend'
            ? 'Thank you. Your enquiry was sent'
            : 'Press send in WhatsApp to reach us'}
        </Heading>

        <p className="text-[15px] text-ink-muted max-w-[560px] leading-relaxed">
          {receipt.deliveryMode === 'backend' ? (
            <>
              Thank you, <strong className="font-medium text-ink">{receipt.studentName}</strong>.
              Your {receipt.intake} counselling request has been received (Ref:{' '}
              <span className="font-medium text-ink">{receipt.refId}</span>).
            </>
          ) : (
            <>
              WhatsApp has opened with your details filled in. We receive them once you press send
              there. If it did not open, use a button below. (Ref:{' '}
              <span className="font-medium text-ink">{receipt.refId}</span>)
            </>
          )}
        </p>

        <div className="border-y border-line py-4 space-y-2 text-[15px]">
          {receipt.preferredCity && (
            <div className="flex justify-between gap-4">
              <span className="text-ink-muted">Preferred City</span>
              <span className="font-medium text-ink text-right">{receipt.preferredCity}</span>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="text-ink-muted">Course</span>
            <span className="font-medium text-ink text-right">{receipt.course}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-ink-muted">College</span>
            <span className="font-medium text-ink text-right">{receipt.collegeName}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-ink-muted">Admission Year</span>
            <span className="font-medium text-ink text-right">{receipt.intake}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1">
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="btn btn-whatsapp"
          >
            <WhatsAppIcon />
            Send on WhatsApp
          </a>
          <a
            href={mailHref}
            className="btn btn-secondary"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            Send via Email
          </a>
          <a
            href={SITE_CONFIG.contact.phoneHref}
            className="btn btn-secondary"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            Call {SITE_CONFIG.contact.phoneFormatted}
          </a>
        </div>

        <p className="border-t border-line pt-5 text-[16px]">
          Want admission news too?{' '}
          <CommunityLink className="link">Join our WhatsApp community</CommunityLink>
        </p>

        <div>
          <button
            type="button"
            onClick={() => setReceipt(null)}
            className="link py-2.5 text-[15px] cursor-pointer"
          >
            Submit another enquiry
          </button>
        </div>

        {!compact && (
          <div>
            <Link
              to="/colleges"
              className="link inline-block py-2.5 text-[15px]"
            >
              Back to Explore Colleges
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      data-enquiry
      onSubmit={handleSubmit}
      className={`card ${compact ? 'p-5 sm:p-6' : 'p-5 sm:p-9'} space-y-5`}
      noValidate
    >
      <div>
        <Heading className={compact ? 'title-card' : 'text-[26px] sm:text-[30px]'}>
          {heading}
        </Heading>
        {subheading && (
          <p className="text-[15px] text-ink-muted mt-1.5 leading-relaxed">{subheading}</p>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`${id}-name`} className="field-label">
            Student Name *
          </label>
          <input
            id={`${id}-name`}
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            autoComplete="name"
            placeholder="Full name"
            className="field"
            {...invalid('name')}
          />
          {fieldError('name')}
        </div>

        <div>
          <label htmlFor={`${id}-phone`} className="field-label">
            Mobile Number *
          </label>
          <input
            id={`${id}-phone`}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoComplete="tel"
            inputMode="tel"
            placeholder="10-digit number"
            className="field"
            {...invalid('phone')}
          />
          {fieldError('phone')}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`${id}-course`} className="field-label">
            Preferred Course{quick ? '' : ' *'}
          </label>
          <select
            id={`${id}-course`}
            value={preferredCourse}
            onChange={(e) => setPreferredCourse(e.target.value)}
            required={!quick}
            className="field"
            {...invalid('course')}
          >
            {!quick && (
              <option value="" disabled>
                Choose a course
              </option>
            )}
            {[...(courseOptions?.length ? courseOptions : DEFAULT_COURSES), OTHER_COURSE, NOT_SURE].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {fieldError('course')}
        </div>

        {preferredCourse === OTHER_COURSE && (
          <div className="sm:col-span-2">
            <label htmlFor={`${id}-other-course`} className="field-label">
              Course Name *
            </label>
            <input
              id={`${id}-other-course`}
              type="text"
              required
              value={typedCourse}
              onChange={(e) => setTypedCourse(e.target.value)}
              placeholder="For example, B.Sc Forensic Science"
              className="field"
              {...invalid('other-course')}
            />
            {fieldError('other-course')}
          </div>
        )}

        {!quick && (
          <>
        <div>
          <label htmlFor={`${id}-email`} className="field-label">
            Email Address (optional)
          </label>
          <input
            id={`${id}-email`}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@email.com"
            className="field"
            {...invalid('email')}
          />
          {fieldError('email')}
        </div>

        <div>
          <label htmlFor={`${id}-city`} className="field-label">
            Preferred City
          </label>
          <select
            id={`${id}-city`}
            value={preferredCity}
            onChange={(e) => setPreferredCity(e.target.value)}
            className="field"
          >
            {cityOptions.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
          </>
        )}
      </div>

      {!quick && (
      <details className="border-y border-line">
        <summary className="py-3.5 text-[15px] font-medium text-primary cursor-pointer">
          Add college, year or notes (optional)
        </summary>
        <div className="space-y-4 pb-5">
        <div>
          <label htmlFor={`${id}-year`} className="field-label">
            Admission Year
          </label>
          <select
            id={`${id}-year`}
            value={admissionYear}
            onChange={(e) => setAdmissionYear(e.target.value)}
            className="field"
          >
            <option value="2027">2027</option>
            <option value="2028">2028</option>
          </select>
        </div>
      <div>
        <label htmlFor={`${id}-college`} className="field-label">
          Preferred College
        </label>
        <input
          id={`${id}-college`}
          type="text"
          value={preferredCollege}
          onChange={(e) => setPreferredCollege(e.target.value)}
          placeholder="Christ University, PSG Tech"
          className="field"
        />
      </div>

      <div>
        <label htmlFor={`${id}-notes`} className="field-label">
          Additional Requirements
        </label>
        <textarea
          id={`${id}-notes`}
          rows={compact ? 3 : 4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Expected cutoff or score, hostel preference, budget, or questions"
          className="field resize-none"
        />
      </div>
        </div>
      </details>
      )}

      {error && !error.field && (
        <p role="alert" className="field-error">{error.text}</p>
      )}

      {/* Until the app starts, a real submit would only reload the page and empty the form */}
      <button
        type={hydrated ? 'submit' : 'button'}
        disabled={submitting}
        className="btn btn-primary w-full"
      >
        {submitting ? 'Sending...' : 'Get Free Counselling'}
      </button>
      <p className="cta-note">
        {SITE_CONFIG.enquiryEndpoint
          ? 'The session is free.'
          : 'Opens WhatsApp with your details ready to send. The session is free.'}
      </p>

    </form>
  );
};
