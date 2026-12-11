import { Job, Company } from '../types';

const VIBRANT_LOGO_STYLES: string[] = [
  'bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-blue-500/40 shadow-sm shadow-blue-500/20',
  'bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-emerald-400/40 shadow-sm shadow-emerald-500/20',
  'bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white border-purple-500/40 shadow-sm shadow-purple-500/20',
  'bg-gradient-to-br from-rose-500 to-pink-600 text-white border-rose-400/40 shadow-sm shadow-rose-500/20',
  'bg-gradient-to-br from-amber-500 to-orange-600 text-white border-amber-400/40 shadow-sm shadow-amber-500/20',
  'bg-gradient-to-br from-cyan-500 to-blue-600 text-white border-cyan-400/40 shadow-sm shadow-cyan-500/20',
  'bg-gradient-to-br from-indigo-600 to-violet-600 text-white border-indigo-500/40 shadow-sm shadow-indigo-500/20',
  'bg-gradient-to-br from-fuchsia-500 to-rose-600 text-white border-fuchsia-400/40 shadow-sm shadow-fuchsia-500/20',
  'bg-gradient-to-br from-teal-500 to-emerald-600 text-white border-teal-400/40 shadow-sm shadow-teal-500/20',
  'bg-gradient-to-br from-violet-600 to-purple-700 text-white border-violet-500/40 shadow-sm shadow-violet-500/20',
  'bg-gradient-to-br from-orange-500 to-red-600 text-white border-orange-400/40 shadow-sm shadow-orange-500/20',
  'bg-gradient-to-br from-sky-500 to-indigo-600 text-white border-sky-400/40 shadow-sm shadow-sky-500/20',
];

const JOB_ID_STYLE_MAP: Record<string, string> = {
  'job-1': VIBRANT_LOGO_STYLES[0],  // Blue-Indigo
  'job-2': VIBRANT_LOGO_STYLES[1],  // Emerald-Teal
  'job-3': VIBRANT_LOGO_STYLES[2],  // Purple-Fuchsia
  'job-4': VIBRANT_LOGO_STYLES[3],  // Rose-Pink
  'job-5': VIBRANT_LOGO_STYLES[4],  // Amber-Orange
  'job-6': VIBRANT_LOGO_STYLES[5],  // Cyan-Blue
  'job-7': VIBRANT_LOGO_STYLES[6],  // Indigo-Violet
  'job-8': VIBRANT_LOGO_STYLES[7],  // Fuchsia-Rose
  'job-9': VIBRANT_LOGO_STYLES[8],  // Teal-Emerald
  'job-10': VIBRANT_LOGO_STYLES[9], // Violet-Purple
  'job-11': VIBRANT_LOGO_STYLES[10], // Orange-Red
  'job-12': VIBRANT_LOGO_STYLES[11], // Sky-Indigo
  'job-13': VIBRANT_LOGO_STYLES[1],
  'job-14': VIBRANT_LOGO_STYLES[2],
  'job-15': VIBRANT_LOGO_STYLES[9],
  'job-16': VIBRANT_LOGO_STYLES[5],
  'job-17': VIBRANT_LOGO_STYLES[0],
  'job-18': VIBRANT_LOGO_STYLES[6],
  'job-19': VIBRANT_LOGO_STYLES[3],
  'job-20': VIBRANT_LOGO_STYLES[4],
};

const COMPANY_ID_STYLE_MAP: Record<string, string> = {
  'comp-1': VIBRANT_LOGO_STYLES[0],  // NextSoftHR Internal Talent (Blue-Indigo)
  'comp-2': VIBRANT_LOGO_STYLES[1],  // Paystack Financial (Emerald-Teal)
  'comp-3': VIBRANT_LOGO_STYLES[3],  // Sterling Tech Group (Rose-Pink)
  'comp-4': VIBRANT_LOGO_STYLES[2],  // Interswitch Global (Purple-Fuchsia)
  'comp-5': VIBRANT_LOGO_STYLES[5],  // Moniepoint Cloud (Cyan-Blue)
  'comp-6': VIBRANT_LOGO_STYLES[4],  // Dangote Industrial Holding (Amber-Orange)
  'comp-7': VIBRANT_LOGO_STYLES[9],  // Andela Talent Network (Violet-Purple)
  'comp-8': VIBRANT_LOGO_STYLES[8],  // Kuda Microfinance Bank (Teal-Emerald)
  'comp-9': VIBRANT_LOGO_STYLES[10], // Flutterwave Enterprise (Orange-Red)
  'comp-10': VIBRANT_LOGO_STYLES[6], // MTN Digital Services (Indigo-Violet)
  'comp-11': VIBRANT_LOGO_STYLES[7], // Access Holdings PLC (Fuchsia-Rose)
  'comp-12': VIBRANT_LOGO_STYLES[11], // Jumia Pan-Africa (Sky-Indigo)
};

function hashStringToStyleIndex(key: string): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash % VIBRANT_LOGO_STYLES.length;
}

/**
 * Returns consistent, vibrant colorful classes for a Job or Company logo badge
 * so the logo looks identical on Job Cards, Featured Companies, and inside Job/Company Modals.
 */
export function getCompanyLogoStyle(
  item?: Partial<Job & Company> | string | null
): string {
  if (!item) return VIBRANT_LOGO_STYLES[0];

  if (typeof item === 'string') {
    if (JOB_ID_STYLE_MAP[item]) return JOB_ID_STYLE_MAP[item];
    if (COMPANY_ID_STYLE_MAP[item]) return COMPANY_ID_STYLE_MAP[item];
    return VIBRANT_LOGO_STYLES[hashStringToStyleIndex(item)];
  }

  if (item.id && JOB_ID_STYLE_MAP[item.id]) {
    return JOB_ID_STYLE_MAP[item.id];
  }
  if (item.id && COMPANY_ID_STYLE_MAP[item.id]) {
    return COMPANY_ID_STYLE_MAP[item.id];
  }
  if (item.companyId && COMPANY_ID_STYLE_MAP[item.companyId]) {
    return COMPANY_ID_STYLE_MAP[item.companyId];
  }

  const key =
    item.id ||
    item.companyId ||
    item.companyName ||
    item.name ||
    item.companyInitials ||
    item.initials ||
    'default';

  return VIBRANT_LOGO_STYLES[hashStringToStyleIndex(key)];
}
