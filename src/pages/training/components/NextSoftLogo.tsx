import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'white';
  showSubtitle?: boolean;
}

export const NextSoftLogo: React.FC<LogoProps> = ({
  className = '',
  variant = 'dark',
  showSubtitle = true,
}) => {
  const isWhite = variant === 'white';

  return (
    <div className={`inline-flex flex-col items-start select-none ${className}`}>
      <img
        src="/next-soft-logo.png"
        alt="NextSoftHr — Powering People. Driving Businesses"
        className="h-9 sm:h-10 w-auto object-contain"
      />
      {showSubtitle && (
        <span
          className={`text-[9px] font-bold tracking-[0.2em] uppercase mt-1 ${
            isWhite ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          Training Academy
        </span>
      )}
    </div>
  );
};
