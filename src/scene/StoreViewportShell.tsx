import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Eye,
  Footprints,
  LocateFixed,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  RotateCcw,
  ScanBarcode,
  WifiOff,
  Zap,
} from 'lucide-react';
import type {
  CameraPreset,
  Product,
  RoutePlan,
  StoreConfig,
  StoreLayout,
  ViewportMode,
} from '../types';
import {
  SupermarketSceneContent,
  type TouchWalkInput,
} from './components/SupermarketSceneContent';
import { WebGLErrorBoundary } from './components/WebGLErrorBoundary';
import { StoreMinimapSvg } from './StoreMinimapSvg';

interface StoreViewportShellProps {
  store: StoreConfig;
  layout: StoreLayout;
  routePlan: RoutePlan;
  products?: Product[];
  collectedProducts?: Product[];
  basketTotalFormatted?: string;
  viewportMode: ViewportMode;
  onViewportModeChange: (mode: ViewportMode) => void;
  activeProductId: string | null;
  selectedAisleId?: string | null;
  collectedIds: ReadonlySet<string>;
  ownerPreviewMode?: boolean;
  ecoMode?: boolean;
  isOffline?: boolean;
  isLowBandwidth?: boolean;
  onSelectAisle?: (aisleId: string) => void;
  onSelectProduct?: (productId: string) => void;
  onSelectCheckout?: () => void;
}

/**
 * Presentation-only interactive 3D / 2D store viewport with distinct
 * desktop vs. mobile navigation controls and adaptive eco rendering.
 * Zero direct imports from `src/data/` or `src/services/`.
 */
export function StoreViewportShell({
  store,
  layout,
  routePlan,
  products = [],
  collectedProducts = [],
  basketTotalFormatted = '',
  viewportMode,
  onViewportModeChange,
  activeProductId,
  selectedAisleId = null,
  collectedIds,
  ownerPreviewMode = false,
  ecoMode = false,
  isOffline = false,
  isLowBandwidth = false,
  onSelectAisle,
  onSelectProduct,
  onSelectCheckout,
}: StoreViewportShellProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const touchWalkRef = useRef<TouchWalkInput>({ forward: 0, strafe: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>(
    ownerPreviewMode ? 'overview' : 'walk',
  );
  const [cameraRequestKey, setCameraRequestKey] = useState(0);
  const [jumpAisleId, setJumpAisleId] = useState<string | null>(null);
  const [jumpRequestKey, setJumpRequestKey] = useState(0);

  function triggerPreset(preset: CameraPreset) {
    setCameraPreset(preset);
    setCameraRequestKey((prev) => prev + 1);
  }

  function cycleMobilePreset() {
    const order: CameraPreset[] = ['walk', 'overview', 'checkout'];
    const currentIdx = order.indexOf(cameraPreset);
    const next = order[(currentIdx + 1) % order.length]!;
    triggerPreset(next);
  }

  function triggerAisleJump(targetId: string) {
    if (targetId === '__checkout__') {
      setCameraPreset('checkout');
      setCameraRequestKey((prev) => prev + 1);
    } else if (targetId === '__entrance__') {
      setCameraPreset('walk');
    } else {
      setCameraPreset('follow');
      onSelectAisle?.(targetId);
    }
    setJumpAisleId(targetId);
    setJumpRequestKey((prev) => prev + 1);
  }

  function setTouchMove(forward: number, strafe: number) {
    touchWalkRef.current.forward = forward;
    touchWalkRef.current.strafe = strafe;
  }

  function clearTouchMove() {
    touchWalkRef.current.forward = 0;
    touchWalkRef.current.strafe = 0;
  }

  async function handleToggleFullscreen() {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }

  const nextStop = routePlan.currentNextStop;

  const fallback2DMap = (
    <div className="flex h-full w-full flex-col justify-between gap-2 bg-surface-muted/50 p-3 pt-16 sm:p-6 sm:pt-20">
      {(isOffline || isLowBandwidth || ecoMode) && (
        <div className="mx-auto flex items-center gap-1.5 rounded-full border border-primary/20 bg-surface/95 px-3 py-1 text-[11px] font-semibold text-ink-secondary shadow-sm">
          {isOffline ? (
            <WifiOff className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
          ) : (
            <Zap className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          )}
          <span>
            {isOffline
              ? 'Offline mode — instant 2D route map active'
              : 'Smooth Eco mode — zero-lag 2D map active'}
          </span>
        </div>
      )}

      <div className="mx-auto w-full max-w-2xl flex-1">
        <StoreMinimapSvg
          layout={layout}
          routePlan={routePlan}
          activeProductId={activeProductId}
          collectedIds={collectedIds}
          onSelectAisle={onSelectAisle}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-medium text-ink-secondary sm:gap-4 sm:text-xs">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-success" /> Entrance
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> Shopper
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Next Stop
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-ink" /> Checkout
        </span>
      </div>
    </div>
  );

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] ${
        isFullscreen
          ? 'h-screen rounded-none'
          : ownerPreviewMode
            ? 'h-[360px] sm:h-[420px]'
            : 'h-[400px] sm:h-[500px] lg:h-[560px]'
      }`}
    >
      {/* Top overlay: DISTINCT mobile badge vs desktop minimap + aisle pills */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2.5 sm:p-3">
        {/* Mobile compact next-stop pill */}
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-border bg-surface/95 px-3 py-1.5 text-[11px] font-bold text-ink shadow-sm backdrop-blur-sm md:hidden">
          <LocateFixed className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span className="max-w-[140px] truncate">
            {nextStop ? `${nextStop.aisleCode} • ${nextStop.productName}` : 'To Checkout'}
          </span>
        </div>

        {/* Desktop corner minimap */}
        {viewportMode === '3d' ? (
          <button
            type="button"
            onClick={() => onViewportModeChange('map')}
            aria-label="Open full 2D map view"
            className="pointer-events-auto relative hidden h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-slate-700/70 bg-slate-900/90 p-1 shadow-md transition-transform hover:scale-[1.02] md:block"
          >
            <span className="absolute right-1.5 top-1 flex items-center gap-0.5 text-[9px] font-bold text-rose-400">
              <Compass className="h-2.5 w-2.5" aria-hidden="true" />N
            </span>
            <StoreMinimapSvg
              layout={layout}
              routePlan={routePlan}
              activeProductId={activeProductId}
              collectedIds={collectedIds}
              compact
            />
          </button>
        ) : (
          <div className="pointer-events-auto hidden rounded-xl border border-border bg-surface/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm backdrop-blur-sm md:block">
            2D Floor Plan &bull; {layout.aisles.length} Aisles
          </div>
        )}

        {/* Desktop Aisle Quick-Jump Pill Bar */}
        {viewportMode === '3d' && !ownerPreviewMode && (
          <div className="pointer-events-auto hidden max-w-[58%] gap-1 overflow-x-auto rounded-full border border-border bg-surface/95 p-1 shadow-sm backdrop-blur-sm [scrollbar-width:none] md:flex">
            <button
              type="button"
              onClick={() => triggerAisleJump('__entrance__')}
              className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
            >
              Entrance
            </button>
            {layout.aisles.map((aisle) => (
              <button
                key={aisle.id}
                type="button"
                onClick={() => triggerAisleJump(aisle.id)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  jumpAisleId === aisle.id
                    ? 'bg-primary text-white'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                }`}
              >
                {aisle.code}
              </button>
            ))}
            <button
              type="button"
              onClick={() => triggerAisleJump('__checkout__')}
              className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold text-primary transition-colors hover:bg-primary-soft"
            >
              Self-Checkout
            </button>
          </div>
        )}

        {/* 3D / Map View Toggle (shared, clearly labeled) */}
        <div
          role="group"
          aria-label="Viewport mode"
          className="pointer-events-auto flex shrink-0 items-center rounded-full border border-border bg-surface/95 p-1 shadow-sm backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => onViewportModeChange('3d')}
            aria-pressed={viewportMode === '3d'}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              viewportMode === '3d'
                ? 'bg-primary text-white shadow-sm'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <Box className="h-3.5 w-3.5" aria-hidden="true" />
            <span>3D</span>
          </button>
          <button
            type="button"
            onClick={() => onViewportModeChange('map')}
            aria-pressed={viewportMode === 'map'}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              viewportMode === 'map'
                ? 'bg-primary text-white shadow-sm'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Map</span>
          </button>
        </div>
      </div>

      {/* Main 3D / 2D viewport body */}
      {viewportMode === '3d' ? (
        <div className="h-full w-full bg-[#edf2f7]">
          <WebGLErrorBoundary fallback={fallback2DMap}>
            <Canvas
              shadows={!ecoMode}
              dpr={ecoMode ? [1, 1] : [1, 1.5]}
              gl={{
                antialias: !ecoMode,
                powerPreference: ecoMode ? 'low-power' : 'high-performance',
              }}
              camera={{
                position: ownerPreviewMode ? [16, 22, 22] : [-8, 2.1, 10.5],
                fov: ownerPreviewMode ? 44 : 58,
                near: 0.2,
                far: 160,
              }}
              style={{ width: '100%', height: '100%', display: 'block' }}
            >
              <SupermarketSceneContent
                store={store}
                layout={layout}
                routePlan={routePlan}
                products={products}
                collectedProducts={collectedProducts}
                basketTotalFormatted={basketTotalFormatted}
                activeProductId={activeProductId}
                selectedAisleId={selectedAisleId}
                collectedIds={collectedIds}
                cameraPreset={cameraPreset}
                cameraRequestKey={cameraRequestKey}
                jumpAisleId={jumpAisleId}
                jumpRequestKey={jumpRequestKey}
                ownerPreviewMode={ownerPreviewMode}
                ecoMode={ecoMode}
                touchWalkRef={touchWalkRef}
                onSelectAisle={onSelectAisle}
                onSelectProduct={onSelectProduct}
                onSelectCheckout={onSelectCheckout}
              />
            </Canvas>
          </WebGLErrorBoundary>
        </div>
      ) : (
        fallback2DMap
      )}

      {/* Bottom overlay: DISTINCT Mobile Touch Controls vs Desktop Camera Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 p-2.5 sm:p-3">
        {/* MOBILE: Dedicated Touch-Walk D-pad */}
        {viewportMode === '3d' && !ownerPreviewMode ? (
          <div
            role="group"
            aria-label="Touch walk controls"
            className="pointer-events-auto grid touch-none select-none grid-cols-3 gap-1 rounded-2xl border border-slate-700/60 bg-slate-900/80 p-1.5 text-white shadow-md backdrop-blur-sm md:hidden"
          >
            <span />
            <button
              type="button"
              aria-label="Walk forward"
              onPointerDown={() => setTouchMove(1, 0)}
              onPointerUp={clearTouchMove}
              onPointerLeave={clearTouchMove}
              onPointerCancel={clearTouchMove}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 active:bg-primary"
            >
              <ChevronUp className="h-5 w-5" aria-hidden="true" />
            </button>
            <span />
            <button
              type="button"
              aria-label="Step left"
              onPointerDown={() => setTouchMove(0, -1)}
              onPointerUp={clearTouchMove}
              onPointerLeave={clearTouchMove}
              onPointerCancel={clearTouchMove}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 active:bg-primary"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Reset camera"
              onClick={() => triggerPreset('reset')}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 active:bg-white/25"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Step right"
              onPointerDown={() => setTouchMove(0, 1)}
              onPointerUp={clearTouchMove}
              onPointerLeave={clearTouchMove}
              onPointerCancel={clearTouchMove}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 active:bg-primary"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <span />
            <button
              type="button"
              aria-label="Walk backward"
              onPointerDown={() => setTouchMove(-1, 0)}
              onPointerUp={clearTouchMove}
              onPointerLeave={clearTouchMove}
              onPointerCancel={clearTouchMove}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 active:bg-primary"
            >
              <ChevronDown className="h-5 w-5" aria-hidden="true" />
            </button>
            <span />
          </div>
        ) : (
          <span className="md:hidden" />
        )}

        {/* DESKTOP: Full Camera Mode Preset Bar */}
        {viewportMode === '3d' ? (
          <div className="pointer-events-auto hidden flex-wrap items-center gap-1 rounded-full border border-border bg-surface/95 p-1 shadow-sm backdrop-blur-sm md:flex">
            {!ownerPreviewMode && (
              <button
                type="button"
                onClick={() => triggerPreset('walk')}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  cameraPreset === 'walk'
                    ? 'bg-primary text-white'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                }`}
              >
                <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Walk</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => triggerPreset('overview')}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                cameraPreset === 'overview'
                  ? 'bg-primary text-white'
                  : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Overview</span>
            </button>
            {!ownerPreviewMode && (
              <>
                <button
                  type="button"
                  disabled={!nextStop}
                  onClick={() => triggerPreset('follow')}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors disabled:opacity-40 ${
                    cameraPreset === 'follow'
                      ? 'bg-primary text-white'
                      : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Next</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerPreset('checkout')}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    cameraPreset === 'checkout'
                      ? 'bg-primary text-white'
                      : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  <ScanBarcode className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Checkout</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => triggerPreset('reset')}
              aria-label="Reset camera"
              className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <span className="hidden md:block" />
        )}

        {/* Desktop keyboard hint */}
        {viewportMode === '3d' && !ownerPreviewMode && (
          <div className="hidden rounded-full border border-border bg-surface/90 px-3 py-1 text-[10px] font-semibold text-ink-secondary shadow-sm backdrop-blur-sm xl:block">
            {ecoMode ? 'Eco 3D • ' : ''}WASD / Arrows Walk &bull; Drag Look &bull; Click Shelf
          </div>
        )}

        {/* Right controls: Mobile quick-cycle + Next + Fullscreen */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          {viewportMode === '3d' && !ownerPreviewMode && (
            <>
              <button
                type="button"
                onClick={cycleMobilePreset}
                className="flex h-10 items-center gap-1 rounded-xl border border-border bg-surface/95 px-2.5 text-[11px] font-bold text-ink shadow-sm backdrop-blur-sm md:hidden"
              >
                {cameraPreset === 'walk' ? (
                  <Footprints className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                ) : cameraPreset === 'checkout' ? (
                  <ScanBarcode className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                )}
                <span className="capitalize">{cameraPreset}</span>
              </button>
              <button
                type="button"
                disabled={!nextStop}
                onClick={() => triggerPreset('follow')}
                aria-label="Focus next stop"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-sm disabled:opacity-40 md:hidden"
              >
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface/95 text-ink shadow-sm backdrop-blur-sm transition-colors hover:bg-surface-muted md:h-9 md:w-9"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default StoreViewportShell;
