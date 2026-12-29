import { SITE_CONFIG } from '../data/siteConfig';

export interface CollegeApplication {
  refId: string;
  collegeId: string;
  collegeName: string;
  studentName: string;
  email: string;
  phone: string;
  preferredCity?: string;
  course: string;
  score: string;
  intake: string;
  notes: string;
  submittedAt: string;
  deliveryMode: 'backend' | 'local-draft';
}

const STORAGE_KEY = 'phoenix_college_applications_v1';

export function getApplications(): CollegeApplication[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function submitEnquiry(
  app: Omit<CollegeApplication, 'refId' | 'submittedAt' | 'deliveryMode'>
): Promise<CollegeApplication> {
  const refId = `PHX-${SITE_CONFIG.admissionYear}-${Math.floor(10000 + Math.random() * 89999)}`;
  const submittedAt = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  let deliveryMode: 'backend' | 'local-draft' = 'local-draft';

  if (SITE_CONFIG.enquiryEndpoint) {
    const res = await fetch(SITE_CONFIG.enquiryEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...app, refId, submittedAt }),
    });
    if (!res.ok) {
      throw new Error('Could not send your enquiry to the server. Please contact us on WhatsApp or phone.');
    }
    deliveryMode = 'backend';
  }

  const entry: CollegeApplication = {
    ...app,
    refId,
    submittedAt,
    deliveryMode,
  };

  try {
    const existing = getApplications();
    localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...existing]));
  } catch {
    // Ignore storage quota issues
  }

  return entry;
}

export function saveApplication(
  app: Omit<CollegeApplication, 'refId' | 'submittedAt' | 'deliveryMode'>
): CollegeApplication {
  const existing = getApplications();
  const refId = `PHX-${SITE_CONFIG.admissionYear}-${Math.floor(10000 + Math.random() * 89999)}`;
  const entry: CollegeApplication = {
    ...app,
    refId,
    submittedAt: new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    deliveryMode: 'local-draft',
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...existing]));
  } catch {
    // Ignore storage quota issues
  }
  return entry;
}

export function hasApplied(collegeId: string): boolean {
  return getApplications().some((a) => a.collegeId === collegeId);
}
