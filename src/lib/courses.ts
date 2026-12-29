import type { College, CollegeCategory } from '../data/colleges';

/** Lower case, without punctuation, and with every way of writing a degree made the same */
export const plain = (text: string) =>
  text
    .toLowerCase()
    // "B. Tech" and "B Tech" are one word
    .replace(/\b([bm])[.\s]+(e|tech|sc|com|ba|ca|pharm)\b/g, '$1$2')
    .replace(/[.'’]/g, '')
    .replace(/bangalore/g, 'bengaluru')
    .replace(/trichy/g, 'tiruchirappalli')
    .replace(/[^a-z0-9]+/g, ' ');

const HEALTH = /nursing|allied|physiotherapy|\b(bpt|bot)\b|occupational therapy|laboratory technology|radiograph|optometry|cardiac|physician assistant|health/;
const FARMING = /agricultur|\bagri\b|horticulture|forestry/;
const LAW = /\b(llb|llm)\b|\blaw\b/;

/** How a listed course shows which category it belongs to. `not` takes out look-alikes such as B.Sc Nursing under science. */
const COURSES: Partial<Record<CollegeCategory, { is: RegExp; not?: RegExp }>> = {
  Engineering: { is: /\b(be|btech|me|mtech)\b|engineering/ },
  Medical: { is: /\b(mbbs|bds|mds|md)\b/ },
  'Arts & Science': {
    is: /\b(ba|bsc|bcom|bca|ma|msc|mcom|bfa|bva|arts|sciences|commerce)\b/,
    not: new RegExp(`${HEALTH.source}|${FARMING.source}|${LAW.source}`),
  },
  Management: {
    is: /\b(bba|mba|pgdm|pgpm|management)\b|business administration/,
    not: new RegExp(`${LAW.source}|\\b(bcom|bsc|ma)\\b|hotel`),
  },
  Law: { is: LAW },
  Agriculture: { is: FARMING },
  Pharmacy: { is: /pharm/ },
  Nursing: { is: /nursing/ },
  'Allied Health Sciences': { is: HEALTH, not: /^bsc nursing|^nursing/ },
};

/**
 * Whether a student looking for this category should see the college. A college has one main category,
 * but a university filed under Engineering may also teach nursing, so its listed courses count too.
 */
export const teaches = (college: College, category: CollegeCategory) => {
  if (college.category === category) return true;
  if (category === 'University') return /university/i.test(college.type);
  const course = COURSES[category];
  if (!course) return false;
  return college.programs.map(plain).some((p) => course.is.test(p) && !course.not?.test(p));
};
