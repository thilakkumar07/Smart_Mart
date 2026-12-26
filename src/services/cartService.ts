import { ENV } from '../config/env';
import { DEFAULT_SHOPPING_LIST_BY_STORE, STORES } from '../data/mockStore';
import type {
  ApiResponse,
  CheckoutSummary,
  CollectionStatus,
  ShoppingListEntry,
} from '../types';
import { apiClient } from './apiClient';
import { getProducts } from './productService';
import { readJsonStorage, writeJsonStorage } from './storageHelper';

/**
 * Backend-agnostic shopping-list & cart service.
 *
 * Persists to localStorage when ENV.USE_MOCK_DATA is true, and routes to
 * Node.js / Express REST endpoints via apiClient when false.
 */

function getCartStorageKey(storeId: string): string {
  return `smartmart_cart_v2:${storeId}`;
}

function readMockCart(storeId: string): ShoppingListEntry[] {
  const saved = readJsonStorage<ShoppingListEntry[]>(getCartStorageKey(storeId));
  if (Array.isArray(saved)) {
    return saved.map((entry) => ({
      productId: entry.productId,
      quantity: Math.max(1, Number(entry.quantity) || 1),
      status: entry.status ?? 'pending',
      updatedAt: entry.updatedAt,
    }));
  }

  const now = new Date().toISOString();
  const seedIds = DEFAULT_SHOPPING_LIST_BY_STORE[storeId] ?? [];
  const seeded: ShoppingListEntry[] = seedIds.map((productId) => ({
    productId,
    quantity: 1,
    status: 'pending',
    updatedAt: now,
  }));
  writeJsonStorage(getCartStorageKey(storeId), seeded);
  return seeded;
}

function writeMockCart(storeId: string, entries: ShoppingListEntry[]): ShoppingListEntry[] {
  writeJsonStorage(getCartStorageKey(storeId), entries);
  return entries;
}

export async function getCart(
  storeId: string = ENV.DEFAULT_STORE_ID,
): Promise<ShoppingListEntry[]> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.get<ApiResponse<ShoppingListEntry[]>>(
      `/stores/${encodeURIComponent(storeId)}/cart`,
    );
    return response.data;
  }

  return readMockCart(storeId);
}

/** Alias kept for backwards compatibility with Phase 1 callers. */
export async function getDefaultShoppingList(
  storeId: string = ENV.DEFAULT_STORE_ID,
): Promise<ShoppingListEntry[]> {
  return getCart(storeId);
}

export async function addItem(
  storeId: string,
  productId: string,
  quantity: number = 1,
): Promise<ShoppingListEntry[]> {
  const safeQty = Math.max(1, Math.round(quantity));

  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.post<ApiResponse<ShoppingListEntry[]>>(
      `/stores/${encodeURIComponent(storeId)}/cart/items`,
      { productId, quantity: safeQty },
    );
    return response.data;
  }

  const current = readMockCart(storeId);
  const now = new Date().toISOString();
  const index = current.findIndex((item) => item.productId === productId);

  if (index >= 0) {
    const existing = current[index]!;
    const next = [...current];
    next[index] = {
      ...existing,
      quantity: existing.quantity + safeQty,
      updatedAt: now,
    };
    return writeMockCart(storeId, next);
  }

  return writeMockCart(storeId, [
    ...current,
    { productId, quantity: safeQty, status: 'pending', updatedAt: now },
  ]);
}

export async function removeItem(
  storeId: string,
  productId: string,
): Promise<ShoppingListEntry[]> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.delete<ApiResponse<ShoppingListEntry[]>>(
      `/stores/${encodeURIComponent(storeId)}/cart/items/${encodeURIComponent(productId)}`,
    );
    return response.data;
  }

  const next = readMockCart(storeId).filter((item) => item.productId !== productId);
  return writeMockCart(storeId, next);
}

export async function updateQuantity(
  storeId: string,
  productId: string,
  quantity: number,
): Promise<ShoppingListEntry[]> {
  const rounded = Math.round(quantity);
  if (rounded <= 0) {
    return removeItem(storeId, productId);
  }

  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.patch<ApiResponse<ShoppingListEntry[]>>(
      `/stores/${encodeURIComponent(storeId)}/cart/items/${encodeURIComponent(productId)}`,
      { quantity: rounded },
    );
    return response.data;
  }

  const now = new Date().toISOString();
  const next = readMockCart(storeId).map((item) =>
    item.productId === productId ? { ...item, quantity: rounded, updatedAt: now } : item,
  );
  return writeMockCart(storeId, next);
}

export async function setItemStatus(
  storeId: string,
  productId: string,
  status: CollectionStatus,
): Promise<ShoppingListEntry[]> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.patch<ApiResponse<ShoppingListEntry[]>>(
      `/stores/${encodeURIComponent(storeId)}/cart/items/${encodeURIComponent(productId)}`,
      { status },
    );
    return response.data;
  }

  const now = new Date().toISOString();
  const next = readMockCart(storeId).map((item) =>
    item.productId === productId ? { ...item, status, updatedAt: now } : item,
  );
  return writeMockCart(storeId, next);
}

export async function clearCart(storeId: string): Promise<ShoppingListEntry[]> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.delete<ApiResponse<ShoppingListEntry[]>>(
      `/stores/${encodeURIComponent(storeId)}/cart`,
    );
    return response.data;
  }

  return writeMockCart(storeId, []);
}

export async function checkout(params: {
  storeId: string;
  entries: ShoppingListEntry[];
}): Promise<CheckoutSummary> {
  const { storeId, entries } = params;

  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.post<ApiResponse<CheckoutSummary>>(
      `/stores/${encodeURIComponent(storeId)}/cart/checkout`,
      { entries },
    );
    return response.data;
  }

  const [store, productPage] = await Promise.all([
    Promise.resolve(STORES.find((item) => item.id === storeId) ?? STORES[0]),
    getProducts({ storeId, includeInactive: true, page: 1, limit: 500 }),
  ]);

  const priceMap = new Map(productPage.data.map((product) => [product.id, product.price]));
  const totalAmount = entries.reduce(
    (sum, entry) => sum + (priceMap.get(entry.productId) ?? 0) * Math.max(1, entry.quantity),
    0,
  );
  const itemCount = entries.reduce((sum, entry) => sum + Math.max(1, entry.quantity), 0);
  const collectedCount = entries.filter((entry) => entry.status === 'collected').length;

  return {
    orderId: `SM-${Date.now().toString().slice(-6)}`,
    storeId,
    itemCount,
    uniqueCount: entries.length,
    collectedCount,
    totalAmount,
    currency: store?.currency ?? 'INR',
    createdAt: new Date().toISOString(),
  };
}

export const cartService = {
  getCart,
  getDefaultShoppingList,
  addItem,
  removeItem,
  updateQuantity,
  setItemStatus,
  clearCart,
  checkout,
};
