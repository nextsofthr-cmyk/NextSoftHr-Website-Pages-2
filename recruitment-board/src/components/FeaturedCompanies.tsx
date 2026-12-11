import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  CheckCircle, 
  Briefcase, 
  ArrowRight,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Company } from '../types';
import { getCompanyLogoStyle } from '../utils/companyLogoColors';

interface FeaturedCompaniesProps {
  companies: Company[];
  onSelectCompany: (company: Company) => void;
  onOpenEmployerRegister: () => void;
}

const ADDITIONAL_COMPANIES: Company[] = [
  {
    id: 'comp-9',
    name: 'Flutterwave Enterprise',
    logo: '',
    initials: 'FW',
    industry: 'Global Payments & Fintech',
    location: 'Victoria Island, Lagos & San Francisco',
    headquarters: 'Lagos & San Francisco',
    employeeCount: '900+ employees',
    website: 'https://flutterwave.com',
    isVerified: true,
    description: 'Leading payments technology company enabling global merchants and enterprises to accept and process multi-currency payments across Africa and beyond.',
    activeVacanciesCount: 7,
    perks: ['Global equity stock plan', 'Comprehensive family HMO', 'Remote work stipend', 'Annual wellness allowance']
  },
  {
    id: 'comp-10',
    name: 'MTN Digital Services',
    logo: '',
    initials: 'MT',
    industry: 'Telecommunications & Cloud',
    location: 'Ikoyi, Lagos & Johannesburg',
    headquarters: 'Ikoyi, Lagos',
    employeeCount: '5,000+ employees',
    website: 'https://mtn.ng',
    isVerified: true,
    description: 'Pan-African telecommunications and digital infrastructure powerhouse delivering 5G connectivity, MoMo fintech services, and enterprise cloud solutions.',
    activeVacanciesCount: 11,
    perks: ['Executive medical scheme', '13th month bonus', 'Data & device allowance', 'Sponsored certifications']
  },
  {
    id: 'comp-11',
    name: 'Access Holdings PLC',
    logo: '',
    initials: 'AH',
    industry: 'Commercial Banking & Finance',
    location: 'Oniru, Victoria Island, Lagos',
    headquarters: 'Victoria Island, Lagos',
    employeeCount: '6,500+ employees',
    website: 'https://accessbankplc.com',
    isVerified: true,
    description: 'Multinational financial services institution offering corporate investment banking, retail wealth management, and cross-border trade finance across 18 countries.',
    activeVacanciesCount: 9,
    perks: ['Staff mortgage facility', 'International training programs', 'Comprehensive HMO', 'Generous pension match']
  },
  {
    id: 'comp-12',
    name: 'Jumia Pan-Africa',
    logo: '',
    initials: 'JP',
    industry: 'E-Commerce & Logistics Tech',
    location: 'Ikeja, Lagos & Nairobi (Hybrid)',
    headquarters: 'Lagos, Nigeria',
    employeeCount: '3,200+ employees',
    website: 'https://group.jumia.com',
    isVerified: true,
    description: 'Pan-African e-commerce ecosystem connecting millions of consumers and sellers through an integrated marketplace, logistics network, and JumiaPay service.',
    activeVacanciesCount: 5,
    perks: ['Hybrid work model', 'Employee shopping discounts', 'Performance bonuses', 'Health & life insurance']
  }
];

export const FeaturedCompanies: React.FC<FeaturedCompaniesProps> = ({
  companies,
  onSelectCompany,
  onOpenEmployerRegister
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoadedMore, setIsLoadedMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const displayedCompaniesList = isLoadedMore
    ? [...companies, ...ADDITIONAL_COMPANIES]
    : companies;

  const filteredCompanies = displayedCompaniesList.filter((company) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      company.name.toLowerCase().includes(q) ||
      company.industry.toLowerCase().includes(q) ||
      company.location.toLowerCase().includes(q) ||
      company.headquarters.toLowerCase().includes(q) ||
      company.description.toLowerCase().includes(q) ||
      company.perks.some((p) => p.toLowerCase().includes(q))
    );
  });

  const ITEMS_PER_SLIDE = 4;
  const slides: Company[][] = [];
  for (let i = 0; i < filteredCompanies.length; i += ITEMS_PER_SLIDE) {
    slides.push(filteredCompanies.slice(i, i + ITEMS_PER_SLIDE));
  }
  const totalSlides = Math.max(slides.length, 1);
  const safeSlide = Math.min(currentSlide, totalSlides - 1);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev <= 0 ? totalSlides - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev >= totalSlides - 1 ? 0 : prev + 1));
  };

  const handleLoadMoreToggle = () => {
    if (!isLoadedMore) {
      setIsLoadingMore(true);
      setTimeout(() => {
        setIsLoadingMore(false);
        setIsLoadedMore(true);
        setCurrentSlide(2);
      }, 350);
    } else {
      setIsLoadedMore(false);
      setCurrentSlide(0);
    }
  };

  return (
    <section id="companies" className="py-20 bg-[#F8FAFC] dark:bg-[#090D16] border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Search Field */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-lime-400">
              Employer Directory
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#142B4A] dark:text-white tracking-tight mt-1">
              Discover Companies Hiring Now
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-1 max-w-xl">
              Connect with leading organizations leveraging NextSoftHR for talent acquisition, verified employee credentials, and workplace culture.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* Search Companies Input */}
            <div className="relative flex-1 sm:w-72 md:w-80">
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentSlide(0);
                }}
                placeholder="Search companies, industry, or city..."
                aria-label="Search companies"
                className="w-full pl-10 pr-9 py-2.5 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 shadow-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB] dark:focus:ring-blue-500 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentSlide(0);
                  }}
                  aria-label="Clear company search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={onOpenEmployerRegister}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#142B4A] hover:bg-[#1E3A5F] dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors shrink-0 cursor-pointer"
            >
              <Building2 className="w-4 h-4 text-blue-300 dark:text-blue-200" />
              <span>Showcase Your Company</span>
            </button>
          </div>
        </div>

        {/* Employer Cards Slider */}
        {filteredCompanies.length === 0 ? (
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-slate-800 text-[#2563EB] dark:text-blue-400 flex items-center justify-center mx-auto">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#142B4A] dark:text-white">
              No companies found matching "{searchQuery}"
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Try searching by another company name, industry sector (e.g. Fintech, Banking, SaaS), or city.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCurrentSlide(0);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <span>Reset Search</span>
            </button>
          </div>
        ) : (
          <div className="relative">
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${safeSlide * 100}%)` }}
              >
                {slides.map((slideCompanies, slideIdx) => (
                  <div
                    key={slideIdx}
                    className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-0.5 py-1"
                  >
                    {slideCompanies.map((company) => (
                      <div
                        key={company.id}
                        className="bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 hover:border-blue-300 dark:hover:border-lime-400/40 hover:shadow-lg dark:hover:shadow-black/60 transition-all duration-300 flex flex-col justify-between group cursor-pointer"
                        onClick={() => onSelectCompany(company)}
                      >
                        <div>
                          {/* Header: Colorful Logo Badge, Verified Badge */}
                          <div className="flex items-start justify-between gap-3">
                            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center font-bold text-sm tracking-wider transition-transform group-hover:scale-105 shrink-0 ${getCompanyLogoStyle(company)}`}>
                              {company.initials}
                            </div>
                            {company.isVerified && (
                              <span 
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-lime-700 dark:text-lime-400 bg-lime-50 dark:bg-lime-950/40 border border-lime-200/60 dark:border-lime-400/30 px-2 py-0.5 rounded-md"
                                title="Verified NextSoftHR Corporate Account"
                              >
                                <CheckCircle className="w-3 h-3" />
                                <span>Verified</span>
                              </span>
                            )}
                          </div>

                          <h3 className="text-base font-bold text-[#142B4A] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors mt-4">
                            {company.name}
                          </h3>

                          <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                            {company.industry}
                          </p>

                          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                            <span className="truncate">{company.location}</span>
                          </div>

                          <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                            {company.description}
                          </p>
                        </div>

                        {/* Footer: Vacancy Count & Action */}
                        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-200 flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-[#2563EB] dark:text-lime-400" />
                            <span className="tabular-nums font-bold text-[#2563EB] dark:text-lime-400">{company.activeVacanciesCount}</span> Open Roles
                          </span>

                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-[#2563EB] dark:group-hover:text-lime-400 flex items-center gap-1 transition-colors">
                            <span>View Profile</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Slider Pagination and Arrow Controls at the Bottom */}
            <div className="mt-8 flex items-center justify-center gap-4 pt-2">
              {/* Previous Arrow Button */}
              <button
                type="button"
                onClick={handlePrevSlide}
                aria-label="Previous companies slide"
                className="w-10 h-10 rounded-xl bg-white dark:bg-[#0F172A] hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-500 flex items-center justify-center shadow-xs transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Dot Indicators Between Arrow Buttons */}
              <div className="flex items-center gap-2 px-3 py-2">
                {Array.from({ length: totalSlides }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentSlide(idx)}
                    aria-label={`Company slide ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      safeSlide === idx
                        ? 'w-8 bg-[#2563EB] dark:bg-lime-400'
                        : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                    }`}
                  />
                ))}
              </div>

              {/* Next Arrow Button */}
              <button
                type="button"
                onClick={handleNextSlide}
                aria-label="Next companies slide"
                className="w-10 h-10 rounded-xl bg-white dark:bg-[#0F172A] hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-500 flex items-center justify-center shadow-xs transition-all cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Load More Button under the section */}
        {!searchQuery && (
          <div className="mt-10 flex flex-col items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleLoadMoreToggle}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-[#0F172A] hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-semibold rounded-xl shadow-xs hover:shadow transition-all cursor-pointer group"
            >
              {isLoadingMore ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
                  <span>Loading additional companies...</span>
                </>
              ) : isLoadedMore ? (
                <>
                  <span>Show Less Companies</span>
                  <ChevronUp className="w-4 h-4 text-[#2563EB] dark:text-blue-400 group-hover:-translate-y-0.5 transition-transform" />
                </>
              ) : (
                <>
                  <span>Load More Companies</span>
                  <ChevronDown className="w-4 h-4 text-[#2563EB] dark:text-blue-400 group-hover:translate-y-0.5 transition-transform" />
                </>
              )}
            </button>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isLoadedMore
                ? 'Showing all 12 verified corporate employers'
                : 'Showing 8 featured organizations · Click to load 4 more verified companies'}
            </p>
          </div>
        )}

      </div>
    </section>
  );
};
