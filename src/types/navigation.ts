import type { AisleDefinition, Product, ShelfPoint } from './store';

export type CollectionStatus = 'pending' | 'collected' | 'skipped';

export interface ShoppingListEntry {
  productId: string;
  quantity: number;
  status: CollectionStatus;
  updatedAt?: string;
}

export interface AisleCartGroup {
  aisleId: string;
  aisleCode: string;
  aisleName: string;
  aisle?: AisleDefinition;
  items: Array<{ entry: ShoppingListEntry; product: Product }>;
  collectedCount: number;
  totalCount: number;
  subtotal: number;
}

export interface CartTotals {
  uniqueCount: number;
  totalQuantity: number;
  collectedUniqueCount: number;
  collectedQuantity: number;
  remainingUniqueCount: number;
  remainingQuantity: number;
  subtotalAmount: number;
  collectedAmount: number;
}

export interface CheckoutSummary {
  orderId: string;
  storeId: string;
  itemCount: number;
  uniqueCount: number;
  collectedCount: number;
  totalAmount: number;
  currency: string;
  createdAt: string;
}

export interface RouteStop {
  productId: string;
  productName: string;
  aisleId: string;
  aisleCode: string;
  shelfNumber: number;
  order: number;
  status: CollectionStatus;
  distanceFromPrevMeters: number;
  point: ShelfPoint;
}

export interface RouteStepInstruction {
  stepOrder: number;
  kind: 'pickup' | 'checkout';
  title: string;
  detail: string;
  productId?: string;
  aisleId?: string;
  aisleCode?: string;
  shelfNumber?: number;
  distanceMeters: number;
  toPoint: ShelfPoint;
}

export interface RoutePlan {
  storeId: string;
  /** All stops including collected and skipped items (for journey stepper display) */
  stops: RouteStop[];
  /** Remaining pending stops in optimal aisle-efficient order */
  orderedStops: RouteStop[];
  /** Obstacle-aware walkable waypoints: shopper → remaining pending stops → checkout */
  waypoints: ShelfPoint[];
  /** Path already walked from entrance through collected items */
  completedWaypoints: ShelfPoint[];
  totalDistanceMeters: number;
  /** Distance if shopper walked remaining items strictly in entry order (proof of optimization) */
  entryOrderDistanceMeters: number;
  /** Meters saved by optimized route compared to entry order */
  distanceSavedMeters: number;
  /** True when exact TSP solver ran (<= 8 stops); false when NN+2-opt heuristic ran */
  isExactOptimal: boolean;
  estimatedMinutes: number;
  /** Kept for compatibility with existing UI callers */
  estimatedTimeMinutes: number;
  currentNextStop: RouteStop | null;
  shopperPosition: ShelfPoint;
  checkoutPoint: ShelfPoint;
  directions: RouteStepInstruction[];
}

export type CameraPreset = 'walk' | 'overview' | 'follow' | 'checkout' | 'reset';
export type AppWorkflowTab = 'shop' | 'navigate' | 'progress' | 'settings';
export type ViewportMode = '3d' | 'map';
