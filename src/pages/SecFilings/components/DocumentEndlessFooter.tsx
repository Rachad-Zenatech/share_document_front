import { Loader2 } from 'lucide-react';

interface DocumentEndlessFooterProps {
  hasMore: boolean;
  shownCount: number;
  totalCount: number;
  sentinelRef: (node: HTMLDivElement | null) => void;
}

export function DocumentEndlessFooter({
  hasMore,
  shownCount,
  totalCount,
  sentinelRef,
}: DocumentEndlessFooterProps) {
  if (!hasMore) return null;
  return (
    <div
      ref={sentinelRef}
      className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground"
    >
      <Loader2 className="w-3.5 h-3.5 animate-spin" />
      <span>
        Showing {shownCount} of {totalCount} documents
      </span>
    </div>
  );
}
