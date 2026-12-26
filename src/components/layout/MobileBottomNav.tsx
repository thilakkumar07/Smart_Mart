import { ClipboardCheck, Home, MapPin, Settings } from 'lucide-react';
import type { AppWorkflowTab } from '../../types';

interface MobileBottomNavProps {
  activeTab: AppWorkflowTab;
  onTabChange: (tab: AppWorkflowTab) => void;
  remainingStops: number;
  progressPercent: number;
}

const MOBILE_ITEMS: Array<{
  id: AppWorkflowTab;
  label: string;
  Icon: typeof Home;
}> = [
  { id: 'shop', label: 'Home', Icon: Home },
  { id: 'navigate', label: 'Navigate', Icon: MapPin },
  { id: 'progress', label: 'Progress', Icon: ClipboardCheck },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export function MobileBottomNav({
  activeTab,
  onTabChange,
  remainingStops,
  progressPercent,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
    >
      <div className="grid grid-cols-4">
        {MOBILE_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          const badge =
            id === 'navigate' && remainingStops > 0
              ? String(remainingStops)
              : id === 'progress' && progressPercent > 0
                ? `${progressPercent}%`
                : null;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-16 flex-col items-center justify-center gap-1 px-2 text-[11px] font-bold transition-colors ${
                isActive ? 'text-primary' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-primary"
                />
              )}
              <span className="relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {badge && (
                  <span
                    className={`absolute -right-3.5 -top-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold leading-none ${
                      id === 'navigate'
                        ? 'bg-primary text-white'
                        : 'bg-success text-white'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
