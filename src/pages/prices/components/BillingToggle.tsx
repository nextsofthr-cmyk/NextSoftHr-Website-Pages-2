import React from 'react';
import { BillingCycle, CurrencyCode } from '../types';
import { CURRENCIES } from '../data/pricingData';
import { BILLING_CYCLES, getBillingCycleConfig } from '../data/billingCycles';
import { Sparkles, Calendar } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface BillingToggleProps {
  billingCycle: BillingCycle;
  onChangeBillingCycle: (cycle: BillingCycle) => void;
  selectedCurrency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
}

export const BillingToggle: React.FC<BillingToggleProps> = ({
  billingCycle,
  onChangeBillingCycle,
  selectedCurrency,
  onChangeCurrency,
}) => {
  const { t } = useLanguage();
  const activeCycle = getBillingCycleConfig(billingCycle);

  const popularCurrencies: CurrencyCode[] = ['NGN', 'USD', 'GBP', 'KES', 'ZAR', 'GHS', 'EUR'];
  const pillsToDisplay: CurrencyCode[] = popularCurrencies.includes(selectedCurrency)
    ? popularCurrencies
    : [...popularCurrencies, selectedCurrency];

  return (
    <div
      id="billing-toggle-container"
      className="flex flex-col items-center justify-center pt-2 pb-6 px-4 space-y-3"
    >
      {/* Multi-Term Subscription Duration Selector */}
      <div className="w-full max-w-5xl bg-slate-100/90 dark:bg-[#111C38] p-2 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-inner">
        <div className="flex items-center justify-between px-2 pb-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#0265DC] dark:text-blue-400" />
            <span>Select Subscription Payment Term &amp; Multi-Month Discount</span>
          </span>
          <span className="text-[#0265DC] dark:text-[#A3E635] font-mono hidden sm:inline">
            Active: {activeCycle.label} ({activeCycle.months} mo{activeCycle.months > 1 ? 's' : ''}{' '}
            {activeCycle.discountPercent > 0 ? `• Save ${activeCycle.discountPercent}%` : '• Standard Rate'})
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Subscription billing duration options"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 bg-white dark:bg-[#0B132B] rounded-xl p-1.5 shadow-sm border border-slate-200/60 dark:border-slate-700"
        >
          {BILLING_CYCLES.map((cycle) => {
            const isSelected = billingCycle === cycle.id;
            return (
              <button
                key={cycle.id}
                id={`billing-cycle-${cycle.id}-btn`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onChangeBillingCycle(cycle.id)}
                className={`relative px-2.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  isSelected
                    ? cycle.discountPercent >= 20
                      ? 'text-slate-950 bg-[#A3E635] shadow-md ring-1 ring-lime-500 font-bold'
                      : 'text-white bg-[#0265DC] shadow-md ring-1 ring-blue-500 font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/80'
                }`}
              >
                {cycle.isPopular && (
                  <span className="absolute -top-2 right-1.5 text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-slate-900 text-[#A3E635] uppercase tracking-wider shadow-xs">
                    Popular
                  </span>
                )}
                {cycle.isBestValue && (
                  <span className="absolute -top-2 right-1.5 text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-emerald-600 text-white uppercase tracking-wider shadow-xs">
                    Max Off
                  </span>
                )}

                <span className="leading-tight text-center whitespace-nowrap">
                  {cycle.label}
                </span>

                <div className="flex items-center gap-1">
                  <span
                    className={`text-[10px] font-mono ${
                      isSelected
                        ? cycle.discountPercent >= 20
                          ? 'text-slate-800'
                          : 'text-blue-100'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {cycle.shortLabel}
                  </span>
                  {cycle.discountPercent > 0 && (
                    <span
                      className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ${
                        isSelected
                          ? cycle.discountPercent >= 20
                            ? 'bg-slate-900 text-[#A3E635]'
                            : 'bg-white text-[#0265DC]'
                          : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-[#A3E635]'
                      }`}
                    >
                      -{cycle.discountPercent}%
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Currency Switcher Row */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium bg-slate-100/80 dark:bg-[#111C38] px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
        <span className="hidden sm:inline">{t.billing.currency}:</span>
        {pillsToDisplay.map((curr) => (
          <button
            key={curr}
            id={`currency-pill-${curr.toLowerCase()}`}
            type="button"
            onClick={() => onChangeCurrency(curr)}
            className={`px-2 py-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
              selectedCurrency === curr
                ? 'bg-[#0265DC] text-white font-bold shadow-xs'
                : 'bg-white dark:bg-[#0B132B] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-transparent dark:border-slate-700'
            }`}
          >
            <span>{curr}</span>
            <span className="text-[10px] opacity-75 font-mono">
              {CURRENCIES[curr]?.symbol}
            </span>
          </button>
        ))}

        {/* Quick Select for all 160+ world currencies */}
        <div className="relative inline-flex items-center">
          <select
            aria-label="Select from all 160+ world currencies"
            value={selectedCurrency}
            onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
            className="text-xs bg-white dark:bg-[#0B132B] text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#0265DC] cursor-pointer max-w-[140px] sm:max-w-[200px] truncate"
          >
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => {
              const conf = CURRENCIES[c];
              if (!conf) return null;
              return (
                <option key={c} value={c}>
                  {conf.flag || '🌍'} {c} ({conf.symbol}) - {conf.name}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 text-center">
        <Sparkles className="w-3.5 h-3.5 text-[#0265DC] dark:text-blue-400 shrink-0" />
        <span>
          {activeCycle.description}. {t.billing.switchNote}
        </span>
      </p>
    </div>
  );
};
