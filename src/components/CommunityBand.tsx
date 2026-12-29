import React from 'react';
import { CommunityLink } from './CommunityLink';
import { WhatsAppIcon } from './WhatsAppIcon';

/** A small green card on the home page, after the steps have explained what we do */
export const CommunityBand: React.FC = () => (
  <section id="community" className="container-page pt-[var(--section)]" aria-labelledby="community-title">
    <div className="community-band">
      <span className="community-band-icon" aria-hidden="true">
        <WhatsAppIcon className="" />
      </span>
      <div className="community-band-text">
        <h2 id="community-title" className="title-card">Join our WhatsApp community</h2>
        <p>Get 2027 admission news for Tamil Nadu and Bangalore on your phone. Free to join.</p>
      </div>
      <div className="community-band-action">
        <CommunityLink className="btn btn-strong w-full">
          <WhatsAppIcon />
          Join now
        </CommunityLink>
      </div>
    </div>
  </section>
);
