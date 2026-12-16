import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { 
  ChevronDown, Menu, X, ArrowRight, Headphones, Sparkles,
  Users, Mail, Briefcase, Award, HelpCircle, BookOpen,
  ShieldCheck, FileText, Handshake, Percent, Receipt,
  Play, CheckCircle2, Phone, Coins, Globe, LayoutGrid
} from 'lucide-react';
import { ThemeToggle } from '../pages/homepage/components/ThemeToggle';
import { LanguageSelector } from '../pages/homepage/components/LanguageSelector';
import { CurrencySelector } from '../pages/homepage/components/CurrencySelector';
import { useLanguage } from '../pages/homepage/context/LanguageContext';
import { GetStartedModal } from '../pages/homepage/components/Modals/GetStartedModal';
import { DemoModal } from '../pages/homepage/components/Modals/DemoModal';

export interface GlobalHeaderProps {
  onOpenDemo?: () => void;
  onOpenGetStarted?: () => void;
  onOpenExpert?: () => void;
  onOpenTrial?: () => void;
}

const PRIMARY_LINKS = [
  { to: '/pricing', label: 'Prices' },
  { to: '/training', label: 'Training' },
  { to: '/partners', label: 'Partner' },
  { to: '/outsourcing', label: 'Outsourcing' },
  { to: '/services', label: 'Services' },
];

const INSIGHT_GROUPS = [
  {
    title: 'Who we Are',
    headingClass: 'text-blue-600 dark:text-blue-400',
    iconClass: 'text-blue-600',
    links: [
      { to: '/about-us', label: 'About Us', icon: Users },
      { to: '/contact', label: 'Contact Us', icon: Mail },
      { to: '/recruitment-board', label: 'Recruitment Board', icon: LayoutGrid },
    ],
  },
  {
    title: 'What We Do',
    headingClass: 'text-lime-600 dark:text-lime-400',
    iconClass: 'text-lime-600',
    links: [
      { to: '/partner-registry', label: 'Partner Registry', icon: Award },
      { to: '/faq', label: 'FAQ', icon: HelpCircle },
      { to: '/blog', label: 'Blog', icon: BookOpen },
    ],
  },
  {
    title: 'Statutory',
    headingClass: 'text-slate-500 dark:text-slate-400',
    iconClass: 'text-slate-400',
    links: [
      { to: '/privacy-policy', label: 'Privacy Policy', icon: ShieldCheck },
      { to: '/terms-conditions', label: 'Terms & Conditions', icon: FileText },
      { to: '/partners-agreement', label: 'Partner Agreement', icon: Handshake },
      { to: '/partner-commission', label: 'Partner Commission', icon: Percent },
      { to: '/refund-policy', label: 'Refund Policy', icon: Receipt },
    ],
  },
];

export const GlobalHeader: React.FC<GlobalHeaderProps> = ({
  onOpenDemo,
  onOpenGetStarted,
  onOpenExpert,
  onOpenTrial,
}) => {
  const { dict } = useLanguage();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [insightsDropdown, setInsightsDropdown] = useState(false);
  const [mobileInsightsExpanded, setMobileInsightsExpanded] = useState(false);

  // Local fallback modals for pages that don't pass handlers
  const [localDemoOpen, setLocalDemoOpen] = useState(false);
  const [localGetStartedOpen, setLocalGetStartedOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setInsightsDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setInsightsDropdown(false);
  }, [location.pathname]);

  // Mobile drawer: lock page scroll, close on Escape or when resized to desktop
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMobileMenuOpen(false); };
    const mq = window.matchMedia('(min-width: 1280px)');
    const onMq = () => { if (mq.matches) setMobileMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMq);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
    };
  }, [mobileMenuOpen]);

  const handleDemoClick = () => {
    if (onOpenDemo) {
      onOpenDemo();
    } else {
      setLocalDemoOpen(true);
    }
  };

  const handleGetStartedClick = () => {
    if (onOpenGetStarted) {
      onOpenGetStarted();
    } else if (onOpenTrial) {
      onOpenTrial();
    } else {
      setLocalGetStartedOpen(true);
    }
  };

  const handleExpertClick = () => {
    if (onOpenExpert) {
      onOpenExpert();
    } else {
      window.location.href = '/contact';
    }
  };

  // Active link check
  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/' || location.pathname === '/homepage';
    return location.pathname.startsWith(path);
  };

  const isInsightsActive = [
    '/about-us', '/contact', '/partner-registry', '/faq', '/blog',
    '/recruitment-board', '/recruitment', '/board',
    '/privacy-policy', '/terms-conditions', '/partners-agreement',
    '/partner-commission', '/refund-policy'
  ].some(p => location.pathname.startsWith(p));

  return (
    <>
      {/* Top micro announcement bar (scrolls away naturally, not sticky) */}
      <div className="bg-slate-900 text-white text-xs py-1.5 border-b border-slate-800 w-full shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-lime-400 text-slate-950 font-extrabold px-1.5 py-0.5 rounded text-[10px] tracking-wide uppercase">
              New
            </span>
            <span className="text-slate-300 hidden sm:inline">
              Workforce OS 2026 Edition • Statutory Payroll &amp; Compliance in 25+ African Countries
            </span>
            <span className="text-slate-300 sm:hidden truncate max-w-[220px]">
              Workforce OS 2026 Edition
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 text-slate-300 text-[11px]">
            <button 
              onClick={handleExpertClick}
              className="hover:text-lime-400 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Headphones className="w-3 h-3 text-lime-400" />
              <span>Talk to an Expert</span>
            </button>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <div className="hidden sm:flex items-center gap-1 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse"></span>
              <span>99.98% SLA Uptime</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main sticky navigation bar (sticky for both desktop & mobile) */}
      <header
        className={`sticky top-0 z-50 w-full shrink-0 transition-all duration-200 ${
          isScrolled
            ? 'bg-white/95 dark:bg-slate-950/95 backdrop-blur-md shadow-sm border-b border-slate-200/80 dark:border-slate-800 py-2.5'
            : 'bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 xl:gap-3">
          
          {/* Brand Logo (Clicking opens Homepage) */}
          <Link
            to="/"
            aria-label="NextSoftHr Home"
            title="NextSoftHr Home"
            className="flex items-center shrink-0 group"
          >
            <img
              src="/next-soft-logo.png"
              alt="NextSoftHr — Powering People. Driving Businesses"
              className="h-9 sm:h-10 w-auto object-contain transition-transform group-hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden xl:flex items-center justify-center gap-1 text-[13px] font-semibold shrink-0 whitespace-nowrap">
            {/* 1. Prices */}
            <Link
              to="/pricing"
              className={`inline-flex items-center px-2.5 py-2 rounded-lg leading-none transition-colors ${
                isActive('/pricing') 
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-slate-900 font-bold' 
                  : 'text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              Prices
            </Link>

            {/* 2. Training */}
            <Link
              to="/training"
              className={`inline-flex items-center px-2.5 py-2 rounded-lg leading-none transition-colors ${
                isActive('/training') 
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-slate-900 font-bold' 
                  : 'text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              Training
            </Link>

            {/* 3. Partner */}
            <Link
              to="/partners"
              className={`inline-flex items-center px-2.5 py-2 rounded-lg leading-none transition-colors ${
                isActive('/partners') 
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-slate-900 font-bold' 
                  : 'text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              Partner
            </Link>

            {/* 4. Outsourcing */}
            <Link
              to="/outsourcing"
              className={`inline-flex items-center px-2.5 py-2 rounded-lg leading-none transition-colors ${
                isActive('/outsourcing') 
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-slate-900 font-bold' 
                  : 'text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              Outsourcing
            </Link>

            {/* 5. Services */}
            <Link
              to="/services"
              className={`inline-flex items-center px-2.5 py-2 rounded-lg leading-none transition-colors ${
                isActive('/services') 
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-slate-900 font-bold' 
                  : 'text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              Services
            </Link>

            {/* 6. Insights (Dropdown with 3 structured groups) */}
            <div 
              ref={dropdownRef}
              className="relative z-50 flex items-center"
              onMouseEnter={() => setInsightsDropdown(true)}
              onMouseLeave={() => setInsightsDropdown(false)}
            >
              <button
                id="insights-dropdown-btn"
                onClick={() => setInsightsDropdown(!insightsDropdown)}
                className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-lg leading-none transition-colors cursor-pointer ${
                  insightsDropdown || isInsightsActive
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-slate-900 font-bold'
                    : 'text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
                aria-expanded={insightsDropdown}
              >
                <span>Insights</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${insightsDropdown ? 'rotate-180 text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
              </button>

              {/* Insights Mega Menu Card */}
              {insightsDropdown && (
                <div 
                  id="insights-mega-menu"
                  className="absolute top-full left-1/2 -translate-x-1/2 w-[780px] xl:w-[820px] max-w-[calc(100vw-2rem)] whitespace-normal bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 p-7 grid grid-cols-3 gap-7 animate-fadeIn z-60 mt-2"
                >
                  {/* Column 1: Who we Are */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400 pb-1 border-b border-slate-100 dark:border-slate-800">
                      <Users className="w-3.5 h-3.5" />
                      <span>Who we Are</span>
                    </div>
                    <ul className="space-y-2">
                      <li>
                        <Link
                          to="/about-us"
                          onClick={() => setInsightsDropdown(false)}
                          className="group/item flex items-start gap-3 p-2.5 rounded-xl hover:bg-blue-50/70 dark:hover:bg-slate-800/80 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-blue-100/70 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5 group-hover/item:bg-blue-600 group-hover/item:text-white transition-colors">
                            <Users className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover/item:text-blue-600 dark:group-hover/item:text-blue-400 transition-colors">
                              About Us
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              Company vision, story &amp; team
                            </p>
                          </div>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/contact"
                          onClick={() => setInsightsDropdown(false)}
                          className="group/item flex items-start gap-3 p-2.5 rounded-xl hover:bg-blue-50/70 dark:hover:bg-slate-800/80 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-blue-100/70 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5 group-hover/item:bg-blue-600 group-hover/item:text-white transition-colors">
                            <Mail className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover/item:text-blue-600 dark:group-hover/item:text-blue-400 transition-colors">
                              Contact Us
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              Reach enterprise advisors &amp; support
                            </p>
                          </div>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/recruitment-board"
                          onClick={() => setInsightsDropdown(false)}
                          className="group/item flex items-start gap-3 p-2.5 rounded-xl hover:bg-blue-50/70 dark:hover:bg-slate-800/80 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-blue-100/70 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5 group-hover/item:bg-blue-600 group-hover/item:text-white transition-colors">
                            <LayoutGrid className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover/item:text-blue-600 dark:group-hover/item:text-blue-400 transition-colors">
                              Recruitment Board
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              Pipeline stages &amp; candidate board
                            </p>
                          </div>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Column 2: What We Do */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-lime-600 dark:text-lime-400 pb-1 border-b border-slate-100 dark:border-slate-800">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>What We Do</span>
                    </div>
                    <ul className="space-y-2">
                      <li>
                        <Link
                          to="/partner-registry"
                          onClick={() => setInsightsDropdown(false)}
                          className="group/item flex items-start gap-3 p-2.5 rounded-xl hover:bg-lime-50/70 dark:hover:bg-slate-800/80 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-lime-100/80 dark:bg-lime-950 text-lime-700 dark:text-lime-400 flex items-center justify-center shrink-0 mt-0.5 group-hover/item:bg-lime-600 group-hover/item:text-white transition-colors">
                            <Award className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover/item:text-lime-600 dark:group-hover/item:text-lime-400 transition-colors">
                              Partner Registry
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              Certified global partners directory
                            </p>
                          </div>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/faq"
                          onClick={() => setInsightsDropdown(false)}
                          className="group/item flex items-start gap-3 p-2.5 rounded-xl hover:bg-lime-50/70 dark:hover:bg-slate-800/80 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-lime-100/80 dark:bg-lime-950 text-lime-700 dark:text-lime-400 flex items-center justify-center shrink-0 mt-0.5 group-hover/item:bg-lime-600 group-hover/item:text-white transition-colors">
                            <HelpCircle className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover/item:text-lime-600 dark:group-hover/item:text-lime-400 transition-colors">
                              FAQ
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              Answers to platform &amp; tax questions
                            </p>
                          </div>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/blog"
                          onClick={() => setInsightsDropdown(false)}
                          className="group/item flex items-start gap-3 p-2.5 rounded-xl hover:bg-lime-50/70 dark:hover:bg-slate-800/80 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-lime-100/80 dark:bg-lime-950 text-lime-700 dark:text-lime-400 flex items-center justify-center shrink-0 mt-0.5 group-hover/item:bg-lime-600 group-hover/item:text-white transition-colors">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover/item:text-lime-600 dark:group-hover/item:text-lime-400 transition-colors">
                              Blog
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              Workforce trends, compliance &amp; tips
                            </p>
                          </div>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Column 3: Statutory */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 pb-1 border-b border-slate-100 dark:border-slate-800">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Statutory</span>
                    </div>
                    <ul className="space-y-1.5">
                      <li>
                        <Link
                          to="/privacy-policy"
                          onClick={() => setInsightsDropdown(false)}
                          className="group/item flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-slate-400 group-hover/item:text-blue-600 shrink-0" />
                          <span>Privacy Policy</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/terms-conditions"
                          onClick={() => setInsightsDropdown(false)}
                          className="group/item flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5 text-slate-400 group-hover/item:text-blue-600 shrink-0" />
                          <span>Terms &amp; Conditions</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/partners-agreement"
                          onClick={() => setInsightsDropdown(false)}
                          className="group/item flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          <Handshake className="w-3.5 h-3.5 text-slate-400 group-hover/item:text-blue-600 shrink-0" />
                          <span>Partner Agreement</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/partner-commission"
                          onClick={() => setInsightsDropdown(false)}
                          className="group/item flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          <Percent className="w-3.5 h-3.5 text-slate-400 group-hover/item:text-blue-600 shrink-0" />
                          <span>Partner Commission</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/refund-policy"
                          onClick={() => setInsightsDropdown(false)}
                          className="group/item flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          <Receipt className="w-3.5 h-3.5 text-slate-400 group-hover/item:text-blue-600 shrink-0" />
                          <span>Refund Policy</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Mega Menu Footer Note */}
                  <div className="col-span-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs px-1 text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-lime-500" />
                      GDPR, ISO 27001 &amp; African Labor Compliant
                    </span>
                    <button
                      onClick={() => { setInsightsDropdown(false); handleExpertClick(); }}
                      className="font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Consult Legal &amp; HR Advisory</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Action CTAs, Language Selector, Currency Selector & Theme Toggle */}
          <div className="hidden xl:flex items-center gap-1.5 shrink-0">
            {/* Country / Currency Selector Dropdown */}
            <CurrencySelector variant="compact" />

            {/* Language Dropdown */}
            <LanguageSelector variant="dropdown" />

            {/* Light / Dark Mode Toggle (compact icon so the header always fits) */}
            <ThemeToggle />

            {/* Explore Demo Button */}
            <a
              id="global-nav-explore-demo-btn"
              href="https://demo.scriptmaster.store/login"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-2 text-[12.5px] font-bold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              Explore Demo
            </a>

            {/* Book a Demo Button */}
            <button
              id="global-nav-book-demo-btn"
              type="button"
              onClick={handleDemoClick}
              className="px-2.5 py-2 text-[12.5px] font-bold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              Book a Demo
            </button>

            {/* Get Started Button */}
            <button
              id="global-nav-get-started-btn"
              type="button"
              onClick={handleGetStartedClick}
              className="px-3 py-2 text-[12.5px] font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-600/20 transition-all flex items-center gap-1.5 group cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Get Started</span>
              <div className="w-1.5 h-1.5 rounded-full bg-lime-400 group-hover:scale-125 transition-transform" />
            </button>
          </div>

          {/* Mobile Header Controls */}
          <div className="flex xl:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5">
              <CurrencySelector variant="compact" />
              <LanguageSelector variant="dropdown" />
            </div>
            <ThemeToggle />
            <button
              id="global-mobile-quick-start-btn"
              type="button"
              onClick={handleGetStartedClick}
              className="hidden min-[400px]:inline-flex px-3 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Get Started
            </button>
            <button
              id="global-mobile-menu-toggle-btn"
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 -mr-1 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="global-mobile-drawer"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer (portaled so the blurred header can't trap position:fixed) */}
      {typeof document !== 'undefined' && createPortal(
        <div
          className={`xl:hidden fixed inset-0 z-[1000] ${mobileMenuOpen ? '' : 'pointer-events-none'}`}
          aria-hidden={!mobileMenuOpen}
        >
          {/* Backdrop */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className={`absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
          />

          {/* Panel */}
          <aside
            id="global-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className={`absolute top-0 right-0 h-full w-full max-w-sm flex flex-col bg-white dark:bg-slate-950 shadow-2xl transition-transform duration-300 ease-out ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} aria-label="NextSoftHr Home">
                <img src="/next-soft-logo.png" alt="NextSoftHr" className="h-8 w-auto object-contain" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 -mr-1 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-4">
              {/* Primary links */}
              <nav className="space-y-1" aria-label="Primary">
                {PRIMARY_LINKS.map(({ to, label }) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3 py-3 text-[15px] font-semibold rounded-xl transition-colors ${
                      isActive(to)
                        ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-slate-900 font-bold'
                        : 'text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-900'
                    }`}
                  >
                    <span>{label}</span>
                    <ArrowRight className="w-4 h-4 opacity-40" />
                  </Link>
                ))}
              </nav>

              {/* Insights accordion */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => setMobileInsightsExpanded(!mobileInsightsExpanded)}
                  aria-expanded={mobileInsightsExpanded}
                  className={`w-full flex items-center justify-between px-3 py-3 text-[15px] font-bold rounded-xl cursor-pointer ${
                    isInsightsActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-800 dark:text-slate-100'
                  }`}
                >
                  <span>Insights</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${mobileInsightsExpanded ? 'rotate-180 text-blue-600' : 'text-slate-400'}`} />
                </button>

                {mobileInsightsExpanded && (
                  <div className="pt-1 pb-2 space-y-4">
                    {INSIGHT_GROUPS.map((group) => (
                      <div key={group.title}>
                        <div className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 ${group.headingClass}`}>
                          {group.title}
                        </div>
                        <div className="space-y-0.5">
                          {group.links.map(({ to, label, icon: Icon }) => (
                            <Link
                              key={to}
                              to={to}
                              onClick={() => setMobileMenuOpen(false)}
                              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-lg transition-colors ${
                                isActive(to)
                                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-slate-900'
                                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
                              }`}
                            >
                              <Icon className={`w-4 h-4 shrink-0 ${group.iconClass}`} />
                              <span>{label}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Preferences */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 space-y-2">
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-lime-600" />
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Currency</span>
                  </div>
                  <div className="overflow-x-auto -mx-1 px-1">
                    <CurrencySelector variant="segmented" />
                  </div>
                </div>

                <div className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 space-y-2">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Language</span>
                  </div>
                  <div className="overflow-x-auto -mx-1 px-1">
                    <LanguageSelector variant="segmented" />
                  </div>
                </div>

                <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Theme</span>
                  <ThemeToggle variant="segmented" />
                </div>
              </div>
            </div>

            {/* Sticky CTAs */}
            <div className="shrink-0 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 bg-white dark:bg-slate-950">
              <a
                href="https://demo.scriptmaster.store/login"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-sm font-bold text-slate-800 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-center"
              >
                Explore Demo
              </a>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); handleDemoClick(); }}
                className="py-2.5 text-sm font-bold text-slate-800 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Book a Demo
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); handleGetStartedClick(); }}
                className="col-span-2 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-600/20 cursor-pointer"
              >
                Get Started
              </button>
            </div>
          </aside>
        </div>,
        document.body
      )}

      {/* Built-in Fallback Demo Modal for pages without modal handlers */}
      <DemoModal
        isOpen={localDemoOpen}
        onClose={() => setLocalDemoOpen(false)}
      />

      {/* Built-in Fallback Get Started Modal */}
      <GetStartedModal
        isOpen={localGetStartedOpen}
        onClose={() => setLocalGetStartedOpen(false)}
      />
    </>
  );
};
