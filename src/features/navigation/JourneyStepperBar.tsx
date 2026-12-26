import { Check, Flag, Home, SkipForward } from 'lucide-react';
import type { CollectionStatus, Product, RoutePlan } from '../../types';

interface JourneyStepperBarProps {
  routePlan: RoutePlan;
  productMap: ReadonlyMap<string, Product>;
  statusByProductId: ReadonlyMap<string, CollectionStatus>;
  activeProductId: string | null;
  onSelectTarget: (productId: string) => void;
}

export function JourneyStepperBar({
  routePlan,
  productMap,
  statusByProductId,
  activeProductId,
  onSelectTarget,
}: JourneyStepperBarProps) {
  const totalStops = routePlan.stops.length;
  const collectedCount = routePlan.stops.filter(
    (stop) => statusByProductId.get(stop.productId) === 'collected',
  ).length;
  const progressPercent = totalStops === 0 ? 0 : Math.round((collectedCount / totalStops) * 100);

  return (
    <section
      aria-label="Shopping journey progress"
      className="grid gap-4 lg:grid-cols-[1fr_280px]"
    >
      {/* Horizontal stepper */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
        <ol className="flex min-w-max items-center gap-2 sm:gap-4">
          {/* Start node */}
          <li className="flex items-center gap-2 sm:gap-4">
            <div className="flex flex-col items-center gap-1 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white">
                <Home className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold text-ink-secondary">Start</span>
            </div>
            {totalStops > 0 && <span className="h-0.5 w-8 rounded-full bg-border sm:w-12" />}
          </li>

          {routePlan.stops.map((stop, index) => {
            const product = productMap.get(stop.productId);
            if (!product) return null;
            const status = statusByProductId.get(stop.productId) ?? 'pending';
            const isActive = stop.productId === activeProductId;
            const isCollected = status === 'collected';
            const isSkipped = status === 'skipped';

            return (
              <li key={stop.productId} className="flex items-center gap-2 sm:gap-4">
                <button
                  type="button"
                  onClick={() => onSelectTarget(stop.productId)}
                  aria-current={isActive ? 'step' : undefined}
                  className="group flex flex-col items-center gap-1 text-center"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-all ${
                      isCollected
                        ? 'border-success bg-success text-white'
                        : isActive
                          ? 'scale-105 border-primary bg-primary text-white shadow-sm'
                          : isSkipped
                            ? 'border-warning bg-warning-soft text-warning'
                            : 'border-border-strong bg-surface-muted text-ink-secondary group-hover:border-primary'
                    }`}
                  >
                    {isCollected ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : isSkipped ? (
                      <SkipForward className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      stop.order
                    )}
                  </span>
                  <span
                    className={`text-[11px] leading-tight ${
                      isActive ? 'font-bold text-primary' : 'font-semibold text-ink'
                    }`}
                  >
                    {product.name}
                  </span>
                  <span className="text-[10px] font-medium text-ink-muted">
                    ({stop.aisleCode})
                  </span>
                </button>
                {index < totalStops - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-0.5 w-8 rounded-full sm:w-12 ${
                      isCollected ? 'bg-success' : 'bg-border'
                    }`}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Collection summary card */}
      <div className="flex flex-col justify-center gap-2.5 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between text-sm font-bold text-ink">
          <span className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-primary" aria-hidden="true" />
            {collectedCount} / {totalStops} Collected
          </span>
          <span className="text-primary">{progressPercent}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-success transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="text-xs text-ink-muted">
          {totalStops === 0
            ? 'Add items to start tracking collection.'
            : collectedCount === totalStops
              ? 'All items collected — ready for checkout.'
              : `${totalStops - collectedCount} ${totalStops - collectedCount === 1 ? 'item' : 'items'} left on your route.`}
        </p>
      </div>
    </section>
  );
}
