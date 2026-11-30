import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Slices a list into incrementally larger batches as the user scrolls near a sentinel element.
 */
export function useInfiniteSlice<T>(
  items: T[],
  pageSize: number,
  resetDeps: readonly unknown[]
) {
  const [displayCount, setDisplayCount] = useState(pageSize);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    setDisplayCount(pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageSize, ...resetDeps]);

  useEffect(() => {
    return () => {
      observerRef.current?.disconnect();
    };
  }, []);

  const visibleItems = useMemo(
    () => items.slice(0, displayCount),
    [items, displayCount]
  );
  const hasMore = displayCount < items.length;

  const loadMoreRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) observerRef.current.disconnect();
      if (!node || !hasMore) return;
      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            setDisplayCount((prev) => prev + pageSize);
          }
        },
        { rootMargin: '200px' }
      );
      observerRef.current.observe(node);
    },
    [hasMore, pageSize]
  );

  return { visibleItems, hasMore, loadMoreRef };
}
