export type AdmissionStatusMode =
  | 'guidance-open'
  | 'enquiry-open'
  | 'coming-soon'
  | 'official-open'
  | 'closed';

export interface LocationHubConfig {
  slug: 'chennai' | 'coimbatore' | 'trichy' | 'madurai' | 'bangalore';
  label: string;
  fullName: string;
  state: 'Tamil Nadu' | 'Karnataka';
  description: string;
  image: string;
  highlights: string;
}

export const SITE_CONFIG = {
  brandName: 'Phoenix Education Consultancy',
  tagline: 'Your Future Starts Here.',
  siteUrl: 'https://phoenixeducationconsultancy.in',
  admissionYear: 2027,
  /**
   * Configurable admission status banner.
   * Keep wording accurate: do NOT claim official authority registrations are open
   * unless confirmed by the respective admission authority.
   */
  admissionStatus: {
    mode: 'guidance-open' as AdmissionStatusMode,
    bannerText: 'Engineering, Medical, Arts, Law and Management admissions',
    defaultCollegeStatusLabel: '2027 Guidance Open',
  },
  contact: {
    phoneDisplay: '9585910067',
    phoneFormatted: '+91 95859 10067',
    phoneHref: 'tel:9585910067',
    whatsappNumber: '919585910067',
    whatsappBaseUrl: 'https://wa.me/919585910067',
    /** Invite link of the WhatsApp community. If it is ever reset in WhatsApp, change it here too. */
    communityUrl: 'https://chat.whatsapp.com/GMsx1NPvx20EB63bQCyLxt',
    email: 'phoenixeducation26@gmail.com',
    emailHref: 'mailto:phoenixeducation26@gmail.com',
  },
  /**
   * Optional backend endpoint for enquiry form submission.
   * Leave unset (undefined) when no backend server is connected.
   * When configured via VITE_ENQUIRY_ENDPOINT, forms POST JSON directly to it.
   */
  enquiryEndpoint: (import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined) || '',
} as const;

export const ADMISSION_STATUS_LABELS: Record<AdmissionStatusMode, string> = {
  'guidance-open': `${SITE_CONFIG.admissionYear} Guidance Open`,
  'enquiry-open': `${SITE_CONFIG.admissionYear} Enquiry Open`,
  'coming-soon': 'Dates to be Announced',
  'official-open': `${SITE_CONFIG.admissionYear} Admissions Open`,
  closed: 'Not accepting new applications',
};

export const LOCATION_HUBS: LocationHubConfig[] = [
  {
    slug: 'chennai',
    label: 'Chennai',
    fullName: 'Chennai',
    state: 'Tamil Nadu',
    description:
      'Explore engineering, medical, arts & science, law, and management institutions in Chennai and nearby Tiruvallur for 2027 admissions.',
    image: '/images/campus-chennai.jpg',
    highlights: 'Guindy, OMR, Porur, Avadi, Poonamallee & Pallavaram',
  },
  {
    slug: 'coimbatore',
    label: 'Coimbatore',
    fullName: 'Coimbatore',
    state: 'Tamil Nadu',
    description:
      'Compare engineering, arts & science, agriculture, and deemed university campuses across Coimbatore for 2027 admissions guidance.',
    image: '/images/campus-coimbatore.jpg',
    highlights: 'Peelamedu, Ettimadai, Saravanampatti & Lawley Road',
  },
  {
    slug: 'trichy',
    label: 'Trichy',
    fullName: 'Tiruchirappalli',
    state: 'Tamil Nadu',
    description:
      'Browse national institutes, autonomous colleges, and private universities in Tiruchirappalli (Trichy) for 2027 admissions guidance.',
    image: '/images/campus-heritage.jpg',
    highlights: 'Thuvakudi, Samayapuram, Puthur & Palkalaiperur',
  },
  {
    slug: 'madurai',
    label: 'Madurai',
    fullName: 'Madurai',
    state: 'Tamil Nadu',
    description:
      'Explore engineering and research university campuses in Madurai for 2027 admissions guidance.',
    image: '/images/campus-heritage.jpg',
    highlights: 'Thiruparankundram & Palkalai Nagar',
  },
  {
    slug: 'bangalore',
    label: 'Bangalore',
    fullName: 'Bangalore (Bengaluru)',
    state: 'Karnataka',
    description:
      'Bangalore (Bengaluru) and Karnataka college directory covering universities, engineering, medical, pharmacy, nursing, and management institutions for 2027 admissions.',
    image: '/images/campus-chennai.jpg',
    highlights: 'Bengaluru Central, Kengeri, Sarjapur, Mysore Rd & Electronic City',
  },
];

export function getLocationHub(slug?: string): LocationHubConfig | undefined {
  if (!slug) return undefined;
  const normalized = slug.toLowerCase();
  if (normalized === 'tiruchirappalli') {
    return LOCATION_HUBS.find((h) => h.slug === 'trichy');
  }
  if (normalized === 'bengaluru') {
    return LOCATION_HUBS.find((h) => h.slug === 'bangalore');
  }
  return LOCATION_HUBS.find((h) => h.slug === normalized);
}

export function buildWhatsAppUrl(message: string): string {
  return `${SITE_CONFIG.contact.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(subject: string, body: string): string {
  return `${SITE_CONFIG.contact.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
