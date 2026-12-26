import { Gauge, ShieldAlert, Store, UserCheck, Wifi, WifiOff } from 'lucide-react';
import { ENV } from '../../config/env';
import type { PerformancePreference } from '../../hooks/useAdaptiveQuality';
import type { AuthSession, Category, Product, StoreConfig, StoreLayout } from '../../types';

interface SettingsShellPanelProps {
  store: StoreConfig;
  layout: StoreLayout;
  categories: Category[];
  products: Product[];
  session: AuthSession | null;
  perfPreference: PerformancePreference;
  onPerfPreferenceChange: (next: PerformancePreference) => void;
  isOnline: boolean;
  isLowBandwidth: boolean;
  isEcoMode: boolean;
  onOpenOwnerMode: () => void;
}

const PERF_OPTIONS: Array<{
  id: PerformancePreference;
  label: string;
  desc: string;
}> = [
  {
    id: 'auto',
    label: 'Auto (Recommended)',
    desc: 'Uses instant 2D map on slow networks and Eco 3D on mobile.',
  },
  {
    id: 'eco',
    label: 'Smooth Eco',
    desc: 'Fastest & lowest data — disables shadows and caps resolution.',
  },
  {
    id: 'high',
    label: 'High Quality',
    desc: 'Full lighting, shadows, and crisp HiDPI 3D rendering.',
  },
];

export function SettingsShellPanel({
  store,
  layout,
  categories,
  products,
  session,
  perfPreference,
  onPerfPreferenceChange,
  isOnline,
  isLowBandwidth,
  isEcoMode,
  onOpenOwnerMode,
}: SettingsShellPanelProps) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Store className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-ink">Active Store Configuration</h1>
            <p className="text-xs text-ink-muted">
              Values below are read dynamically via async services.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-canvas p-3">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Store
            </dt>
            <dd className="mt-1 text-sm font-bold text-ink">{store.name}</dd>
          </div>
          <div className="rounded-xl bg-canvas p-3">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Currency
            </dt>
            <dd className="mt-1 text-sm font-bold text-ink">
              {store.currency} ({store.currencyLocale})
            </dd>
          </div>
          <div className="rounded-xl bg-canvas p-3">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Active Catalog
            </dt>
            <dd className="mt-1 text-sm font-bold text-ink">
              {products.length} products / {categories.length} categories
            </dd>
          </div>
          <div className="rounded-xl bg-canvas p-3">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Floor Plan
            </dt>
            <dd className="mt-1 text-sm font-bold text-ink">
              {layout.aisles.length} aisles ({layout.widthMeters}m &times; {layout.depthMeters}m)
            </dd>
          </div>
          <div className="col-span-2 rounded-xl bg-canvas p-3 sm:col-span-4">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Data Source &amp; Auth Mode
            </dt>
            <dd className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ink">
              <span>
                {ENV.USE_MOCK_DATA
                  ? 'Frontend-Only Mock Repository + localStorage (ENV.USE_MOCK_DATA = true)'
                  : `REST API (${ENV.API_BASE_URL})`}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold text-primary">
                <UserCheck className="h-3 w-3" aria-hidden="true" />
                {session ? `${session.user.name} (${session.user.role})` : 'Loading...'}
              </span>
            </dd>
          </div>
        </dl>
      </section>

      {/* Performance & Low-Internet Mode */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Gauge className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-ink">
                Performance &amp; Low-Data Mode
              </h2>
              <p className="text-xs text-ink-muted">
                Currently running: <strong className="text-ink">{isEcoMode ? 'Smooth Eco' : 'High Quality'}</strong>
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              !isOnline
                ? 'bg-warning-soft text-warning'
                : isLowBandwidth
                  ? 'bg-primary-soft text-primary'
                  : 'bg-success-soft text-success'
            }`}
          >
            {isOnline ? (
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {!isOnline ? 'Offline' : isLowBandwidth ? 'Slow / Save-Data' : 'Online'}
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          {PERF_OPTIONS.map((option) => {
            const active = perfPreference === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onPerfPreferenceChange(option.id)}
                aria-pressed={active}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-primary bg-primary-soft'
                    : 'border-border bg-canvas/60 hover:bg-surface-muted'
                }`}
              >
                <div className="text-xs font-extrabold text-ink">{option.label}</div>
                <p className="mt-1 text-[11px] leading-snug text-ink-secondary">
                  {option.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-dashed border-primary/40 bg-primary-soft/40 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-sm font-extrabold text-ink">
                Store Owner Admin Mode (Demo Role Switch)
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Add products, edit prices, toggle stock status, and reassign aisles
                through <code className="font-mono text-[11px]">productService</code>.
                Production RBAC must be enforced on the Express/MongoDB backend.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenOwnerMode}
            className="h-10 shrink-0 rounded-xl bg-primary px-4 text-xs font-bold text-white shadow-sm hover:bg-primary-hover"
          >
            Open Owner Mode
          </button>
        </div>
      </section>
    </div>
  );
}
