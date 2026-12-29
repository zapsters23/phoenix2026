import React from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { PageBanner } from '../components/PageBanner';
import { EnquiryForm } from '../components/EnquiryForm';
import { LOCATION_HUBS, SITE_CONFIG, buildWhatsAppUrl } from '../data/siteConfig';

export const ContactPage: React.FC = () => {
  const waHref = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.brandName}, I would like to book free counselling for ${SITE_CONFIG.admissionYear} college admissions.`
  );

  return (
    <main className="w-full overflow-x-clip">
      <PageBanner title="Book your free counselling session">
        <p className="lead mt-5 max-w-[640px]">
          Speak one-to-one with Phoenix Education Consultancy about 2027 admissions in Chennai,
          Coimbatore, Trichy, Madurai and Bangalore.
        </p>
      </PageBanner>

      <section className="container-page py-10 sm:py-14 grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7">
          <EnquiryForm
            heading="2027 admission enquiry"
            headingTag="h2"
            subheading="Tell us your preferred city, course and college."
          />
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="card p-6 sm:p-8">
            <h2 className="text-[26px]">Prefer to speak right away?</h2>
            <a href={SITE_CONFIG.contact.phoneHref} className="contact-figure block mt-3 text-primary">
              {SITE_CONFIG.contact.phoneFormatted}
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="btn btn-whatsapp w-full mt-5"
            >
              <WhatsAppIcon />
              Chat on WhatsApp
            </a>
            <a
              href={SITE_CONFIG.contact.emailHref}
              className="link mt-3 py-2.5 flex items-center gap-3 text-[15px] min-[380px]:text-[17px] wrap-anywhere"
            >
              <Mail className="w-5 h-5 shrink-0" aria-hidden="true" />
              {SITE_CONFIG.contact.email}
            </a>
          </div>

          <div className="card p-6 sm:p-8">
            <h2 className="text-[26px]">Browse colleges by city</h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {LOCATION_HUBS.map((hub) => (
                <li key={hub.slug}>
                  <Link to={`/colleges/${hub.slug}`} className="flex justify-between py-3 hover:underline underline-offset-4">
                    <span>{hub.label}</span>
                    <span className="text-ink-muted text-[14px]">{hub.state}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/colleges" className="btn btn-secondary w-full mt-6">
              Open Full Directory
            </Link>
          </div>
        </aside>
      </section>
    </main>
  );
};
