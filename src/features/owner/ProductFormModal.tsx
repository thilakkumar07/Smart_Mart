import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { imageService } from '../../services';
import type {
  AisleDefinition,
  Category,
  Product,
  ProductAvailability,
  ProductInput,
  StoreConfig,
} from '../../types';
import { ProductImage } from '../../components/common/ProductImage';

interface ProductFormModalProps {
  store: StoreConfig;
  categories: Category[];
  aisles: AisleDefinition[];
  /** Existing product when editing; null when adding a new product */
  editingProduct: Product | null;
  onCancel: () => void;
  onSave: (input: ProductInput, existingId: string | null) => Promise<void>;
}

interface FormErrors {
  name?: string;
  brand?: string;
  sku?: string;
  price?: string;
  categoryId?: string;
  aisleId?: string;
  shelfNumber?: string;
  imageUrl?: string;
  submit?: string;
}

export function ProductFormModal({
  store,
  categories,
  aisles,
  editingProduct,
  onCancel,
  onSave,
}: ProductFormModalProps) {
  const presets = imageService.getLocalSvgPresets();

  const [name, setName] = useState(editingProduct?.name ?? '');
  const [brand, setBrand] = useState(editingProduct?.brand ?? '');
  const [sku, setSku] = useState(editingProduct?.sku ?? '');
  const [description, setDescription] = useState(editingProduct?.description ?? '');
  const [price, setPrice] = useState(
    editingProduct ? String(editingProduct.price) : '',
  );
  const [categoryId, setCategoryId] = useState(
    editingProduct?.categoryId ?? categories[0]?.id ?? '',
  );
  const [aisleId, setAisleId] = useState(
    editingProduct?.aisleId ?? aisles[0]?.id ?? '',
  );
  const [shelfNumber, setShelfNumber] = useState(
    editingProduct ? String(editingProduct.shelfNumber) : '1',
  );
  const [availability, setAvailability] = useState<ProductAvailability>(
    editingProduct?.availability ?? 'in_stock',
  );
  const [imageUrl, setImageUrl] = useState(editingProduct?.imageUrl ?? '');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCancel();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  const selectedAisle = aisles.find((item) => item.id === aisleId);

  function validate(): ProductInput | null {
    const nextErrors: FormErrors = {};

    const trimmedName = name.trim();
    const trimmedBrand = brand.trim();
    const trimmedSku = sku.trim();
    const numericPrice = Number(price);
    const numericShelf = Number(shelfNumber);

    if (!trimmedName) nextErrors.name = 'Product name is required.';
    if (!trimmedBrand) nextErrors.brand = 'Brand name is required.';
    if (!trimmedSku) nextErrors.sku = 'SKU is required.';

    if (price.trim() === '' || Number.isNaN(numericPrice) || !Number.isFinite(numericPrice)) {
      nextErrors.price = 'Enter a valid numeric price.';
    } else if (numericPrice < 0) {
      nextErrors.price = 'Price cannot be negative.';
    }

    if (!categoryId) nextErrors.categoryId = 'Choose a category.';
    if (!aisleId || !selectedAisle) nextErrors.aisleId = 'Choose a valid aisle.';

    const maxShelf = selectedAisle?.shelfCount ?? 10;
    if (
      !Number.isInteger(numericShelf) ||
      numericShelf < 1 ||
      numericShelf > maxShelf
    ) {
      nextErrors.shelfNumber = `Shelf must be between 1 and ${maxShelf}.`;
    }

    if (!imageService.isValidImageUrlInput(imageUrl)) {
      nextErrors.imageUrl = 'Enter an http(s) URL, relative path, or leave blank for fallback.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return null;

    return {
      storeId: store.id,
      name: trimmedName,
      brand: trimmedBrand,
      sku: trimmedSku,
      description: description.trim() || `${trimmedBrand} ${trimmedName}`,
      price: numericPrice,
      categoryId,
      aisleId,
      shelfNumber: numericShelf,
      availability,
      imageUrl: imageUrl.trim() || undefined,
    };
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const payload = validate();
    if (!payload) return;

    setIsSaving(true);
    try {
      await onSave(payload, editingProduct?.id ?? null);
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        submit:
          error instanceof Error ? error.message : 'Unable to save product.',
      }));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-elevated)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 id="product-form-title" className="text-base font-extrabold text-ink">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="text-xs text-ink-muted">
              Changes reflect immediately across customer catalog, lists, and route map.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close product form"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Live Image Preview */}
            <div className="flex items-center gap-4 rounded-xl border border-border bg-canvas p-3 sm:col-span-2">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-surface p-1.5 shadow-sm">
                <ProductImage
                  product={{
                    id: editingProduct?.id ?? 'new-product',
                    name: name || 'Product preview',
                    categoryId,
                    imageUrl: imageUrl.trim() || undefined,
                  }}
                  className="h-16 w-16"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <label
                  htmlFor="pf-preset"
                  className="block text-xs font-bold text-ink"
                >
                  Quick Local SVG Preset
                </label>
                <select
                  id="pf-preset"
                  value={presets.some((p) => p.src === imageUrl) ? imageUrl : ''}
                  onChange={(event) => {
                    if (event.target.value) setImageUrl(event.target.value);
                  }}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-ink focus:border-primary focus:outline-none"
                >
                  <option value="">Choose a local SVG icon...</option>
                  {presets.map((preset) => (
                    <option key={preset.src} value={preset.src}>
                      {preset.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-ink-muted">
                  Leave custom URL blank to use the category fallback automatically.
                </p>
              </div>
            </div>

            {/* Name */}
            <div className="space-y-1">
              <label htmlFor="pf-name" className="text-xs font-bold text-ink">
                Product Name *
              </label>
              <input
                id="pf-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Organic Honey"
                className="h-10 w-full rounded-xl border border-border bg-surface-muted px-3 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
              />
              {errors.name && (
                <p className="text-[11px] font-semibold text-danger">{errors.name}</p>
              )}
            </div>

            {/* Brand */}
            <div className="space-y-1">
              <label htmlFor="pf-brand" className="text-xs font-bold text-ink">
                Brand *
              </label>
              <input
                id="pf-brand"
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                placeholder="e.g. Fresh & Pure"
                className="h-10 w-full rounded-xl border border-border bg-surface-muted px-3 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
              />
              {errors.brand && (
                <p className="text-[11px] font-semibold text-danger">{errors.brand}</p>
              )}
            </div>

            {/* SKU */}
            <div className="space-y-1">
              <label htmlFor="pf-sku" className="text-xs font-bold text-ink">
                SKU *
              </label>
              <input
                id="pf-sku"
                value={sku}
                onChange={(event) => setSku(event.target.value)}
                placeholder="e.g. SM-DAI-003"
                className="h-10 w-full rounded-xl border border-border bg-surface-muted px-3 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
              />
              {errors.sku && (
                <p className="text-[11px] font-semibold text-danger">{errors.sku}</p>
              )}
            </div>

            {/* Price */}
            <div className="space-y-1">
              <label htmlFor="pf-price" className="text-xs font-bold text-ink">
                Price ({store.currency}) *
              </label>
              <input
                id="pf-price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="e.g. 60"
                className="h-10 w-full rounded-xl border border-border bg-surface-muted px-3 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
              />
              {errors.price && (
                <p className="text-[11px] font-semibold text-danger">{errors.price}</p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label htmlFor="pf-category" className="text-xs font-bold text-ink">
                Category *
              </label>
              <select
                id="pf-category"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-surface-muted px-3 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="text-[11px] font-semibold text-danger">{errors.categoryId}</p>
              )}
            </div>

            {/* Availability */}
            <div className="space-y-1">
              <label htmlFor="pf-status" className="text-xs font-bold text-ink">
                Stock Status
              </label>
              <select
                id="pf-status"
                value={availability}
                onChange={(event) =>
                  setAvailability(event.target.value as ProductAvailability)
                }
                className="h-10 w-full rounded-xl border border-border bg-surface-muted px-3 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
              >
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
                <option value="inactive">Inactive (Hidden from shoppers)</option>
              </select>
            </div>

            {/* Aisle */}
            <div className="space-y-1">
              <label htmlFor="pf-aisle" className="text-xs font-bold text-ink">
                Assigned Aisle *
              </label>
              <select
                id="pf-aisle"
                value={aisleId}
                onChange={(event) => setAisleId(event.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-surface-muted px-3 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
              >
                {aisles.map((aisle) => (
                  <option key={aisle.id} value={aisle.id}>
                    Aisle {aisle.code} — {aisle.name}
                  </option>
                ))}
              </select>
              {errors.aisleId && (
                <p className="text-[11px] font-semibold text-danger">{errors.aisleId}</p>
              )}
            </div>

            {/* Shelf */}
            <div className="space-y-1">
              <label htmlFor="pf-shelf" className="text-xs font-bold text-ink">
                Shelf Number (1&ndash;{selectedAisle?.shelfCount ?? 5}) *
              </label>
              <input
                id="pf-shelf"
                type="number"
                min="1"
                max={selectedAisle?.shelfCount ?? 5}
                value={shelfNumber}
                onChange={(event) => setShelfNumber(event.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-surface-muted px-3 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
              />
              {errors.shelfNumber && (
                <p className="text-[11px] font-semibold text-danger">{errors.shelfNumber}</p>
              )}
            </div>

            {/* Image URL */}
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="pf-image" className="text-xs font-bold text-ink">
                Image URL or Path (Optional)
              </label>
              <input
                id="pf-image"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="/assets/placeholders/generic.svg or https://..."
                className="h-10 w-full rounded-xl border border-border bg-surface-muted px-3 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
              />
              {errors.imageUrl && (
                <p className="text-[11px] font-semibold text-danger">{errors.imageUrl}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="pf-desc" className="text-xs font-bold text-ink">
                Description
              </label>
              <textarea
                id="pf-desc"
                rows={2}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Short product description..."
                className="w-full rounded-xl border border-border bg-surface-muted px-3 py-2 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          {errors.submit && (
            <div className="mt-3 rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-xs font-semibold text-danger">
              {errors.submit}
            </div>
          )}

          {/* Actions */}
          <div className="mt-5 flex items-center justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="h-10 rounded-xl border border-border bg-surface-muted px-4 text-xs font-bold text-ink-secondary hover:bg-surface-hover hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="h-10 rounded-xl bg-primary px-5 text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60"
            >
              {isSaving
                ? 'Saving...'
                : editingProduct
                  ? 'Save Changes'
                  : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
