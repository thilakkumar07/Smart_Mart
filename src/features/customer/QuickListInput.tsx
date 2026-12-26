import { useState } from 'react';
import { ListPlus, Sparkles } from 'lucide-react';
import type { AisleDefinition, Product } from '../../types';

interface QuickListInputProps {
  products: Product[];
  aisleMap: ReadonlyMap<string, AisleDefinition>;
  onAddMatchedProducts: (productIds: string[]) => Promise<void>;
}

/**
 * Lets shoppers directly type or paste a comma-separated shopping list
 * (e.g., "Rice, Eggs, Milk, Bread") to automatically look up product
 * locations in the store database and optimize the walking route.
 */
export function QuickListInput({
  products,
  aisleMap,
  onAddMatchedProducts,
}: QuickListInputProps) {
  const [rawText, setRawText] = useState('');
  const [summary, setSummary] = useState<{
    matched: string[];
    unmatched: string[];
  } | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const tokens = rawText
      .split(/[\n,;]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (tokens.length === 0) return;

    const matchedIds: string[] = [];
    const matchedLabels: string[] = [];
    const unmatched: string[] = [];
    const seen = new Set<string>();

    for (const token of tokens) {
      const lower = token.toLowerCase();
      const match =
        products.find((p) => p.availability !== 'out_of_stock' && p.name.toLowerCase() === lower) ??
        products.find(
          (p) =>
            p.availability !== 'out_of_stock' &&
            (p.name.toLowerCase().includes(lower) || p.sku.toLowerCase() === lower),
        );

      if (match) {
        if (!seen.has(match.id)) {
          seen.add(match.id);
          matchedIds.push(match.id);
          const aisle = aisleMap.get(match.aisleId);
          matchedLabels.push(
            `${match.name} (${aisle ? aisle.code : '—'})`,
          );
        }
      } else {
        unmatched.push(token);
      }
    }

    if (matchedIds.length > 0) {
      await onAddMatchedProducts(matchedIds);
    }

    setSummary({ matched: matchedLabels, unmatched });
    if (matchedIds.length > 0 && unmatched.length === 0) {
      setRawText('');
    }
  }

  return (
    <section
      aria-label="Enter shopping list"
      className="rounded-2xl border border-border bg-surface p-3.5 shadow-[var(--shadow-card)]"
    >
      <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-ink">
        <ListPlus className="h-4 w-4 text-primary" aria-hidden="true" />
        <span>Quick List Entry</span>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="flex gap-2">
        <input
          type="text"
          value={rawText}
          onChange={(event) => setRawText(event.target.value)}
          placeholder="e.g. Rice, Milk, Eggs, Bread"
          aria-label="Enter comma-separated product names"
          className="h-9 min-w-0 flex-1 rounded-xl border border-border bg-surface-muted px-3 text-xs text-ink placeholder:text-ink-muted focus:border-primary focus:bg-surface focus:outline-none"
        />
        <button
          type="submit"
          disabled={!rawText.trim()}
          className="flex h-9 shrink-0 items-center gap-1 rounded-xl bg-primary px-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add</span>
        </button>
      </form>

      {summary && (
        <div className="mt-2 space-y-1 text-[11px]">
          {summary.matched.length > 0 && (
            <p className="font-semibold text-success">
              Located &amp; routed: {summary.matched.join(', ')}
            </p>
          )}
          {summary.unmatched.length > 0 && (
            <p className="font-semibold text-warning">
              Not found / out of stock: {summary.unmatched.join(', ')}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
