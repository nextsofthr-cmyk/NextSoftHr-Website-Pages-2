import { PPPRegion, CurrencyCode } from '../types';

export type { PPPRegion };

export const PPP_REGIONS: PPPRegion[] = [
  {
    id: 'global',
    name: 'Global Standard (North America & Europe)',
    shortLabel: 'Global Standard',
    flag: '🌍',
    currency: 'USD',
    discountPercent: 0,
    factor: 1.0,
    description: 'Standard baseline SaaS pricing for global markets.',
    badgeText: 'Standard International',
  },
  {
    id: 'india',
    name: 'India & South Asia',
    shortLabel: 'India',
    flag: '🇮🇳',
    currency: 'INR',
    discountPercent: 25,
    factor: 0.75,
    description: 'Purchasing Power Parity (PPP) adjusted rates for Indian businesses (25% localized discount).',
    badgeText: 'India PPP: 25% Off',
  },
  {
    id: 'brazil',
    name: 'Brazil & Latin America',
    shortLabel: 'Brazil',
    flag: '🇧🇷',
    currency: 'BRL',
    discountPercent: 20,
    factor: 0.80,
    description: 'Purchasing Power Parity (PPP) adjusted rates for Brazil and Latin America (20% localized discount).',
    badgeText: 'Brazil PPP: 20% Off',
  },
  {
    id: 'southeast-asia',
    name: 'Southeast Asia (ASEAN)',
    shortLabel: 'Southeast Asia',
    flag: '🌏',
    currency: 'IDR',
    discountPercent: 25,
    factor: 0.75,
    description: 'Purchasing Power Parity adjusted rates for Indonesia, Philippines, Vietnam & Southeast Asia (25% localized discount).',
    badgeText: 'SE Asia PPP: 25% Off',
  },
  {
    id: 'nigeria',
    name: 'Nigeria & West Africa',
    shortLabel: 'Nigeria (Baseline)',
    flag: '🇳🇬',
    currency: 'NGN',
    discountPercent: 20,
    factor: 0.80,
    description: 'Regional benchmark pricing for Nigerian enterprises and West African organizations (20% localized discount).',
    badgeText: 'Nigeria PPP: 20% Off',
  },
];

export const getPPPRegionById = (id: string): PPPRegion => {
  return PPP_REGIONS.find((r) => r.id === id) || PPP_REGIONS[0];
};

export const applyPPPFactor = (amountUSD: number, factor: number): number => {
  if (amountUSD <= 0) return 0;
  return Math.round(amountUSD * factor * 100) / 100;
};
