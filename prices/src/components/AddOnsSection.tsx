import React, { useState } from 'react';
import {
  Plus,
  Check,
  Sparkles,
  Layers,
  ArrowRight,
  Package,
  ShieldCheck,
  SlidersHorizontal,
  Info,
  Building2,
  Gauge,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  ADD_ONS,
  ADD_ON_BUNDLES,
  ALL_ADDON_CATALOG,
  ADD_ON_USAGE_RATES,
  USAGE_GOVERNANCE_RULES,
  PRICING_CATEGORY_MODELS,
  CURRENCIES,
  getCoveringBundleForModule,
  getBundleStandaloneSavingsUSD,
} from '../data/pricingData';
import { getBillingCycleConfig, getEffectiveMonthlyPrice } from '../data/billingCycles';
import { AddOnCategory, BillingCycle, CurrencyCode, AddOnItem } from '../types';

interface AddOnsSectionProps {
  billingCycle: BillingCycle;
  selectedCurrency: CurrencyCode;
  selectedAddOnIds?: string[];
  onToggleAddOn?: (id: string) => void;
  onOpenBundleCheckout: (selectedAddOns: AddOnItem[], totalCost: number) => void;
}

type FilterTab = 'all' | Exclude<AddOnCategory, 'bundles'>;

const CATEGORY_TABS: { id: FilterTab; label: string; count: number }[] = [
  { id: 'all', label: 'All Modules', count: ADD_ONS.length },
  {
    id: 'support-integrations',
    label: 'A. Support & Integrations',
    count: ADD_ONS.filter((a) => a.category === 'support-integrations').length,
  },
  {
    id: 'communication-meetings',
    label: 'B. Comms & Meetings',
    count: ADD_ONS.filter((a) => a.category === 'communication-meetings').length,
  },
  {
    id: 'business-hr',
    label: 'C. Business & HR',
    count: ADD_ONS.filter((a) => a.category === 'business-hr').length,
  },
  {
    id: 'storage-branches',
    label: 'D. Storage & Branches',
    count: ADD_ONS.filter((a) => a.category === 'storage-branches').length,
  },
];

const MODULES_PER_PAGE = 6;

export const AddOnsSection: React.FC<AddOnsSectionProps> = ({
  billingCycle,
  selectedCurrency,
  selectedAddOnIds: propSelectedIds,
  onToggleAddOn: propToggleAddOn,
  onOpenBundleCheckout,
}) => {
  const [localSelectedIds, setLocalSelectedIds] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<FilterTab>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [extraLoaded, setExtraLoaded] = useState<number>(0);
  const [showPricingModelDetails, setShowPricingModelDetails] = useState<boolean>(true);

  const selectedIds = propSelectedIds !== undefined ? propSelectedIds : localSelectedIds;
  const currencyConfig = CURRENCIES[selectedCurrency] || CURRENCIES['NGN'];
  const cycleConfig = getBillingCycleConfig(billingCycle);

  const toggleAddOn = (id: string) => {
    if (propToggleAddOn) {
      propToggleAddOn(id);
    } else {
      setLocalSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    }
  };

  const handleClearAll = () => {
    if (propToggleAddOn && propSelectedIds) {
      propSelectedIds.forEach((id) => propToggleAddOn(id));
    } else {
      setLocalSelectedIds([]);
    }
  };

  // Selected items across both individual modules & bundles
  const selectedItems = ALL_ADDON_CATALOG.filter((a) => selectedIds.includes(a.id));
  const totalMonthlyUSD = selectedItems.reduce((acc, cur) => {
    return acc + getEffectiveMonthlyPrice(cur.monthlyPrice, billingCycle, cur.yearlyPrice);
  }, 0);

  const filteredModules =
    activeCategory === 'all'
      ? ADD_ONS
      : ADD_ONS.filter((item) => item.category === activeCategory);

  const totalPages = Math.max(1, Math.ceil(filteredModules.length / MODULES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * MODULES_PER_PAGE;
  const endIndex = Math.min(filteredModules.length, startIndex + MODULES_PER_PAGE + extraLoaded);
  const visibleModules = filteredModules.slice(startIndex, endIndex);
  const remainingCount = Math.max(0, filteredModules.length - endIndex);
  const nextBatchSize = Math.min(MODULES_PER_PAGE, remainingCount);

  const scrollToModulesHeader = () => {
    const el = document.getElementById('individual-modules-header');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCategory = (tabId: FilterTab) => {
    setActiveCategory(tabId);
    setCurrentPage(1);
    setExtraLoaded(0);
  };

  const handleGoToPage = (pageNum: number) => {
    const clamped = Math.max(1, Math.min(totalPages, pageNum));
    setCurrentPage(clamped);
    setExtraLoaded(0);
    scrollToModulesHeader();
  };

  const handleLoadMore = () => {
    setExtraLoaded((prev) => prev + MODULES_PER_PAGE);
  };

  const handleShowAllInCategory = () => {
    setCurrentPage(1);
    setExtraLoaded(filteredModules.length);
  };

  const handleCollapseToPaged = () => {
    setCurrentPage(1);
    setExtraLoaded(0);
    scrollToModulesHeader();
  };

  const formatAnnualPrice = (addon: AddOnItem) => {
    const annualPerMonth = getEffectiveMonthlyPrice(addon.monthlyPrice, 'yearly', addon.yearlyPrice);
    return currencyConfig.format(annualPerMonth * 12);
  };

  return (
    <section
      id="addons"
      className="py-20 bg-white dark:bg-[#0B132B] border-t border-slate-100 dark:border-slate-800 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#0265DC] dark:text-blue-300 text-xs font-bold mb-3 border border-blue-200/50 dark:border-blue-800/60">
            <Layers className="w-3.5 h-3.5" />
            <span>Modular Add-Ons, Integrations &amp; Discounted Packs</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0B132B] dark:text-white tracking-tight">
            Extend Your NextSofthr Platform
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300 text-base sm:text-lg">
            Add specialized HR, accounting, communications, storage, and multi-branch modules at
            transparent pricing. Annual billing includes a{' '}
            <span className="font-bold text-emerald-600 dark:text-[#A3E635]">20% discount</span>, and
            organization rates cover 1 organization + 1 primary branch.
          </p>
        </div>

        {/* Dynamic Add-Ons Live Selection Bar */}
        {selectedItems.length > 0 && (
          <div className="mb-10 p-4 bg-slate-900 dark:bg-[#111C38] border border-transparent dark:border-slate-700 text-white rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#A3E635] text-slate-950 flex items-center justify-center font-bold text-sm">
                {selectedItems.length}
              </span>
              <div>
                <div className="text-sm font-bold">
                  {selectedItems.length} Add-On{selectedItems.length > 1 ? 's' : ''} / Bundle
                  {selectedItems.length > 1 ? 's' : ''} Selected
                </div>
                <div className="text-xs text-slate-300">
                  Monthly equivalent:{' '}
                  <span className="text-[#A3E635] font-bold font-mono">
                    {currencyConfig.format(totalMonthlyUSD)}
                  </span>
                  /mo{' '}
                  <span className="text-slate-400">
                    ({currencyConfig.format(totalMonthlyUSD * cycleConfig.months)} for{' '}
                    {cycleConfig.label}
                    {cycleConfig.discountPercent > 0 ? ` • -${cycleConfig.discountPercent}%` : ''})
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearAll}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Clear all
              </button>
              <button
                type="button"
                id="addons-checkout-btn"
                onClick={() => onOpenBundleCheckout(selectedItems, totalMonthlyUSD)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-[#A3E635] hover:bg-[#84CC16] flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>Subscribe &amp; Checkout with Add-ons</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 1. Recommended Optional Add-On Bundles */}
        <div className="mb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-[#A3E635]">
                <Package className="w-4 h-4" />
                <span>Recommended Add-On Bundles (Optional)</span>
              </div>
              <h3 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                Save More with Curated Feature Packs
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Bundles are completely optional — purchase individually anytime. Modules inside an
                active bundle are automatically waived (₦0) so you are never charged twice.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold text-emerald-800 dark:text-emerald-300 shrink-0">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Zero Double-Charging Guarantee</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ADD_ON_BUNDLES.map((bundle) => {
              const isSelected = selectedIds.includes(bundle.id);
              const isPopular = bundle.bundleTierLabel === 'Popular Choice';
              const effectiveMonthlyUSD = getEffectiveMonthlyPrice(
                bundle.monthlyPrice,
                billingCycle,
                bundle.yearlyPrice
              );
              const standaloneSavingsUSD = getBundleStandaloneSavingsUSD(bundle);

              return (
                <div
                  key={bundle.id}
                  id={`bundle-card-${bundle.id}`}
                  className={`p-6 rounded-2xl border transition-all duration-200 flex flex-col justify-between relative ${
                    isSelected
                      ? 'bg-blue-50/50 dark:bg-blue-950/40 border-[#0265DC] dark:border-blue-500 shadow-lg ring-2 ring-blue-500/20'
                      : isPopular
                      ? 'bg-gradient-to-b from-lime-50/60 to-white dark:from-lime-950/20 dark:to-[#111C38] border-lime-400/80 dark:border-lime-600/50 shadow-sm hover:shadow-md'
                      : 'bg-[#F8FAFC] dark:bg-[#111C38] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          isPopular
                            ? 'bg-[#A3E635] text-slate-950'
                            : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {bundle.bundleTierLabel}
                      </span>

                      {standaloneSavingsUSD > 0 && (
                        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                          Save {currencyConfig.format(standaloneSavingsUSD)}/mo
                        </span>
                      )}
                    </div>

                    <h4 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                      {bundle.name}
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {bundle.description}
                    </p>

                    {bundle.includedItemsList && (
                      <ul className="mt-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                        {bundle.includedItemsList.map((itemText) => (
                          <li key={itemText} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-[#A3E635] shrink-0 mt-0.5" />
                            <span>{itemText}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-baseline justify-between gap-2 mb-3">
                      <div>
                        <span className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                          {currencyConfig.format(effectiveMonthlyUSD)}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                          / mo
                        </span>
                      </div>
                      <div className="text-right text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                        Annual: <strong className="text-slate-700 dark:text-slate-200">{formatAnnualPrice(bundle)}</strong>/yr
                      </div>
                    </div>

                    <button
                      type="button"
                      id={`toggle-addon-${bundle.id}`}
                      onClick={() => toggleAddOn(bundle.id)}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#0265DC] text-white shadow-sm'
                          : isPopular
                          ? 'bg-[#A3E635] hover:bg-[#84CC16] text-slate-950 shadow-xs'
                          : 'bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-4 h-4 stroke-[3]" />
                          <span>Bundle Active in Cart</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          <span>Add {bundle.name}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Individual Add-On Modules with Category Tabs, Pagination & Load More */}
        <div id="individual-modules-header" className="mb-14 scroll-mt-24">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                Individual Modules &amp; Integrations
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Standard Support, Google Meet, and Telegram Bot Alerts are automatically{' '}
                <strong className="text-emerald-700 dark:text-[#A3E635]">included</strong> at no
                extra fee.
              </p>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_TABS.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectCategory(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#0265DC] text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-[#111C38] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {tab.label}{' '}
                    <span
                      className={`ml-1 font-mono text-[10px] ${
                        isActive ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleModules.map((addon) => {
              const isSelected = selectedIds.includes(addon.id);
              const coveringBundle = getCoveringBundleForModule(selectedIds, addon.id);
              const isPaid = addon.pricingStatus === 'paid';
              const isIncludedFree = addon.pricingStatus === 'included';
              const isUsageOnly = addon.pricingStatus === 'usage-based';

              const priceUSD = isPaid
                ? getEffectiveMonthlyPrice(addon.monthlyPrice, billingCycle, addon.yearlyPrice)
                : 0;

              return (
                <div
                  key={addon.id}
                  id={`addon-card-${addon.id}`}
                  className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                    coveringBundle
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-400/70 dark:border-emerald-700/60'
                      : isSelected
                      ? 'bg-blue-50/40 dark:bg-blue-950/30 border-[#0265DC] dark:border-blue-500 shadow-md ring-2 ring-blue-500/20'
                      : 'bg-[#F8FAFC] dark:bg-[#111C38] border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-[#162447] hover:shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {addon.categoryLabel}
                      </span>

                      {isPaid && !coveringBundle && (
                        <button
                          type="button"
                          id={`toggle-addon-${addon.id}`}
                          onClick={() => toggleAddOn(addon.id)}
                          className={`p-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                            isSelected
                              ? 'bg-[#0265DC] text-white'
                              : 'bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-[#A3E635] hover:text-slate-950'
                          }`}
                          title={isSelected ? 'Remove Add-On' : 'Add to Plan'}
                        >
                          {isSelected ? (
                            <Check className="w-4 h-4 stroke-[3]" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>

                    <h4 className="font-display text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {addon.name}
                    </h4>

                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {addon.description}
                    </p>

                    {(addon.usageAllowanceNote || addon.conditionNote) && (
                      <div className="mt-3 p-2 rounded-lg bg-white/80 dark:bg-[#0B132B]/70 border border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
                        <Info className="w-3.5 h-3.5 text-[#0265DC] dark:text-blue-400 shrink-0 mt-0.5" />
                        <span>{addon.usageAllowanceNote || addon.conditionNote}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between gap-2">
                    {isIncludedFree ? (
                      <>
                        <div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-extrabold">
                            <Check className="w-3.5 h-3.5" />
                            <span>Included</span>
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                          {addon.unitText}
                        </span>
                      </>
                    ) : isUsageOnly ? (
                      <>
                        <div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 text-xs font-extrabold">
                            Usage-Based
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-600 dark:text-slate-300 font-mono font-semibold">
                          {addon.unitText}
                        </span>
                      </>
                    ) : coveringBundle ? (
                      <>
                        <div>
                          <span className="font-display text-base font-extrabold text-emerald-700 dark:text-emerald-300">
                            {currencyConfig.format(0)}
                          </span>
                          <span className="text-[11px] text-slate-400 line-through ml-1.5">
                            {currencyConfig.format(priceUSD)}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 truncate max-w-[175px]">
                          ✓ In {coveringBundle.name}
                        </span>
                      </>
                    ) : (
                      <>
                        <div>
                          <div className="flex items-baseline flex-wrap gap-x-1">
                            <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                              {currencyConfig.format(priceUSD)}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              / {addon.unitText.replace(/\s*\/\s*mo$/i, ' / mo')}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                            Annual (20% off): {formatAnnualPrice(addon)}/yr
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleAddOn(addon.id)}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
                            isSelected
                              ? 'text-[#0265DC] dark:text-blue-300 font-bold bg-blue-100/70 dark:bg-blue-950/80'
                              : 'text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {isSelected ? '✓ In Cart' : '+ Add to Cart'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Load More & Numbered Pagination Bar */}
          {filteredModules.length > MODULES_PER_PAGE && (
            <div
              id="addons-pagination-bar"
              className="mt-8 p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#111C38] border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4"
            >
              {/* Count Indicator + Quick Load More */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Showing{' '}
                  <strong className="font-mono text-slate-900 dark:text-white">
                    {startIndex + 1}–{endIndex}
                  </strong>{' '}
                  of{' '}
                  <strong className="font-mono text-slate-900 dark:text-white">
                    {filteredModules.length}
                  </strong>{' '}
                  modules
                </span>

                {remainingCount > 0 && (
                  <button
                    type="button"
                    id="addons-load-more-btn"
                    onClick={handleLoadMore}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#A3E635] hover:bg-[#84CC16] text-slate-950 shadow-xs inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Load More Cards (+{nextBatchSize})</span>
                  </button>
                )}

                {remainingCount > 0 ? (
                  <button
                    type="button"
                    id="addons-show-all-btn"
                    onClick={handleShowAllInCategory}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-[#0265DC] dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/70 transition-colors cursor-pointer"
                  >
                    View All ({filteredModules.length})
                  </button>
                ) : (
                  extraLoaded > 0 && (
                    <button
                      type="button"
                      id="addons-collapse-pages-btn"
                      onClick={handleCollapseToPaged}
                      className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0B132B] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                    >
                      Collapse to {MODULES_PER_PAGE} / page
                    </button>
                  )
                )}
              </div>

              {/* Numbered Page Navigation */}
              {totalPages > 1 && (
                <nav
                  aria-label="Add-on modules pages"
                  className="flex items-center gap-1.5 flex-wrap justify-center"
                >
                  <button
                    type="button"
                    id="addons-page-prev-btn"
                    onClick={() => handleGoToPage(safePage - 1)}
                    disabled={safePage <= 1 && extraLoaded === 0}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B132B] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                    title="Previous list of cards"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Prev</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
                    const isCurrent = pageNum === safePage && extraLoaded === 0;
                    const pageStart = (pageNum - 1) * MODULES_PER_PAGE + 1;
                    const pageEnd = Math.min(
                      filteredModules.length,
                      pageNum * MODULES_PER_PAGE
                    );
                    const isWithinExpandedRange =
                      extraLoaded > 0 &&
                      pageStart >= startIndex + 1 &&
                      pageStart <= endIndex;

                    return (
                      <button
                        key={pageNum}
                        type="button"
                        id={`addons-page-${pageNum}-btn`}
                        onClick={() => handleGoToPage(pageNum)}
                        aria-current={isCurrent ? 'page' : undefined}
                        title={`Cards ${pageStart}–${pageEnd}`}
                        className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-[#0265DC] text-white shadow-sm ring-2 ring-blue-500/25'
                            : isWithinExpandedRange
                            ? 'bg-blue-100 dark:bg-blue-950/70 text-[#0265DC] dark:text-blue-300 border border-blue-300 dark:border-blue-800'
                            : 'bg-white dark:bg-[#0B132B] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    id="addons-page-next-btn"
                    onClick={() =>
                      handleGoToPage(
                        extraLoaded > 0
                          ? Math.min(totalPages, Math.ceil(endIndex / MODULES_PER_PAGE) + 1)
                          : safePage + 1
                      )
                    }
                    disabled={safePage >= totalPages || remainingCount === 0}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B132B] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                    title="Next list of cards"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </nav>
              )}
            </div>
          )}
        </div>

        {/* 3. Usage-Based Rates, Usage Governance Rules & Category Pricing Models */}
        <div className="rounded-3xl bg-[#F8FAFC] dark:bg-[#111C38] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowPricingModelDetails((prev) => !prev)}
            className="w-full p-5 sm:p-6 flex items-center justify-between text-left hover:bg-slate-100/60 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950 text-[#0265DC] dark:text-blue-300 flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  Usage-Based Pricing, Branch/Subsidiary Rules &amp; Hybrid Model Guide
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Transparent consumption rates (₦12/SMS, WhatsApp margin, API &amp; ATS overages),
                  usage alerts, and billing categories.
                </p>
              </div>
            </div>
            <span className="p-2 rounded-lg bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
              {showPricingModelDetails ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </span>
          </button>

          {showPricingModelDetails && (
            <div className="p-5 sm:p-6 pt-0 space-y-8 border-t border-slate-200/80 dark:border-slate-800">
              {/* Grid: Usage Rate Table + 6 Usage Rules */}
              <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Usage-Based Rate Card */}
                <div className="lg:col-span-7 bg-white dark:bg-[#0B132B] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                      <Gauge className="w-4 h-4 text-[#A3E635]" />
                      <span>Usage-Based Allowances &amp; Consumption Rates</span>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {ADD_ON_USAGE_RATES.map((row) => (
                      <div
                        key={row.service}
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {row.service}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {row.details}
                          </div>
                        </div>
                        <div className="font-mono font-bold text-[#0265DC] dark:text-[#A3E635] shrink-0 sm:text-right">
                          {row.pricing}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6 Usage Governance Rules + Branch/Subsidiary Rules */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="p-5 rounded-2xl bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-white">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-[#A3E635]" />
                      <span>Customer Spend Protection &amp; Metering Rules</span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                      {USAGE_GOVERNANCE_RULES.map((rule, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-950 text-[#0265DC] dark:text-blue-300 font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#A3E635]">
                      <Building2 className="w-4 h-4" />
                      <span>Branch, Subsidiary &amp; Storage Policy</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      <li>• 1st primary branch is included free in every main subscription.</li>
                      <li>• Each additional 3-branch pack costs ₦10,000/month (₦96,000/yr).</li>
                      <li>• Each additional subsidiary entity costs ₦20,000/month (₦192,000/yr) with isolated HR, payroll, permissions &amp; reports.</li>
                      <li>• Storage automatically expands with each ₦15,000/month 100 GB block.</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Pricing by Category Breakdown */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-[#0265DC] dark:text-[#A3E635]" />
                  <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-white">
                    Pricing Architecture by Billing Category
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {PRICING_CATEGORY_MODELS.map((guide) => (
                    <div
                      key={guide.category}
                      className="p-4 rounded-xl bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-800 text-xs space-y-1.5"
                    >
                      <div className="font-bold text-slate-900 dark:text-white text-sm">
                        {guide.category}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {guide.description}
                      </p>
                      <div className="pt-1 text-[11px] font-medium text-[#0265DC] dark:text-blue-300">
                        {guide.examples}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
