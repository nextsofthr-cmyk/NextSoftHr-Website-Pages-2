import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ShieldCheck,
  Headphones,
  Users,
  Building2,
  Sparkles,
  Phone,
  Layers,
  Clock,
  Wallet,
} from 'lucide-react';
import { CurrencyCode } from '../types';
import { CURRENCIES, OUTSOURCING_PACKAGES } from '../data/pricingData';

interface OutsourcingPricingPageProps {
  selectedCurrency: CurrencyCode;
  onBackToPricing: () => void;
  onOpenDemo: () => void;
  onRequestQuote: (packageName?: string) => void;
}

export const OutsourcingPricingPage: React.FC<OutsourcingPricingPageProps> = ({
  selectedCurrency,
  onBackToPricing,
  onOpenDemo,
  onRequestQuote,
}) => {
  const [selectedHeadcountBand, setSelectedHeadcountBand] = useState<'10-50' | '51-250' | '251+'>('51-250');
  const currencyConfig = CURRENCIES[selectedCurrency] || CURRENCIES['NGN'];

  // Volume discount indicator for multi-site / enterprise scale
  const volumeDiscountFactor =
    selectedHeadcountBand === '10-50'
      ? 1.0
      : selectedHeadcountBand === '51-250'
      ? 0.9
      : 0.8;

  const volumeLabel =
    selectedHeadcountBand === '10-50'
      ? 'Standard Outsourcing Rate'
      : selectedHeadcountBand === '51-250'
      ? '10% Multi-Site Volume Discount Applied'
      : '20% Enterprise Volume Discount Applied';

  return (
    <section
      id="outsourcing-pricing-page"
      className="pt-28 pb-20 bg-[#F8FAFC] dark:bg-[#070D1E] min-h-[85vh] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Back Navigation */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            id="outsourcing-back-btn"
            onClick={onBackToPricing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#0D162C] border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0265DC] hover:text-[#0265DC] dark:hover:text-blue-400 transition-colors cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Main Pricing Plans</span>
          </button>

          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Active Currency:{' '}
            <span className="font-bold text-slate-900 dark:text-white">
              {currencyConfig.flag} {currencyConfig.code} ({currencyConfig.symbol})
            </span>
          </div>
        </div>

        {/* Hero Banner */}
        <div className="rounded-3xl bg-[#0B132B] text-white p-6 sm:p-10 lg:p-12 border border-slate-800 shadow-2xl mb-12 relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'radial-gradient(circle at 15% 20%, rgba(2, 101, 220, 0.35), transparent 50%), radial-gradient(circle at 85% 80%, rgba(163, 230, 53, 0.14), transparent 45%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A3E635]">
                Plan 5 • Outsourcing Rate Card &amp; Service Catalog
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12]">
                Managed HR, Payroll, Shift &amp; Workforce Outsourcing Pricing
              </h1>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-3xl">
                Best for businesses looking for outsourcing their administration, monitoring, and coordination of employee attendance, working hours, shifts and staff schedules, payroll, HR, and other business tools — backed by contractual SLAs.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onRequestQuote('Full Managed HR & Payroll Outsourcing')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#A3E635] hover:bg-[#BEF264] text-slate-950 font-bold text-sm transition-colors cursor-pointer shadow-lg"
                >
                  <span>Request Outsourcing Proposal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenDemo}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <span>Explore Demo</span>
                </button>
              </div>
            </div>

            {/* Enterprise Support Guarantee Card */}
            <div className="lg:col-span-4 rounded-2xl bg-white/[0.06] border border-white/15 p-5 sm:p-6 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#A3E635]">
                Enterprise Support Included
              </div>
              <ul className="space-y-2.5 text-sm text-slate-200">
                {[
                  'Custom onboarding & training',
                  'SLA-backed support',
                  'Custom integrations available',
                  'Volume & multi-site discounts',
                  'Dedicated account manager',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#A3E635] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 border-t border-white/15 flex items-center gap-2 text-xs text-slate-300">
                <Headphones className="w-4 h-4 text-[#A3E635] shrink-0" />
                <span>24/7 Dedicated Support Engineer &amp; 99.99% Uptime SLA</span>
              </div>
            </div>
          </div>
        </div>

        {/* Team Size / Volume Tier Filter */}
        <div className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0D162C] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-[#0265DC] dark:text-blue-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Select Organization Size for Volume &amp; Multi-Site Rates
              </div>
              <div className="text-xs text-emerald-600 dark:text-[#A3E635] font-semibold">
                {volumeLabel}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {([
              { id: '10-50', label: '10 – 50 Staff' },
              { id: '51-250', label: '51 – 250 Staff (-10%)' },
              { id: '251+', label: '251+ / Multi-Site (-20%)' },
            ] as const).map((band) => {
              const active = selectedHeadcountBand === band.id;
              return (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => setSelectedHeadcountBand(band.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0265DC] text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {band.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Outsourcing Pricing List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {OUTSOURCING_PACKAGES.map((pkg) => {
            const isCustom = pkg.startingMonthlyUSD <= 0;
            const adjustedUSD =
              pkg.id === 'out-recruitment'
                ? pkg.startingMonthlyUSD
                : pkg.startingMonthlyUSD * volumeDiscountFactor;

            return (
              <div
                key={pkg.id}
                id={`outsourcing-pkg-${pkg.id}`}
                className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all ${
                  pkg.isFeatured
                    ? 'bg-white dark:bg-[#111C38] border-2 border-[#0265DC] shadow-xl ring-4 ring-blue-500/10'
                    : 'bg-white dark:bg-[#0D162C] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 text-[#0265DC] dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60">
                      {pkg.category}
                    </span>
                    {pkg.isFeatured && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#A3E635] text-slate-950">
                        Turnkey Bundle
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white leading-snug">
                    {pkg.name}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pkg.summary}
                  </p>

                  {/* Pricing Callout */}
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {isCustom ? 'Enterprise Retainer' : 'Starting From'}
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-3xl font-extrabold font-display text-slate-900 dark:text-white">
                        {isCustom ? 'Custom Quote' : currencyConfig.format(adjustedUSD)}
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {pkg.unitLabel}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Ideal for: <strong className="text-slate-700 dark:text-slate-200">{pkg.recommendedFor}</strong>
                    </div>
                  </div>

                  {/* Deliverables */}
                  <ul className="mt-5 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    {pkg.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2.5">
                        <span className="mt-0.5 rounded-full p-0.5 bg-lime-100 dark:bg-lime-950 text-[#65A30D] dark:text-[#A3E635] shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Package CTA */}
                <div className="mt-7 pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <button
                    type="button"
                    onClick={() => onRequestQuote(pkg.name)}
                    className={`w-full py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      pkg.isFeatured
                        ? 'bg-[#A3E635] hover:bg-[#84CC16] text-slate-950 shadow-md'
                        : 'bg-[#0265DC] hover:bg-[#004DB3] text-white'
                    }`}
                  >
                    <span>Select &amp; Request Rate Sheet</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenDemo}
                    className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Explore Outsourcing Demo
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Direct Specialist Bar */}
        <div className="mt-12 rounded-2xl bg-white dark:bg-[#0D162C] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0265DC] dark:text-blue-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Multi-Entity &amp; Statutory Compliance Guarantee</span>
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Need a bespoke outsourcing agreement across multiple Nigerian states or countries?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Speak directly with our outsourcing desk on <strong>+234 915 848 2622</strong> or request a tailored volume proposal.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="tel:+2349158482622"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Phone className="w-4 h-4 text-[#0265DC] dark:text-[#A3E635]" />
              <span>Call Outsourcing Desk</span>
            </a>
            <button
              type="button"
              onClick={onBackToPricing}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0265DC] hover:bg-[#004DB3] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Compare All 6 Plans</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
