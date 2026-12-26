import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  Box,
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { ENV } from '../../config/env';
import { productService } from '../../services';
import type {
  AisleDefinition,
  Category,
  Product,
  ProductAvailability,
  ProductAvailabilityFilter,
  ProductInput,
  RoutePlan,
  StoreConfig,
  StoreLayout,
  ViewportMode,
} from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { AvailabilityBadge } from '../../components/common/AvailabilityBadge';
import { PaginationBar } from '../../components/common/PaginationBar';
import { ProductImage } from '../../components/common/ProductImage';
import { ViewportLoadingSkeleton } from '../../components/common/ViewportLoadingSkeleton';
import { OwnerAnalyticsSection } from './OwnerAnalyticsSection';
import { ProductFormModal } from './ProductFormModal';

const LazyStoreViewportShell = lazy(() => import('../../scene/StoreViewportShell'));

interface OwnerDashboardProps {
  store: StoreConfig;
  layout: StoreLayout;
  categories: Category[];
  /** Called after any product mutation so customer views stay in sync */
  onCatalogMutated: () => Promise<void>;
  onNotify?: (message: string, tone?: 'success' | 'info') => void;
  ecoMode?: boolean;
}

const OWNER_PAGE_SIZE = 8;

export function OwnerDashboard({
  store,
  layout,
  categories,
  onCatalogMutated,
  onNotify,
  ecoMode = false,
}: OwnerDashboardProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [allStoreProducts, setAllStoreProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [aisleFilter, setAisleFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<ProductAvailabilityFilter>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showMapPreview, setShowMapPreview] = useState(true);
  const [previewMode, setPreviewMode] = useState<ViewportMode>('3d');

  const ownerPreviewRoute: RoutePlan = useMemo(
    () => ({
      storeId: store.id,
      stops: [],
      orderedStops: [],
      waypoints: [],
      completedWaypoints: [],
      totalDistanceMeters: 0,
      entryOrderDistanceMeters: 0,
      distanceSavedMeters: 0,
      isExactOptimal: true,
      estimatedMinutes: 0,
      estimatedTimeMinutes: 0,
      currentNextStop: null,
      shopperPosition: layout.entrance,
      checkoutPoint: layout.checkoutPoint,
      directions: [],
    }),
    [store.id, layout.entrance, layout.checkoutPoint],
  );
  const emptyCollected = useMemo(() => new Set<string>(), []);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    for (const category of categories) map.set(category.id, category);
    return map;
  }, [categories]);

  const aisleMap = useMemo(() => {
    const map = new Map<string, AisleDefinition>();
    for (const aisle of layout.aisles) map.set(aisle.id, aisle);
    return map;
  }, [layout.aisles]);

  async function refreshOwnerData(targetPage: number = page) {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [pageResult, fullResult] = await Promise.all([
        productService.getProducts({
          storeId: store.id,
          categoryId: categoryFilter,
          aisleId: aisleFilter,
          availability: stockFilter,
          includeInactive: true,
          search: searchQuery,
          page: targetPage,
          limit: OWNER_PAGE_SIZE,
        }),
        productService.getProducts({
          storeId: store.id,
          includeInactive: true,
          page: 1,
          limit: 500,
        }),
      ]);
      setProducts(pageResult.data);
      setTotal(pageResult.total);
      setPage(pageResult.page);
      setAllStoreProducts(fullResult.data);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to load store inventory.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void refreshOwnerData(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.id, categoryFilter, aisleFilter, stockFilter, searchQuery, page]);

  const kpis = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    let inactive = 0;
    for (const item of allStoreProducts) {
      if (item.availability === 'in_stock') inStock += 1;
      else if (item.availability === 'low_stock') lowStock += 1;
      else if (item.availability === 'out_of_stock') outOfStock += 1;
      else inactive += 1;
    }
    return {
      total: allStoreProducts.length,
      inStock,
      lowStock,
      outOfStock,
      inactive,
    };
  }, [allStoreProducts]);

  // Reset owner filters cleanly whenever the active store changes
  useEffect(() => {
    setCategoryFilter('all');
    setAisleFilter('all');
    setStockFilter('all');
    setSearchQuery('');
    setPage(1);
    setEditingProduct(null);
    setIsFormOpen(false);
  }, [store.id]);

  function showToast(message: string) {
    setFeedback(message);
    onNotify?.(message, 'success');
    window.setTimeout(() => {
      setFeedback((current) => (current === message ? null : current));
    }, 3000);
  }

  async function handleSaveProduct(input: ProductInput, existingId: string | null) {
    if (existingId) {
      await productService.updateProduct(existingId, input, store.id);
      showToast(`Updated "${input.name}".`);
    } else {
      await productService.createProduct(input);
      showToast(`Added "${input.name}" to catalog.`);
    }
    setIsFormOpen(false);
    setEditingProduct(null);
    await refreshOwnerData(existingId ? page : 1);
    await onCatalogMutated();
  }

  async function handleQuickAvailabilityChange(
    product: Product,
    nextStatus: ProductAvailability,
  ) {
    try {
      await productService.toggleProductAvailability(product.id, nextStatus, store.id);
      showToast(`"${product.name}" marked as ${nextStatus.replace('_', ' ')}.`);
      await refreshOwnerData(page);
      await onCatalogMutated();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to update stock status.',
      );
    }
  }

  async function handleQuickAisleChange(product: Product, nextAisleId: string) {
    const aisle = aisleMap.get(nextAisleId);
    if (!aisle) return;
    const clampedShelf = Math.min(product.shelfNumber, aisle.shelfCount);

    try {
      await productService.updateProduct(
        product.id,
        { aisleId: nextAisleId, shelfNumber: clampedShelf },
        store.id,
      );
      showToast(`Moved "${product.name}" to Aisle ${aisle.code}.`);
      await refreshOwnerData(page);
      await onCatalogMutated();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to reassign aisle.',
      );
    }
  }

  async function handleResetDemoCatalog() {
    await productService.resetMockProducts();
    showToast('Demo catalog restored to default seed products.');
    setPage(1);
    await refreshOwnerData(1);
    await onCatalogMutated();
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header & backend-enforced auth disclaimer */}
      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-ink">
            {store.name} &mdash; Inventory Manager
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Manage products, prices, stock status, and aisle assignments via{' '}
            <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11px] text-ink">
              productService
            </code>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ENV.USE_MOCK_DATA && (
            <button
              type="button"
              onClick={handleResetDemoCatalog}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3 text-xs font-bold text-ink-secondary hover:bg-surface-hover hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setIsFormOpen(true);
            }}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-bold text-white shadow-sm hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        </div>
      </section>

      <div className="flex items-start gap-2.5 rounded-xl border border-primary/25 bg-primary-soft/50 px-4 py-3 text-xs text-ink-secondary">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          <strong className="text-ink">Frontend Demo Role Switch:</strong> This view uses
          mock <code className="font-mono text-[11px]">authService</code> state for
          preview. In production, store-owner authentication and role checks must be
          enforced by the MERN backend (JWT + RBAC middleware).
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-[var(--shadow-card)]">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
            Total SKUs
          </div>
          <div className="mt-1 text-2xl font-extrabold text-ink">{kpis.total}</div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-[var(--shadow-card)]">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-success">
            In Stock
          </div>
          <div className="mt-1 text-2xl font-extrabold text-success">{kpis.inStock}</div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-[var(--shadow-card)]">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-warning">
            Low Stock
          </div>
          <div className="mt-1 text-2xl font-extrabold text-warning">{kpis.lowStock}</div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-[var(--shadow-card)]">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-danger">
            Out of Stock
          </div>
          <div className="mt-1 text-2xl font-extrabold text-danger">{kpis.outOfStock}</div>
        </div>
        <div className="col-span-2 rounded-2xl border border-border bg-surface p-3.5 shadow-[var(--shadow-card)] sm:col-span-1">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
            Inactive
          </div>
          <div className="mt-1 text-2xl font-extrabold text-ink-secondary">
            {kpis.inactive}
          </div>
        </div>
      </div>

      {/* Feedback / Error banners */}
      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-success/30 bg-success-soft px-4 py-2.5 text-xs font-bold text-success"
        >
          {feedback}
        </div>
      )}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-2.5 text-xs font-bold text-danger"
        >
          {errorMessage}
        </div>
      )}

      {/* Aisle Capacity, Category Summary & Quick Restock Alerts */}
      <OwnerAnalyticsSection
        store={store}
        products={allStoreProducts}
        categories={categories}
        aisles={layout.aisles}
        onFilterByAisle={(aisleId) => {
          setAisleFilter(aisleId);
          setPage(1);
        }}
        onQuickRestock={(product) => handleQuickAvailabilityChange(product, 'in_stock')}
      />

      {/* Owner 3D Layout & Shelf Placement Preview */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
        <button
          type="button"
          onClick={() => setShowMapPreview((prev) => !prev)}
          className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-surface-muted/50"
        >
          <div className="flex items-center gap-2">
            <Box className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="text-sm font-extrabold text-ink">
              3D Aisle &amp; Shelf Placement Preview
            </span>
            <span className="hidden rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary sm:inline">
              Click any aisle to filter or pin to edit
            </span>
          </div>
          {showMapPreview ? (
            <ChevronUp className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          )}
        </button>

        {showMapPreview && (
          <div className="border-t border-border p-3">
            <Suspense fallback={<ViewportLoadingSkeleton compact />}>
              <LazyStoreViewportShell
                store={store}
                layout={layout}
                routePlan={ownerPreviewRoute}
                products={allStoreProducts.filter((p) => p.availability !== 'inactive')}
                viewportMode={previewMode}
                onViewportModeChange={setPreviewMode}
                activeProductId={null}
                selectedAisleId={aisleFilter === 'all' ? null : aisleFilter}
                collectedIds={emptyCollected}
                ownerPreviewMode
                ecoMode={ecoMode}
                onSelectAisle={(aisleId) => {
                  setAisleFilter(aisleId || 'all');
                  setPage(1);
                }}
                onSelectProduct={(productId) => {
                  const match = allStoreProducts.find((item) => item.id === productId);
                  if (match) {
                    setEditingProduct(match);
                    setIsFormOpen(true);
                  }
                }}
              />
            </Suspense>
          </div>
        )}
      </section>

      {/* Filter toolbar + table */}
      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="grid gap-2.5 md:grid-cols-[1fr_160px_150px_160px]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search by product name, brand, or SKU..."
              aria-label="Search owner catalog"
              className="h-10 w-full rounded-xl border border-border bg-surface-muted pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-primary focus:bg-surface focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            aria-label="Filter by category"
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-border bg-surface-muted px-3 text-xs font-semibold text-ink-secondary focus:border-primary focus:bg-surface focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={aisleFilter}
            aria-label="Filter by aisle"
            onChange={(event) => {
              setAisleFilter(event.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-border bg-surface-muted px-3 text-xs font-semibold text-ink-secondary focus:border-primary focus:bg-surface focus:outline-none"
          >
            <option value="all">All Aisles</option>
            {layout.aisles.map((aisle) => (
              <option key={aisle.id} value={aisle.id}>
                Aisle {aisle.code}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            aria-label="Filter by stock status"
            onChange={(event) => {
              setStockFilter(event.target.value as ProductAvailabilityFilter);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-border bg-surface-muted px-3 text-xs font-semibold text-ink-secondary focus:border-primary focus:bg-surface focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                <th className="pb-2.5 pr-3">Product</th>
                <th className="pb-2.5 pr-3">Category</th>
                <th className="pb-2.5 pr-3">Price</th>
                <th className="pb-2.5 pr-3">Aisle Assignment</th>
                <th className="pb-2.5 pr-3">Stock Status</th>
                <th className="pb-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-ink-muted">
                    Loading inventory...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-ink-muted">
                    No products match the current filters.
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const category = categoryMap.get(product.categoryId);
                  return (
                    <tr key={product.id} className="hover:bg-canvas/60">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface p-1">
                            <ProductImage product={product} className="h-9 w-9" />
                          </div>
                          <div className="min-w-0 leading-tight">
                            <div className="font-bold text-ink">{product.name}</div>
                            <div className="text-[11px] text-ink-muted">
                              {product.brand} &bull; {product.sku}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 pr-3 text-xs font-semibold text-ink-secondary">
                        {category?.name ?? '—'}
                      </td>

                      <td className="py-3 pr-3 text-sm font-bold text-ink">
                        {formatCurrency(product.price, store)}
                      </td>

                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-1.5">
                          <select
                            aria-label={`Assign aisle for ${product.name}`}
                            value={product.aisleId}
                            onChange={(event) =>
                              void handleQuickAisleChange(product, event.target.value)
                            }
                            className="h-8 rounded-lg border border-border bg-surface-muted px-2 text-xs font-semibold text-ink focus:border-primary focus:bg-surface focus:outline-none"
                          >
                            {layout.aisles.map((aisle) => (
                              <option key={aisle.id} value={aisle.id}>
                                Aisle {aisle.code}
                              </option>
                            ))}
                          </select>
                          <span className="text-[11px] font-medium text-ink-muted">
                            S{product.shelfNumber}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2">
                          <AvailabilityBadge availability={product.availability} />
                          <select
                            aria-label={`Change stock status for ${product.name}`}
                            value={product.availability}
                            onChange={(event) =>
                              void handleQuickAvailabilityChange(
                                product,
                                event.target.value as ProductAvailability,
                              )
                            }
                            className="h-8 rounded-lg border border-border bg-surface-muted px-2 text-[11px] font-semibold text-ink-secondary focus:border-primary focus:bg-surface focus:outline-none"
                          >
                            <option value="in_stock">In Stock</option>
                            <option value="low_stock">Low Stock</option>
                            <option value="out_of_stock">Out of Stock</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </div>
                      </td>

                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setIsFormOpen(true);
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-bold text-ink hover:border-primary hover:bg-primary-soft hover:text-primary"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          page={page}
          limit={OWNER_PAGE_SIZE}
          total={total}
          onPageChange={setPage}
        />
      </section>

      {isFormOpen && (
        <ProductFormModal
          store={store}
          categories={categories}
          aisles={layout.aisles}
          editingProduct={editingProduct}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  );
}
