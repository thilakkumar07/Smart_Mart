import { useCallback, useEffect, useState } from 'react';

export type PerformancePreference = 'auto' | 'eco' | 'high';

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

const PREF_STORAGE_KEY = 'smartmart_perf_mode_v1';

function readSavedPreference(): PerformancePreference {
  try {
    const raw = window.localStorage.getItem(PREF_STORAGE_KEY);
    if (raw === 'eco' || raw === 'high' || raw === 'auto') return raw;
  } catch {
    // Ignore storage errors
  }
  return 'auto';
}

function getNetworkInfo(): NetworkInformationLike | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as Navigator & { connection?: NetworkInformationLike };
  return nav.connection ?? null;
}

function detectLowBandwidth(): boolean {
  const conn = getNetworkInfo();
  if (!conn) return false;
  if (conn.saveData) return true;
  const type = conn.effectiveType?.toLowerCase();
  return type === 'slow-2g' || type === '2g' || type === '3g';
}

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

/**
 * Detects offline state, slow/save-data connections, and mobile touch devices
 * so SmartMart automatically stays instant on low internet and lag-free on
 * budget hardware (while letting users override the setting anytime).
 */
export function useAdaptiveQuality() {
  const [preference, setPreferenceState] = useState<PerformancePreference>(() =>
    typeof window !== 'undefined' ? readSavedPreference() : 'auto',
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [isLowBandwidth, setIsLowBandwidth] = useState<boolean>(detectLowBandwidth);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(detectTouchDevice);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleConnChange = () => setIsLowBandwidth(detectLowBandwidth());
    const handleResize = () => setIsTouchDevice(detectTouchDevice());

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('resize', handleResize);

    const conn = getNetworkInfo();
    conn?.addEventListener?.('change', handleConnChange);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('resize', handleResize);
      conn?.removeEventListener?.('change', handleConnChange);
    };
  }, []);

  const setPreference = useCallback((next: PerformancePreference) => {
    setPreferenceState(next);
    try {
      window.localStorage.setItem(PREF_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const isEcoMode =
    preference === 'eco' ||
    (preference === 'auto' && (isLowBandwidth || isTouchDevice));

  const preferInstant2DMap =
    preference === 'eco' || (preference === 'auto' && isLowBandwidth);

  return {
    preference,
    setPreference,
    isOnline,
    isLowBandwidth,
    isTouchDevice,
    isEcoMode,
    preferInstant2DMap,
  };
}
