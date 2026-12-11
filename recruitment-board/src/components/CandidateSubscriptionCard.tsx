import React, { useState } from 'react';
import { 
  Check, 
  Sparkles, 
  Zap, 
  ShieldCheck, 
  Award, 
  CreditCard, 
  ArrowRight,
  Star,
  MessageSquare,
  Lock
} from 'lucide-react';
import { CandidatePlanType, CandidateSubscription } from '../types';

interface CandidateSubscriptionCardProps {
  currentPlan?: CandidatePlanType;
  onSelectPlan?: (planType: CandidatePlanType, planName: string, price: string) => void;
  onOpenPaymentGateways?: (persona?: 'employer' | 'recruiter' | 'headhunter' | 'candidate', planId?: string) => void;
  onToast?: (msg: string) => void;
  isDashboardView?: boolean;
}

export const CANDIDATE_TIERS = [
  {
    id: 'free_starter' as CandidatePlanType,
    name: '1. Free Starter',
    badge: 'Free forever',
    monthlyPrice: '₦0',
    annualPrice: '₦0',
    usdPrice: '$0',
    period: 'Free forever',
    description: 'For first-time users, students and entry-level job seekers.',
    isPopular: false,
    features: [
      'Job browsing and applications',
      'Create a candidate account and Basic profile.',
      'Upload one CV and build a basic profile.',
      'Browse and apply for available jobs.',
      'Receive job alerts and application updates.',
      'Basic AI Career Assistant with limited monthly usage.',
      'Basic CV tips and career guidance.',
      'Basic job alerts and Software Tools'
    ],
    ctaText: 'Join Free',
    buttonClass: 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold'
  },
  {
    id: 'career_plus' as CandidatePlanType,
    name: '2. Career Plus',
    badge: 'Recommended',
    monthlyPrice: '₦7,500',
    annualPrice: '₦6,000',
    usdPrice: '$5',
    period: 'per month',
    description: 'For active job seekers who want to improve their applications.',
    isPopular: true,
    features: [
      'Everything in Free Starter.',
      'AI-assisted CV improvement and ATS optimization.',
      'AI-generated cover letters.',
      'AI job matching and skills-gap insights.',
      'Interview preparation and practice questions.',
      'More AI Career Assistant usage.',
      'Application tracking and personalized job recommendations.',
      'Smart job matching',
      'Interview preparation',
      'Online Dedicated Support'
    ],
    ctaText: 'Upgrade Plan',
    buttonClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold shadow-md'
  },
  {
    id: 'career_pro' as CandidatePlanType,
    name: '3. Career Pro',
    badge: 'Professional',
    monthlyPrice: '₦15,000',
    annualPrice: '₦12,000',
    usdPrice: '$10',
    period: 'per month',
    description: 'For experienced professionals and candidates pursuing competitive roles.',
    isPopular: false,
    features: [
      'Everything in Career Plus.',
      'Advanced AI CV and cover-letter tailoring for individual vacancies.',
      'Detailed job-fit and ATS-readiness analysis.',
      'AI mock interviews with feedback.',
      'Career development plans and skill recommendations.',
      'Priority job alerts and saved searches.',
      'Higher AI usage allowance.',
      'Job-fit analysis',
      'Career development plans'
    ],
    ctaText: 'Go Pro',
    buttonClass: 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold'
  },
  {
    id: 'career_premium_annual' as CandidatePlanType,
    name: '4. Career Premium Annual',
    badge: 'Annual Value',
    monthlyPrice: '₦45,000',
    annualPrice: '₦45,000',
    usdPrice: '$30',
    period: 'per Year (₦3,750 / mo)',
    description: 'For committed job seekers who want ongoing AI career support.',
    isPopular: false,
    features: [
      'All Career Pro features.',
      'Annual access at the equivalent of ₦3,750 per month.',
      'Expanded AI Career Assistant allowance.',
      'Ongoing CV improvement and career planning.',
      'Advanced interview preparation and progress insights.',
      'Free career Expert Support',
      'Free Job webinar and Training'
    ],
    ctaText: 'Choose Annual',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md'
  }
];

export const CandidateSubscriptionCard: React.FC<CandidateSubscriptionCardProps> = ({
  currentPlan = 'basic_free',
  onSelectPlan,
  onOpenPaymentGateways,
  onToast,
  isDashboardView = false
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const handleChoosePlan = (tier: typeof CANDIDATE_TIERS[0]) => {
    if (tier.id === currentPlan) {
      if (onToast) onToast(`You are currently on the ${tier.name} tier.`);
      return;
    }

    if (tier.id === 'free_starter' || tier.id === 'basic_free') {
      if (onSelectPlan) onSelectPlan(tier.id, tier.name, '₦0');
      if (onToast) onToast('Activated Free Starter plan.');
      return;
    }

    const price = billingCycle === 'annual' && tier.annualPrice ? tier.annualPrice : tier.monthlyPrice;
    if (onSelectPlan) {
      onSelectPlan(tier.id, tier.name, price);
    }
    if (onOpenPaymentGateways) {
      const targetPlanId = 
        tier.id === 'career_plus' ? 'cand-plus' :
        tier.id === 'career_pro' ? 'cand-pro' :
        tier.id === 'career_premium_annual' ? 'cand-premium-annual' :
        'cand-starter';
      onOpenPaymentGateways('candidate', targetPlanId);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header and Billing Switch */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/80 text-[#2563EB] dark:text-blue-300 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Candidate Subscription Tiers</span>
        </div>
        <h3 className="text-2xl font-extrabold text-[#142B4A] dark:text-white">
          Accelerate Your Career with NextSoftHR Pro
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Get 3x more profile views, personalized AI interview mock questions, and direct messaging with employers.
        </p>

        {/* Toggle */}
        <div className="inline-flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-semibold mt-3">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annual')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              billingCycle === 'annual'
                ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <span>Annual Billing</span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-1.5 py-0.2 rounded-md font-bold">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {CANDIDATE_TIERS.map((tier) => {
          const isCurrent = tier.id === currentPlan;
          const displayPrice = billingCycle === 'annual' && tier.annualPrice && tier.id !== 'free_starter' && tier.id !== 'basic_free'
            ? tier.annualPrice
            : tier.monthlyPrice;

          return (
            <div
              key={tier.id}
              className={`p-6 rounded-3xl border-2 transition-all flex flex-col justify-between relative overflow-hidden ${
                tier.isPopular
                  ? 'bg-white dark:bg-slate-900 border-[#2563EB] shadow-xl ring-2 ring-blue-500/10'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              {tier.badge && (
                <div className={`absolute top-0 right-0 text-[10px] font-bold uppercase tracking-wider px-3.5 py-1 rounded-bl-xl shadow-xs ${
                  tier.isPopular 
                    ? 'bg-[#2563EB] text-white' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}>
                  {tier.badge}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${
                    tier.isPopular ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'
                  }`}>
                    {tier.name}
                  </span>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-[#142B4A] dark:text-white">
                      {displayPrice}
                    </span>
                    {tier.period && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {tier.id === 'free_starter' ? '' : `/ ${billingCycle === 'annual' && tier.id !== 'career_premium_annual' ? 'mo (billed annually)' : tier.period}`}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed min-h-[36px]">
                    {tier.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">
                    What's Included:
                  </span>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    {tier.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleChoosePlan(tier)}
                  className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    isCurrent
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-default'
                      : tier.buttonClass
                  }`}
                >
                  {isCurrent ? (
                    <span>Current Active Plan</span>
                  ) : (
                    <>
                      <span>{tier.ctaText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
