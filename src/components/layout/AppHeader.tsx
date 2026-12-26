import {
  CheckCircle2,
  MapPin,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Store,
  WifiOff,
  Zap,
} from 'lucide-react';
import type { AppWorkflowTab, StoreConfig, UserRole } from '../../types';

interface AppHeaderProps {
  store: StoreConfig;
  stores: StoreConfig[];
  onStoreChange: (storeId: string) => void;
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  activeTab: AppWorkflowTab;
  onTabChange: (tab: AppWorkflowTab) => void;
  shoppingListCount: number;
  remainingCount: number;
  isOffline?: boolean;
  isLowBandwidth?: boolean;
}

const DESKTOP_TABS: Array<{
  id: AppWorkflowTab;
  label: string;
  Icon: typeof ShoppingCart;
}> = [
  { id: 'shop', label: 'Shop', Icon: ShoppingCart },
  { id: 'navigate', label: 'Navigate', Icon: MapPin },
  { id: 'progress', label: 'Progress', Icon: CheckCircle2 },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export function AppHeader({
  store,
  stores,
  onStoreChange,
  role,
  onRoleChange,
  activeTab,
  onTabChange,
  shoppingListCount,
  remainingCount,
  isOffline = false,
  isLowBandwidth = false,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
        {/* Brand + Store Selector */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              if (role === 'customer') onTabChange('shop');
            }}
            className="flex shrink-0 items-center gap-2 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm sm:h-10 sm:w-10">
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="hidden leading-tight sm:block">
              <div className="text-base font-extrabold tracking-tight text-ink">
                Smart<span className="text-primary">Mart</span>
              </div>
              <p className="hidden text-[11px] text-ink-muted xl:block">{store.tagline}</p>
            </div>
          </button>

          {/* Multi-Store Selector */}
          <div className="relative flex min-w-0 items-center">
            <Store
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-primary"
              aria-hidden="true"
            />
            <label htmlFor="active-store-selector" className="sr-only">
              Select active supermarket
            </label>
            <select
              id="active-store-selector"
              value={store.id}
              onChange={(event) => onStoreChange(event.target.value)}
              className="h-9 max-w-[148px] truncate rounded-full border border-border bg-surface-muted pl-8 pr-3 text-xs font-bold text-ink transition-colors hover:bg-surface-hover focus:border-primary focus:bg-surface focus:outline-none sm:max-w-[190px]"
            >
              {stores.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop workflow tabs (Customer mode only) */}
        {role === 'customer' ? (
          <nav aria-label="Primary workflow" className="hidden items-center gap-1 lg:flex">
            {DESKTOP_TABS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition-colors xl:px-4 xl:text-sm ${
                    isActive
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="hidden items-center gap-2 rounded-full border border-primary/20 bg-primary-soft px-3.5 py-1.5 text-xs font-bold text-primary lg:flex">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Owner Mode &bull; {store.name}</span>
          </div>
        )}

        {/* Right utility controls: Network chip + Role Switcher + Cart Counter */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {(isOffline || isLowBandwidth) && (
            <span
              title={isOffline ? 'Offline — local cache active' : 'Low-data mode active'}
              className={`hidden items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold sm:inline-flex ${
                isOffline
                  ? 'bg-warning-soft text-warning'
                  : 'bg-primary-soft text-primary'
              }`}
            >
              {isOffline ? (
                <WifiOff className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Zap className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{isOffline ? 'Offline' : 'Eco'}</span>
            </span>
          )}
          <div
            role="group"
            aria-label="Workspace mode"
            className="flex items-center rounded-full border border-border bg-surface-muted p-0.5"
          >
            <button
              type="button"
              onClick={() => onRoleChange('customer')}
              aria-pressed={role === 'customer'}
              className={`rounded-full px-2 py-1.5 text-[11px] font-bold transition-colors sm:px-3 sm:text-xs ${
                role === 'customer'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => onRoleChange('store_owner')}
              aria-pressed={role === 'store_owner'}
              className={`rounded-full px-2 py-1.5 text-[11px] font-bold transition-colors sm:px-3 sm:text-xs ${
                role === 'store_owner'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Owner
            </button>
          </div>

          {role === 'customer' && (
            <button
              type="button"
              onClick={() => onTabChange('shop')}
              aria-label={`Shopping list: ${shoppingListCount} items, ${remainingCount} remaining`}
              className="relative flex h-9 items-center gap-1 rounded-full border border-border bg-surface-muted px-2.5 text-xs font-bold text-ink transition-colors hover:bg-surface-hover sm:gap-1.5 sm:px-3"
            >
              <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>{shoppingListCount}</span>
              {remainingCount > 0 && (
                <span className="hidden font-medium text-ink-muted xl:inline">
                  ({remainingCount} left)
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
