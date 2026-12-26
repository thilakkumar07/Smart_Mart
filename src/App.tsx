import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { PartyPopper, ReceiptText, RotateCcw } from 'lucide-react';
import { ENV } from './config/env';
import { useAdaptiveQuality } from './hooks/useAdaptiveQuality';
import {
  authService,
  cartService,
  productService,
  routeService,
  storeService,
} from './services';
import type {
  AisleDefinition,
  AppWorkflowTab,
  AuthSession,
  Category,
  CheckoutSummary,
  CollectionStatus,
  Product,
  ProductAvailabilityFilter,
  RoutePlan,
  ShoppingListEntry,
  StoreConfig,
  StoreLayout,
  UserRole,
  ViewportMode,
} from './types';
import { formatCurrency } from './utils/formatters';
import { computeCartTotals } from './utils/shoppingHelpers';
import { ToastRegion, type ToastMessage } from './components/common/ToastRegion';
import { ViewportLoadingSkeleton } from './components/common/ViewportLoadingSkeleton';
import { AppHeader } from './components/layout/AppHeader';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { CatalogPanel } from './features/customer/CatalogPanel';
import { QuickListInput } from './features/customer/QuickListInput';
import { ShoppingListPanel } from './features/customer/ShoppingListPanel';
import { CurrentTargetPanel } from './features/navigation/CurrentTargetPanel';
import { JourneyStepperBar } from './features/navigation/JourneyStepperBar';
import { TurnByTurnBanner } from './features/navigation/TurnByTurnBanner';
import { OwnerDashboard } from './features/owner/OwnerDashboard';
import { SettingsShellPanel } from './features/settings/SettingsShellPanel';
import { CameraVerificationModal } from './features/verification/CameraVerificationModal';

const LazyStoreViewportShell = lazy(() => import('./scene/StoreViewportShell'));

const CATALOG_PAGE_SIZE = 6;

function buildEmptyRoute(storeId: string): RoutePlan {
  const origin = { x: 0, y: 0 };
  return {
    storeId,
    stops: [],
    orderedStops: [],
    waypoints: [],
    completedWaypoints: [],
    totalDistanceMeters: 0,
    entryOrderDistanceMeters: 0,
    distanceSavedMeters: 0,
    isExactOptimal: true,
    estimatedMinutes: 0,
    estimatedTimeMinutes: 0,
    currentNextStop: null,
    shopperPosition: origin,
    checkoutPoint: origin,
    directions: [],
  };
}

export function App() {
  const [stores, setStores] = useState<StoreConfig[]>([]);
  const [activeStoreId, setActiveStoreId] = useState<string>(() =>
    storeService.getActiveStoreId(),
  );
  const [store, setStore] = useState<StoreConfig | null>(null);
  const [layout, setLayout] = useState<StoreLayout | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  /** Active store products used for cart lookups, route planning, and stepper */
  const [allActiveProducts, setAllActiveProducts] = useState<Product[]>([]);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Toast feedback queue
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Customer catalog query state (served via productService.getProducts)
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [catalogPage, setCatalogPage] = useState(1);
  const [isCatalogLoading, setIsCatalogLoading] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedAisleId, setSelectedAisleId] = useState<string>('all');
  const [selectedAvailability, setSelectedAvailability] =
    useState<ProductAvailabilityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const {
    preference: perfPreference,
    setPreference: setPerfPreference,
    isOnline,
    isLowBandwidth,
    isEcoMode,
    preferInstant2DMap,
  } = useAdaptiveQuality();

  // Navigation & viewport state (starts on instant 2D map when on slow/eco networks)
  const [activeTab, setActiveTab] = useState<AppWorkflowTab>('shop');
  const [viewportMode, setViewportMode] = useState<ViewportMode>(() =>
    preferInstant2DMap ? 'map' : '3d',
  );
  const [routePlan, setRoutePlan] = useState<RoutePlan>(() =>
    buildEmptyRoute(activeStoreId),
  );

  // Persisted shopping list state (served via cartService)
  const [listEntries, setListEntries] = useState<ShoppingListEntry[]>([]);
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [lastReceipt, setLastReceipt] = useState<CheckoutSummary | null>(null);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);

  const pushToast = useCallback(
    (text: string, tone: 'success' | 'info' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, tone, text }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 2800);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const loadStoreBundle = useCallback(async (targetStoreId: string) => {
    const [
      availableStores,
      storeConfig,
      storeLayout,
      storeCategories,
      activeProductsPage,
      cartEntries,
      authSession,
    ] = await Promise.all([
      storeService.getStores(),
      storeService.getStoreById(targetStoreId),
      storeService.getStoreLayoutById(targetStoreId),
      productService.getCategories(targetStoreId),
      productService.getProducts({
        storeId: targetStoreId,
        page: 1,
        limit: 500,
      }),
      cartService.getCart(targetStoreId),
      authService.getSession(targetStoreId),
    ]);

    setStores(availableStores);
    setStore(storeConfig);
    setLayout(storeLayout);
    setCategories(storeCategories);
    setAllActiveProducts(activeProductsPage.data);
    // Atomically seed page 1 catalog to prevent stale previous-store flash
    setCatalogProducts(activeProductsPage.data.slice(0, CATALOG_PAGE_SIZE));
    setCatalogTotal(activeProductsPage.data.length);
    setListEntries(cartEntries);
    setSession(authSession);
    setActiveProductId(cartEntries[0]?.productId ?? null);
    setLastReceipt(null);
    setSelectedCategoryId('all');
    setSelectedAisleId('all');
    setSelectedAvailability('all');
    setSearchQuery('');
    setCatalogPage(1);
    return storeConfig;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        await loadStoreBundle(activeStoreId);
      } catch (error) {
        if (cancelled) return;
        setLoadError(
          error instanceof Error ? error.message : 'Unable to load store data.',
        );
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [activeStoreId, loadStoreBundle]);

  // Compute obstacle-aware route asynchronously through routeService
  useEffect(() => {
    if (!layout || !store) return;
    let cancelled = false;
    async function refreshRoute() {
      try {
        const nextRoute = await routeService.calculateRoute({
          layout: layout!,
          products: allActiveProducts,
          entries: listEntries,
          walkingSpeedMps: store!.defaultWalkingSpeedMps,
        });
        if (!cancelled) {
          setRoutePlan(nextRoute);
        }
      } catch {
        // Keep last valid route visible if transient calculation error occurs.
      }
    }
    void refreshRoute();
    return () => {
      cancelled = true;
    };
  }, [layout, store, allActiveProducts, listEntries]);

  const fetchCatalogPage = useCallback(
    async (storeId: string, targetPage: number = catalogPage) => {
      setIsCatalogLoading(true);
      try {
        const result = await productService.getProducts({
          storeId,
          categoryId: selectedCategoryId,
          aisleId: selectedAisleId,
          availability: selectedAvailability,
          search: searchQuery,
          page: targetPage,
          limit: CATALOG_PAGE_SIZE,
        });
        setCatalogProducts(result.data);
        setCatalogTotal(result.total);
        setCatalogPage(result.page);
      } catch (error) {
        setLoadError(
          error instanceof Error ? error.message : 'Unable to load catalog.',
        );
      } finally {
        setIsCatalogLoading(false);
      }
    },
    [
      catalogPage,
      selectedCategoryId,
      selectedAisleId,
      selectedAvailability,
      searchQuery,
    ],
  );

  useEffect(() => {
    if (!store) return;
    void fetchCatalogPage(store.id, catalogPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    store?.id,
    selectedCategoryId,
    selectedAisleId,
    selectedAvailability,
    searchQuery,
    catalogPage,
  ]);

  const handleCatalogMutated = useCallback(async () => {
    if (!store) return;
    const activePage = await productService.getProducts({
      storeId: store.id,
      page: 1,
      limit: 500,
    });
    setAllActiveProducts(activePage.data);
    await fetchCatalogPage(store.id, catalogPage);
  }, [store, fetchCatalogPage, catalogPage]);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const product of allActiveProducts) {
      map.set(product.id, product);
    }
    return map;
  }, [allActiveProducts]);

  const aisleMap = useMemo(() => {
    const map = new Map<string, AisleDefinition>();
    if (!layout) return map;
    for (const aisle of layout.aisles) {
      map.set(aisle.id, aisle);
    }
    return map;
  }, [layout]);

  const statusByProductId = useMemo(() => {
    const map = new Map<string, CollectionStatus>();
    for (const entry of listEntries) {
      map.set(entry.productId, entry.status);
    }
    return map;
  }, [listEntries]);

  const quantityByProductId = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of listEntries) {
      map.set(entry.productId, entry.quantity);
    }
    return map;
  }, [listEntries]);

  const collectedIds = useMemo(() => {
    const set = new Set<string>();
    for (const entry of listEntries) {
      if (entry.status === 'collected') {
        set.add(entry.productId);
      }
    }
    return set;
  }, [listEntries]);

  const collectedProducts = useMemo(() => {
    const items: Product[] = [];
    for (const entry of listEntries) {
      if (entry.status === 'collected') {
        const product = productMap.get(entry.productId);
        if (product) items.push(product);
      }
    }
    return items;
  }, [listEntries, productMap]);

  const cartTotals = useMemo(
    () => computeCartTotals(listEntries, productMap),
    [listEntries, productMap],
  );

  const skippedCount = useMemo(
    () => listEntries.filter((entry) => entry.status === 'skipped').length,
    [listEntries],
  );

  const pendingCount = useMemo(
    () => listEntries.filter((entry) => entry.status === 'pending').length,
    [listEntries],
  );

  const allItemsResolved =
    cartTotals.uniqueCount > 0 && pendingCount === 0;

  const resolvedActiveProductId = useMemo(() => {
    if (
      activeProductId &&
      routePlan.stops.some((stop) => stop.productId === activeProductId)
    ) {
      return activeProductId;
    }
    return routePlan.currentNextStop?.productId ?? routePlan.stops[0]?.productId ?? null;
  }, [activeProductId, routePlan.stops, routePlan.currentNextStop]);

  const activeStopIndex = routePlan.stops.findIndex(
    (stop) => stop.productId === resolvedActiveProductId,
  );
  const activeStop = activeStopIndex >= 0 ? routePlan.stops[activeStopIndex] ?? null : null;
  const activeProduct = resolvedActiveProductId
    ? productMap.get(resolvedActiveProductId) ?? null
    : null;
  const activeAisle = activeProduct ? aisleMap.get(activeProduct.aisleId) ?? null : null;

  const currentRole: UserRole = session?.user.role ?? 'customer';

  async function handleStoreChange(nextStoreId: string) {
    if (nextStoreId === activeStoreId) return;
    storeService.setActiveStoreId(nextStoreId);
    setActiveStoreId(nextStoreId);
    const nextStore = stores.find((item) => item.id === nextStoreId);
    pushToast(`Switched to ${nextStore?.name ?? 'selected store'}`, 'info');
  }

  async function handleRoleChange(nextRole: UserRole) {
    if (!store || !ENV.USE_MOCK_DATA) return;
    const updatedSession = await authService.switchDemoRole(nextRole, store.id);
    setSession(updatedSession);
    pushToast(
      nextRole === 'store_owner' ? 'Opened Store Owner Mode' : 'Switched to Shopper Mode',
      'info',
    );
    if (nextRole === 'customer') {
      await handleCatalogMutated();
    }
  }

  async function handleAddItem(productId: string) {
    if (!store) return;
    const next = await cartService.addItem(store.id, productId, 1);
    setListEntries(next);
    setLastReceipt(null);
    const name = productMap.get(productId)?.name ?? 'Item';
    pushToast(`Added ${name} to shopping list`);
  }

  async function handleUpdateQuantity(productId: string, quantity: number) {
    if (!store) return;
    const name = productMap.get(productId)?.name ?? 'Item';
    const next = await cartService.updateQuantity(store.id, productId, quantity);
    setListEntries(next);
    setLastReceipt(null);
    if (quantity <= 0) {
      pushToast(`Removed ${name} from list`, 'info');
    }
  }

  async function handleRemoveListItem(productId: string) {
    if (!store) return;
    const name = productMap.get(productId)?.name ?? 'Item';
    const next = await cartService.removeItem(store.id, productId);
    setListEntries(next);
    pushToast(`Removed ${name} from list`, 'info');
  }

  async function handleAddMultipleItems(productIds: string[]) {
    if (!store || productIds.length === 0) return;
    let next = listEntries;
    for (const id of productIds) {
      if (!next.some((entry) => entry.productId === id)) {
        next = await cartService.addItem(store.id, id, 1);
      }
    }
    setListEntries(next);
    setLastReceipt(null);
    pushToast(`Added ${productIds.length} items & recalculated optimal route`);
  }

  async function handleSetItemStatus(
    productId: string,
    status: CollectionStatus,
    autoAdvance: boolean = false,
  ) {
    if (!store || !layout) return;
    const name = productMap.get(productId)?.name ?? 'Item';
    const next = await cartService.setItemStatus(store.id, productId, status);
    setListEntries(next);

    if (status === 'collected') {
      pushToast(`Collected ${name}!`);
    } else if (status === 'skipped') {
      pushToast(`Skipped ${name} — route updated`, 'info');
    } else {
      pushToast(`Restored ${name} to route`, 'info');
    }

    if (autoAdvance) {
      // Strictly advance to the NEXT PENDING stop in OPTIMIZED route order
      const updatedRoute = await routeService.calculateRoute({
        layout,
        products: allActiveProducts,
        entries: next,
        walkingSpeedMps: store.defaultWalkingSpeedMps,
      });
      setRoutePlan(updatedRoute);
      setActiveProductId(updatedRoute.currentNextStop?.productId ?? null);
    }
  }

  async function handleRetrySkipped() {
    if (!store) return;
    let next = listEntries;
    for (const entry of listEntries) {
      if (entry.status === 'skipped') {
        next = await cartService.setItemStatus(store.id, entry.productId, 'pending');
      }
    }
    setListEntries(next);
    pushToast('Restored skipped items to your optimized route', 'info');
  }

  async function handleClearCart() {
    if (!store) return;
    const next = await cartService.clearCart(store.id);
    setListEntries(next);
    setActiveProductId(null);
    setLastReceipt(null);
    pushToast('Shopping list cleared', 'info');
  }

  async function handleCheckout() {
    if (!store || listEntries.length === 0) return;
    const receipt = await cartService.checkout({
      storeId: store.id,
      entries: listEntries,
    });
    setLastReceipt(receipt);
    pushToast(`Checkout complete (${receipt.orderId})`);
  }

  function handleStepTarget(direction: 1 | -1) {
    if (routePlan.stops.length === 0) return;
    const baseIndex = activeStopIndex >= 0 ? activeStopIndex : 0;
    const nextIndex =
      (baseIndex + direction + routePlan.stops.length) % routePlan.stops.length;
    const nextStop = routePlan.stops[nextIndex];
    if (nextStop) {
      setActiveProductId(nextStop.productId);
    }
  }

  function handleStartJourney() {
    if (routePlan.currentNextStop) {
      setActiveProductId(routePlan.currentNextStop.productId);
    }
    setActiveTab('navigate');
  }

  function handleResetCatalogFilters() {
    setSearchQuery('');
    setSelectedCategoryId('all');
    setSelectedAisleId('all');
    setSelectedAvailability('all');
    setCatalogPage(1);
  }

  if (loadError) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-danger/30 bg-danger-soft p-6 text-center">
          <h1 className="text-lg font-bold text-danger">Unable to start SmartMart</h1>
          <p className="mt-2 text-sm text-ink-secondary">{loadError}</p>
        </div>
      </main>
    );
  }

  if (!store || !layout) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="rounded-2xl border border-border bg-surface px-6 py-4 text-sm font-semibold text-ink-secondary shadow-[var(--shadow-card)]">
          Loading SmartMart store configuration...
        </div>
      </main>
    );
  }

  return (
    <div
      className={`flex min-h-screen flex-col bg-canvas ${
        currentRole === 'customer' ? 'pb-20 md:pb-6' : 'pb-8'
      }`}
    >
      <AppHeader
        store={store}
        stores={stores.length > 0 ? stores : [store]}
        onStoreChange={(nextStoreId) => void handleStoreChange(nextStoreId)}
        role={currentRole}
        onRoleChange={(nextRole) => void handleRoleChange(nextRole)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        shoppingListCount={cartTotals.totalQuantity}
        remainingCount={cartTotals.remainingUniqueCount}
        isOffline={!isOnline}
        isLowBandwidth={isLowBandwidth}
      />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-4 lg:px-6 lg:py-5">
        {currentRole === 'store_owner' ? (
          <OwnerDashboard
            store={store}
            layout={layout}
            categories={categories}
            onCatalogMutated={handleCatalogMutated}
            onNotify={pushToast}
            ecoMode={isEcoMode}
          />
        ) : activeTab === 'settings' ? (
          <SettingsShellPanel
            store={store}
            layout={layout}
            categories={categories}
            products={allActiveProducts}
            session={session}
            perfPreference={perfPreference}
            onPerfPreferenceChange={(next) => {
              setPerfPreference(next);
              if (next === 'eco') {
                setViewportMode('map');
                pushToast('Switched to Smooth Eco Mode', 'info');
              } else if (next === 'high') {
                setViewportMode('3d');
                pushToast('Switched to High Quality 3D', 'info');
              } else {
                pushToast('Performance set to Auto', 'info');
              }
            }}
            isOnline={isOnline}
            isLowBandwidth={isLowBandwidth}
            isEcoMode={isEcoMode}
            onOpenOwnerMode={() => void handleRoleChange('store_owner')}
          />
        ) : (
          <>
            {/* All items collected or skipped — Trip Complete banner */}
            {allItemsResolved && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-success/35 bg-success-soft px-4 py-3.5 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success text-white shadow-sm">
                    <PartyPopper className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="leading-tight">
                    <h2 className="text-sm font-extrabold text-ink">
                      Shopping list complete!
                    </h2>
                    <p className="text-xs text-ink-secondary">
                      {cartTotals.collectedUniqueCount} collected
                      {skippedCount > 0 ? ` • ${skippedCount} skipped` : ''} at{' '}
                      {store.name} &bull; Basket total:{' '}
                      <strong className="text-ink">
                        {formatCurrency(cartTotals.subtotalAmount, store)}
                      </strong>
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {skippedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleRetrySkipped()}
                      className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-warning/40 bg-surface px-3 text-xs font-bold text-warning hover:bg-warning-soft"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry Skipped ({skippedCount})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleCheckout()}
                    className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-success px-4 text-xs font-bold text-white shadow-sm hover:bg-success/90"
                  >
                    <ReceiptText className="h-4 w-4" aria-hidden="true" />
                    <span>Proceed to Checkout</span>
                  </button>
                </div>
              </div>
            )}

            {/* Mobile compact shopping list strip (Home tab only) */}
            {activeTab === 'shop' && (
              <div className="md:hidden">
                <ShoppingListPanel
                  store={store}
                  entries={listEntries}
                  productMap={productMap}
                  aisleMap={aisleMap}
                  routePlan={routePlan}
                  activeProductId={resolvedActiveProductId}
                  lastReceipt={lastReceipt}
                  onDismissReceipt={() => setLastReceipt(null)}
                  onSelectTarget={(id) => {
                    setActiveProductId(id);
                    setActiveTab('navigate');
                  }}
                  onUpdateQuantity={(id, qty) => void handleUpdateQuantity(id, qty)}
                  onToggleCollected={(id, status) =>
                    void handleSetItemStatus(id, status, status === 'collected')
                  }
                  onRemoveItem={(id) => void handleRemoveListItem(id)}
                  onClearCart={() => void handleClearCart()}
                  onCheckout={() => void handleCheckout()}
                  onStartJourney={handleStartJourney}
                  variant="horizontal"
                />
              </div>
            )}

            {/* Mobile Progress tab shows the full vertical aisle-grouped checklist */}
            {activeTab === 'progress' && (
              <div className="md:hidden">
                <ShoppingListPanel
                  store={store}
                  entries={listEntries}
                  productMap={productMap}
                  aisleMap={aisleMap}
                  routePlan={routePlan}
                  activeProductId={resolvedActiveProductId}
                  lastReceipt={lastReceipt}
                  onDismissReceipt={() => setLastReceipt(null)}
                  onSelectTarget={(id) => {
                    setActiveProductId(id);
                    setActiveTab('navigate');
                  }}
                  onUpdateQuantity={(id, qty) => void handleUpdateQuantity(id, qty)}
                  onToggleCollected={(id, status) =>
                    void handleSetItemStatus(id, status, status === 'collected')
                  }
                  onRemoveItem={(id) => void handleRemoveListItem(id)}
                  onClearCart={() => void handleClearCart()}
                  onCheckout={() => void handleCheckout()}
                  onStartJourney={handleStartJourney}
                />
              </div>
            )}

            {/* Responsive main workspace */}
            <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)_300px] lg:items-start">
              {/* Left sidebar: Catalog + Shopping list */}
              <div
                className={`flex flex-col gap-4 ${
                  activeTab === 'navigate' || activeTab === 'progress'
                    ? 'hidden lg:flex'
                    : 'flex'
                }`}
              >
                <QuickListInput
                  products={allActiveProducts}
                  aisleMap={aisleMap}
                  onAddMatchedProducts={handleAddMultipleItems}
                />

                <CatalogPanel
                  store={store}
                  categories={categories}
                  aisles={layout.aisles}
                  aisleMap={aisleMap}
                  products={catalogProducts}
                  totalProducts={catalogTotal}
                  page={catalogPage}
                  limit={CATALOG_PAGE_SIZE}
                  onPageChange={setCatalogPage}
                  selectedCategoryId={selectedCategoryId}
                  onSelectCategory={(id) => {
                    setSelectedCategoryId(id);
                    setCatalogPage(1);
                  }}
                  selectedAisleId={selectedAisleId}
                  onSelectAisle={(id) => {
                    setSelectedAisleId(id);
                    setCatalogPage(1);
                  }}
                  selectedAvailability={selectedAvailability}
                  onSelectAvailability={(status) => {
                    setSelectedAvailability(status);
                    setCatalogPage(1);
                  }}
                  searchQuery={searchQuery}
                  onSearchChange={(value) => {
                    setSearchQuery(value);
                    setCatalogPage(1);
                  }}
                  onResetFilters={handleResetCatalogFilters}
                  isLoading={isCatalogLoading}
                  quantityByProductId={quantityByProductId}
                  onAddItem={(id) => void handleAddItem(id)}
                  onUpdateQuantity={(id, qty) => void handleUpdateQuantity(id, qty)}
                />

                <div className="md:hidden">
                  <button
                    type="button"
                    onClick={handleStartJourney}
                    disabled={listEntries.length === 0}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-primary-hover disabled:bg-border disabled:text-ink-muted"
                  >
                    Start In-Store Navigation ({cartTotals.remainingUniqueCount} stops)
                  </button>
                </div>

                <div className="hidden md:block">
                  <ShoppingListPanel
                    store={store}
                    entries={listEntries}
                    productMap={productMap}
                    aisleMap={aisleMap}
                    routePlan={routePlan}
                    activeProductId={resolvedActiveProductId}
                    lastReceipt={lastReceipt}
                    onDismissReceipt={() => setLastReceipt(null)}
                    onSelectTarget={setActiveProductId}
                    onUpdateQuantity={(id, qty) => void handleUpdateQuantity(id, qty)}
                    onToggleCollected={(id, status) =>
                      void handleSetItemStatus(id, status, status === 'collected')
                    }
                    onRemoveItem={(id) => void handleRemoveListItem(id)}
                    onClearCart={() => void handleClearCart()}
                    onCheckout={() => void handleCheckout()}
                    onStartJourney={handleStartJourney}
                  />
                </div>
              </div>

              {/* Center: Live turn-by-turn banner + Lazy Interactive 3D / 2D Store Map */}
              <div
                className={`flex flex-col gap-3 ${
                  activeTab === 'navigate' ? 'flex' : 'hidden lg:flex'
                }`}
              >
                <TurnByTurnBanner
                  routePlan={routePlan}
                  onFocusNextStop={() => {
                    if (routePlan.currentNextStop) {
                      setActiveProductId(routePlan.currentNextStop.productId);
                    }
                  }}
                  onMarkNextCollected={() => {
                    const target = routePlan.currentNextStop;
                    if (target) {
                      void handleSetItemStatus(target.productId, 'collected', true);
                    }
                  }}
                />
                <Suspense fallback={<ViewportLoadingSkeleton />}>
                  <LazyStoreViewportShell
                    store={store}
                    layout={layout}
                    routePlan={routePlan}
                    products={allActiveProducts}
                    collectedProducts={collectedProducts}
                    basketTotalFormatted={formatCurrency(cartTotals.subtotalAmount, store)}
                    viewportMode={viewportMode}
                    onViewportModeChange={setViewportMode}
                    activeProductId={resolvedActiveProductId}
                    collectedIds={collectedIds}
                    ecoMode={isEcoMode}
                    isOffline={!isOnline}
                    isLowBandwidth={isLowBandwidth}
                    onSelectAisle={(aisleId) => {
                      if (!aisleId) return;
                      const stopInAisle = routePlan.stops.find(
                        (stop) => stop.aisleId === aisleId,
                      );
                      if (stopInAisle) {
                        setActiveProductId(stopInAisle.productId);
                      }
                    }}
                    onSelectProduct={setActiveProductId}
                    onSelectCheckout={() => void handleCheckout()}
                  />
                </Suspense>
              </div>

              {/* Right sidebar: Current Target & Collection controls */}
              <div className={activeTab === 'navigate' ? 'block' : 'hidden lg:block'}>
                <CurrentTargetPanel
                  product={activeProduct}
                  aisle={activeAisle}
                  stop={activeStop}
                  totalStops={routePlan.stops.length}
                  collectedCount={cartTotals.collectedUniqueCount}
                  skippedCount={skippedCount}
                  remainingCount={pendingCount}
                  isCurrentCollected={
                    resolvedActiveProductId
                      ? collectedIds.has(resolvedActiveProductId)
                      : false
                  }
                  isCurrentSkipped={
                    resolvedActiveProductId
                      ? statusByProductId.get(resolvedActiveProductId) === 'skipped'
                      : false
                  }
                  onOpenCameraVerify={() => setIsVerifyModalOpen(true)}
                  onConfirmCollection={() => {
                    if (resolvedActiveProductId) {
                      void handleSetItemStatus(resolvedActiveProductId, 'collected', true);
                    }
                  }}
                  onSkip={() => {
                    if (resolvedActiveProductId) {
                      void handleSetItemStatus(resolvedActiveProductId, 'skipped', true);
                    }
                  }}
                  onUnskip={() => {
                    if (resolvedActiveProductId) {
                      void handleSetItemStatus(resolvedActiveProductId, 'pending', false);
                    }
                  }}
                  onNext={() => handleStepTarget(1)}
                  onCheckout={() => void handleCheckout()}
                />
              </div>
            </div>

            {/* Bottom journey stepper & overall progress summary (always visible on desktop; Progress tab on mobile) */}
            <div className={activeTab === 'progress' ? 'block' : 'hidden lg:block'}>
              <JourneyStepperBar
                routePlan={routePlan}
                productMap={productMap}
                statusByProductId={statusByProductId}
                activeProductId={resolvedActiveProductId}
                onSelectTarget={(id) => {
                  setActiveProductId(id);
                  setActiveTab('navigate');
                }}
              />
            </div>
          </>
        )}
      </main>

      {currentRole === 'customer' && (
        <MobileBottomNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          remainingStops={cartTotals.remainingUniqueCount}
          progressPercent={
            cartTotals.uniqueCount > 0
              ? Math.round(
                  (cartTotals.collectedUniqueCount / cartTotals.uniqueCount) * 100,
                )
              : 0
          }
        />
      )}

      <ToastRegion toasts={toasts} onDismiss={dismissToast} />

      {isVerifyModalOpen && activeProduct && store && (
        <CameraVerificationModal
          storeId={store.id}
          product={activeProduct}
          aisle={activeAisle}
          onClose={() => setIsVerifyModalOpen(false)}
          onVerifiedAndCollect={() => {
            setIsVerifyModalOpen(false);
            void handleSetItemStatus(activeProduct.id, 'collected', true);
          }}
        />
      )}
    </div>
  );
}

export default App;
