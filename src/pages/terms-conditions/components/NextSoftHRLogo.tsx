import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'auto';
  size?: 'sm' | 'md' | 'lg';
}

export const NextSoftHRLogo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
}) => {
  const heightMap = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-12',
  };

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/next-soft-logo.png"
        alt="NextSoftHr — Powering People. Driving Businesses"
        className={`${heightMap[size]} w-auto object-contain`}
      />
    </div>
  );
};
