/**
 * Central product and category image registry.
 *
 * Phase 2 uses original, locally hosted SVG vector illustrations stored under
 * `/public/assets/placeholders/` so that:
 *   - No copyrighted brand imagery or watermarked stock assets are used.
 *   - No card depends on brittle external hotlinks (works offline reliably).
 *   - Every product card has a guaranteed fallback if an imageUrl is missing or fails.
 *
 * When real photography is desired later, curated royalty-free / open-license
 * URLs (e.g., Open Food Facts, Wikimedia Commons, Pexels, Unsplash) or
 * owner-uploaded assets can be stored per product in `product.imageUrl` after
 * verifying license and attribution terms.
 */

export interface ImageSourceMeta {
  src: string;
  source: 'original-svg';
  license: 'project-original';
  altHint: string;
}

export const DEFAULT_PRODUCT_PLACEHOLDER = '/assets/placeholders/generic.svg';

/** Maps stable product IDs to local fallback SVG illustrations. */
export const PRODUCT_IMAGE_MAP: Record<string, string> = {
  'prod-milk-01': '/assets/placeholders/milk.svg',
  'prod-bread-01': '/assets/placeholders/bread.svg',
  'prod-eggs-01': '/assets/placeholders/eggs.svg',
  'prod-rice-01': '/assets/placeholders/rice.svg',
  'prod-apples-01': '/assets/placeholders/apples.svg',
  'prod-yogurt-01': '/assets/placeholders/yogurt.svg',
  'prod-pasta-01': '/assets/placeholders/pasta.svg',
  'prod-tea-01': '/assets/placeholders/tea.svg',
  'prod-bananas-01': '/assets/placeholders/bananas.svg',
  'prod-coffee-01': '/assets/placeholders/coffee.svg',
  'prod-oats-01': '/assets/placeholders/oats.svg',
  'prod-oil-01': '/assets/placeholders/olive-oil.svg',
};

/** Maps stable category IDs to category-level fallback illustrations. */
export const CATEGORY_FALLBACK_IMAGE_MAP: Record<string, string> = {
  'cat-dairy': '/assets/placeholders/milk.svg',
  'cat-bakery': '/assets/placeholders/bread.svg',
  'cat-grains': '/assets/placeholders/rice.svg',
  'cat-produce': '/assets/placeholders/apples.svg',
  'cat-breakfast': '/assets/placeholders/eggs.svg',
  'cat-beverages': '/assets/placeholders/tea.svg',
};

/** Quick picker options for the Store Owner form to assign safe local SVGs. */
export const LOCAL_SVG_PRESETS: Array<{ label: string; src: string }> = [
  { label: 'Generic Basket', src: DEFAULT_PRODUCT_PLACEHOLDER },
  { label: 'Milk Carton', src: '/assets/placeholders/milk.svg' },
  { label: 'Bread Loaf', src: '/assets/placeholders/bread.svg' },
  { label: 'Egg Tray', src: '/assets/placeholders/eggs.svg' },
  { label: 'Rice Pack', src: '/assets/placeholders/rice.svg' },
  { label: 'Apples', src: '/assets/placeholders/apples.svg' },
  { label: 'Bananas', src: '/assets/placeholders/bananas.svg' },
  { label: 'Yogurt Cup', src: '/assets/placeholders/yogurt.svg' },
  { label: 'Pasta Pack', src: '/assets/placeholders/pasta.svg' },
  { label: 'Oats Tin', src: '/assets/placeholders/oats.svg' },
  { label: 'Olive Oil', src: '/assets/placeholders/olive-oil.svg' },
  { label: 'Green Tea', src: '/assets/placeholders/tea.svg' },
  { label: 'Coffee Jar', src: '/assets/placeholders/coffee.svg' },
];

export const IMAGE_SOURCE_METADATA: Record<string, ImageSourceMeta> = Object.fromEntries(
  Object.entries(PRODUCT_IMAGE_MAP).map(([id, src]) => [
    id,
    {
      src,
      source: 'original-svg',
      license: 'project-original',
      altHint: id,
    } satisfies ImageSourceMeta,
  ]),
);

export function getFallbackImageUrl(productId: string, categoryId?: string): string {
  const byProduct = PRODUCT_IMAGE_MAP[productId];
  if (byProduct) return byProduct;

  if (categoryId) {
    const byCategory = CATEGORY_FALLBACK_IMAGE_MAP[categoryId];
    if (byCategory) return byCategory;
  }

  return DEFAULT_PRODUCT_PLACEHOLDER;
}
