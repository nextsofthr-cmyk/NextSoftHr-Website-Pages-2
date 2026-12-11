import React, { useState } from 'react';
import { 
  Check, 
  ArrowRight,
  Coins,
  CreditCard,
  Globe,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { PricingPlan, CandidatePlanType } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { CandidateSubscriptionCard } from './CandidateSubscriptionCard';

interface PricingPackagesProps {
  plans: PricingPlan[];
  onSelectPlan: (plan: PricingPlan) => void;
  onOpenPaymentGateways?: (persona?: 'employer' | 'recruiter' | 'headhunter' | 'candidate', planId?: string) => void;
  onSelectCandidatePlan?: (planType: CandidatePlanType, planName: string, price: string) => void;
  onToast?: (msg: string) => void;
  currentCandidatePlan?: CandidatePlanType;
}

export const PricingPackages: React.FC<PricingPackagesProps> = ({
  plans,
  onSelectPlan,
  onOpenPaymentGateways,
  onSelectCandidatePlan,
  onToast,
  currentCandidatePlan = 'basic_free'
}) => {
  const [personaTab, setPersonaTab] = useState<'employer' | 'candidate'>('employer');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'posting' | 'software' | 'enterprise'>('posting');
  const [postingSlide, setPostingSlide] = useState(0);
  const { currentCurrency, currencyConfig, convertAndFormatPrice } = useCurrency();

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash;
      if (hash === '#candidate-pricing' || hash === '#candidate') {
        setPersonaTab('candidate');
      } else if (hash === '#job-posting' || hash === '#posting') {
        setPersonaTab('employer');
        setSelectedCategory('posting');
      }
    }
  }, []);

  const postingPlans = plans.filter((p) => p.category === 'posting');
  const softwarePlans = plans.filter((p) => p.category === 'software');
  const enterprisePlans = plans.filter((p) => p.category === 'enterprise');

  const filteredPlans = plans.filter((p) => {
    if (selectedCategory === 'all') return true;
    return p.category === selectedCategory;
  });

  const postingSlides: PricingPlan[][] = [
    postingPlans.slice(0, 3),
    postingPlans.slice(3, 6)
  ].filter((s) => s.length > 0);

  const totalPostingSlides = Math.max(postingSlides.length, 1);
  const safePostingSlide = Math.min(postingSlide, totalPostingSlides - 1);

  const handlePrevPostingSlide = () => {
    setPostingSlide((prev) => (prev <= 0 ? totalPostingSlides - 1 : prev - 1));
  };

  const handleNextPostingSlide = () => {
    setPostingSlide((prev) => (prev >= totalPostingSlides - 1 ? 0 : prev + 1));
  };

  return (
    <section id="pricing" className="py-20 bg-white dark:bg-[#0B1120] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-lime-400">
              Commercial Options & Plans
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-[#0F172A] text-blue-700 dark:text-lime-300 border border-blue-200 dark:border-slate-800">
              <Coins className="w-3 h-3 text-blue-500 dark:text-lime-400" />
              <span>{currencyConfig.flag} Billed in {currencyConfig.code} ({currencyConfig.symbol})</span>
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#142B4A] dark:text-white tracking-tight">
            Flexible Recruitment Packages & Technology
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            Choose between self-service job postings, integrated ATS recruitment software, or dedicated executive headhunting and RPO partnerships.
          </p>

          {/* Persona Switcher: Employer vs Candidate */}
          <div className="pt-2 flex items-center justify-center">
            <div className="inline-flex p-1.5 bg-slate-100 dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <button
                onClick={() => setPersonaTab('employer')}
                className={`px-5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                  personaTab === 'employer'
                    ? 'bg-[#2563EB] text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>🏢 Employer & Recruiter Packages</span>
              </button>
              <button
                onClick={() => setPersonaTab('candidate')}
                className={`px-5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                  personaTab === 'candidate'
                    ? 'bg-[#2563EB] text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>👤 Job Seeker & Candidate Plans</span>
                <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded-full">
                  NEW
                </span>
              </button>
            </div>
          </div>

          {personaTab === 'employer' && (
            <>
              {/* Filter Pills */}
              <div className="pt-2 flex items-center justify-center">
                <div className="inline-flex p-1 bg-slate-100 dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 transition-colors duration-300">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      selectedCategory === 'all'
                        ? 'bg-white dark:bg-[#1E293B] text-[#142B4A] dark:text-white shadow-xs font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    All Options
                  </button>
                  <button
                    onClick={() => setSelectedCategory('posting')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      selectedCategory === 'posting'
                        ? 'bg-white dark:bg-[#1E293B] text-[#142B4A] dark:text-white shadow-xs font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Job Posting
                  </button>
                  <button
                    onClick={() => setSelectedCategory('software')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      selectedCategory === 'software'
                        ? 'bg-white dark:bg-[#1E293B] text-[#142B4A] dark:text-white shadow-xs font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Recruitment ATS
                  </button>
                  <button
                    onClick={() => setSelectedCategory('enterprise')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      selectedCategory === 'enterprise'
                        ? 'bg-white dark:bg-[#1E293B] text-[#142B4A] dark:text-white shadow-xs font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    RPO & Headhunting
                  </button>
                </div>
              </div>

              {/* Regional Payment Gateways Callout Banner */}
              {onOpenPaymentGateways && (
                <div className="pt-2">
                  <div 
                    onClick={() => onOpenPaymentGateways('employer')}
                    className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-emerald-50 dark:from-slate-900 dark:via-blue-950/40 dark:to-slate-900 border border-blue-200 dark:border-blue-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:border-blue-400 dark:hover:border-blue-600 transition-all group shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            Multi-Gateway Regional Checkout Enabled
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            20+ Gateways
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">
                          West Africa (Paystack, Flutterwave, Monnify) · East Africa (M-Pesa, Peach, DPO) · South Africa (Ozow, Yoco, Pesapal) · Francophone (FedaPay, CinetPay) · Global (Stripe, PayPal, Razorpay)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform shrink-0 self-start sm:self-auto">
                      <span>Pay by Region</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Content Area Based on Persona */}
        {personaTab === 'candidate' ? (
          <div id="candidate-pricing" className="mt-4 space-y-4">
            {onOpenPaymentGateways && (
              <div 
                onClick={() => onOpenPaymentGateways('candidate', 'cand-plus')}
                className="p-4 rounded-2xl bg-gradient-to-r from-lime-50/80 via-emerald-50 to-blue-50 dark:from-slate-900 dark:via-emerald-950/30 dark:to-slate-900 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:border-emerald-400 dark:hover:border-emerald-600 transition-all group shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        Pan-African & Global Payment Gateways for Candidates
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        Local Currency Checkout
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      Pay Free Starter (₦0), Career Plus (₦7,500 / month), Career Pro (₦15,000 / month), or Career Premium Annual (₦45,000 / Year) via Paystack, Flutterwave, M-Pesa, Ozow, FedaPay, or Cards with instant tier activation.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 group-hover:translate-x-1 transition-transform shrink-0 self-start sm:self-auto">
                  <span>Open Candidate Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            )}

            <CandidateSubscriptionCard
              isDashboardView={false}
              currentPlan={currentCandidatePlan}
              onSelectPlan={onSelectCandidatePlan}
              onOpenPaymentGateways={onOpenPaymentGateways}
              onToast={onToast}
            />
          </div>
        ) : (
          /* Employer Pricing Packages View */
          <div>
            {/* When viewing Job Posting (or All Options): Show 2 Sliders of 3 Boxes */}
            {(selectedCategory === 'posting' || selectedCategory === 'all') && (
              <div className="relative">
                <div className="overflow-hidden">
                  <div
                    className="flex transition-transform duration-500 ease-in-out"
                    style={{ transform: `translateX(-${safePostingSlide * 100}%)` }}
                  >
                    {postingSlides.map((slidePlans, sIdx) => (
                      <div
                        key={sIdx}
                        className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-0.5 py-1 items-stretch"
                      >
                        {slidePlans.map((plan) => (
                          <div
                            key={plan.id}
                            className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-7 flex flex-col justify-between hover:border-blue-300 dark:hover:border-lime-400/40 hover:shadow-xl dark:hover:shadow-black/60 transition-all duration-300 relative group"
                          >
                            <div>
                              {/* Title */}
                              <h3
                                className={`text-xl font-extrabold tracking-tight ${
                                  plan.titleColor === 'green'
                                    ? 'text-[#00c800] dark:text-lime-400'
                                    : plan.titleColor === 'blue'
                                    ? 'text-[#2563EB] dark:text-blue-400'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {plan.name}
                              </h3>

                              {/* Subtitle */}
                              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed min-h-[42px]">
                                {plan.description}
                              </p>

                              {/* Plan Tier in Bold Neon Green */}
                              <div className="text-xl sm:text-2xl font-black text-[#00c800] dark:text-lime-400 mt-4 tracking-tight">
                                {plan.planTier || 'Plan'}
                              </div>

                              {/* Price in Bold */}
                              <div className="text-2xl sm:text-3xl font-black text-[#142B4A] dark:text-white tracking-tight mt-1">
                                {plan.price}
                              </div>

                              {/* Quota Subtext */}
                              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 pb-3 border-b border-slate-100 dark:border-slate-800 leading-snug">
                                {plan.quotaNote || plan.period}
                              </p>

                              {/* Section Header */}
                              <div className="text-xs font-black tracking-wider text-slate-900 dark:text-slate-100 mt-4 mb-2.5 uppercase">
                                {plan.id === 'plan-custom' ? "KEY INCLUSIONS:" : "WHAT'S INCLUDED?"}
                              </div>

                              {/* Features List with Asterisk */}
                              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                                {plan.features.map((feat, idx) => (
                                  <li key={idx} className="flex items-start gap-1.5">
                                    <span className="text-slate-400 dark:text-slate-500 font-bold shrink-0">*</span>
                                    <span className={idx === 0 ? "font-bold text-slate-900 dark:text-white" : "leading-snug"}>
                                      {feat}
                                    </span>
                                  </li>
                                ))}
                              </ul>

                              {/* Enterprise Support Sub-section (for Custom Plan) */}
                              {plan.supportDetails && plan.supportDetails.length > 0 && (
                                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                                  <span className="text-xs font-black tracking-wider text-blue-700 dark:text-blue-400 mb-2 block">
                                    Enterprise Support
                                  </span>
                                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                                    {plan.supportDetails.map((item, idx) => (
                                      <li key={idx} className="flex items-start gap-1.5">
                                        <span className="text-slate-400 dark:text-slate-500 font-bold shrink-0">*</span>
                                        <span className="leading-snug">{item}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>

                            {/* Bottom Note & CTA Button */}
                            <div>
                              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
                                {plan.validityNote || 'Note: Validity of Job count is 30 Days.'}
                              </div>

                              <button
                                onClick={() => onSelectPlan(plan)}
                                className={`w-full py-3 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-4 shadow-sm ${
                                  plan.buttonColor === 'green'
                                    ? 'bg-[#00e600] hover:bg-[#00cc00] text-slate-950 font-black'
                                    : plan.buttonColor === 'blue'
                                    ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold'
                                    : plan.buttonColor === 'black'
                                    ? 'bg-[#0B1120] hover:bg-slate-800 text-white font-bold'
                                    : 'bg-[#0B2038] hover:bg-[#142B4A] text-white font-bold'
                                }`}
                              >
                                <span>{plan.ctaText}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Slider Pagination in Between Arrow Buttons */}
                <div className="mt-8 flex items-center justify-center gap-4 pt-2">
                  {/* Previous Arrow Button */}
                  <button
                    type="button"
                    onClick={handlePrevPostingSlide}
                    aria-label="Previous job posting packages slide"
                    className="w-10 h-10 rounded-xl bg-white dark:bg-[#0F172A] hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-500 flex items-center justify-center shadow-xs transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  {/* Pagination Dots In Between Arrow Buttons */}
                  <div className="flex items-center gap-2 px-3 py-2">
                    {Array.from({ length: totalPostingSlides }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPostingSlide(idx)}
                        aria-label={`Job posting slide ${idx + 1}`}
                        className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                          safePostingSlide === idx
                            ? 'w-8 bg-[#2563EB] dark:bg-lime-400'
                            : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Next Arrow Button */}
                  <button
                    type="button"
                    onClick={handleNextPostingSlide}
                    aria-label="Next job posting packages slide"
                    className="w-10 h-10 rounded-xl bg-white dark:bg-[#0F172A] hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-500 flex items-center justify-center shadow-xs transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {/* When viewing Software (ATS), Enterprise (RPO) or All Options */}
            {(selectedCategory === 'software' || selectedCategory === 'enterprise' || selectedCategory === 'all') && (
              <div className={selectedCategory === 'all' ? "mt-12 pt-10 border-t border-slate-200/80 dark:border-slate-800" : ""}>
                {selectedCategory === 'all' && (
                  <div className="text-center mb-8">
                    <h3 className="text-xl font-bold text-[#142B4A] dark:text-white">
                      Recruitment ATS & Enterprise Solutions
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Power your hiring pipeline with dedicated software infrastructure and executive recruitment services.
                    </p>
                  </div>
                )}
                <div className={`grid grid-cols-1 md:grid-cols-2 ${selectedCategory === 'all' ? 'max-w-3xl' : 'lg:grid-cols-3 max-w-4xl'} gap-6 mx-auto`}>
                  {(selectedCategory === 'all' ? [...softwarePlans, ...enterprisePlans] : filteredPlans).map((plan) => (
                    <div
                      key={plan.id}
                      className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 flex flex-col justify-between hover:border-blue-300 dark:hover:border-lime-400/40 hover:shadow-xl transition-all duration-300"
                    >
                      <div>
                        <h3 className="text-xl font-extrabold text-[#142B4A] dark:text-white">
                          {plan.name}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                          {plan.description}
                        </p>

                        <div className="py-4 border-y border-slate-100 dark:border-slate-800 my-4">
                          <div className="text-2xl font-black text-[#142B4A] dark:text-lime-400">
                            {plan.price}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {plan.period}
                          </div>
                        </div>

                        <div className="space-y-2 pt-1">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
                            What's included:
                          </span>
                          {plan.features.map((feat, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                              <Check className="w-3.5 h-3.5 text-[#2563EB] dark:text-lime-400 shrink-0 mt-0.5" />
                              <span className="leading-tight">{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <button
                          onClick={() => onSelectPlan(plan)}
                          className="w-full py-2.5 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>{plan.ctaText}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </section>
  );
};
