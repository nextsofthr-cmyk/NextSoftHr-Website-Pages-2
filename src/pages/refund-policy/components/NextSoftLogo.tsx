import React from 'react';

interface NextSoftLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon-only' | 'monochrome-white';
  showTagline?: boolean;
}

export const NextSoftLogo: React.FC<NextSoftLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'full',
}) => {
  const heightMap = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-12',
    xl: 'h-14',
  };

  if (variant === 'icon-only') {
    return (
      <div className={`inline-flex items-center select-none ${className}`}>
        <img
          src="/nextsoft-new-icon.png"
          alt="NextSoftHr"
          className={`${heightMap[size]} w-auto object-contain`}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/next-soft-logo.png"
        alt="NextSoftHr — Powering People. Driving Businesses"
        className={`${heightMap[size]} w-auto object-contain transition-transform duration-200 hover:scale-[1.02]`}
      />
    </div>
  );
};
