import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import { PhoenixLogo } from './PhoenixLogo';
import { CommunityLink } from './CommunityLink';
import { WhatsAppIcon } from './WhatsAppIcon';
import { EnquiryForm } from './EnquiryForm';
import { LOCATION_HUBS, SITE_CONFIG } from '../data/siteConfig';

const COLUMNS = [
  {
    title: 'Locations',
    links: [
      ...LOCATION_HUBS.map((hub) => ({ label: `${hub.label} Colleges`, to: `/colleges/${hub.slug}` })),
      { label: 'Vellore Colleges', to: '/colleges?city=Vellore#results' },
      { label: 'Thanjavur Colleges', to: '/colleges?city=Thanjavur#results' },
      { label: 'Virudhunagar Colleges', to: '/colleges?q=Virudhunagar#results' },
    ],
  },
  {
    title: 'Categories',
    links: [
      { label: 'Engineering', to: '/colleges?category=Engineering#results' },
      { label: 'Medical', to: '/colleges?category=Medical#results' },
      { label: 'Arts & Science', to: '/colleges?category=Arts+%26+Science#results' },
      { label: 'Management', to: '/colleges?category=Management#results' },
      { label: 'Law', to: '/colleges?category=Law#results' },
      { label: 'Pharmacy', to: '/colleges?category=Pharmacy#results' },
      { label: 'Nursing', to: '/colleges?category=Nursing#results' },
      { label: 'Allied Health', to: '/colleges?category=Allied+Health+Sciences#results' },
    ],
  },
  {
    title: 'Phoenix',
    links: [
      { label: 'Home', to: '/' },
      { label: 'Explore Colleges', to: '/colleges' },
      { label: 'About Us', to: '/about' },
      { label: 'Our Desks', to: '/about#offices' },
      { label: 'Contact', to: '/contact' },
    ],
  },
];

const linkClass = 'inline-block py-2.5 lg:py-1.5 text-on-deep-muted hover:text-on-deep hover:underline transition-colors';

export const Footer: React.FC = () => {
  const { pathname } = useLocation();
  const { contact } = SITE_CONFIG;

  return (
    <footer className="on-dark w-full bg-deep text-on-deep">
      {pathname !== '/contact' && (
        <section className="container-page pt-[var(--section)]" aria-labelledby="closing-cta">
          <div
            id="enquire"
            className="grid lg:grid-cols-12 gap-x-[var(--gap)] gap-y-10 items-center pb-[var(--section)] border-b border-deep-raised"
          >
            <div className="lg:col-span-6">
              <h2 id="closing-cta" className="title-page">
                Not sure which college fits? Ask us, it’s free.
              </h2>
              <p className="mt-6 text-[18px] sm:text-[20px] leading-relaxed text-on-deep-muted max-w-[34ch]">
                Leave your name and number. A counsellor will talk you through your options.
              </p>
            </div>
            <div className="lg:col-span-6 xl:col-span-5 xl:col-start-8">
              <EnquiryForm quick heading="Get free counselling" subheading="" />
            </div>
          </div>
        </section>
      )}

      <div className="container-page pt-14 sm:pt-16 pb-32">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-12 gap-x-6 gap-y-10">
          <div className="col-span-2 md:col-span-3 lg:col-span-5 space-y-2.5">
            <Link to="/" className="inline-block" aria-label="Phoenix Education Consultancy home">
              <PhoenixLogo onDark />
            </Link>
            <p className="text-[16px] leading-relaxed text-on-deep-muted max-w-[400px] py-2">
              {SITE_CONFIG.tagline} We guide students and families through 2027 admissions across
              Tamil Nadu and Bangalore.
            </p>
            <a href={contact.phoneHref} className="flex w-fit py-2 items-center gap-3 text-[19px] font-semibold hover:text-on-deep hover:underline">
              <Phone className="w-5 h-5 text-on-deep-muted" aria-hidden="true" />
              {contact.phoneFormatted}
            </a>
            <a href={contact.emailHref} className="flex w-fit py-2.5 items-center gap-3 text-[16px] break-all text-on-deep-muted hover:text-on-deep hover:underline">
              <Mail className="w-5 h-5 shrink-0" aria-hidden="true" />
              {contact.email}
            </a>
            <div className="pt-3">
              <CommunityLink className="btn btn-whatsapp">
                <WhatsAppIcon />
                Join our WhatsApp community
              </CommunityLink>
            </div>
          </div>

          {COLUMNS.map((col, i) => (
            <nav
              key={col.title}
              aria-label={col.title}
              className={i === 0 ? 'lg:col-span-3' : 'lg:col-span-2'}
            >
              <h2 className="text-[21px] mb-2">{col.title}</h2>
              <ul className="text-[16px]">
                {col.links.map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className={linkClass}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Same twelve columns as above, so the text and links start under Locations */}
        <div className="mt-12 sm:mt-16 py-9 sm:py-11 grid lg:grid-cols-12 gap-x-6 gap-y-3 border-y border-deep-raised">
          <h2 className="lg:col-span-5 text-[21px]">Who sets dates and fees</h2>
          <p className="lg:col-span-7 max-w-[660px] text-pretty text-[16px] leading-relaxed text-on-deep-muted">
            Application dates, counselling registrations, fees and seats are set by the colleges and
            admission authorities, not by us. Details we have not verified are marked as coming soon.
          </p>
        </div>

        <div className="pt-6 grid lg:grid-cols-12 gap-x-6 gap-y-1 text-[15px] text-on-deep-muted">
          <p className="lg:col-span-5 py-2.5 lg:py-1.5">© {SITE_CONFIG.brandName}</p>
          <ul className="lg:col-span-7 flex flex-wrap gap-x-8">
            <li><Link to="/about#privacy" className={linkClass}>Privacy</Link></li>
            <li><Link to="/about#ethics" className={linkClass}>Information Charter</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
};
