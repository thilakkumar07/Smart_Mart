import {
  Apple,
  Croissant,
  CupSoda,
  Egg,
  Milk,
  Package,
  Wheat,
} from 'lucide-react';
import type { Category } from '../../types';

interface CategoryIconProps {
  iconKey: Category['iconKey'];
  className?: string;
}

export function CategoryIcon({ iconKey, className = 'h-4 w-4' }: CategoryIconProps) {
  switch (iconKey) {
    case 'milk':
      return <Milk className={className} aria-hidden="true" />;
    case 'croissant':
      return <Croissant className={className} aria-hidden="true" />;
    case 'wheat':
      return <Wheat className={className} aria-hidden="true" />;
    case 'egg':
      return <Egg className={className} aria-hidden="true" />;
    case 'apple':
      return <Apple className={className} aria-hidden="true" />;
    case 'cup-soda':
      return <CupSoda className={className} aria-hidden="true" />;
    default:
      return <Package className={className} aria-hidden="true" />;
  }
}
