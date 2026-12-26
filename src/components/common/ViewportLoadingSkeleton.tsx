import { Box } from 'lucide-react';

interface ViewportLoadingSkeletonProps {
  compact?: boolean;
}

export function ViewportLoadingSkeleton({ compact = false }: ViewportLoadingSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading interactive 3D store map"
      className={`flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-gradient-to-b from-sky-50 to-surface-muted/80 p-6 text-center shadow-[var(--shadow-card)] ${
        compact
          ? 'h-[360px] sm:h-[420px]'
          : 'h-[430px] sm:h-[500px] lg:h-[560px]'
      }`}
    >
      <span className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-primary-soft text-primary shadow-sm">
        <Box className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-extrabold text-ink">Loading 3D Store Map...</p>
        <p className="text-xs text-ink-muted">
          Preparing Three.js floorplan and live route visualization
        </p>
      </div>
    </div>
  );
}
