import type {
  AisleCartGroup,
  AisleDefinition,
  CartTotals,
  Product,
  ShoppingListEntry,
} from '../types';

/**
 * Pure derived-state helpers so totals, remaining counts, and aisle groupings
 * are always computed from canonical shopping-list and product records.
 */

export function computeCartTotals(
  entries: ShoppingListEntry[],
  productMap: ReadonlyMap<string, Product>,
): CartTotals {
  let uniqueCount = 0;
  let totalQuantity = 0;
  let collectedUniqueCount = 0;
  let collectedQuantity = 0;
  let subtotalAmount = 0;
  let collectedAmount = 0;

  for (const entry of entries) {
    const product = productMap.get(entry.productId);
    if (!product) continue;

    const qty = Math.max(1, entry.quantity);
    const lineTotal = product.price * qty;

    uniqueCount += 1;
    totalQuantity += qty;
    subtotalAmount += lineTotal;

    if (entry.status === 'collected') {
      collectedUniqueCount += 1;
      collectedQuantity += qty;
      collectedAmount += lineTotal;
    }
  }

  return {
    uniqueCount,
    totalQuantity,
    collectedUniqueCount,
    collectedQuantity,
    remainingUniqueCount: uniqueCount - collectedUniqueCount,
    remainingQuantity: totalQuantity - collectedQuantity,
    subtotalAmount,
    collectedAmount,
  };
}

export function groupEntriesByAisle(
  entries: ShoppingListEntry[],
  productMap: ReadonlyMap<string, Product>,
  aisleMap: ReadonlyMap<string, AisleDefinition>,
): AisleCartGroup[] {
  const groups = new Map<string, AisleCartGroup>();

  for (const entry of entries) {
    const product = productMap.get(entry.productId);
    if (!product) continue;

    const aisle = aisleMap.get(product.aisleId);
    const key = aisle?.id ?? 'unassigned';
    let group = groups.get(key);

    if (!group) {
      group = {
        aisleId: key,
        aisleCode: aisle?.code ?? '—',
        aisleName: aisle?.name ?? 'Unassigned',
        aisle,
        items: [],
        collectedCount: 0,
        totalCount: 0,
        subtotal: 0,
      };
      groups.set(key, group);
    }

    const qty = Math.max(1, entry.quantity);
    group.items.push({ entry, product });
    group.totalCount += 1;
    group.subtotal += product.price * qty;
    if (entry.status === 'collected') {
      group.collectedCount += 1;
    }
  }

  return Array.from(groups.values()).sort((a, b) =>
    a.aisleCode.localeCompare(b.aisleCode, undefined, { numeric: true }),
  );
}
