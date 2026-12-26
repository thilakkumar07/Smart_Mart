import { ENV } from '../config/env';
import { STORE_LAYOUTS, STORES } from '../data/mockStore';
import type { ApiResponse, StoreConfig, StoreLayout } from '../types';
import { apiClient } from './apiClient';
import { readJsonStorage, writeJsonStorage } from './storageHelper';

/**
 * Multi-store discovery & active-store persistence service.
 * Strictly branches on ENV.USE_MOCK_DATA so store discovery and layouts can
 * later come from Node.js/Express endpoints without changing UI code.
 */

const ACTIVE_STORE_KEY = 'smartmart_active_store_id_v1';

export function getActiveStoreId(): string {
  const saved = readJsonStorage<string>(ACTIVE_STORE_KEY);
  if (typeof saved === 'string' && saved.trim().length > 0) {
    return saved;
  }
  return ENV.DEFAULT_STORE_ID;
}

export function setActiveStoreId(storeId: string): void {
  writeJsonStorage(ACTIVE_STORE_KEY, storeId);
}

export async function getStores(): Promise<StoreConfig[]> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.get<ApiResponse<StoreConfig[]>>('/stores');
    return response.data;
  }

  return STORES.map((store) => ({ ...store }));
}

export async function getStoreById(
  storeId: string = getActiveStoreId(),
): Promise<StoreConfig> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.get<ApiResponse<StoreConfig>>(
      `/stores/${encodeURIComponent(storeId)}`,
    );
    return response.data;
  }

  const store = STORES.find((item) => item.id === storeId) ?? STORES[0];
  if (!store) {
    throw new Error(`No store configuration found for "${storeId}".`);
  }
  return { ...store };
}

export async function getStoreLayoutById(
  storeId: string = getActiveStoreId(),
): Promise<StoreLayout> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.get<ApiResponse<StoreLayout>>(
      `/stores/${encodeURIComponent(storeId)}/layout`,
    );
    return response.data;
  }

  const layout =
    STORE_LAYOUTS.find((item) => item.storeId === storeId) ?? STORE_LAYOUTS[0];
  if (!layout) {
    throw new Error(`No store layout found for "${storeId}".`);
  }
  return { ...layout };
}

export const storeService = {
  getActiveStoreId,
  setActiveStoreId,
  getStores,
  getStoreById,
  getStoreLayoutById,
};
