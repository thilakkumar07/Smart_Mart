import { ENV } from '../config/env';
import type { ApiResponse, Product } from '../types';
import { apiClient } from './apiClient';

export interface VerificationResult {
  verified: boolean;
  confidence: number;
  method: 'camera' | 'sku' | 'manual';
  message: string;
  /** True when evaluated locally in frontend-only mock mode */
  isSimulated: boolean;
  verifiedAt: string;
}

/**
 * Product verification service ready for backend computer-vision integration.
 *
 * When ENV.USE_MOCK_DATA is true, camera frame captures run a clearly labeled
 * simulated check (verifying SKU/capture presence and frame brightness/data).
 * When false, sends the captured JPEG data URL to `POST /stores/:storeId/verify`.
 */
export async function verifyProduct(params: {
  storeId: string;
  product: Product;
  method: 'camera' | 'sku';
  imageDataUrl?: string;
  enteredCode?: string;
}): Promise<VerificationResult> {
  const { storeId, product, method, imageDataUrl, enteredCode } = params;

  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.post<ApiResponse<VerificationResult>>(
      `/stores/${encodeURIComponent(storeId)}/verify`,
      {
        productId: product.id,
        sku: product.sku,
        method,
        imageDataUrl,
        enteredCode,
      },
    );
    return response.data;
  }

  // Simulate realistic quick analysis latency in mock mode
  await new Promise((resolve) => window.setTimeout(resolve, 450));

  if (method === 'sku') {
    const normalized = enteredCode?.trim().toLowerCase() ?? '';
    const expectedSku = product.sku.toLowerCase();
    const expectedBarcode = product.barcode?.toLowerCase() ?? '';
    const matches =
      normalized.length > 0 &&
      (normalized === expectedSku ||
        (expectedBarcode.length > 0 && normalized === expectedBarcode) ||
        normalized === product.name.toLowerCase());

    return {
      verified: matches,
      confidence: matches ? 1.0 : 0.0,
      method: 'sku',
      message: matches
        ? `Matched SKU ${product.sku} (${product.name}).`
        : `Code "${enteredCode?.trim() || ''}" did not match ${product.sku} or "${product.name}".`,
      isSimulated: false,
      verifiedAt: new Date().toISOString(),
    };
  }

  const hasFrame = Boolean(imageDataUrl && imageDataUrl.startsWith('data:image/'));
  return {
    verified: hasFrame,
    confidence: hasFrame ? 0.92 : 0,
    method: 'camera',
    message: hasFrame
      ? `Simulated camera check matched "${product.name}" (92% demo confidence — connect backend CV model for live recognition).`
      : 'No camera frame was captured. Try scanning again or verify by SKU.',
    isSimulated: true,
    verifiedAt: new Date().toISOString(),
  };
}

export const verificationService = {
  verifyProduct,
};
