import React, { useState, useEffect } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

export const ScrollControls: React.FC = () => {
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(true);

  useEffect(() => {
    const updateScrollState = () => {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setCanScrollUp(scrollY > 40);
      setCanScrollDown(scrollY < maxScroll - 40);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  const handleScrollUp = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollDown = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth',
    });
  };

  return (
    <div
      id="left-scroll-controls"
      aria-label="Page scroll navigation"
      className="fixed left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-1.5 p-1.5 rounded-2xl bg-white/90 dark:bg-[#0B132B]/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 shadow-lg transition-colors print:hidden"
    >
      <button
        type="button"
        id="scroll-up-btn"
        onClick={handleScrollUp}
        disabled={!canScrollUp}
        aria-label="Scroll to top"
        title="Scroll to top"
        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-[#0265DC] hover:text-white dark:hover:bg-[#0265DC] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-slate-700 dark:disabled:hover:text-slate-200 disabled:cursor-not-allowed transition-all active:scale-95 cursor-pointer"
      >
        <ArrowUp className="w-4 h-4 stroke-[2.5]" />
      </button>

      <div className="h-px bg-slate-200 dark:bg-slate-700/80 mx-1" />

      <button
        type="button"
        id="scroll-down-btn"
        onClick={handleScrollDown}
        disabled={!canScrollDown}
        aria-label="Scroll to bottom"
        title="Scroll to bottom"
        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-[#A3E635] hover:text-slate-950 dark:hover:bg-[#A3E635] dark:hover:text-slate-950 disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-slate-700 dark:disabled:hover:text-slate-200 disabled:cursor-not-allowed transition-all active:scale-95 cursor-pointer"
      >
        <ArrowDown className="w-4 h-4 stroke-[2.5]" />
      </button>
    </div>
  );
};
