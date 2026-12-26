import { ENV } from '../config/env';
import { CATEGORIES, PRODUCTS, STORE_LAYOUTS, STORES } from '../data/mockStore';
import type {
  ApiResponse,
  Category,
  PaginatedResponse,
  PaginationParams,
  Product,
  ProductAvailability,
  ProductAvailabilityFilter,
  ProductInput,
  ProductPatch,
  StoreConfig,
  StoreLayout,
} from '../types';
import { apiClient } from './apiClient';
import { readJsonStorage, removeStorageKey, writeJsonStorage } from './storageHelper';

/**
 * Backend-agnostic async service for store configuration, categories,
 * layouts, and products (including Store Owner CRUD).
 *
 * When ENV.USE_MOCK_DATA is true, mutations persist in localStorage so
 * owner updates survive reloads and reflect live in customer views.
 * When false, requests route through apiClient to Express REST endpoints.
 */

const PRODUCTS_STORAGE_KEY = 'smartmart_products_v3';

export interface ProductQueryParams extends PaginationParams {
  storeId?: string;
  categoryId?: string;
  aisleId?: string;
  availability?: ProductAvailabilityFilter;
  includeInactive?: boolean;
  search?: string;
}

function loadMockProducts(): Product[] {
  const saved = readJsonStorage<Product[]>(PRODUCTS_STORAGE_KEY);
  if (Array.isArray(saved) && saved.length > 0) {
    return saved;
  }
  const seeded = PRODUCTS.map((item) => ({ ...item }));
  writeJsonStorage(PRODUCTS_STORAGE_KEY, seeded);
  return seeded;
}

function saveMockProducts(next: Product[]): void {
  writeJsonStorage(PRODUCTS_STORAGE_KEY, next);
}

export async function getStoreConfig(
  storeId: string = ENV.DEFAULT_STORE_ID,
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
  return store;
}

export async function getStoreLayout(
  storeId: string = ENV.DEFAULT_STORE_ID,
): Promise<StoreLayout> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.get<ApiResponse<StoreLayout>>(
      `/stores/${encodeURIComponent(storeId)}/layout`,
    );
    return response.data;
  }

  const layout = STORE_LAYOUTS.find((item) => item.storeId === storeId) ?? STORE_LAYOUTS[0];
  if (!layout) {
    throw new Error(`No store layout found for "${storeId}".`);
  }
  return layout;
}

export async function getCategories(
  storeId: string = ENV.DEFAULT_STORE_ID,
): Promise<Category[]> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.get<ApiResponse<Category[]>>(
      `/stores/${encodeURIComponent(storeId)}/categories`,
    );
    return response.data;
  }

  return CATEGORIES.filter((category) => category.storeId === storeId).sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
}

export async function getProducts(
  params: ProductQueryParams = {},
): Promise<PaginatedResponse<Product>> {
  const {
    storeId = ENV.DEFAULT_STORE_ID,
    categoryId,
    aisleId,
    availability = 'all',
    includeInactive = false,
    search,
    page = 1,
    limit = 50,
  } = params;

  if (!ENV.USE_MOCK_DATA) {
    return apiClient.get<PaginatedResponse<Product>>(
      `/stores/${encodeURIComponent(storeId)}/products`,
      {
        params: {
          categoryId: categoryId && categoryId !== 'all' ? categoryId : undefined,
          aisleId: aisleId && aisleId !== 'all' ? aisleId : undefined,
          availability: availability !== 'all' ? availability : undefined,
          includeInactive: includeInactive || undefined,
          search: search?.trim() || undefined,
          page,
          limit,
        },
      },
    );
  }

  const normalizedSearch = search?.trim().toLowerCase() ?? '';
  const allProducts = loadMockProducts();

  const filtered = allProducts.filter((product) => {
    if (product.storeId !== storeId) return false;
    if (!includeInactive && product.availability === 'inactive') return false;
    if (categoryId && categoryId !== 'all' && product.categoryId !== categoryId) {
      return false;
    }
    if (aisleId && aisleId !== 'all' && product.aisleId !== aisleId) {
      return false;
    }
    if (availability !== 'all' && product.availability !== availability) {
      return false;
    }
    if (
      normalizedSearch.length > 0 &&
      !product.name.toLowerCase().includes(normalizedSearch) &&
      !product.brand.toLowerCase().includes(normalizedSearch) &&
      !product.sku.toLowerCase().includes(normalizedSearch)
    ) {
      return false;
    }
    return true;
  });

  const safeLimit = Math.max(1, limit);
  const totalPages = Math.max(1, Math.ceil(filtered.length / safeLimit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * safeLimit;
  const data = filtered.slice(startIndex, startIndex + safeLimit);

  return {
    data,
    total: filtered.length,
    page: safePage,
    limit: safeLimit,
  };
}

export async function createProduct(input: ProductInput): Promise<Product> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.post<ApiResponse<Product>>(
      `/stores/${encodeURIComponent(input.storeId)}/products`,
      input,
    );
    return response.data;
  }

  const now = new Date().toISOString();
  const id = `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const created: Product = {
    ...input,
    id,
    _id: id,
    imageUrl: input.imageUrl?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };

  const next = [created, ...loadMockProducts()];
  saveMockProducts(next);
  return created;
}

export async function updateProduct(
  productId: string,
  patch: ProductPatch,
  storeId: string = ENV.DEFAULT_STORE_ID,
): Promise<Product> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.patch<ApiResponse<Product>>(
      `/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}`,
      patch,
    );
    return response.data;
  }

  const products = loadMockProducts();
  const index = products.findIndex((item) => item.id === productId);
  if (index === -1) {
    throw new Error(`Product "${productId}" was not found.`);
  }

  const existing = products[index]!;
  const updated: Product = {
    ...existing,
    ...patch,
    imageUrl:
      patch.imageUrl !== undefined ? patch.imageUrl.trim() || undefined : existing.imageUrl,
    updatedAt: new Date().toISOString(),
  };

  const next = [...products];
  next[index] = updated;
  saveMockProducts(next);
  return updated;
}

export async function toggleProductAvailability(
  productId: string,
  availability: ProductAvailability,
  storeId: string = ENV.DEFAULT_STORE_ID,
): Promise<Product> {
  return updateProduct(productId, { availability }, storeId);
}

export async function resetMockProducts(): Promise<void> {
  if (!ENV.USE_MOCK_DATA) return;
  removeStorageKey(PRODUCTS_STORAGE_KEY);
}

export const productService = {
  getStoreConfig,
  getStoreLayout,
  getCategories,
  getProducts,
  createProduct,
  updateProduct,
  toggleProductAvailability,
  resetMockProducts,
};
