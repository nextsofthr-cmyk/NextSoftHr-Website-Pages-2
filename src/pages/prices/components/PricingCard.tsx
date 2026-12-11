import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Sparkles,
  ArrowRight,
  Headphones,
  Zap,
  TrendingDown,
  Info,
  X,
  Briefcase,
} from 'lucide-react';
import { PricingPlan, BillingCycle, CurrencyCode } from '../types';
import { CURRENCIES } from '../data/pricingData';
import { getBillingCycleConfig, getEffectiveMonthlyPrice } from '../data/billingCycles';
import { useLanguage } from '../context/LanguageContext';

interface CompetitorBenchmark {
  tierName: string;
  monthlyUSD: number;
  competitors: string[];
  benchmarkBasis: string;
}

const NGN_RATE = 1550;

const INDUSTRY_COMPETITOR_BENCHMARKS: Record<string, CompetitorBenchmark> = {
  starter: {
    tierName: 'Entry-Level HR & Payroll SaaS (Per Employee)',
    monthlyUSD: 3500 / NGN_RATE,
    competitors: ['BambooHR Core', 'Gusto Simple', 'SeamlessHR Lite'],
    benchmarkBasis: 'Industry average per-employee starter HR & basic payroll software fee.',
  },
  'pay-as-you-scale': {
    tierName: 'Flexible Pay-As-You-Go HR SaaS (Per Employee)',
    monthlyUSD: 4800 / NGN_RATE,
    competitors: ['Rippling Flex', 'Deel HR', 'Gusto Plus'],
    benchmarkBasis: 'Flexible no-lock-in per-employee HR, attendance, shift & payroll rate.',
  },
  professional: {
    tierName: 'Mid-Tier Scaling HR Platforms (Per Employee)',
    monthlyUSD: 5800 / NGN_RATE,
    competitors: ['Rippling Unity', 'BambooHR Pro', 'Deel Payroll Suite'],
    benchmarkBasis: 'Per-employee rate with shift scheduling, overtime rules & multi-tier tax automation.',
  },
  business: {
    tierName: 'Mid-Market Operations HCM (Per Employee)',
    monthlyUSD: 8000 / NGN_RATE,
    competitors: ['ADP Workforce Now', 'Dayforce HCM', 'Workday Mid-Market'],
    benchmarkBasis: 'Per-employee multi-company HCM with branches, CRM, REST API & dedicated onboarding.',
  },
  outsourcing: {
    tierName: 'Traditional In-House Admin & BPO Agencies',
    monthlyUSD: 14000 / NGN_RATE,
    competitors: ['Traditional HR BPOs', 'Manual Payroll Agencies', 'In-House Admin Overhead'],
    benchmarkBasis: 'Consolidated managed HR, payroll remittance & shift coordination vs legacy BPO retainers.',
  },
  enterprise: {
    tierName: 'Legacy Enterprise ERPs',
    monthlyUSD: 850,
    competitors: ['Workday Enterprise', 'SAP SuccessFactors', 'Oracle HCM Cloud'],
    benchmarkBasis: 'Global ERP multi-country payroll licenses & enterprise implementation retainers.',
  },
};

interface PricingCardProps {
  plan: PricingPlan;
  billingCycle: BillingCycle;
  selectedCurrency: CurrencyCode;
  onSelectPlan: (plan: PricingPlan) => void;
  onSubscribePlan?: (plan: PricingPlan) => void;
  onOpenEnterpriseDemo?: () => void;
  onExploreOutsourcing?: () => void;
  pppFactor?: number;
  pppBadgeText?: string;
}

export const PricingCard: React.FC<PricingCardProps> = ({
  plan,
  billingCycle,
  selectedCurrency,
  onSelectPlan,
  onSubscribePlan,
  onOpenEnterpriseDemo,
  onExploreOutsourcing,
  pppFactor = 1.0,
  pppBadgeText,
}) => {
  const { t, language } = useLanguage();
  const currencyConfig = CURRENCIES[selectedCurrency] || CURRENCIES['NGN'];
  const isEnterprise = plan.id === 'enterprise';
  const isOutsourcing = plan.id === 'outsourcing';
  const isPayAsYouScale = plan.id === 'pay-as-you-scale';
  const isCustomTier = isEnterprise || isOutsourcing;
  const isProfessional = plan.isPopular;
  const allowCycleDiscount = plan.allowCycleDiscount !== false;

  const planName =
    plan.id === 'starter'
      ? t.plans.starterName
      : plan.id === 'professional'
      ? t.plans.proName
      : plan.id === 'business'
      ? t.plans.bizName
      : plan.id === 'enterprise'
      ? t.plans.entName
      : plan.name;

  const planTagline =
    plan.id === 'starter'
      ? t.plans.starterTagline
      : plan.id === 'professional'
      ? t.plans.proTagline
      : plan.id === 'business'
      ? t.plans.bizTagline
      : plan.id === 'enterprise'
      ? t.plans.entTagline
      : plan.tagline;

  const employeeAllowance = plan.employeeAllowanceText;
  const recommendedRange = plan.recommendedEmployeeRange;
  const supportLevel = plan.supportLevel;

  const customText =
    language === 'fr' ? 'Sur mesure' : language === 'pt' || language === 'es' ? 'Personalizado' : 'Custom';

  const cycleConfig = getBillingCycleConfig(billingCycle);
  const rawPriceInUSD = getEffectiveMonthlyPrice(
    plan.monthlyPrice,
    billingCycle,
    plan.yearlyPrice,
    allowCycleDiscount
  );
  const isPPPActive = pppFactor < 0.999 && !isCustomTier;
  const effectivePriceInUSD = isPPPActive
    ? Math.round(rawPriceInUSD * pppFactor * 1_000_000) / 1_000_000
    : rawPriceInUSD;
  const baseMonthlyBeforeDiscountsUSD = plan.monthlyPrice;

  const formattedPrice = isEnterprise
    ? customText
    : isOutsourcing
    ? 'Rate Card'
    : currencyConfig.format(effectivePriceInUSD);

  const formattedOriginalPrice = !isCustomTier
    ? currencyConfig.format(baseMonthlyBeforeDiscountsUSD)
    : '';

  const hasCycleDiscount = !isCustomTier && allowCycleDiscount && cycleConfig.discountPercent > 0;
  const totalTermPriceFormatted = !isCustomTier
    ? currencyConfig.format(effectivePriceInUSD * cycleConfig.months)
    : '';
  const yearlyPerUserFormatted = !isCustomTier
    ? currencyConfig.format(effectivePriceInUSD * 12)
    : '';

  const benchmark =
    INDUSTRY_COMPETITOR_BENCHMARKS[plan.id] || INDUSTRY_COMPETITOR_BENCHMARKS.starter;
  const competitorMonthlyUSD = benchmark.monthlyUSD;
  const competitorFormatted = currencyConfig.format(competitorMonthlyUSD);

  const dynamicSavingsPercent = useMemo(() => {
    if (isEnterprise) return 58;
    if (isOutsourcing) return 45;
    const diff = competitorMonthlyUSD - effectivePriceInUSD;
    if (diff <= 0) return 10;
    return Math.min(85, Math.max(10, Math.round((diff / competitorMonthlyUSD) * 100)));
  }, [isEnterprise, isOutsourcing, competitorMonthlyUSD, effectivePriceInUSD]);

  const annualSavingsUSD = isEnterprise
    ? 550 * 12
    : isOutsourcing
    ? (14000 / NGN_RATE) * 0.45 * 12
    : Math.max(0, (competitorMonthlyUSD - effectivePriceInUSD) * 12);
  const annualSavingsFormatted = currencyConfig.format(annualSavingsUSD);

  const [showBenchmarkDetails, setShowBenchmarkDetails] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showBenchmarkDetails) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
        setShowBenchmarkDetails(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowBenchmarkDetails(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showBenchmarkDetails]);

  return (
    <div
      id={`pricing-card-${plan.id}`}
      className={`relative rounded-3xl transition-all duration-300 flex flex-col justify-between h-full flex-1 w-full ${
        isProfessional
          ? 'bg-white dark:bg-[#111C38] border-2 border-[#0265DC] shadow-xl shadow-blue-500/10 dark:shadow-blue-950/40 z-10 p-6 sm:p-7 ring-4 ring-blue-500/5 dark:ring-blue-500/20'
          : isOutsourcing
          ? 'bg-gradient-to-b from-slate-50/90 to-white dark:from-[#101C36] dark:to-[#0D162C] border border-blue-200/80 dark:border-blue-800/70 shadow-sm hover:shadow-md p-6 sm:p-7'
          : 'bg-white/90 dark:bg-[#0D162C] border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 p-6 sm:p-7'
      }`}
    >
      {/* Most Popular Badge for Professional */}
      {isProfessional && (
        <div
          id="badge-most-popular"
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#A3E635] text-slate-950 text-xs font-extrabold tracking-wider uppercase shadow-md flex items-center gap-1.5 border border-[#84CC16] whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-slate-900 fill-slate-900" />
          <span>{t.common.popular}</span>
        </div>
      )}

      {/* Plan Header */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-display text-2xl font-bold text-[#0B132B] dark:text-white">{planName}</h3>
          {plan.upgradeIndicator && (
            <span
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                isProfessional
                  ? 'bg-blue-50 dark:bg-blue-950/80 text-[#0265DC] dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60'
                  : isPayAsYouScale
                  ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60'
                  : isOutsourcing
                  ? 'bg-blue-50 dark:bg-blue-950/70 text-[#0265DC] dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {plan.upgradeIndicator}
            </span>
          )}
        </div>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{planTagline}</p>

        {/* Outsourcing "Best For" Callout directly from Plan 5 spec */}
        {isOutsourcing && plan.highlightText && (
          <div className="mt-3 p-3 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800/60 text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
            {plan.highlightText}
          </div>
        )}

        {/* Pricing Block */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          {/* Struck-through original price when discount or PPP is active */}
          {(isPPPActive || hasCycleDiscount) && (
            <div className="flex items-center gap-1.5 flex-wrap mb-1">
              <span className="text-xs text-slate-400 dark:text-slate-500 line-through font-mono">
                {formattedOriginalPrice}/emp/mo
              </span>
              {hasCycleDiscount && (
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950/80 text-[#0265DC] dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  -{cycleConfig.discountPercent}% {cycleConfig.shortLabel}
                </span>
              )}
              {isPPPActive && (
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-lime-100 dark:bg-lime-950/80 text-emerald-800 dark:text-[#A3E635] border border-lime-300/60 dark:border-lime-800">
                  {pppBadgeText || `-${Math.round((1 - pppFactor) * 100)}% PPP`}
                </span>
              )}
            </div>
          )}

          {/* Pay As You Scale explicit flat-rate badge (no period discount) */}
          {isPayAsYouScale && (
            <div className="mb-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-[10px] font-bold text-amber-800 dark:text-amber-300">
              <span>Flat Rate • No periodic or yearly discount</span>
            </div>
          )}

          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
              {formattedPrice}
            </span>
            {!isCustomTier && (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {plan.pricingUnitText || '/ employee / month'}{' '}
                {allowCycleDiscount && cycleConfig.months > 1 ? `(${cycleConfig.label})` : ''}
              </span>
            )}
            {isOutsourcing && (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Custom &amp; Volume Packages
              </span>
            )}
          </div>

          {!isCustomTier && isPayAsYouScale && (
            <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 mt-1 font-mono">
              {yearlyPerUserFormatted}/Year/User
              {cycleConfig.months > 1 && cycleConfig.months !== 12
                ? ` • ${totalTermPriceFormatted} for ${cycleConfig.months} mos`
                : ''}
            </div>
          )}

          {!isCustomTier && !isPayAsYouScale && cycleConfig.months > 1 && (
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
              Billed <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{totalTermPriceFormatted}</span>/emp every {cycleConfig.months} months
            </div>
          )}

          {/* Save vs. Competitor Indicator */}
          <div className="mt-2.5 relative">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                id={`save-vs-competitor-btn-${plan.id}`}
                onClick={() => setShowBenchmarkDetails((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700/80 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 transition-all text-xs font-bold shadow-xs group cursor-pointer"
                aria-label={`Save vs. competitor info for ${plan.name}`}
              >
                <TrendingDown className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
                <span>
                  {isEnterprise
                    ? 'Save ~58% vs. Legacy ERP'
                    : isOutsourcing
                    ? 'Save ~45% vs. Traditional BPO'
                    : `Save ~${dynamicSavingsPercent}% vs. Competitor`}
                </span>
                <Info className="w-3 h-3 text-emerald-600 dark:text-emerald-400 opacity-70 group-hover:opacity-100" />
              </button>
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              {isEnterprise ? (
                'Up to 60% lower TCO vs. legacy ERPs'
              ) : isOutsourcing ? (
                'Predictable per-employee managed outsourcing SLAs'
              ) : (
                <span>
                  vs. <span className="font-semibold text-slate-700 dark:text-slate-300">~{competitorFormatted}/emp/mo</span> industry avg
                </span>
              )}
            </div>

            {/* Benchmark Popover / Tooltip */}
            {showBenchmarkDetails && (
              <div
                ref={tooltipRef}
                className="absolute left-0 top-full mt-2 z-40 w-72 sm:w-80 p-4 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 shadow-2xl text-left"
              >
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5 mb-2.5">
                  <div>
                    <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <TrendingDown className="w-3 h-3" />
                      Cost Comparison
                    </span>
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {benchmark.tierName}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowBenchmarkDetails(false)}
                    className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    aria-label="Close benchmark details"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                    <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                      <span>Industry Competitor Avg:</span>
                      <span className="font-semibold line-through text-slate-400 dark:text-slate-500 font-mono">
                        ~{competitorFormatted}{isEnterprise ? '/mo' : '/emp/mo'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-slate-900 dark:text-white font-bold">
                      <span className="text-blue-600 dark:text-blue-400">NextSoftHR Effective:</span>
                      <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                        {formattedPrice}{isCustomTier ? '' : '/emp/mo'}
                      </span>
                    </div>
                    <div className="pt-1.5 border-t border-slate-200/60 dark:border-slate-800 flex justify-between items-center text-emerald-700 dark:text-emerald-300 font-bold">
                      <span>Customer Savings:</span>
                      <span className="font-extrabold">
                        {isEnterprise
                          ? 'Up to 60% TCO'
                          : isOutsourcing
                          ? 'Up to 45% vs BPO'
                          : `Save ${dynamicSavingsPercent}%`}
                      </span>
                    </div>
                  </div>

                  {!isCustomTier && (
                    <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold flex items-center justify-between">
                      <span>Annual Savings / Employee:</span>
                      <span className="font-extrabold font-mono">{annualSavingsFormatted}/yr</span>
                    </div>
                  )}

                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 mb-1">
                      Evaluated Competitors
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {benchmark.competitors.map((peer, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-medium"
                        >
                          {peer}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Methodology: </span>
                    {benchmark.benchmarkBasis}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Employee Allowance */}
          <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            {isOutsourcing ? (
              <Briefcase className="w-3.5 h-3.5 text-[#0265DC] dark:text-blue-400 shrink-0" />
            ) : (
              <Zap className="w-3.5 h-3.5 text-[#0265DC] dark:text-blue-400 shrink-0" />
            )}
            <span>{employeeAllowance}</span>
          </div>

          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {t.common.recommended}:{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">{recommendedRange}</span>
          </div>
        </div>

        {/* Feature List */}
        <div className="mt-6 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {isEnterprise
              ? 'Enterprise Capabilities'
              : isOutsourcing
              ? 'Managed Outsourcing Scope'
              : 'Included in Plan'}
          </div>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
            {plan.keyFeatures.map((feat, idx) => {
              const isLead = feat.startsWith('Everything in');
              return (
                <li key={idx} className="flex items-start gap-2.5">
                  <div
                    className={`mt-0.5 rounded-full p-0.5 shrink-0 ${
                      isProfessional
                        ? 'bg-blue-100 dark:bg-blue-950 text-[#0265DC] dark:text-blue-400'
                        : isEnterprise || isOutsourcing
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                        : 'bg-lime-100 dark:bg-lime-950 text-[#65A30D] dark:text-[#A3E635]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span className={`${isLead ? 'font-semibold text-[#0265DC] dark:text-blue-400' : ''}`}>
                    {feat}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Enterprise Support Sub-section for Outsourcing */}
          {isOutsourcing && plan.enterpriseSupportFeatures && (
            <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0265DC] dark:text-blue-400">
                Enterprise Support
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                {plan.enterpriseSupportFeatures.map((sup, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <div className="mt-0.5 rounded-full p-0.5 shrink-0 bg-blue-100 dark:bg-blue-950 text-[#0265DC] dark:text-blue-400">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </div>
                    <span>{sup}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Card Footer: CTA & Support Level */}
      <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800">
        <div className="flex flex-col gap-2">
          {/* Primary Action Button */}
          {isOutsourcing ? (
            <button
              id={`plan-explore-${plan.id}`}
              type="button"
              onClick={() => (onExploreOutsourcing ? onExploreOutsourcing() : onSelectPlan(plan))}
              className="w-full py-3 px-4 rounded-xl text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 bg-[#0265DC] text-white hover:bg-[#004DB3] shadow-md shadow-blue-500/10 cursor-pointer"
            >
              <span>Explore Outsourcing Prices</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              id={`plan-subscribe-${plan.id}`}
              type="button"
              onClick={() => (onSubscribePlan ? onSubscribePlan(plan) : onSelectPlan(plan))}
              className={`w-full py-3 px-4 rounded-xl text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                isProfessional
                  ? 'bg-[#A3E635] text-slate-950 hover:bg-[#84CC16] shadow-md shadow-lime-500/20 hover:shadow-lg'
                  : isEnterprise
                  ? 'bg-[#0265DC] text-white hover:bg-[#004DB3] shadow-md shadow-blue-500/10'
                  : 'bg-[#0265DC] text-white hover:bg-[#004DB3] shadow-sm'
              }`}
            >
              <span>{isEnterprise ? 'Contact Enterprise Sales' : 'Subscribe & Checkout'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {/* Secondary CTA */}
          {!isCustomTier && (
            <Link
              id={`plan-trial-${plan.id}`}
              to="/sign-up"
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-center block cursor-pointer"
            >
              Or start with 14-day free trial
            </Link>
          )}

          {(isEnterprise || isOutsourcing) && onOpenEnterpriseDemo && (
            <button
              id={`${plan.id}-book-demo-btn`}
              type="button"
              onClick={onOpenEnterpriseDemo}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-[#0265DC] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200/70 dark:border-blue-800/60 transition-colors cursor-pointer"
            >
              {isOutsourcing ? 'Explore Demo' : t.common.bookDemo}
            </button>
          )}
        </div>

        {/* Support Level Indicator */}
        <div className="mt-3.5 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 text-center">
          <Headphones className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
          <span>{supportLevel}</span>
        </div>
      </div>
    </div>
  );
};
