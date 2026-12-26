import type { BaseEntity } from './api';

export type ProductAvailability = 'in_stock' | 'low_stock' | 'out_of_stock' | 'inactive';
export type ProductAvailabilityFilter = 'all' | ProductAvailability;

export interface StoreConfig extends BaseEntity {
  name: string;
  tagline: string;
  logoUrl?: string;
  currency: string;
  currencyLocale: string;
  defaultWalkingSpeedMps: number;
  settings: {
    allowCameraVerification: boolean;
    enableMapView: boolean;
    showEstimatedTime: boolean;
  };
}

export interface Category extends BaseEntity {
  storeId: string;
  name: string;
  iconKey: 'milk' | 'croissant' | 'wheat' | 'apple' | 'egg' | 'package' | 'cup-soda';
  sortOrder: number;
}

export interface ShelfPoint {
  x: number;
  y: number;
}

export interface AisleDefinition {
  id: string;
  storeId: string;
  code: string;
  name: string;
  /** Logical store coordinates in meters for 2D minimap and future 3D scene */
  x: number;
  y: number;
  width: number;
  depth: number;
  /** Walkable approach point where shoppers stop for this aisle */
  accessPoint: ShelfPoint;
  shelfCount: number;
}

export interface StoreLayout extends BaseEntity {
  storeId: string;
  widthMeters: number;
  depthMeters: number;
  entrance: ShelfPoint;
  checkoutPoint: ShelfPoint;
  aisles: AisleDefinition[];
}

export interface Product extends BaseEntity {
  storeId: string;
  name: string;
  brand: string;
  description: string;
  price: number;
  categoryId: string;
  imageUrl?: string;
  barcode?: string;
  sku: string;
  aisleId: string;
  shelfNumber: number;
  availability: ProductAvailability;
}

export type ProductInput = Omit<Product, 'id' | '_id' | 'createdAt' | 'updatedAt'>;
export type ProductPatch = Partial<ProductInput>;
