/**
 * Centralized frontend environment configuration.
 *
 * Flip `VITE_USE_MOCK_DATA=false` (and run the future Express/MongoDB backend
 * at `VITE_API_BASE_URL`) to switch services from mock repositories to live
 * REST API endpoints without modifying UI components.
 */

function parseBooleanFlag(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === '') return fallback;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1') return true;
  if (normalized === 'false' || normalized === '0') return false;
  return fallback;
}

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

export const ENV = {
  API_BASE_URL:
    rawApiBaseUrl && rawApiBaseUrl.length > 0
      ? rawApiBaseUrl.replace(/\/+$/, '')
      : 'http://localhost:5000/api',
  USE_MOCK_DATA: parseBooleanFlag(import.meta.env.VITE_USE_MOCK_DATA, true),
  DEFAULT_STORE_ID:
    import.meta.env.VITE_DEFAULT_STORE_ID?.trim() || 'store-smartmart-central',
} as const;
