import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Phone } from 'lucide-react';
import { COLLEGES, getCollegeBySlug } from '../data/colleges';
import {
  ADMISSION_STATUS_LABELS,
  SITE_CONFIG,
  buildWhatsAppUrl,
  getLocationHub,
} from '../data/siteConfig';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { PageBanner } from '../components/PageBanner';
import { CollegeLogo } from '../components/CollegeLogo';
import { EnquiryForm } from '../components/EnquiryForm';
import { PhotoCredit } from '../components/PhotoCredit';
import { COLLEGE_PHOTOS } from '../data/photos';

const PENDING = 'Information coming soon';

export const CollegeOverviewPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const college = getCollegeBySlug(slug);

  const relatedColleges = useMemo(() => {
    if (!college) return [];
    return COLLEGES.filter(
      (c) => c.id !== college.id && c.regionHub === college.regionHub
    ).slice(0, 3);
  }, [college]);

  if (!college) {
    return (
      <main className="container-page py-20 sm:py-28">
        <h1 className="title-page">College not found</h1>
        <p className="lead mt-4 max-w-[560px]">
          We couldn&apos;t find that institution in our 2027 directory. Browse colleges across
          Chennai, Coimbatore, Trichy, Madurai and Bangalore instead.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mt-7">
          <Link to="/colleges" className="btn btn-strong">
            Explore All Colleges
          </Link>
          <Link to="/colleges/bangalore" className="btn btn-secondary">
            Bangalore Directory
          </Link>
        </div>
      </main>
    );
  }

  const hub =
    college.regionHub !== 'other-tn' ? getLocationHub(college.regionHub) : undefined;
  const backRoute = hub ? `/colleges/${hub.slug}` : '/colleges';
  const backLabel = hub ? `${hub.label} Colleges` : 'All Colleges';

  const photo = COLLEGE_PHOTOS[college.id];

  const waHref = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.brandName}, I would like 2027 admission guidance for ${college.name} (${college.city}, ${college.state}).`
  );

  // Rankings, placement averages and recruiter lists stay in the data but are only
  // published once someone has checked them and set `claimsVerified` on the college.
  const facts = [
    { label: 'Category', value: college.category },
    { label: 'Institution type', value: college.type || PENDING },
    { label: 'Established', value: college.established > 0 ? String(college.established) : PENDING },
    { label: 'Accreditation', value: college.accreditation || PENDING },
    { label: 'Annual fees', value: college.feeRange || PENDING },
    { label: 'Admission route', value: college.admissionMode || PENDING },
    ...(college.claimsVerified
      ? [
          { label: 'Ranking', value: college.rankingBadge },
          { label: 'Average placement', value: college.avgPackage },
          { label: 'Recruiters', value: college.recruiters.join(', ') },
        ].filter((f) => f.value)
      : []),
    { label: 'Campus', value: college.campusArea || PENDING },
    { label: '2027 status', value: ADMISSION_STATUS_LABELS[college.admissionStatus] },
  ];

  const defaultEnquiryCity =
    college.regionHub === 'bangalore'
      ? 'Bangalore (Bengaluru)'
      : college.regionHub === 'trichy'
        ? 'Tiruchirappalli (Trichy)'
        : college.city;

  return (
    <main className="w-full overflow-x-clip">
      <PageBanner
        className="college-banner"
        photo={photo}
        title={college.name}
        nav={
          <Link to={backRoute} className="inline-flex min-h-[44px] -my-2.5 items-center gap-2">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {backLabel}
          </Link>
        }
      >
        <div className="mt-6 flex flex-col lg:flex-row lg:items-end justify-between gap-7">
          <div className="flex items-center gap-5">
            {college.logo && (
              <div className="card w-24 h-24 sm:w-28 sm:h-28 p-3 flex items-center justify-center shrink-0">
                <CollegeLogo college={college} size="md" />
              </div>
            )}
            <p className="lead">
              {college.city}
              {college.district !== college.city ? `, ${college.district} district` : ''},{' '}
              {college.state}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link to="#enquiry" className="btn btn-primary">
              Get Admission Guidance
            </Link>
            <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
              <WhatsAppIcon />
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </PageBanner>
      {photo && <PhotoCredit photo={photo} />}

      <section className="container-page py-10 sm:py-14 grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="card p-6 sm:p-8">
            <h2 className="text-[26px] sm:text-[30px]">Overview</h2>
            {college.overview && <p className="lead mt-3">{college.overview}</p>}
            <dl className="mt-6 border-t border-line text-[15px]">
              {facts.map((f) => (
                <div
                  key={f.label}
                  className="grid sm:grid-cols-[180px_1fr] gap-x-4 gap-y-0.5 py-3 border-b border-line"
                >
                  <dt className="text-ink-muted">{f.label}</dt>
                  <dd className={f.value === PENDING ? 'text-ink-muted' : 'font-medium'}>{f.value}</dd>
                </div>
              ))}
            </dl>
            {college.website && (
              <a
                href={college.website}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary mt-6"
              >
                Visit Official Website
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="card p-6 sm:p-8">
            <h2 className="text-[26px] sm:text-[30px]">Courses offered</h2>
            <ul className="mt-4 grid sm:grid-cols-2 gap-x-8 text-[16px]">
              {college.programs.map((prog) => (
                <li key={prog} className="py-2.5 border-b border-line">
                  {prog}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] text-ink-muted leading-relaxed">
              Check the current course list with the college before you apply.
            </p>
          </div>

          <div className="card p-6 sm:p-8">
            <h2 className="text-[26px] sm:text-[30px]">2027 admission</h2>
            <h3 className="text-[20px] mt-5">Eligibility</h3>
            <p className="mt-1.5 text-[15px] text-ink-muted leading-relaxed">
              {college.eligibility ||
                'Eligibility varies by course and official authority guidelines. Confirm the 2027 criteria on the official website or ask a Phoenix advisor.'}
            </p>
            <h3 className="text-[20px] mt-5">Process</h3>
            <p className="mt-1.5 text-[15px] text-ink-muted leading-relaxed">
              {college.admissionProcess ||
                'Registrations and counselling schedules are announced by the respective authority or university. Phoenix Education Consultancy provides guidance for 2027 admissions.'}
            </p>
            <p className="mt-6 text-[14px] text-ink-muted leading-relaxed">
              Application dates, seat matrices and fees are confirmed only by the institution and the
              admission authorities. Check them before you apply.
            </p>
          </div>
        </div>

        <aside id="enquiry" data-enquiry className="lg:col-span-5 space-y-5">
          <EnquiryForm
            compact
            heading="Get admission guidance"
            subheading={`Free 2027 counselling for ${college.shortName}.`}
            defaultCity={defaultEnquiryCity}
            defaultCollegeId={college.id}
            defaultCollegeName={college.name}
            courseOptions={college.programs}
          />
          <a href={SITE_CONFIG.contact.phoneHref} className="btn btn-secondary w-full">
            <Phone className="w-4 h-4" aria-hidden="true" />
            Call {SITE_CONFIG.contact.phoneFormatted}
          </a>
        </aside>
      </section>

      {relatedColleges.length > 0 && (
        <section className="container-page pb-16 sm:pb-24">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <h2 className="title-section">More colleges in {hub ? hub.label : 'Tamil Nadu'}</h2>
            <Link to={backRoute} className="link py-2.5">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedColleges.map((rel) => (
              <Link
                key={rel.id}
                to={`/college/${rel.slug}`}
                className="card card-link p-5 flex items-center gap-4"
              >
                {rel.logo && (
                  <span className="w-16 h-16 flex items-center justify-center shrink-0">
                    <CollegeLogo college={rel} size="sm" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block text-[17px] font-medium leading-snug">{rel.name}</span>
                  <span className="block text-[14px] text-ink-muted mt-1">
                    {rel.category}, {rel.city}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
