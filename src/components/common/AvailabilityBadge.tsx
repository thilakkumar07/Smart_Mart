import type { ProductAvailability } from '../../types';

const AVAILABILITY_CONFIG: Record<
  ProductAvailability,
  { label: string; className: string }
> = {
  in_stock: {
    label: 'In Stock',
    className: 'bg-success-soft text-success border-success/20',
  },
  low_stock: {
    label: 'Low Stock',
    className: 'bg-warning-soft text-warning border-warning/20',
  },
  out_of_stock: {
    label: 'Out of Stock',
    className: 'bg-danger-soft text-danger border-danger/20',
  },
  inactive: {
    label: 'Inactive',
    className: 'bg-surface-muted text-ink-muted border-border',
  },
};

interface AvailabilityBadgeProps {
  availability: ProductAvailability;
  compact?: boolean;
}

export function AvailabilityBadge({
  availability,
  compact = false,
}: AvailabilityBadgeProps) {
  const config = AVAILABILITY_CONFIG[availability];
  const text = compact
    ? availability === 'low_stock'
      ? 'Low'
      : availability === 'out_of_stock'
        ? 'Out'
        : config.label
    : config.label;

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border font-bold ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      } ${config.className}`}
    >
      {text}
    </span>
  );
}
