import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import NextSofthrLogo from './components/NextSofthrLogo';
import BrandExperience from './components/BrandExperience';
import SignInCard from './components/SignInCard';
import LanguageSelector from './components/LanguageSelector';
import ConnectionStatus from './components/ConnectionStatus';
import ThemeToggle from './components/ThemeToggle';
import ForgotPasswordModal from './components/ForgotPasswordModal';
import CreateAccountModal from './components/CreateAccountModal';
import LegalModal, { LegalModalType } from './components/LegalModal';
import DashboardPreview from './components/DashboardPreview';
import Footer from './components/Footer';
import { TestimonialSlider } from './components/TestimonialSlider';
import SessionTimeoutToast from './components/SessionTimeoutToast';
import { translations, LanguageKey } from './data/translations';
import { useDeviceIdentifier } from './hooks/useDeviceIdentifier';
import { ToastProvider } from './components/ToastNotification';
import { TwoStepVerification } from '../../components/TwoStepVerification';
import { useTheme } from '../homepage/context/ThemeContext';
import { useLanguage as useGlobalLanguage } from '../homepage/context/LanguageContext';

function SignInContent() {
  const { language: globalLang, setLanguage: setGlobalLang } = useGlobalLanguage();
  const currentLang = (globalLang in translations ? globalLang : 'en') as LanguageKey;
  const setCurrentLang = (lang: LanguageKey) => {
    if (lang === 'en' || lang === 'fr' || lang === 'pt' || lang === 'es') {
      setGlobalLang(lang);
    }
  };
  const [pendingAuthEmail, setPendingAuthEmail] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Hook identifying browser and device (e.g. 'Chrome on macOS') for security transparency
  const deviceInfo = useDeviceIdentifier();

  // Shared Global Theme State
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const location = useLocation();

  // Modal dialog states
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [isCreateAccountOpen, setIsCreateAccountOpen] = useState(false);
  const [legalModalType, setLegalModalType] = useState<LegalModalType>(null);

  useEffect(() => {
    setIsCreateAccountOpen(false);
  }, [location.pathname, location.search]);

  const t = translations[currentLang] || translations.en;
  const isRtl = currentLang === 'ar';

  // Step 2: Full-screen Two-Step Verification Authentication Page after Sign In
  if (pendingAuthEmail && !userEmail) {
    return (
      <TwoStepVerification
        email={pendingAuthEmail}
        onVerifySuccess={() => {
          setUserEmail(pendingAuthEmail);
          setPendingAuthEmail(null);
        }}
        onBack={() => setPendingAuthEmail(null)}
        backLabel="Back to Sign In"
      />
    );
  }

  // Step 3: If user verified 2FA, render the live enterprise NextSofthr dashboard
  if (userEmail) {
    return (
      <DashboardPreview
        userEmail={userEmail}
        onSignOut={() => {
          setUserEmail(null);
          setPendingAuthEmail(null);
        }}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen w-full bg-slate-50 dark:bg-[#08101e] flex flex-col antialiased text-[#0b1528] dark:text-slate-100 selection:bg-[#caff33] selection:text-[#003366] relative transition-colors duration-200"
    >
      {/* Mobile Top Brand Header (Shown only on small screens < lg) */}
      <header className="sticky top-0 z-40 lg:hidden w-full bg-gradient-to-r from-[#002244] via-[#003366] to-[#004494] text-white px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center justify-between shadow-md animate-fade-in-down">
        <Link to="/" aria-label="NextSoftHr Home" className="shrink-0">
          <NextSofthrLogo variant="light" size="sm" showTagline={true} />
        </Link>
        <div className="flex items-center gap-2">
          {/* Theme Toggle on mobile header */}
          <ThemeToggle isDark={isDark} onToggle={toggleTheme} variant="dark" />
          {/* Visual Connection Status Indicator for Mobile Navbar */}
          <ConnectionStatus variant="dark" />
          <LanguageSelector
            currentLang={currentLang}
            onLanguageChange={setCurrentLang}
            variant="dark"
          />
        </div>
      </header>

      {/* Main Split-Screen Container */}
      <div className="flex-1 flex flex-col lg:flex-row w-full min-h-[calc(100vh-60px)] lg:min-h-screen">
        {/* Left Side: Brand Experience (50% on desktop) - Step 1 in Desktop Entrance Sequence */}
        <section className="hidden lg:block lg:w-1/2 relative shrink-0 animate-fade-in-left">
          <BrandExperience t={t} />
        </section>

        {/* Right Side: Sign In Panel (50% on desktop) - Step 2 & 3 in Staggered Sequence */}
        <section className="lg:w-1/2 flex-1 flex flex-col justify-between bg-gradient-to-b from-[#f0f7ff]/70 via-white to-slate-50 dark:from-[#0a1222] dark:via-[#0c1628] dark:to-[#08101e] p-4 sm:p-6 lg:px-8 lg:pt-5 lg:pb-6 overflow-y-auto transition-colors duration-200">
          {/* Desktop Top Utility Bar: Home Link, Connection Status, Language Switcher & Theme Toggle */}
          <div className="hidden lg:flex items-center justify-between gap-2.5 w-full mb-3">
            <Link
              to="/"
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0056b3] dark:hover:text-[#caff33] transition-colors"
            >
              ← Back to Home
            </Link>
            <div className="flex items-center gap-2.5">
              <ConnectionStatus variant="light" />
              <LanguageSelector
                currentLang={currentLang}
                onLanguageChange={setCurrentLang}
                variant="light"
              />
              <ThemeToggle isDark={isDark} onToggle={toggleTheme} variant="light" />
            </div>
          </div>

          {/* Centered Sign In Card - Step 3 in Sequence */}
          <div className="pt-0 pb-3 sm:pb-5 flex flex-col items-center justify-start animate-fade-in-up animation-delay-200">
            <SignInCard
              t={t}
              onSuccessLogin={(email) => setPendingAuthEmail(email || 'executive@nextsofthr.com')}
              onForgotPassword={() => setIsForgotPasswordOpen(true)}
              onCreateAccount={() => setIsCreateAccountOpen(true)}
            />

            {/* Mobile-Only Testimonial Slider (Shows the 3 customer stories on smaller screens) */}
            <div className="lg:hidden w-full max-w-[480px] mx-auto mt-6">
              <TestimonialSlider variant="adaptive" />
            </div>
          </div>

          {/* Footer Component with 'Recently Accessed From' security transparency - Step 4 */}
          <div className="w-full pt-6 animate-fade-in-up animation-delay-300">
            <Footer
              t={t}
              onOpenLegal={(type) => setLegalModalType(type)}
              deviceInfo={deviceInfo}
            />
          </div>
        </section>
      </div>


      {/* Session Inactivity Timeout Toast */}
      <SessionTimeoutToast
        warningDurationSeconds={120}
        idleTimeoutSeconds={45}
        autoDemo={true}
      />

      {/* Modals & Dialogs */}
      <ForgotPasswordModal
        isOpen={isForgotPasswordOpen}
        onClose={() => setIsForgotPasswordOpen(false)}
      />

      <CreateAccountModal
        isOpen={isCreateAccountOpen}
        onClose={() => setIsCreateAccountOpen(false)}
        onSuccess={(email) => {
          setUserEmail(email);
        }}
      />

      <LegalModal
        type={legalModalType}
        onClose={() => setLegalModalType(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <SignInContent />
    </ToastProvider>
  );
}
