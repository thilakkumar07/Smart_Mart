import { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Layers, PackageCheck, RefreshCw } from 'lucide-react';
import type { AisleDefinition, Category, Product, StoreConfig } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { AvailabilityBadge } from '../../components/common/AvailabilityBadge';
import { ProductImage } from '../../components/common/ProductImage';

interface OwnerAnalyticsSectionProps {
  store: StoreConfig;
  products: Product[];
  categories: Category[];
  aisles: AisleDefinition[];
  onFilterByAisle: (aisleId: string) => void;
  onQuickRestock: (product: Product) => Promise<void>;
}

/**
 * Dynamic store inventory insights derived strictly from canonical service data.
 */
export function OwnerAnalyticsSection({
  store,
  products,
  categories,
  aisles,
  onFilterByAisle,
  onQuickRestock,
}: OwnerAnalyticsSectionProps) {
  const aisleStats = useMemo(() => {
    return aisles.map((aisle) => {
      const assigned = products.filter(
        (product) =>
          product.aisleId === aisle.id && product.availability !== 'inactive',
      );
      const usedShelves = new Set(assigned.map((item) => item.shelfNumber)).size;
      const lowCount = assigned.filter((item) => item.availability === 'low_stock').length;
      const outCount = assigned.filter(
        (item) => item.availability === 'out_of_stock',
      ).length;
      const occupancyPct =
        aisle.shelfCount > 0
          ? Math.min(100, Math.round((usedShelves / aisle.shelfCount) * 100))
          : 0;

      return {
        aisle,
        skuCount: assigned.length,
        usedShelves,
        lowCount,
        outCount,
        occupancyPct,
      };
    });
  }, [aisles, products]);

  const categoryStats = useMemo(() => {
    return categories.map((category) => {
      const items = products.filter(
        (product) =>
          product.categoryId === category.id && product.availability !== 'inactive',
      );
      const inStock = items.filter((item) => item.availability === 'in_stock').length;
      const low = items.filter((item) => item.availability === 'low_stock').length;
      const out = items.filter((item) => item.availability === 'out_of_stock').length;
      const avgPrice =
        items.length > 0
          ? items.reduce((sum, item) => sum + item.price, 0) / items.length
          : 0;

      return {
        category,
        total: items.length,
        inStock,
        low,
        out,
        avgPrice,
      };
    });
  }, [categories, products]);

  const alerts = useMemo(() => {
    return products
      .filter(
        (product) =>
          product.availability === 'out_of_stock' ||
          product.availability === 'low_stock',
      )
      .sort((a, b) =>
        a.availability === b.availability
          ? a.name.localeCompare(b.name)
          : a.availability === 'out_of_stock'
            ? -1
            : 1,
      );
  }, [products]);

  const aisleMap = useMemo(
    () => new Map(aisles.map((aisle) => [aisle.id, aisle])),
    [aisles],
  );

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {/* Aisle & Shelf Capacity Overview */}
      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-ink">
            <Layers className="h-4 w-4 text-primary" aria-hidden="true" />
            Aisle Shelf Capacity
          </h2>
          <span className="text-[11px] font-semibold text-ink-muted">
            {aisles.length} aisles
          </span>
        </div>

        <ul className="flex flex-col gap-2.5">
          {aisleStats.map((stat) => (
            <li key={stat.aisle.id}>
              <button
                type="button"
                onClick={() => onFilterByAisle(stat.aisle.id)}
                className="w-full rounded-xl border border-border bg-canvas/60 p-2.5 text-left transition-colors hover:border-primary/40 hover:bg-primary-soft/30"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-ink">
                    Aisle {stat.aisle.code}{' '}
                    <span className="font-medium text-ink-muted">
                      &bull; {stat.aisle.name}
                    </span>
                  </span>
                  <span className="shrink-0 font-bold text-primary">
                    {stat.usedShelves}/{stat.aisle.shelfCount} shelves
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className={`h-full rounded-full transition-all ${
                      stat.outCount > 0
                        ? 'bg-danger'
                        : stat.lowCount > 0
                          ? 'bg-warning'
                          : 'bg-primary'
                    }`}
                    style={{ width: `${stat.occupancyPct}%` }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-ink-muted">
                  <span>{stat.skuCount} active SKUs</span>
                  <span>
                    {stat.outCount > 0 && (
                      <span className="font-bold text-danger">
                        {stat.outCount} out
                      </span>
                    )}
                    {stat.outCount > 0 && stat.lowCount > 0 && ' · '}
                    {stat.lowCount > 0 && (
                      <span className="font-bold text-warning">
                        {stat.lowCount} low
                      </span>
                    )}
                    {stat.outCount === 0 && stat.lowCount === 0 && (
                      <span className="font-semibold text-success">Healthy</span>
                    )}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Category Stock Summary */}
      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-ink">
            <PackageCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            Category Stock Summary
          </h2>
          <span className="text-[11px] font-semibold text-ink-muted">
            {categories.length} categories
          </span>
        </div>

        <ul className="flex flex-col gap-2">
          {categoryStats.map((stat) => (
            <li
              key={stat.category.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-border bg-canvas/60 px-3 py-2 text-xs"
            >
              <div className="min-w-0 leading-tight">
                <div className="truncate font-bold text-ink">{stat.category.name}</div>
                <div className="text-[11px] text-ink-muted">
                  {stat.total} SKUs &bull; Avg {formatCurrency(stat.avgPrice, store)}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1 text-[10px] font-bold">
                <span className="rounded-full bg-success-soft px-2 py-0.5 text-success">
                  {stat.inStock}
                </span>
                {stat.low > 0 && (
                  <span className="rounded-full bg-warning-soft px-2 py-0.5 text-warning">
                    {stat.low}
                  </span>
                )}
                {stat.out > 0 && (
                  <span className="rounded-full bg-danger-soft px-2 py-0.5 text-danger">
                    {stat.out}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Low-Stock & Out-of-Stock Quick Restock */}
      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-ink">
            <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
            Stock Alerts
          </h2>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              alerts.length > 0
                ? 'bg-warning-soft text-warning'
                : 'bg-success-soft text-success'
            }`}
          >
            {alerts.length} {alerts.length === 1 ? 'alert' : 'alerts'}
          </span>
        </div>

        {alerts.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-success/40 bg-success-soft/50 p-6 text-center">
            <CheckCircle2 className="h-7 w-7 text-success" aria-hidden="true" />
            <div className="text-xs font-extrabold text-ink">All SKUs In Stock</div>
            <p className="text-[11px] text-ink-muted">
              No low-stock or out-of-stock alerts for {store.name}.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {alerts.map((product) => {
              const aisle = aisleMap.get(product.aisleId);
              return (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-canvas/60 p-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface p-1">
                      <ProductImage product={product} className="h-8 w-8" />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <div className="truncate text-xs font-bold text-ink">
                        {product.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <AvailabilityBadge availability={product.availability} compact />
                        <span className="text-[10px] font-medium text-ink-muted">
                          {aisle ? `Aisle ${aisle.code}` : 'Unassigned'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void onQuickRestock(product)}
                    className="flex h-8 shrink-0 items-center gap-1 rounded-lg bg-success px-2.5 text-[11px] font-bold text-white shadow-sm transition-colors hover:bg-success/90"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    <span>Restock</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
