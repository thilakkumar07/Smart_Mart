import {
  DEFAULT_PRODUCT_PLACEHOLDER,
  LOCAL_SVG_PRESETS,
  getFallbackImageUrl,
} from '../data/imageMap';
import type { Product } from '../types';

/**
 * Separates image resolution, validation, and local preset lookup
 * (plus future owner image upload workflows) from visual product components.
 */

export function resolveProductImageSrc(
  product: Pick<Product, 'id' | 'categoryId' | 'imageUrl'>,
): string {
  const configuredUrl = product.imageUrl?.trim();
  if (configuredUrl) {
    return configuredUrl;
  }
  return getFallbackImageUrl(product.id, product.categoryId);
}

export function getProductFallbackSrc(
  product: Pick<Product, 'id' | 'categoryId'>,
): string {
  return getFallbackImageUrl(product.id, product.categoryId) || DEFAULT_PRODUCT_PLACEHOLDER;
}

export function getLocalSvgPresets(): Array<{ label: string; src: string }> {
  return LOCAL_SVG_PRESETS;
}

export function isValidImageUrlInput(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true; // Empty string falls back cleanly to local SVG
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const imageService = {
  resolveProductImageSrc,
  getProductFallbackSrc,
  getLocalSvgPresets,
  isValidImageUrlInput,
};
