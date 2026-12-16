import React from "react";

interface LogoProps {
  variant?: "light" | "dark" | "auto";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const NextSofthrLogo: React.FC<LogoProps> = ({
  size = "md",
  className = "",
}) => {
  const heightSizes = {
    sm: "h-8",
    md: "h-10",
    lg: "h-12",
  };

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/next-soft-logo.png"
        alt="NextSoftHr — Powering People. Driving Businesses"
        className={`${heightSizes[size]} w-auto object-contain transition-transform duration-200`}
      />
    </div>
  );
};

export default NextSofthrLogo;
