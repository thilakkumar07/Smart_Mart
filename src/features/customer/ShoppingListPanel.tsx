import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Layers,
  List,
  Minus,
  Play,
  Plus,
  ReceiptText,
  Route,
  ShoppingBag,
  SkipForward,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AisleDefinition,
  CheckoutSummary,
  CollectionStatus,
  Product,
  RoutePlan,
  ShoppingListEntry,
  StoreConfig,
} from '../../types';
import {
  formatCurrency,
  formatDistance,
  formatEstimatedTime,
} from '../../utils/formatters';
import { computeCartTotals, groupEntriesByAisle } from '../../utils/shoppingHelpers';
import { ProductImage } from '../../components/common/ProductImage';

interface ShoppingListPanelProps {
  store: StoreConfig;
  entries: ShoppingListEntry[];
  productMap: ReadonlyMap<string, Product>;
  aisleMap: ReadonlyMap<string, AisleDefinition>;
  routePlan: RoutePlan;
  activeProductId: string | null;
  lastReceipt: CheckoutSummary | null;
  onDismissReceipt: () => void;
  onSelectTarget: (productId: string) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onToggleCollected: (productId: string, nextStatus: CollectionStatus) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  onStartJourney: () => void;
  variant?: 'vertical' | 'horizontal';
}

export function ShoppingListPanel({
  store,
  entries,
  productMap,
  aisleMap,
  routePlan,
  activeProductId,
  lastReceipt,
  onDismissReceipt,
  onSelectTarget,
  onUpdateQuantity,
  onToggleCollected,
  onRemoveItem,
  onClearCart,
  onCheckout,
  onStartJourney,
  variant = 'vertical',
}: ShoppingListPanelProps) {
  const [groupByAisle, setGroupByAisle] = useState(true);

  const totals = useMemo(
    () => computeCartTotals(entries, productMap),
    [entries, productMap],
  );

  const aisleGroups = useMemo(
    () => groupEntriesByAisle(entries, productMap, aisleMap),
    [entries, productMap, aisleMap],
  );

  if (variant === 'horizontal') {
    return (
      <section
        aria-label="Your shopping list"
        className="rounded-2xl border border-border bg-surface p-3.5 shadow-[var(--shadow-card)]"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold leading-tight text-ink">
                Your Shopping List
              </h2>
              <p className="text-[11px] text-ink-muted">
                {totals.remainingUniqueCount} remaining &bull;{' '}
                {formatCurrency(totals.subtotalAmount, store)}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-white">
            {totals.totalQuantity}
          </span>
        </div>

        {entries.length === 0 ? (
          <p className="py-2 text-xs text-ink-muted">
            Add products from the catalog to build your smart route.
          </p>
        ) : (
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
            {entries.map((entry) => {
              const product = productMap.get(entry.productId);
              if (!product) return null;
              const aisle = aisleMap.get(product.aisleId);
              const isTarget = activeProductId === product.id;
              const isCollected = entry.status === 'collected';

              return (
                <div
                  key={entry.productId}
                  className={`flex shrink-0 items-center gap-2 rounded-xl border px-2 py-2 transition-colors ${
                    isTarget
                      ? 'border-primary bg-primary-soft'
                      : 'border-border bg-canvas/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onToggleCollected(product.id, isCollected ? 'pending' : 'collected')
                    }
                    aria-label={
                      isCollected
                        ? `Mark ${product.name} as pending`
                        : `Mark ${product.name} as collected`
                    }
                    className="shrink-0"
                  >
                    {isCollected ? (
                      <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                    ) : (
                      <Circle className="h-4 w-4 text-border-strong" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectTarget(product.id)}
                    className="flex items-center gap-2 text-left"
                  >
                    <ProductImage product={product} className="h-8 w-8 shrink-0" />
                    <div className="min-w-0 leading-tight">
                      <div
                        className={`truncate text-xs font-bold ${
                          isCollected ? 'text-ink-muted line-through' : 'text-ink'
                        }`}
                      >
                        {product.name}
                      </div>
                      <span className="text-[10px] text-ink-muted">
                        {aisle ? aisle.code : '—'} &bull; &times;{entry.quantity}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="rounded-md p-1 text-ink-muted hover:bg-surface-hover hover:text-danger"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  function renderEntryRow(entry: ShoppingListEntry, product: Product) {
    const aisle = aisleMap.get(product.aisleId);
    const isTarget = activeProductId === product.id;
    const isCollected = entry.status === 'collected';

    return (
      <li
        key={entry.productId}
        className={`flex flex-col gap-2 rounded-xl border p-2.5 transition-colors ${
          isTarget
            ? 'border-primary bg-primary-soft/60'
            : 'border-border bg-canvas/50 hover:bg-surface-muted/60'
        }`}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onToggleCollected(product.id, isCollected ? 'pending' : 'collected')
            }
            aria-label={
              isCollected
                ? `Mark ${product.name} as pending`
                : `Mark ${product.name} as collected`
            }
            className="shrink-0 rounded-full p-0.5 hover:bg-surface"
          >
            {isCollected ? (
              <CheckCircle2 className="h-4.5 w-4.5 text-success" aria-hidden="true" />
            ) : entry.status === 'skipped' ? (
              <SkipForward className="h-4 w-4 text-warning" aria-hidden="true" />
            ) : (
              <Circle className="h-4.5 w-4.5 text-border-strong" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTarget(product.id)}
            className="flex min-w-0 flex-1 items-center gap-2 text-left"
          >
            <ProductImage product={product} className="h-9 w-9 shrink-0" />
            <div className="min-w-0 flex-1 leading-tight">
              <div
                className={`truncate text-sm font-semibold ${
                  isCollected ? 'text-ink-muted line-through' : 'text-ink'
                }`}
              >
                {product.name}
              </div>
              <p className="text-[11px] text-ink-muted">
                {aisle ? `Aisle ${aisle.code}` : 'Unassigned'} &bull; Shelf{' '}
                {product.shelfNumber}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onRemoveItem(product.id)}
            aria-label={`Remove ${product.name} from shopping list`}
            className="rounded-lg p-1 text-ink-muted transition-colors hover:bg-danger-soft hover:text-danger"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-border/60 pt-2">
          <div className="flex items-center gap-1 rounded-lg border border-border bg-surface px-1 py-0.5">
            <button
              type="button"
              onClick={() => onUpdateQuantity(product.id, entry.quantity - 1)}
              aria-label={`Decrease quantity for ${product.name}`}
              className="flex h-6 w-6 items-center justify-center rounded text-ink-secondary hover:bg-surface-muted"
            >
              <Minus className="h-3 w-3" aria-hidden="true" />
            </button>
            <span className="min-w-5 text-center text-xs font-extrabold text-ink">
              {entry.quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(product.id, entry.quantity + 1)}
              aria-label={`Increase quantity for ${product.name}`}
              className="flex h-6 w-6 items-center justify-center rounded text-ink-secondary hover:bg-surface-muted"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          <span className="text-xs font-bold text-ink">
            {formatCurrency(product.price * entry.quantity, store)}
          </span>
        </div>
      </li>
    );
  }

  return (
    <section
      aria-label="Your shopping list"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
    >
      {/* Header + grouping toggle */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-sm font-bold text-ink">Your Shopping List</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-bold text-ink-secondary">
            {totals.totalQuantity} qty
          </span>
          <button
            type="button"
            onClick={() => setGroupByAisle((prev) => !prev)}
            title={groupByAisle ? 'Switch to flat list' : 'Group by aisle'}
            aria-label={groupByAisle ? 'Show flat list' : 'Group list by aisle'}
            aria-pressed={groupByAisle}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface-muted text-ink-secondary hover:bg-surface-hover hover:text-ink"
          >
            {groupByAisle ? (
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <List className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Receipt banner after mock checkout */}
      {lastReceipt && (
        <div className="rounded-xl border border-success/30 bg-success-soft p-3 text-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 font-extrabold text-success">
              <ReceiptText className="h-4 w-4" aria-hidden="true" />
              <span>Order Recorded ({lastReceipt.orderId})</span>
            </div>
            <button
              type="button"
              onClick={onDismissReceipt}
              aria-label="Dismiss checkout summary"
              className="text-ink-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1 text-ink-secondary">
            {lastReceipt.itemCount} items &bull;{' '}
            <strong className="text-ink">
              {formatCurrency(lastReceipt.totalAmount, store)}
            </strong>{' '}
            ({lastReceipt.collectedCount}/{lastReceipt.uniqueCount} collected)
          </p>
        </div>
      )}

      {/* List contents */}
      {entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-strong bg-surface-muted/50 px-3 py-6 text-center text-xs text-ink-muted">
          Your shopping list is empty. Add products from the catalog above.
        </div>
      ) : groupByAisle ? (
        <div className="flex flex-col gap-3">
          {aisleGroups.map((group) => (
            <div key={group.aisleId} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between px-1 text-[11px] font-bold">
                <span className="text-primary">
                  Aisle {group.aisleCode}{' '}
                  <span className="font-medium text-ink-muted">
                    &bull; {group.collectedCount}/{group.totalCount}
                  </span>
                </span>
                <span className="text-ink-secondary">
                  {formatCurrency(group.subtotal, store)}
                </span>
              </div>
              <ul className="flex flex-col gap-1.5">
                {group.items.map(({ entry, product }) => renderEntryRow(entry, product))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {entries.map((entry) => {
            const product = productMap.get(entry.productId);
            if (!product) return null;
            return renderEntryRow(entry, product);
          })}
        </ul>
      )}

      {/* Totals & Actions */}
      <div className="flex flex-col gap-2 border-t border-border pt-3">
        <div className="flex items-center justify-between text-xs font-medium text-ink-secondary">
          <span>
            Subtotal ({totals.remainingUniqueCount} remaining)
          </span>
          <span className="text-sm font-extrabold text-ink">
            {formatCurrency(totals.subtotalAmount, store)}
          </span>
        </div>

        <button
          type="button"
          disabled={entries.length === 0}
          onClick={onStartJourney}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover disabled:bg-border disabled:text-ink-muted"
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          <span>Start Shopping Journey</span>
        </button>

        {entries.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCheckout}
              className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-success/30 bg-success-soft px-2 text-xs font-bold text-success transition-colors hover:bg-success hover:text-white"
            >
              <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Checkout</span>
            </button>
            <button
              type="button"
              onClick={onClearCart}
              className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted px-2 text-xs font-bold text-ink-secondary transition-colors hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        )}

        {entries.length > 0 && (
          <div className="flex items-center justify-between px-1 text-[11px] font-medium text-ink-muted">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Est. Time: {formatEstimatedTime(routePlan.estimatedTimeMinutes)}
            </span>
            <span className="flex items-center gap-1">
              <Route className="h-3.5 w-3.5" aria-hidden="true" />
              Total: {formatDistance(routePlan.totalDistanceMeters)}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
