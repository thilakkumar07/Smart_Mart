export {
  ApiClientError,
  apiClient,
  clearAuthToken,
  getAuthToken,
  registerTokenProvider,
  setAuthToken,
} from './apiClient';
export { authService, getSession, login, logout, switchDemoRole } from './authService';
export {
  addItem,
  cartService,
  checkout,
  clearCart,
  getCart,
  getDefaultShoppingList,
  removeItem,
  setItemStatus,
  updateQuantity,
} from './cartService';
export {
  getLocalSvgPresets,
  getProductFallbackSrc,
  imageService,
  isValidImageUrlInput,
  resolveProductImageSrc,
} from './imageService';
export {
  createProduct,
  getCategories,
  getProducts,
  getStoreConfig,
  getStoreLayout,
  productService,
  resetMockProducts,
  toggleProductAvailability,
  updateProduct,
} from './productService';
export type { ProductQueryParams } from './productService';
export { calculateRoute, planShoppingRoute, routeService } from './routeService';
export type { CalculateRouteParams } from './routeService';
export {
  getActiveStoreId,
  getStoreById,
  getStoreLayoutById,
  getStores,
  setActiveStoreId,
  storeService,
} from './storeService';
export { verificationService, verifyProduct } from './verificationService';
export type { VerificationResult } from './verificationService';
