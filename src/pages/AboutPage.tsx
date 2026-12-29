import React from 'react';
import { Link } from 'react-router-dom';
import { OFFICES } from '../data/siteData';
import { SITE_CONFIG } from '../data/siteConfig';
import { PhotoCredit } from '../components/PhotoCredit';
import { CITY_PHOTOS } from '../data/photos';
import { PageBanner } from '../components/PageBanner';

export const AboutPage: React.FC = () => {
  return (
    <main className="w-full overflow-x-clip">
      <PageBanner
        title={`About ${SITE_CONFIG.brandName}`}
        photo={CITY_PHOTOS.madurai}
      >
        <p className="lead mt-5 max-w-[680px]">
          We guide students and families into engineering, medical, arts &amp; science, management,
          law, agriculture, pharmacy, nursing and allied health institutions across Tamil Nadu and
          Bangalore, using honest information and transparent counselling.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mt-7">
          <Link to="/contact" className="btn btn-primary">
            Book Free Counselling
          </Link>
          <Link to="/colleges" className="btn btn-secondary">
            Explore Colleges
          </Link>
        </div>
      </PageBanner>
      {CITY_PHOTOS.madurai && <PhotoCredit photo={CITY_PHOTOS.madurai} />}

      <section id="offices" className="container-page pt-[var(--section)]">
        <h2 className="title-section mb-8">Our Tamil Nadu and Bangalore counselling desks</h2>
        <div className="rise-items grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {OFFICES.map((o) => (
            <div key={o.city} className="card p-6 text-[15px]">
              <h3 className="title-card">{o.city}</h3>
              <p className="mt-2 text-ink-muted">{o.address}</p>
              <p className="mt-2">
                <a href={SITE_CONFIG.contact.phoneHref} className="link inline-block py-2.5">
                  {o.phone}
                </a>
              </p>
              <p>
                <a href={SITE_CONFIG.contact.emailHref} className="link inline-block py-2.5 break-all">
                  {o.email}
                </a>
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="ethics" className="container-page pt-[var(--section)]">
        <h2 className="title-section">Our information charter</h2>
        <p className="lead mt-4 max-w-[820px]">
          Phoenix Education Consultancy does not fabricate rankings, logos, placements, testimonials
          or official registration dates. Where a detail has not been verified, it is left out or
          marked as coming soon. Counselling schedules and fees are set only by the respective
          admission authorities and universities.
        </p>
      </section>

      <section id="privacy" className="container-page py-[var(--section)]">
        <h2 className="title-section">Your details and privacy</h2>
        <p className="lead mt-4 max-w-[820px]">
          Our forms ask for a name and mobile number, and the longer form also asks for an email
          address, so that a counsellor can reply to you.{' '}
          {SITE_CONFIG.enquiryEndpoint
            ? 'Pressing the button sends them to us.'
            : 'Pressing the button opens WhatsApp with your details filled in, and they reach us only when you press send there.'}{' '}
          A copy of your enquiry is also saved in this browser on your own device. Clearing this
          site’s data in your browser removes that copy.
        </p>
      </section>
    </main>
  );
};
