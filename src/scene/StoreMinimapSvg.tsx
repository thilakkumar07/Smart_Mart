import type { RoutePlan, StoreLayout } from '../types';

interface StoreMinimapSvgProps {
  layout: StoreLayout;
  routePlan: RoutePlan;
  activeProductId: string | null;
  collectedIds: ReadonlySet<string>;
  compact?: boolean;
  onSelectAisle?: (aisleId: string) => void;
}

/**
 * Pure presentation-only 2D floor plan rendered from StoreLayout and RoutePlan.
 * Reused as both the compact corner minimap and the full 2D Map View fallback.
 */
export function StoreMinimapSvg({
  layout,
  routePlan,
  activeProductId,
  collectedIds,
  compact = false,
  onSelectAisle,
}: StoreMinimapSvgProps) {
  const remainingPath = routePlan.waypoints
    .map((point) => `${point.x},${point.y}`)
    .join(' ');
  const completedPath = routePlan.completedWaypoints
    .map((point) => `${point.x},${point.y}`)
    .join(' ');

  const activeStop =
    routePlan.stops.find((stop) => stop.productId === activeProductId) ??
    routePlan.currentNextStop;

  return (
    <svg
      viewBox={`0 0 ${layout.widthMeters} ${layout.depthMeters}`}
      className="h-full w-full"
      role="img"
      aria-label="Store floor plan and obstacle-aware shopping route"
    >
      {/* Floor background */}
      <rect
        x={0.5}
        y={0.5}
        width={layout.widthMeters - 1}
        height={layout.depthMeters - 1}
        rx={2}
        fill={compact ? '#0f172a' : '#f8fafc'}
        stroke={compact ? '#334155' : '#cbd5e1'}
        strokeWidth={compact ? 0.35 : 0.25}
      />

      {/* Subtle grid for full map */}
      {!compact && (
        <g stroke="#e2e8f0" strokeWidth={0.12}>
          {Array.from({ length: 5 }).map((_, i) => {
            const y = ((i + 1) * layout.depthMeters) / 6;
            return <line key={`h-${i}`} x1={1} y1={y} x2={layout.widthMeters - 1} y2={y} />;
          })}
          {Array.from({ length: 5 }).map((_, i) => {
            const x = ((i + 1) * layout.widthMeters) / 6;
            return <line key={`v-${i}`} x1={x} y1={1} x2={x} y2={layout.depthMeters - 1} />;
          })}
        </g>
      )}

      {/* Aisles driven by StoreLayout */}
      {layout.aisles.map((aisle) => {
        const hasActiveStop = activeStop?.aisleId === aisle.id;
        return (
          <g
            key={aisle.id}
            onClick={onSelectAisle ? () => onSelectAisle(aisle.id) : undefined}
            className={onSelectAisle ? 'cursor-pointer' : undefined}
          >
            <rect
              x={aisle.x}
              y={aisle.y}
              width={aisle.width}
              height={aisle.depth}
              rx={0.7}
              fill={
                hasActiveStop
                  ? '#dbeafe'
                  : compact
                    ? '#1e293b'
                    : '#ffffff'
              }
              stroke={
                hasActiveStop
                  ? '#2563eb'
                  : compact
                    ? '#475569'
                    : '#cbd5e1'
              }
              strokeWidth={hasActiveStop ? 0.45 : 0.25}
            />
            <text
              x={aisle.x + aisle.width / 2}
              y={aisle.y + aisle.depth / 2 + 0.6}
              textAnchor="middle"
              fontSize={compact ? 1.8 : 1.7}
              fontWeight={700}
              fill={hasActiveStop ? '#1d4ed8' : compact ? '#e2e8f0' : '#334155'}
            >
              {aisle.code}
            </text>
          </g>
        );
      })}

      {/* Completed path */}
      {routePlan.completedWaypoints.length > 1 && (
        <polyline
          points={completedPath}
          fill="none"
          stroke={compact ? '#64748b' : '#94a3b8'}
          strokeWidth={compact ? 0.45 : 0.4}
          strokeDasharray="0.9 0.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Remaining obstacle-aware route path */}
      {routePlan.waypoints.length > 1 && (
        <polyline
          points={remainingPath}
          fill="none"
          stroke={compact ? '#38bdf8' : '#2563eb'}
          strokeWidth={compact ? 0.65 : 0.55}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Route stops */}
      {routePlan.stops.map((stop) => {
        const isTarget =
          stop.productId === activeProductId ||
          (!activeProductId && routePlan.currentNextStop?.productId === stop.productId);
        const isCollected = collectedIds.has(stop.productId);
        return (
          <g key={stop.productId}>
            <circle
              cx={stop.point.x}
              cy={stop.point.y}
              r={isTarget ? 1.2 : 0.85}
              fill={isCollected ? '#16a34a' : isTarget ? '#2563eb' : '#64748b'}
              stroke="#ffffff"
              strokeWidth={0.32}
            />
            {!compact && (
              <text
                x={stop.point.x}
                y={stop.point.y + 0.42}
                textAnchor="middle"
                fontSize={1.0}
                fontWeight={700}
                fill="#ffffff"
              >
                {stop.order}
              </text>
            )}
          </g>
        );
      })}

      {/* Entrance marker */}
      <rect
        x={layout.entrance.x - 1.7}
        y={layout.entrance.y - 0.8}
        width={3.4}
        height={1.6}
        rx={0.5}
        fill="#16a34a"
        stroke="#ffffff"
        strokeWidth={0.22}
      />
      {!compact && (
        <text
          x={layout.entrance.x}
          y={layout.entrance.y + 2.1}
          textAnchor="middle"
          fontSize={1.05}
          fontWeight={700}
          fill="#15803d"
        >
          Entrance
        </text>
      )}

      {/* Checkout marker */}
      <rect
        x={layout.checkoutPoint.x - 2.1}
        y={layout.checkoutPoint.y - 0.8}
        width={4.2}
        height={1.6}
        rx={0.5}
        fill="#0f172a"
        stroke="#ffffff"
        strokeWidth={0.22}
      />
      {!compact && (
        <text
          x={layout.checkoutPoint.x}
          y={layout.checkoutPoint.y + 2.1}
          textAnchor="middle"
          fontSize={1.05}
          fontWeight={700}
          fill="#0f172a"
        >
          Checkout
        </text>
      )}

      {/* Live shopper marker */}
      <circle
        cx={routePlan.shopperPosition.x}
        cy={routePlan.shopperPosition.y}
        r={compact ? 1.1 : 1.0}
        fill="#0ea5e9"
        stroke="#ffffff"
        strokeWidth={0.35}
      />
    </svg>
  );
}
