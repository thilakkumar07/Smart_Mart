import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import type { Product } from '../../types';
import { getProductFallbackSrc, resolveProductImageSrc } from '../../services/imageService';

interface ProductImageProps {
  product: Pick<Product, 'id' | 'name' | 'categoryId' | 'imageUrl'>;
  className?: string;
}

/**
 * Reusable product image component with layered fallback protection:
 *   1. Configured product.imageUrl (or mapped local SVG placeholder)
 *   2. Central category/product SVG fallback on load error
 *   3. Lucide Package icon if image assets are unavailable
 */
export function ProductImage({ product, className = 'h-16 w-16' }: ProductImageProps) {
  const initialSrc = resolveProductImageSrc(product);
  const fallbackSrc = getProductFallbackSrc(product);

  const [currentSrc, setCurrentSrc] = useState(initialSrc);
  const [useIconFallback, setUseIconFallback] = useState(false);

  useEffect(() => {
    setCurrentSrc(resolveProductImageSrc(product));
    setUseIconFallback(false);
  }, [product.id, product.categoryId, product.imageUrl]);

  if (useIconFallback) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl bg-surface-muted text-ink-muted ${className}`}
        role="img"
        aria-label={product.name}
      >
        <Package className="h-1/2 w-1/2" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={product.name}
      loading="lazy"
      decoding="async"
      className={`rounded-xl object-contain ${className}`}
      onError={() => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        } else {
          setUseIconFallback(true);
        }
      }}
    />
  );
}
