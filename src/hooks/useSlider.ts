import { useCallback, useEffect, useRef, useState } from 'react';

/** Cards visible per page for the w-full / sm:w-1/2 / lg:w-1/4 slider layout. */
const perPageFor = (width: number) => (width < 640 ? 1 : width < 1024 ? 2 : 4);

/**
 * Paged slider state that follows the visible card count at each breakpoint,
 * plus touch-swipe handlers for the track viewport.
 */
export function useResponsiveSlider(itemCount: number) {
  const [itemsPerPage, setItemsPerPage] = useState(() =>
    typeof window === 'undefined' ? 4 : perPageFor(window.innerWidth)
  );
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(itemCount / itemsPerPage));

  useEffect(() => {
    const onResize = () => setItemsPerPage(perPageFor(window.innerWidth));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Keep the page in range when the per-page count changes
  useEffect(() => {
    setPage((p) => Math.min(p, totalPages - 1));
  }, [totalPages]);

  const goToPage = useCallback(
    (p: number) => setPage(Math.max(0, Math.min(p, totalPages - 1))),
    [totalPages]
  );

  // Last page is aligned to the end so it is always full
  const startIndex = Math.min(page * itemsPerPage, Math.max(0, itemCount - itemsPerPage));
  const shiftPercent = (startIndex * 100) / itemsPerPage;

  const touchStartX = useRef<number | null>(null);
  const swipeHandlers = {
    onTouchStart: (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; },
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchStartX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX.current;
      touchStartX.current = null;
      if (Math.abs(dx) > 40) goToPage(page + (dx < 0 ? 1 : -1));
    },
  };

  return { page, totalPages, itemsPerPage, goToPage, shiftPercent, swipeHandlers };
}
