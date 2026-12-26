import { CheckCircle2, Flag, Navigation, Route, Sparkles } from 'lucide-react';
import type { RoutePlan } from '../../types';
import { formatDistance, formatEstimatedTime } from '../../utils/formatters';

interface TurnByTurnBannerProps {
  routePlan: RoutePlan;
  onMarkNextCollected: () => void;
  onFocusNextStop: () => void;
}

export function TurnByTurnBanner({
  routePlan,
  onMarkNextCollected,
  onFocusNextStop,
}: TurnByTurnBannerProps) {
  const currentDirection = routePlan.directions[0] ?? null;

  if (!currentDirection) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-xs text-ink-muted shadow-[var(--shadow-card)]">
        <span className="flex items-center gap-2 font-medium">
          <Route className="h-4 w-4 text-primary" aria-hidden="true" />
          Add or enter products to generate your optimal in-store route.
        </span>
      </div>
    );
  }

  const isCheckout = currentDirection.kind === 'checkout';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-surface px-4 py-3 shadow-[var(--shadow-card)]">
      <button
        type="button"
        onClick={onFocusNextStop}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${
            isCheckout ? 'bg-success' : 'bg-primary'
          }`}
        >
          {isCheckout ? (
            <Flag className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Navigation className="h-5 w-5" aria-hidden="true" />
          )}
        </span>

        <div className="min-w-0 leading-tight">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-sm font-extrabold text-ink">
              {currentDirection.title}
            </span>
            <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-bold text-primary">
              {formatDistance(currentDirection.distanceMeters)}
            </span>
            {routePlan.distanceSavedMeters > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-bold text-success">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Saved {routePlan.distanceSavedMeters} m vs entry order
              </span>
            ) : (
              routePlan.orderedStops.length > 1 && (
                <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-bold text-ink-secondary">
                  {routePlan.isExactOptimal ? 'Optimal Route' : '2-Opt Route'}
                </span>
              )
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-ink-secondary">
            {currentDirection.detail} &bull; Remaining:{' '}
            <strong className="text-ink">
              {formatDistance(routePlan.totalDistanceMeters)}
            </strong>{' '}
            ({formatEstimatedTime(routePlan.estimatedMinutes)})
          </p>
        </div>
      </button>

      {!isCheckout && (
        <button
          type="button"
          onClick={onMarkNextCollected}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-success px-3.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-success/90"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>Mark Collected</span>
        </button>
      )}
    </div>
  );
}
