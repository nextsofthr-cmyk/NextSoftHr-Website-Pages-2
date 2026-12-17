import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  PlusCircle, 
  CheckCircle2, 
  Building2, 
  User, 
  Users, 
  ShieldCheck, 
  Target, 
  MapPin, 
  DollarSign, 
  Briefcase, 
  Sparkles, 
  Lock, 
  Globe, 
  HelpCircle,
  AlertCircle,
  Calendar,
  Zap,
  CreditCard,
  ArrowRight,
  LogIn,
  UserPlus,
  Clock,
  TrendingUp
} from 'lucide-react';
import { Job, JobType, ExperienceLevel, PosterType, UserRole, EmployerSubscription, PostedJobRecord } from '../types';
import { CountryLocationSelector } from './CountryLocationSelector';
import { useCurrency, CURRENCY_LIST } from '../context/CurrencyContext';
import { JOB_CATEGORIES } from '../data/mockData';

interface PostJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJobCreated: (newJob: Job) => void;
  initialPosterType?: PosterType;
  currentUser?: { email: string; role: UserRole; name: string } | null;
  onOpenAuth?: (mode: 'login' | 'register', role?: UserRole) => void;
  onOpenPaymentGateways?: (persona?: 'employer' | 'recruiter' | 'headhunter' | 'candidate', planId?: string) => void;
  subscription?: EmployerSubscription;
  onUpdateSubscription?: (sub: EmployerSubscription) => void;
  postedJobRecords?: PostedJobRecord[];
  onRecordJobPosted?: (record: PostedJobRecord) => void;
  onToast?: (msg: string) => void;
}

export const PostJobModal: React.FC<PostJobModalProps> = ({
  isOpen,
  onClose,
  onJobCreated,
  initialPosterType = 'company',
  currentUser,
  onOpenAuth,
  onOpenPaymentGateways,
  subscription,
  onUpdateSubscription,
  postedJobRecords = [],
  onRecordJobPosted,
  onToast
}) => {
  // Selected Persona / Poster Type
  const [posterType, setPosterType] = useState<PosterType>(initialPosterType);

  // Common Form States
  const { currentCurrency } = useCurrency();
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('Nigeria');
  const [workArrangement, setWorkArrangement] = useState<'Remote' | 'Hybrid' | 'On-Site'>('Hybrid');
  const [employmentType, setEmploymentType] = useState<JobType>('Full-Time');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Mid Level');
  const [category, setCategory] = useState('Information Technology');
  const [salaryRange, setSalaryRange] = useState('â‚¦1,800,000 - â‚¦2,500,000');
  const [currency, setCurrency] = useState(currentCurrency || 'NGN');
  const [department, setDepartment] = useState('Engineering');
  const [description, setDescription] = useState('');
  const [responsibilitiesText, setResponsibilitiesText] = useState('Design and implement scalable technical solutions\nCollaborate with cross-functional leadership\nMentor junior team members and maintain code quality');
  const [requirementsText, setRequirementsText] = useState('4+ years of relevant domain experience\nBachelor\'s degree or equivalent practical track record\nStrong written and oral communication capabilities');
  const [benefitsText, setBenefitsText] = useState('Comprehensive family health cover\nPerformance bonus and stock options\nFlexible remote work stipend');
  
  // Persona-Specific States
  // 1. Individual
  const [individualName, setIndividualName] = useState('Tunde Balogun');
  const [individualTitle, setIndividualTitle] = useState('Solo Tech Founder & Angel Investor');
  const [individualIsConfidential, setIndividualIsConfidential] = useState(false);

  // 2. Company / Employer
  const [companyName, setCompanyName] = useState('Sterling Tech Group');
  const [companyIndustry, setCompanyIndustry] = useState('Banking & Financial Technology');

  // 3. Recruiter / Agency
  const [agencyName, setAgencyName] = useState('Apex Staffing & Talent Africa');
  const [agencyClientName, setAgencyClientName] = useState('Fast-Growing Logistics Unicorn');
  const [agencyIsClientConfidential, setAgencyIsClientConfidential] = useState(true);
  const [agencyArrangement, setAgencyArrangement] = useState('Direct Hire Contingent Placement');

  // 4. Headhunter
  const [headhunterFirm, setHeadhunterFirm] = useState('NextSoft Retained Executive Search');
  const [mandateLevel, setMandateLevel] = useState<'C-Level (CEO, CTO, CFO, CPO)' | 'VP / Managing Director' | 'Board Director'>('C-Level (CEO, CTO, CFO, CPO)');
  const [isConfidentialMandate, setIsConfidentialMandate] = useState(true);

  // Submitter contact
  const [contactEmail, setContactEmail] = useState('recruiter.contact@nextsofthr.com');

  const [isSuccess, setIsSuccess] = useState(false);

  // Fallback Local Subscription if not passed via props
  const [localSubscription, setLocalSubscription] = useState<EmployerSubscription>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nextsoft_employer_subscription');
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return {
      planType: 'free',
      planName: 'Free Starter Plan',
      isPaid: false,
      activatedAt: new Date().toISOString()
    };
  });

  const effectiveSubscription = subscription || localSubscription;

  // Fallback Local Posted Job Records if not passed via props
  const [localPostedRecords, setLocalPostedRecords] = useState<PostedJobRecord[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nextsoft_posted_jobs_quota');
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return [];
  });

  const effectiveRecords = postedJobRecords.length > 0 ? postedJobRecords : localPostedRecords;

  // Calculate Quotas for Free Plan (1 free job post per week, 4 free jobs a month across all categories)
  const quotaStats = useMemo(() => {
    const userEmail = currentUser?.email || 'employer@example.com';
    const freePosts = effectiveRecords.filter(p => 
      p.planType === 'free' && (!p.userEmail || p.userEmail === userEmail)
    );

    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const postsThisWeek = freePosts.filter(p => new Date(p.postedAt) >= oneWeekAgo);
    const postsThisMonth = freePosts.filter(p => new Date(p.postedAt) >= oneMonthAgo);

    const usedThisWeek = postsThisWeek.length;
    const usedThisMonth = postsThisMonth.length;
    const weeklyLimit = 1;
    const monthlyLimit = 4;
    const weeklyRemaining = Math.max(0, weeklyLimit - usedThisWeek);
    const monthlyRemaining = Math.max(0, monthlyLimit - usedThisMonth);

    // Calculate earliest unlock for weekly limit (7 days after the first post in current 7-day window)
    let nextWeeklyUnlock: string | null = null;
    if (usedThisWeek >= weeklyLimit && postsThisWeek[0]) {
      const unlockTime = new Date(new Date(postsThisWeek[0].postedAt).getTime() + 7 * 24 * 60 * 60 * 1000);
      nextWeeklyUnlock = unlockTime.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      });
    }

    // Monthly reset date string (1st of next month)
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const monthlyResetDate = nextMonth.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const canPostFree = weeklyRemaining > 0 && monthlyRemaining > 0;
    const isPaid = effectiveSubscription.isPaid;
    const hasPlan = effectiveSubscription.planType !== 'none';

    return {
      usedThisWeek,
      usedThisMonth,
      weeklyRemaining,
      monthlyRemaining,
      nextWeeklyUnlock,
      monthlyResetDate,
      canPostFree,
      isPaid,
      hasPlan,
      totalFreePostsCount: freePosts.length
    };
  }, [effectiveRecords, currentUser, effectiveSubscription]);

  const handleActivateFreePlan = () => {
    const freePlan: EmployerSubscription = {
      planType: 'free',
      planName: 'Free Starter Plan',
      isPaid: false,
      activatedAt: new Date().toISOString()
    };
    if (onUpdateSubscription) {
      onUpdateSubscription(freePlan);
    } else {
      setLocalSubscription(freePlan);
      try {
        localStorage.setItem('nextsoft_employer_subscription', JSON.stringify(freePlan));
      } catch {}
    }
    if (onToast) {
      onToast('âœ¨ Free Starter Plan activated! You can now publish 1 job per week and 4 free jobs a month across all categories.');
    }
  };

  // Update posterType if initialPosterType prop changes
  useEffect(() => {
    if (initialPosterType) {
      setPosterType(initialPosterType);
    }
  }, [initialPosterType]);

  // Quick Template Populator
  const loadTemplate = (type: PosterType) => {
    setPosterType(type);
    if (type === 'individual') {
      setTitle('Executive Assistant & Project Operations Lead');
      setIndividualName('Dr. Adeleke Family Office & Ventures');
      setIndividualTitle('Private Principal & Investor');
      setLocation('Lagos, Nigeria & Remote');
      setWorkArrangement('Hybrid');
      setEmploymentType('Full-Time');
      setExperienceLevel('Mid Level');
      setCategory('Administration');
      setSalaryRange('â‚¦850,000 - â‚¦1,400,000 / month');
      setCurrency('NGN');
      setDepartment('Private Office');
      setDescription('Directly support the Principal across venture investments, international travel arrangements, diary coordination, and strategic business initiatives.');
      setResponsibilitiesText('Manage executive calendar, private engagements, and flight itineraries\nPrepare briefing documents, board packs, and investment summaries\nCoordinate personal property and vendor operational contracts');
      setRequirementsText('3+ years assisting high-net-worth individuals or C-suite founders\nExceptional discretion, confidential record management, and punctuality\nBachelorâ€™s degree and mastery of Google Workspace / Microsoft 365');
    } else if (type === 'company') {
      setTitle('Senior Lead Backend Engineer (Payment Rails)');
      setCompanyName('Paystack Financial');
      setCompanyIndustry('Financial Technology');
      setLocation('Lagos, Nigeria (Hybrid)');
      setWorkArrangement('Hybrid');
      setEmploymentType('Full-Time');
      setExperienceLevel('Senior Level');
      setCategory('Information Technology');
      setSalaryRange('â‚¦2,500,000 - â‚¦3,800,000 / month');
      setCurrency('NGN');
      setDepartment('Core Infrastructure');
      setDescription('Join Paystackâ€™s core banking infrastructure squad building fault-tolerant transaction switches processing billions in monthly volume.');
      setResponsibilitiesText('Architect low-latency payment reconciliation pipelines\nCollaborate with product and compliance on PCI-DSS level 1 standards\nMentor mid-level engineers and conduct deep architectural reviews');
      setRequirementsText('5+ years building distributed backend services in TypeScript/Node or Go\nDeep experience with PostgreSQL, Redis, Kafka, and AWS\nDemonstrated understanding of financial transaction ledgers');
    } else if (type === 'agency') {
      setTitle('Financial Controller & Statutory Accounting Lead');
      setAgencyName('Apex Staffing & Talent Africa');
      setAgencyClientName('Tier-1 Multinational FMCG Conglomerate');
      setAgencyIsClientConfidential(true);
      setLocation('Nairobi, Kenya');
      setWorkArrangement('On-Site');
      setEmploymentType('Full-Time');
      setExperienceLevel('Senior Level');
      setCategory('Banking & Finance');
      setSalaryRange('KSh 500,000 - KSh 750,000 / month');
      setCurrency('KES');
      setDepartment('Finance & Accounting');
      setDescription('Recruitment agency mandate on behalf of a leading multinational manufacturer seeking an experienced Financial Controller.');
      setResponsibilitiesText('Oversee statutory accounting, local tax compliance, and audits\nManage monthly balance sheet reconciliations and board financial packages\nLiaise with external audit partners (PwC, EY, KPMG)');
      setRequirementsText('7+ years accounting leadership; CPA(K) or ACCA required\nProven track record with ERP implementations (SAP or Oracle)\nStrong leadership and commercial acumen');
    } else if (type === 'headhunter') {
      setTitle('Chief Technology Officer (Confidential Banking Group)');
      setHeadhunterFirm('NextSoft Retained Executive Practice');
      setMandateLevel('C-Level (CEO, CTO, CFO, CPO)');
      setIsConfidentialMandate(true);
      setLocation('London, United Kingdom & Remote');
      setWorkArrangement('Hybrid');
      setEmploymentType('Full-Time');
      setExperienceLevel('Executive');
      setCategory('Information Technology');
      setSalaryRange('Â£140,000 - Â£185,000 / year + Equity');
      setCurrency('GBP');
      setDepartment('Executive C-Suite');
      setDescription('Confidential retained executive headhunting search for a Chief Technology Officer leading a 150-person engineering organization across Europe and Africa.');
      setResponsibilitiesText('Define technology vision, cloud modernization, and engineering culture\nLead enterprise transformation, core banking migrations, and AI adoption\nReport directly to the Group Chief Executive and Board of Directors');
      setRequirementsText('10+ years progressive technology leadership with 4+ years at VP/CTO level\nProven history of scaling enterprise fintech or banking platforms\nMastery of cloud security, governance, and capital allocation');
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    // Strict quota verification for free plan
    if (!effectiveSubscription.isPaid && !quotaStats.canPostFree) {
      if (onToast) {
        onToast(`âš ï¸ Free post limit reached! ${quotaStats.usedThisWeek >= 1 ? 'Max 1 post per week' : 'Max 4 posts per month'}. Please upgrade to a Paid Plan to post immediately.`);
      }
      return;
    }

    let hiringEntityDisplay = companyName;
    let recruiterSourceDisplay = 'Direct Employer';
    let initials = 'CO';

    if (posterType === 'individual') {
      hiringEntityDisplay = individualIsConfidential 
        ? 'Private Individual / Family Client' 
        : individualName;
      recruiterSourceDisplay = 'Individual / Founder';
      initials = individualName
        .split(' ')
        .map(w => w[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || 'IN';
    } else if (posterType === 'company') {
      hiringEntityDisplay = companyName;
      recruiterSourceDisplay = 'Direct Employer';
      initials = companyName
        .split(' ')
        .map(w => w[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || 'CO';
    } else if (posterType === 'agency') {
      hiringEntityDisplay = agencyIsClientConfidential 
        ? `${agencyName} (Confidential Client)` 
        : `${agencyClientName} via ${agencyName}`;
      recruiterSourceDisplay = 'Partner Agency';
      initials = agencyName
        .split(' ')
        .map(w => w[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || 'AG';
    } else if (posterType === 'headhunter') {
      hiringEntityDisplay = isConfidentialMandate 
        ? `${headhunterFirm} (Confidential Search)` 
        : headhunterFirm;
      recruiterSourceDisplay = 'Executive Headhunter';
      initials = 'HH';
    }

    const newJob: Job = {
      id: `job-${Date.now()}`,
      title,
      companyId: `comp-${posterType}-${Date.now()}`,
      companyName: hiringEntityDisplay,
      companyLogo: '',
      companyInitials: initials,
      isVerified: true,
      location,
      workArrangement,
      employmentType,
      salaryRange,
      currency,
      experienceLevel,
      category,
      industry: posterType === 'company' ? companyIndustry : `${category} Industry`,
      datePosted: 'Just now',
      department,
      description,
      responsibilities: responsibilitiesText.split('\n').filter(Boolean),
      requirements: requirementsText.split('\n').filter(Boolean),
      benefits: benefitsText.split('\n').filter(Boolean),
      applicantCount: 0,
      isFeatured: true,
      recruiterSource: recruiterSourceDisplay,
      posterType,
      posterDetails: {
        contactName: posterType === 'individual' ? individualName : undefined,
        contactEmail,
        isConfidential: posterType === 'individual' ? individualIsConfidential : (posterType === 'headhunter' ? isConfidentialMandate : agencyIsClientConfidential),
        agencyClientName: posterType === 'agency' ? agencyClientName : undefined,
        headhunterFirm: posterType === 'headhunter' ? headhunterFirm : undefined,
        individualTitle: posterType === 'individual' ? individualTitle : undefined,
        retainedMandateLevel: posterType === 'headhunter' ? mandateLevel : undefined
      }
    };

    // Record job posting against quota
    const record: PostedJobRecord = {
      id: `rec-${Date.now()}`,
      title: newJob.title,
      category: newJob.category,
      postedAt: new Date().toISOString(),
      planType: effectiveSubscription.planType,
      userEmail: currentUser?.email || 'employer@example.com'
    };

    if (onRecordJobPosted) {
      onRecordJobPosted(record);
    } else {
      const updated = [record, ...localPostedRecords];
      setLocalPostedRecords(updated);
      try {
        localStorage.setItem('nextsoft_posted_jobs_quota', JSON.stringify(updated));
      } catch {}
    }

    onJobCreated(newJob);
    setIsSuccess(true);
    if (onToast) {
      if (effectiveSubscription.isPaid) {
        onToast(`ðŸŽ‰ Vacancy published successfully under Pro Plan!`);
      } else {
        const remainingWeek = Math.max(0, quotaStats.weeklyRemaining - 1);
        const remainingMonth = Math.max(0, quotaStats.monthlyRemaining - 1);
        onToast(`ðŸŽ‰ Free vacancy published! Quota remaining: ${remainingWeek}/1 this week, ${remainingMonth}/4 this month.`);
      }
    }
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div 
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center font-bold shadow-sm">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[#142B4A] dark:text-white">Publish a Vacancy</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/50 text-[#2563EB] dark:text-blue-300">
                  Universal Hub
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Post as an Individual, Employer, Staffing Agency, or Executive Headhunter
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {isSuccess ? (
            <div className="py-14 text-center space-y-3">
              <div className="w-16 h-16 bg-lime-100 dark:bg-lime-950/70 text-lime-700 dark:text-lime-400 rounded-full flex items-center justify-center mx-auto border border-lime-300 dark:border-lime-800">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Vacancy Successfully Published!</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                Your role has been published to the NextSoftHR recruitment network under your chosen persona ({posterType.toUpperCase()}) with candidate screening and scheduler enabled.
              </p>
            </div>
          ) : !currentUser ? (
            /* --- GATE 1: AUTHENTICATION BARRIER --- */
            <div className="py-8 px-4 text-center space-y-6 animate-in fade-in duration-200">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto border border-amber-200 dark:border-amber-800 shadow-sm">
                <Lock className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <span className="px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  Authentication Required
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Sign In to Publish Vacancies
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  To protect candidates from unverified listings and ensure trusted hiring across all 12 job categories, you must be signed in with an active Employer or Recruiter profile.
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-md mx-auto text-left space-y-2 text-xs">
                <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Fair Use Posting Policy Across All 12 Categories:</span>
                </div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-400 text-[11px] list-disc list-inside">
                  <li><strong>Free Plan:</strong> 1 free job post per week, up to 4 free job posts per month</li>
                  <li><strong>Paid Plans:</strong> Unlimited job posts, candidate messaging, and talent heatmaps</li>
                  <li>Direct access to pre-screened talent pools & interview scheduling</li>
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenAuth) onOpenAuth('login', 'employer');
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In as Employer</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenAuth) onOpenAuth('register', 'employer');
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Employer Account</span>
                </button>
              </div>
            </div>
          ) : effectiveSubscription.planType === 'none' ? (
            /* --- GATE 2: PLAN SELECTION BARRIER --- */
            <div className="py-6 px-2 space-y-6 animate-in fade-in duration-200">
              <div className="text-center max-w-lg mx-auto space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-950 text-[#2563EB] dark:text-blue-400 flex items-center justify-center mx-auto">
                  <Zap className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Choose Your Hiring Plan Entitlement
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Select between our 100% Free Starter Plan (1 post/week, 4/month across all 12 categories) or upgrade to an Unlimited Pro Employer Plan.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                {/* Plan A: Free Starter */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex flex-col justify-between hover:border-blue-400 dark:hover:border-blue-500 transition-all shadow-xs">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Starter Quota
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-lime-100 text-lime-800 dark:bg-lime-950 dark:text-lime-300">
                        100% Free
                      </span>
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">Free Starter Plan</h4>
                      <p className="text-2xl font-extrabold text-[#142B4A] dark:text-white mt-1">
                        â‚¦0 <span className="text-xs font-normal text-slate-500">/ forever</span>
                      </p>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-700 pt-3">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400 shrink-0" />
                        <span><strong>1 Free Job Post per week</strong></span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400 shrink-0" />
                        <span><strong>Max 4 Free Job Posts per month</strong></span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400 shrink-0" />
                        <span>Valid across all 12 Job Categories</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400 shrink-0" />
                        <span>Candidate applications & interview scheduler</span>
                      </li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={handleActivateFreePlan}
                    className="w-full mt-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Activate Free Starter Plan
                  </button>
                </div>

                {/* Plan B: Paid Pro */}
                <div className="p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border-2 border-[#2563EB] flex flex-col justify-between shadow-md relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-[#2563EB] text-white text-[9px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-bl-lg">
                    Recommended
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                        Unlimited Scale
                      </span>
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">Employer Growth Pro</h4>
                      <p className="text-2xl font-extrabold text-[#2563EB] dark:text-blue-400 mt-1">
                        â‚¦45,000 <span className="text-xs font-normal text-slate-500">/ month</span>
                      </p>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 border-t border-blue-200/60 dark:border-blue-800/60 pt-3">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span><strong>Unlimited Job Postings</strong> across all categories</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>Geographic Talent Heatmap & Bulk Resume Parser</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>Direct real-time candidate follow-up messaging</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>Featured badge + AI talent matching boost</span>
                      </li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onOpenPaymentGateways) onOpenPaymentGateways('employer');
                    }}
                    className="w-full mt-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Upgrade to Pro Plan</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 text-xs">

              {/* --- Free Quota Status / Pro Badge Banner --- */}
              {!effectiveSubscription.isPaid ? (
                <div className={`p-4 rounded-2xl border transition-all ${
                  quotaStats.canPostFree 
                    ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/60' 
                    : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                          <Zap className="w-4 h-4 text-amber-500 fill-current" />
                          <span>Free Plan Quota Status (All 12 Categories)</span>
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          quotaStats.canPostFree
                            ? 'bg-lime-100 text-lime-800 dark:bg-lime-950 dark:text-lime-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                        }`}>
                          {quotaStats.canPostFree ? 'Quota Available' : 'Quota Locked'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        Weekly Limit: <strong className={quotaStats.usedThisWeek >= 1 ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-slate-800 dark:text-slate-100'}>{quotaStats.usedThisWeek}/1 used</strong> ({quotaStats.weeklyRemaining} remaining) Â· Monthly Limit: <strong className={quotaStats.usedThisMonth >= 4 ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-slate-800 dark:text-slate-100'}>{quotaStats.usedThisMonth}/4 used</strong> ({quotaStats.monthlyRemaining} remaining)
                      </p>
                    </div>

                    {!quotaStats.canPostFree ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          if (onOpenPaymentGateways) onOpenPaymentGateways('employer');
                        }}
                        className="px-3.5 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-auto"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Upgrade for Instant Post</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        1 post / 7-day window
                      </span>
                    )}
                  </div>

                  {/* Warning message if quota reached */}
                  {!quotaStats.canPostFree && (
                    <div className="mt-3 p-2.5 rounded-xl bg-amber-100/70 dark:bg-amber-900/40 border border-amber-300 dark:border-amber-700/80 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        {quotaStats.usedThisWeek >= 1 ? (
                          <span>
                            You have reached the weekly allowance of <strong>1 free post</strong> across all categories. Your next free vacancy unlocks on <strong>{quotaStats.nextWeeklyUnlock}</strong>. Upgrade to post immediately.
                          </span>
                        ) : (
                          <span>
                            You have reached the monthly allowance of <strong>4 free posts</strong> across all categories. Quota resets on <strong>{quotaStats.monthlyResetDate}</strong>. Upgrade to post immediately.
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-blue-500/10 border border-emerald-500/30 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-bold text-slate-900 dark:text-white">
                      Verified {effectiveSubscription.planName || 'Pro Plan'}
                    </span>
                    <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-semibold px-2 py-0.5 rounded-full">
                      Unlimited Postings Across All 12 Categories
                    </span>
                  </div>
                </div>
              )}
              
              {/* --- Step 1: Select Poster Identity Persona --- */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-1.5">
                    <span>1. Who is posting this vacancy? *</span>
                  </label>
                  <span className="text-[11px] text-slate-400">Select your hiring identity</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  
                  {/* Option A: Individual */}
                  <button
                    type="button"
                    onClick={() => setPosterType('individual')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      posterType === 'individual'
                        ? 'bg-blue-50/90 dark:bg-blue-950/70 border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-xs'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`p-2 rounded-xl ${posterType === 'individual' ? 'bg-[#2563EB] text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                          <User className="w-4 h-4" />
                        </span>
                        {posterType === 'individual' && (
                          <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                        )}
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white text-xs">Individual</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        Solo founder, private family client, or independent principal
                      </p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700 text-[10px] font-semibold text-[#2563EB] dark:text-blue-400">
                      Direct hire Â· No agency
                    </div>
                  </button>

                  {/* Option B: Employer / Company */}
                  <button
                    type="button"
                    onClick={() => setPosterType('company')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      posterType === 'company'
                        ? 'bg-blue-50/90 dark:bg-blue-950/70 border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-xs'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`p-2 rounded-xl ${posterType === 'company' ? 'bg-[#2563EB] text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                          <Building2 className="w-4 h-4" />
                        </span>
                        {posterType === 'company' && (
                          <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                        )}
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white text-xs">Employer / Company</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        Direct corporate hiring team, SME, startup, or enterprise
                      </p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700 text-[10px] font-semibold text-[#2563EB] dark:text-blue-400">
                      Verified company badge
                    </div>
                  </button>

                  {/* Option C: Recruiter / Agency */}
                  <button
                    type="button"
                    onClick={() => setPosterType('agency')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      posterType === 'agency'
                        ? 'bg-blue-50/90 dark:bg-blue-950/70 border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-xs'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`p-2 rounded-xl ${posterType === 'agency' ? 'bg-[#2563EB] text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                          <Users className="w-4 h-4" />
                        </span>
                        {posterType === 'agency' && (
                          <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                        )}
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white text-xs">Recruiter or Agency</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        Staffing firm, RPO partner, or external recruitment consultant
                      </p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700 text-[10px] font-semibold text-[#2563EB] dark:text-blue-400">
                      Agency placement tag
                    </div>
                  </button>

                  {/* Option D: Headhunter */}
                  <button
                    type="button"
                    onClick={() => setPosterType('headhunter')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      posterType === 'headhunter'
                        ? 'bg-blue-50/90 dark:bg-blue-950/70 border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-xs'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`p-2 rounded-xl ${posterType === 'headhunter' ? 'bg-[#2563EB] text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                          <Target className="w-4 h-4" />
                        </span>
                        {posterType === 'headhunter' && (
                          <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                        )}
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white text-xs">Headhunter</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        Executive search consultant sourcing C-suite, VP, & Board talent
                      </p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700 text-[10px] font-semibold text-[#2563EB] dark:text-blue-400">
                      Retained executive search
                    </div>
                  </button>

                </div>

                {/* Quick Auto-Fill Template Helper */}
                <div className="mt-2.5 flex items-center justify-between bg-slate-50 dark:bg-slate-900 p-2 rounded-xl border border-slate-200/70 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Want an example? Load a realistic template:</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => loadTemplate(posterType)}
                    className="text-[11px] font-bold text-[#2563EB] dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Load {posterType.charAt(0).toUpperCase() + posterType.slice(1)} Template âš¡
                  </button>
                </div>
              </div>

              {/* --- Step 2: Persona-Specific Entity Fields --- */}
              <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-3">
                <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs">
                  {posterType === 'individual' && 'ðŸ‘¤ Individual / Private Client Details'}
                  {posterType === 'company' && 'ðŸ¢ Employer / Company Profile'}
                  {posterType === 'agency' && 'ðŸ¤ Staffing Agency & Client Representation'}
                  {posterType === 'headhunter' && 'ðŸŽ¯ Executive Search Mandate Details'}
                </span>

                {/* Individual specific fields */}
                {posterType === 'individual' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Your Full Name or Private Entity *</label>
                      <input
                        type="text"
                        required
                        value={individualName}
                        onChange={(e) => setIndividualName(e.target.value)}
                        placeholder="e.g. Tunde Balogun or Adeleke Family Office"
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Your Role / Hiring Capacity</label>
                      <input
                        type="text"
                        value={individualTitle}
                        onChange={(e) => setIndividualTitle(e.target.value)}
                        placeholder="e.g. Solo Tech Founder, Private Principal"
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="flex items-center gap-2 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={individualIsConfidential}
                          onChange={(e) => setIndividualIsConfidential(e.target.checked)}
                          className="rounded text-[#2563EB] focus:ring-[#2563EB]"
                        />
                        <span className="text-slate-700 dark:text-slate-300 font-medium">
                          Keep my individual name confidential on public listings (display as "Private Client / Individual")
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Company specific fields */}
                {posterType === 'company' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Company / Organization Name *</label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Paystack Financial"
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Company Industry Sector</label>
                      <input
                        type="text"
                        value={companyIndustry}
                        onChange={(e) => setCompanyIndustry(e.target.value)}
                        placeholder="e.g. Financial Technology, Heavy Industry"
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                  </div>
                )}

                {/* Agency specific fields */}
                {posterType === 'agency' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Recruitment Agency / Firm Name *</label>
                      <input
                        type="text"
                        required
                        value={agencyName}
                        onChange={(e) => setAgencyName(e.target.value)}
                        placeholder="e.g. Apex Staffing Partners Africa"
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Client Hiring Organization</label>
                      <input
                        type="text"
                        value={agencyClientName}
                        onChange={(e) => setAgencyClientName(e.target.value)}
                        placeholder="e.g. Leading Multinational FMCG Brand"
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="flex items-center gap-2 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={agencyIsClientConfidential}
                          onChange={(e) => setAgencyIsClientConfidential(e.target.checked)}
                          className="rounded text-[#2563EB] focus:ring-[#2563EB]"
                        />
                        <span className="text-slate-700 dark:text-slate-300 font-medium">
                          Keep client identity confidential during initial application stage
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Headhunter specific fields */}
                {posterType === 'headhunter' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Executive Search Practice Name *</label>
                      <input
                        type="text"
                        required
                        value={headhunterFirm}
                        onChange={(e) => setHeadhunterFirm(e.target.value)}
                        placeholder="e.g. NextSoft Retained Executive Practice"
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Retained Mandate Tier</label>
                      <select
                        value={mandateLevel}
                        onChange={(e) => setMandateLevel(e.target.value as any)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs"
                      >
                        <option value="C-Level (CEO, CTO, CFO, CPO)">C-Level (CEO, CTO, CFO, CPO)</option>
                        <option value="VP / Managing Director">VP / Managing Director</option>
                        <option value="Board Director">Non-Executive Board Director</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="flex items-center gap-2 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={isConfidentialMandate}
                          onChange={(e) => setIsConfidentialMandate(e.target.checked)}
                          className="rounded text-[#2563EB] focus:ring-[#2563EB]"
                        />
                        <span className="text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5 text-amber-500" />
                          <span>Confidential retained executive search (disclosed exclusively under NDA to shortlisted leaders)</span>
                        </span>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* --- Step 3: Role Specifications & Country Selection --- */}
              <div className="space-y-3">
                <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs">
                  2. Role Title & Core Parameters
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Job Title *</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Lead Distributed Systems Engineer"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 text-xs"
                    />
                  </div>

                  {/* Country & Location with Global Selector */}
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                      Location / Target Country *
                    </label>
                    <CountryLocationSelector
                      value={location}
                      onChange={setLocation}
                      placeholder="Select any country in the world..."
                      variant="compact"
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Work Arrangement</label>
                    <select
                      value={workArrangement}
                      onChange={(e) => setWorkArrangement(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 text-xs cursor-pointer"
                    >
                      <option value="Hybrid">Hybrid</option>
                      <option value="Remote">Remote</option>
                      <option value="On-Site">On-Site</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Employment Type</label>
                    <select
                      value={employmentType}
                      onChange={(e) => setEmploymentType(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 text-xs cursor-pointer"
                    >
                      <option value="Full-Time">Full-Time</option>
                      <option value="Contract">Contract</option>
                      <option value="Part-Time">Part-Time</option>
                      <option value="Internship">Internship</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Experience Level</label>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 text-xs cursor-pointer"
                    >
                      <option value="Entry Level">Entry Level</option>
                      <option value="Mid Level">Mid Level</option>
                      <option value="Senior Level">Senior Level</option>
                      <option value="Lead / Director">Lead / Director</option>
                      <option value="Executive">Executive / C-Suite</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-slate-800 dark:text-slate-200">Category (12 Sectors) *</label>
                      <span className="text-[10px] text-slate-400">All 12 Active</span>
                    </div>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 text-xs cursor-pointer font-medium"
                    >
                      {JOB_CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name} ({cat.jobCount} Active)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Compensation */}
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Salary Range & Currency *</label>
                    <div className="flex gap-2">
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value as any)}
                        className="w-28 px-2 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs font-semibold"
                      >
                        {CURRENCY_LIST.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.flag} {c.code} ({c.symbol})
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        value={salaryRange}
                        onChange={(e) => setSalaryRange(e.target.value)}
                        placeholder="e.g. â‚¦1,500,000 - â‚¦2,200,000"
                        className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* --- Step 4: Descriptions and Responsibilities --- */}
              <div className="space-y-3">
                <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs">
                  3. Description & Candidate Requirements
                </span>

                <div>
                  <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Role Summary *</label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Summarize the core objectives and impact of this role..."
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 text-xs resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Key Responsibilities (One per line)</label>
                    <textarea
                      rows={3}
                      value={responsibilitiesText}
                      onChange={(e) => setResponsibilitiesText(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 text-xs resize-none"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Qualifications & Requirements (One per line)</label>
                    <textarea
                      rows={3}
                      value={requirementsText}
                      onChange={(e) => setRequirementsText(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 text-xs resize-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Benefits & Perks (One per line)</label>
                  <textarea
                    rows={2}
                    value={benefitsText}
                    onChange={(e) => setBenefitsText(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 text-xs resize-none"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-[11px]">
                  <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400" />
                  <span>
                    Posting as: <strong className="text-slate-800 dark:text-slate-200 capitalize">{posterType}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>

                  {!effectiveSubscription.isPaid && !quotaStats.canPostFree ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        if (onOpenPaymentGateways) onOpenPaymentGateways('employer');
                      }}
                      className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-blue-600 hover:from-amber-700 hover:to-blue-700 text-white font-bold rounded-xl shadow-md text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Zap className="w-4 h-4 text-amber-300" />
                      <span>Upgrade Plan to Publish ({quotaStats.usedThisWeek >= 1 ? '1/wk limit' : '4/mo limit'})</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold rounded-xl shadow-md text-xs transition-colors flex items-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Publish Vacancy</span>
                    </button>
                  )}
                </div>
              </div>

            </form>
          )}
        </div>
      </div>
    </div>
  );
};
