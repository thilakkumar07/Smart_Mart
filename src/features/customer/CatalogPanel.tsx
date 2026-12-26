import { Minus, Plus, Search, SlidersHorizontal } from 'lucide-react';
import type {
  AisleDefinition,
  Category,
  Product,
  ProductAvailabilityFilter,
  StoreConfig,
} from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { AvailabilityBadge } from '../../components/common/AvailabilityBadge';
import { CategoryIcon } from '../../components/common/CategoryIcon';
import { PaginationBar } from '../../components/common/PaginationBar';
import { ProductImage } from '../../components/common/ProductImage';

interface CatalogPanelProps {
  store: StoreConfig;
  categories: Category[];
  aisles: AisleDefinition[];
  aisleMap: ReadonlyMap<string, AisleDefinition>;
  products: Product[];
  totalProducts: number;
  page: number;
  limit: number;
  onPageChange: (nextPage: number) => void;
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
  selectedAisleId: string;
  onSelectAisle: (aisleId: string) => void;
  selectedAvailability: ProductAvailabilityFilter;
  onSelectAvailability: (availability: ProductAvailabilityFilter) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onResetFilters: () => void;
  isLoading: boolean;
  quantityByProductId: ReadonlyMap<string, number>;
  onAddItem: (productId: string) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
}

export function CatalogPanel({
  store,
  categories,
  aisles,
  aisleMap,
  products,
  totalProducts,
  page,
  limit,
  onPageChange,
  selectedCategoryId,
  onSelectCategory,
  selectedAisleId,
  onSelectAisle,
  selectedAvailability,
  onSelectAvailability,
  searchQuery,
  onSearchChange,
  onResetFilters,
  isLoading,
  quantityByProductId,
  onAddItem,
  onUpdateQuantity,
}: CatalogPanelProps) {
  return (
    <section
      aria-label="Product catalog"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
    >
      {/* Search bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search products, brands, SKU..."
            aria-label="Search products"
            className="h-10 w-full rounded-xl border border-border bg-surface-muted pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={onResetFilters}
          title="Reset all filters"
          aria-label="Reset search, category, aisle, and stock filters"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-muted text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Category filter chips */}
      <div
        role="group"
        aria-label="Filter by category"
        className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:thin]"
      >
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          aria-pressed={selectedCategoryId === 'all'}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
            selectedCategoryId === 'all'
              ? 'bg-primary text-white shadow-sm'
              : 'border border-border bg-surface-muted text-ink-secondary hover:bg-surface-hover hover:text-ink'
          }`}
        >
          All
        </button>
        {categories.map((category) => {
          const isActive = selectedCategoryId === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.id)}
              aria-pressed={isActive}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'border border-border bg-surface-muted text-ink-secondary hover:bg-surface-hover hover:text-ink'
              }`}
            >
              <CategoryIcon iconKey={category.iconKey} className="h-3.5 w-3.5" />
              <span>{category.name}</span>
            </button>
          );
        })}
      </div>

      {/* Aisle & Stock status dropdowns */}
      <div className="grid grid-cols-2 gap-2">
        <label className="sr-only" htmlFor="catalog-aisle-filter">
          Filter by aisle
        </label>
        <select
          id="catalog-aisle-filter"
          value={selectedAisleId}
          onChange={(event) => onSelectAisle(event.target.value)}
          className="h-9 rounded-xl border border-border bg-surface-muted px-2.5 text-xs font-semibold text-ink-secondary focus:border-primary focus:bg-surface focus:outline-none"
        >
          <option value="all">All Aisles</option>
          {aisles.map((aisle) => (
            <option key={aisle.id} value={aisle.id}>
              Aisle {aisle.code}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="catalog-stock-filter">
          Filter by stock status
        </label>
        <select
          id="catalog-stock-filter"
          value={selectedAvailability}
          onChange={(event) =>
            onSelectAvailability(event.target.value as ProductAvailabilityFilter)
          }
          className="h-9 rounded-xl border border-border bg-surface-muted px-2.5 text-xs font-semibold text-ink-secondary focus:border-primary focus:bg-surface focus:outline-none"
        >
          <option value="all">All Stock</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      {/* Product grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-xl border border-border bg-surface-muted/70"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-strong bg-surface-muted/50 px-4 py-8 text-center text-sm text-ink-muted">
          No matching products found.{' '}
          <button
            type="button"
            onClick={onResetFilters}
            className="font-bold text-primary hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {products.map((product) => {
            const quantity = quantityByProductId.get(product.id) ?? 0;
            const aisle = aisleMap.get(product.aisleId);
            const isOutOfStock = product.availability === 'out_of_stock';

            return (
              <article
                key={product.id}
                className={`flex flex-col justify-between rounded-xl border p-2.5 transition-colors ${
                  isOutOfStock
                    ? 'border-border bg-surface-muted/50 opacity-85'
                    : quantity > 0
                      ? 'border-primary/40 bg-primary-soft/25'
                      : 'border-border bg-canvas/60 hover:border-primary/40 hover:bg-surface'
                }`}
              >
                <div className="relative mb-2 flex items-center justify-center rounded-lg bg-surface p-2">
                  <ProductImage product={product} className="h-14 w-14" />
                  {product.availability !== 'in_stock' && (
                    <span className="absolute right-1 top-1">
                      <AvailabilityBadge availability={product.availability} compact />
                    </span>
                  )}
                  {aisle && (
                    <span className="absolute bottom-1 left-1 rounded-md bg-surface-muted px-1.5 py-0.5 text-[10px] font-bold text-ink-secondary">
                      {aisle.code}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="min-w-0 leading-tight">
                    <h3 className="truncate text-sm font-bold text-ink">{product.name}</h3>
                    <p className="text-xs font-semibold text-ink-secondary">
                      {formatCurrency(product.price, store)}
                    </p>
                  </div>

                  {quantity > 0 ? (
                    <div className="flex h-8 items-center justify-between rounded-lg border border-primary/30 bg-surface px-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                        aria-label={`Decrease ${product.name} quantity`}
                        className="flex h-6 w-6 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted hover:text-ink"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="text-xs font-extrabold text-primary">{quantity}</span>
                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                        aria-label={`Increase ${product.name} quantity`}
                        className="flex h-6 w-6 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted hover:text-ink disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => onAddItem(product.id)}
                      aria-label={`Add ${product.name} to shopping list`}
                      className="flex h-8 w-full items-center justify-center gap-1 rounded-lg bg-primary text-xs font-bold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-border disabled:text-ink-muted"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isOutOfStock ? 'Unavailable' : 'Add'}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <PaginationBar
        page={page}
        limit={limit}
        total={totalProducts}
        onPageChange={onPageChange}
      />
    </section>
  );
}
