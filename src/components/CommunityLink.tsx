import React from 'react';
import { SITE_CONFIG } from '../data/siteConfig';

/** Invite to the WhatsApp community. The address is in siteConfig.ts. */
export const CommunityLink: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => (
  <a href={SITE_CONFIG.contact.communityUrl} target="_blank" rel="noreferrer" className={className}>
    {children}
  </a>
);
