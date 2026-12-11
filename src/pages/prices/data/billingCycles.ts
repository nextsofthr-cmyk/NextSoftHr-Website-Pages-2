import { BillingCycle, BillingCycleConfig } from '../types';

export const BILLING_CYCLES: BillingCycleConfig[] = [
  {
    id: 'monthly',
    label: 'Monthly',
    shortLabel: '1 Mo',
    months: 1,
    discountPercent: 0,
    badgeText: '',
    description: 'Billed every month (standard rate)',
  },
  {
    id: 'quarterly',
    label: 'Quarterly',
    shortLabel: '3 Mos',
    months: 3,
    discountPercent: 5,
    badgeText: '-5%',
    description: 'Billed every 3 months (5% discount)',
  },
  {
    id: 'bi-yearly',
    label: 'Bi-Yearly (6 Mos)',
    shortLabel: '6 Mos',
    months: 6,
    discountPercent: 10,
    badgeText: '-10%',
    description: 'Billed every 6 months (10% discount)',
  },
  {
    id: 'nine-months',
    label: '9 Months',
    shortLabel: '9 Mos',
    months: 9,
    discountPercent: 15,
    badgeText: '-15%',
    description: 'Billed every 9 months (15% discount)',
  },
  {
    id: 'yearly',
    label: 'Yearly (12 Mos)',
    shortLabel: '12 Mos',
    months: 12,
    discountPercent: 20,
    badgeText: '-20%',
    description: 'Billed annually / 12 months (20% discount)',
    isPopular: true,
  },
  {
    id: '24-months',
    label: '24 Months',
    shortLabel: '24 Mos',
    months: 24,
    discountPercent: 25,
    badgeText: '-25%',
    description: 'Billed every 24 months / 2 years (25% discount)',
  },
  {
    id: '36-months',
    label: '36 Months',
    shortLabel: '36 Mos',
    months: 36,
    discountPercent: 30,
    badgeText: '-30%',
    description: 'Billed every 36 months / 3 years (30% max discount)',
    isBestValue: true,
  },
];

export const VALID_BILLING_CYCLE_IDS = new Set<BillingCycle>(
  BILLING_CYCLES.map((c) => c.id)
);

export function isValidBillingCycle(value: string | null | undefined): value is BillingCycle {
  return Boolean(value && VALID_BILLING_CYCLE_IDS.has(value as BillingCycle));
}

export function getBillingCycleConfig(cycle: BillingCycle): BillingCycleConfig {
  return BILLING_CYCLES.find((c) => c.id === cycle) || BILLING_CYCLES[4]; // default 'yearly'
}

/**
 * Computes the effective per-month price in USD for a plan or add-on
 * given the selected billing cycle, optional explicit yearly price override,
 * and whether periodic/yearly discounts apply (false for Pay As You Scale).
 */
export function getEffectiveMonthlyPrice(
  monthlyPrice: number,
  cycle: BillingCycle,
  yearlyPriceOverride?: number,
  allowCycleDiscount: boolean = true
): number {
  if (monthlyPrice <= 0) return 0;
  if (!allowCycleDiscount || cycle === 'monthly') {
    return Math.round(monthlyPrice * 1_000_000) / 1_000_000;
  }
  if (cycle === 'yearly' && yearlyPriceOverride !== undefined && yearlyPriceOverride > 0) {
    return Math.round(yearlyPriceOverride * 1_000_000) / 1_000_000;
  }
  const config = getBillingCycleConfig(cycle);
  return Math.round(monthlyPrice * (1 - config.discountPercent / 100) * 1_000_000) / 1_000_000;
}

