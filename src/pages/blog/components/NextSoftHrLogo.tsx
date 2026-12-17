import React from 'react';

interface NextSoftHrLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dark' | 'light' | 'auto';
  showTagline?: boolean;
}

export const NextSoftHrLogo: React.FC<NextSoftHrLogoProps> = ({
  className = '',
  size = 'md',
}) => {
  const heightClasses = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-12',
  };

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/next-soft-logo.png"
        alt="NextSoftHr — Powering People. Driving Businesses"
        className={`${heightClasses[size]} w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]`}
      />
    </div>
  );
};
