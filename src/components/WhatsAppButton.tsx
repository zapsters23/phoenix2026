import React, { useEffect, useRef, useState } from 'react';
import { buildWhatsAppUrl, SITE_CONFIG } from '../data/siteConfig';
import { WhatsAppIcon } from './WhatsAppIcon';

export const WhatsAppButton: React.FC = () => {
  // The bubble steps aside while a form or filter panel shares its strip of the screen
  const bubble = useRef<HTMLAnchorElement>(null);
  const [formInView, setFormInView] = useState<boolean>();
  useEffect(() => {
    const check = () => {
      const top = (bubble.current?.offsetTop ?? window.innerHeight) - 12;
      setFormInView(
        Array.from(document.querySelectorAll('[data-enquiry]')).some((el) => {
          const box = el.getBoundingClientRect();
          return box.top < window.innerHeight && box.bottom > top;
        })
      );
    };
    check();
    // Page height changes too: a new page, more results, or a message inside a form
    const observer = new ResizeObserver(check);
    observer.observe(document.body);
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  const href = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.brandName}, I would like guidance for ${SITE_CONFIG.admissionYear} college admissions.`
  );

  return (
    <a ref={bubble} href={href} aria-label="Chat on WhatsApp" target="_blank" rel="noreferrer" className={`whatsapp-float ${formInView === undefined ? 'is-waiting' : formInView ? 'is-aside' : ''}`}>
      <span className="whatsapp-float-icon">
        <WhatsAppIcon className="" />
      </span>
      <span>
        <span className="whatsapp-float-title">Chat on WhatsApp</span>
        <span className="whatsapp-float-note">Free admission guidance</span>
      </span>
    </a>
  );
};
