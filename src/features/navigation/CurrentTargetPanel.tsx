import {
  Camera,
  CheckCircle2,
  ChevronRight,
  Flag,
  Footprints,
  Layers,
  MapPin,
  RotateCcw,
  SkipForward,
  Target,
} from 'lucide-react';
import type { AisleDefinition, Product, RouteStop } from '../../types';
import { formatDistance } from '../../utils/formatters';
import { ProductImage } from '../../components/common/ProductImage';

interface CurrentTargetPanelProps {
  product: Product | null;
  aisle: AisleDefinition | null;
  stop: RouteStop | null;
  totalStops: number;
  collectedCount: number;
  skippedCount: number;
  remainingCount: number;
  isCurrentCollected: boolean;
  isCurrentSkipped: boolean;
  onOpenCameraVerify: () => void;
  onConfirmCollection: () => void;
  onSkip: () => void;
  onUnskip: () => void;
  onNext: () => void;
  onCheckout: () => void;
}

export function CurrentTargetPanel({
  product,
  aisle,
  stop,
  totalStops,
  collectedCount,
  skippedCount,
  remainingCount,
  isCurrentCollected,
  isCurrentSkipped,
  onOpenCameraVerify,
  onConfirmCollection,
  onSkip,
  onUnskip,
  onNext,
  onCheckout,
}: CurrentTargetPanelProps) {
  const resolvedCount = collectedCount + skippedCount;
  const progressPercent = totalStops === 0 ? 0 : Math.round((resolvedCount / totalStops) * 100);
  const allResolved = totalStops > 0 && remainingCount === 0;

  return (
    <aside
      aria-label="Current navigation target"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
    >
      {/* Header badge */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white ${
            allResolved ? 'bg-success' : 'bg-primary'
          }`}
        >
          {allResolved ? (
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Target className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {allResolved ? 'Trip Complete' : 'Current Target'}
        </span>
        <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary">
          {resolvedCount} / {totalStops}
        </span>
      </div>

      {!product || !aisle || !stop ? (
        <div className="rounded-xl border border-dashed border-border-strong bg-surface-muted/50 px-4 py-8 text-center text-sm text-ink-muted">
          No active target selected. Enter or add products to build an optimized route.
        </div>
      ) : allResolved && remainingCount === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-success/30 bg-success-soft p-4 text-center">
          <CheckCircle2 className="h-10 w-10 text-success" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-ink">Ready for Self-Checkout</h2>
            <p className="text-xs text-ink-secondary">
              {collectedCount} collected
              {skippedCount > 0 ? ` • ${skippedCount} skipped` : ''}.
            </p>
          </div>
          <button
            type="button"
            onClick={onCheckout}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-success px-4 text-sm font-bold text-white shadow-sm hover:bg-success/90"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Complete Checkout</span>
          </button>
        </div>
      ) : (
        <>
          {/* Product summary */}
          <div className="flex items-center gap-3.5 rounded-xl bg-canvas p-3">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-surface p-1.5 shadow-sm">
              <ProductImage product={product} className="h-16 w-16" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-lg font-extrabold text-ink">{product.name}</h2>
              <p className="truncate text-xs font-medium text-ink-muted">{product.brand}</p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary-soft px-2 py-0.5 text-primary">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  Aisle {aisle.code}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-surface px-2 py-0.5 text-ink-secondary">
                  <Layers className="h-3 w-3" aria-hidden="true" />
                  Shelf {product.shelfNumber}
                </span>
              </div>
            </div>
          </div>

          {/* Distance & progress */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Footprints className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <div className="text-base font-extrabold text-ink">
                  {formatDistance(stop.distanceFromPrevMeters)}
                </div>
                <div className="text-[11px] font-medium text-ink-muted">to target</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-sm font-extrabold text-ink">{progressPercent}%</div>
              <div className="text-[11px] font-medium text-ink-muted">
                {remainingCount} pending
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-surface-muted"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Shopping list progress"
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Live Camera Verification CTA */}
          <button
            type="button"
            onClick={onOpenCameraVerify}
            className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-primary/35 bg-primary-soft/50 p-3.5 text-center transition-colors hover:border-primary hover:bg-primary-soft"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-primary shadow-sm">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-extrabold text-ink">Verify with Camera</span>
            <span className="text-[11px] text-ink-muted">
              Scan product or enter SKU {product.sku}
            </span>
          </button>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onConfirmCollection}
              className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow-sm transition-colors ${
                isCurrentCollected
                  ? 'bg-success hover:bg-success/90'
                  : 'bg-primary hover:bg-primary-hover'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{isCurrentCollected ? 'Collected (Next)' : 'Confirm & Next'}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              {isCurrentSkipped ? (
                <button
                  type="button"
                  onClick={onUnskip}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-warning/40 bg-warning-soft px-3 text-xs font-bold text-warning hover:bg-warning hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Restore</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSkip}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3 text-xs font-bold text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink"
                >
                  <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Skip</span>
                </button>
              )}
              <button
                type="button"
                onClick={onNext}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3 text-xs font-bold text-ink transition-colors hover:bg-surface-hover"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
