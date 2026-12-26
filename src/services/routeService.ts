import { ENV } from '../config/env';
import type {
  ApiResponse,
  Product,
  RoutePlan,
  ShoppingListEntry,
  StoreLayout,
} from '../types';
import { computeOptimalStoreRoute } from '../utils/pathfinding';
import { apiClient } from './apiClient';

/**
 * Decoupled async route-planning service.
 *
 * When ENV.USE_MOCK_DATA is true, computes an obstacle-aware A* path locally
 * via `computeOptimalStoreRoute`. When false, delegates route calculation to
 * the Node.js/Express backend (`POST /stores/:storeId/route`) with zero UI
 * or 3D scene changes.
 */

export interface CalculateRouteParams {
  layout: StoreLayout;
  products: Product[];
  entries: ShoppingListEntry[];
  walkingSpeedMps: number;
}

export async function calculateRoute(
  params: CalculateRouteParams,
): Promise<RoutePlan> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.post<ApiResponse<RoutePlan>>(
      `/stores/${encodeURIComponent(params.layout.storeId)}/route`,
      {
        entries: params.entries,
        walkingSpeedMps: params.walkingSpeedMps,
      },
    );
    return response.data;
  }

  return computeOptimalStoreRoute(params);
}

/** Sync helper for initial empty/preview calculations when needed. */
export function planShoppingRoute(params: CalculateRouteParams): RoutePlan {
  return computeOptimalStoreRoute(params);
}

export const routeService = {
  calculateRoute,
  planShoppingRoute,
};
