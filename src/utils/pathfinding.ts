import type {
  AisleDefinition,
  Product,
  RoutePlan,
  RouteStepInstruction,
  RouteStop,
  ShelfPoint,
  ShoppingListEntry,
  StoreLayout,
} from '../types';

/**
 * Pure, obstacle-aware A* pathfinding & global TSP route optimizer.
 *
 * Strictly considers ALL pending product locations together (ignoring entry
 * order!) using exact branch-and-bound TSP for up to 8 pending stops and
 * nearest-neighbor + 2-opt for larger lists. Skipped items are excluded from
 * the remaining walking path immediately.
 */

interface GridNode {
  gx: number;
  gy: number;
}

const CELL_SIZE = 1;

function buildWalkableGrid(layout: StoreLayout): {
  cols: number;
  rows: number;
  blocked: Uint8Array;
} {
  const cols = Math.max(4, Math.ceil(layout.widthMeters / CELL_SIZE));
  const rows = Math.max(4, Math.ceil(layout.depthMeters / CELL_SIZE));
  const blocked = new Uint8Array(cols * rows);

  for (const aisle of layout.aisles) {
    const minX = Math.max(0, Math.floor(aisle.x / CELL_SIZE));
    const maxX = Math.min(cols - 1, Math.ceil((aisle.x + aisle.width) / CELL_SIZE) - 1);
    const minY = Math.max(0, Math.floor(aisle.y / CELL_SIZE));
    const maxY = Math.min(rows - 1, Math.ceil((aisle.y + aisle.depth) / CELL_SIZE) - 1);

    for (let gy = minY; gy <= maxY; gy += 1) {
      for (let gx = minX; gx <= maxX; gx += 1) {
        blocked[gy * cols + gx] = 1;
      }
    }
  }

  return { cols, rows, blocked };
}

function clampGridPoint(
  point: ShelfPoint,
  cols: number,
  rows: number,
  blocked: Uint8Array,
): GridNode {
  const baseX = Math.min(cols - 1, Math.max(0, Math.floor(point.x / CELL_SIZE)));
  const baseY = Math.min(rows - 1, Math.max(0, Math.floor(point.y / CELL_SIZE)));

  if (!blocked[baseY * cols + baseX]) {
    return { gx: baseX, gy: baseY };
  }

  for (let radius = 1; radius <= Math.max(cols, rows); radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
        const nx = baseX + dx;
        const ny = baseY + dy;
        if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
        if (!blocked[ny * cols + nx]) {
          return { gx: nx, gy: ny };
        }
      }
    }
  }

  return { gx: baseX, gy: baseY };
}

function gridNodeToWorld(node: GridNode): ShelfPoint {
  return {
    x: node.gx * CELL_SIZE + CELL_SIZE / 2,
    y: node.gy * CELL_SIZE + CELL_SIZE / 2,
  };
}

function simplifyPath(points: ShelfPoint[]): ShelfPoint[] {
  if (points.length <= 2) return points;
  const result: ShelfPoint[] = [points[0]!];

  for (let i = 1; i < points.length - 1; i += 1) {
    const prev = result[result.length - 1]!;
    const curr = points[i]!;
    const next = points[i + 1]!;

    const dx1 = Math.sign(curr.x - prev.x);
    const dy1 = Math.sign(curr.y - prev.y);
    const dx2 = Math.sign(next.x - curr.x);
    const dy2 = Math.sign(next.y - curr.y);

    if (dx1 !== dx2 || dy1 !== dy2) {
      result.push(curr);
    }
  }

  result.push(points[points.length - 1]!);
  return result;
}

function pathLength(points: ShelfPoint[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1]!;
    const curr = points[i]!;
    total += Math.hypot(curr.x - prev.x, curr.y - prev.y);
  }
  return total;
}

function findAStarSegment(
  start: ShelfPoint,
  goal: ShelfPoint,
  cols: number,
  rows: number,
  blocked: Uint8Array,
): { waypoints: ShelfPoint[]; distance: number } {
  const s = clampGridPoint(start, cols, rows, blocked);
  const g = clampGridPoint(goal, cols, rows, blocked);

  if (s.gx === g.gx && s.gy === g.gy) {
    return {
      waypoints: [start, goal],
      distance: Math.hypot(goal.x - start.x, goal.y - start.y),
    };
  }

  const totalCells = cols * rows;
  const gScore = new Float64Array(totalCells);
  gScore.fill(Number.POSITIVE_INFINITY);
  const fScore = new Float64Array(totalCells);
  fScore.fill(Number.POSITIVE_INFINITY);
  const cameFrom = new Int32Array(totalCells);
  cameFrom.fill(-1);
  const closed = new Uint8Array(totalCells);
  const inOpen = new Uint8Array(totalCells);

  const startIdx = s.gy * cols + s.gx;
  const goalIdx = g.gy * cols + g.gx;

  gScore[startIdx] = 0;
  fScore[startIdx] = Math.abs(g.gx - s.gx) + Math.abs(g.gy - s.gy);

  const openList: number[] = [startIdx];
  inOpen[startIdx] = 1;

  const directions: Array<[number, number, number]> = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
  ];

  while (openList.length > 0) {
    let bestPos = 0;
    let bestF = fScore[openList[0]!]!;
    for (let i = 1; i < openList.length; i += 1) {
      const f = fScore[openList[i]!]!;
      if (f < bestF) {
        bestF = f;
        bestPos = i;
      }
    }

    const current = openList.splice(bestPos, 1)[0]!;
    inOpen[current] = 0;

    if (current === goalIdx) {
      const raw: ShelfPoint[] = [];
      let cursor = current;
      while (cursor !== -1) {
        const cx = cursor % cols;
        const cy = Math.floor(cursor / cols);
        raw.push(gridNodeToWorld({ gx: cx, gy: cy }));
        cursor = cameFrom[cursor]!;
      }
      raw.reverse();
      raw[0] = start;
      raw[raw.length - 1] = goal;
      const waypoints = simplifyPath(raw);
      return { waypoints, distance: pathLength(waypoints) };
    }

    closed[current] = 1;
    const cx = current % cols;
    const cy = Math.floor(current / cols);

    for (const [dx, dy, cost] of directions) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
      const nIdx = ny * cols + nx;
      if (closed[nIdx] || blocked[nIdx]) continue;

      const tentativeG = gScore[current]! + cost;
      if (tentativeG < gScore[nIdx]!) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.abs(g.gx - nx) + Math.abs(g.gy - ny);
        if (!inOpen[nIdx]) {
          openList.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  return {
    waypoints: [start, goal],
    distance: Math.hypot(goal.x - start.x, goal.y - start.y),
  };
}

function appendWaypoints(target: ShelfPoint[], segment: ShelfPoint[]): void {
  for (const pt of segment) {
    const last = target[target.length - 1];
    if (!last || Math.abs(last.x - pt.x) > 0.01 || Math.abs(last.y - pt.y) > 0.01) {
      target.push(pt);
    }
  }
}

interface CandidateStop {
  entry: ShoppingListEntry;
  product: Product;
  aisle: AisleDefinition;
}

/** Exact branch-and-bound TSP solver (guarantees global minimum distance for <= 8 stops). */
function solveExactOrder(
  candidates: CandidateStop[],
  start: ShelfPoint,
  end: ShelfPoint,
  getDist: (a: ShelfPoint, b: ShelfPoint) => number,
): CandidateStop[] {
  const n = candidates.length;
  let bestCost = Number.POSITIVE_INFINITY;
  let bestOrder: number[] = candidates.map((_, i) => i);

  const used = new Uint8Array(n);
  const current: number[] = [];

  function dfs(prevPoint: ShelfPoint, runningCost: number) {
    if (runningCost >= bestCost) return;
    if (current.length === n) {
      const total = runningCost + getDist(prevPoint, end);
      if (total < bestCost) {
        bestCost = total;
        bestOrder = [...current];
      }
      return;
    }

    for (let i = 0; i < n; i += 1) {
      if (used[i]) continue;
      const nextPt = candidates[i]!.aisle.accessPoint;
      const step = getDist(prevPoint, nextPt);
      if (runningCost + step >= bestCost) continue;
      used[i] = 1;
      current.push(i);
      dfs(nextPt, runningCost + step);
      current.pop();
      used[i] = 0;
    }
  }

  dfs(start, 0);
  return bestOrder.map((idx) => candidates[idx]!);
}

export function computeOptimalStoreRoute(params: {
  layout: StoreLayout;
  products: Product[];
  entries: ShoppingListEntry[];
  walkingSpeedMps: number;
  activeProductId?: string | null;
}): RoutePlan {
  const { layout, products, entries, walkingSpeedMps } = params;
  const { cols, rows, blocked } = buildWalkableGrid(layout);

  const aisleMap = new Map(layout.aisles.map((aisle) => [aisle.id, aisle]));
  const productMap = new Map(products.map((product) => [product.id, product]));

  const collectedCandidates: CandidateStop[] = [];
  const skippedCandidates: CandidateStop[] = [];
  const pendingCandidates: CandidateStop[] = [];

  for (const entry of entries) {
    const product = productMap.get(entry.productId);
    if (!product) continue;
    const aisle = aisleMap.get(product.aisleId);
    if (!aisle) continue;

    if (entry.status === 'collected') {
      collectedCandidates.push({ entry, product, aisle });
    } else if (entry.status === 'skipped') {
      skippedCandidates.push({ entry, product, aisle });
    } else {
      pendingCandidates.push({ entry, product, aisle });
    }
  }

  const segmentCache = new Map<string, { waypoints: ShelfPoint[]; distance: number }>();
  const getSegment = (a: ShelfPoint, b: ShelfPoint) => {
    const key = `${a.x},${a.y}->${b.x},${b.y}`;
    const cached = segmentCache.get(key);
    if (cached) return cached;
    const computed = findAStarSegment(a, b, cols, rows, blocked);
    segmentCache.set(key, computed);
    return computed;
  };
  const getDist = (a: ShelfPoint, b: ShelfPoint) => getSegment(a, b).distance;

  // Walk already-collected items to advance the shopper marker cleanly
  const completedWaypoints: ShelfPoint[] = [layout.entrance];
  const allStops: RouteStop[] = [];
  let shopperPosition: ShelfPoint = layout.entrance;

  for (const item of collectedCandidates) {
    const seg = getSegment(shopperPosition, item.aisle.accessPoint);
    appendWaypoints(completedWaypoints, seg.waypoints);
    allStops.push({
      productId: item.product.id,
      productName: item.product.name,
      aisleId: item.aisle.id,
      aisleCode: item.aisle.code,
      shelfNumber: item.product.shelfNumber,
      order: allStops.length + 1,
      status: 'collected',
      distanceFromPrevMeters: Math.round(seg.distance),
      point: item.aisle.accessPoint,
    });
    shopperPosition = item.aisle.accessPoint;
  }

  const calcOrderDistance = (order: CandidateStop[]) => {
    let sum = 0;
    let pt = shopperPosition;
    for (const item of order) {
      sum += getDist(pt, item.aisle.accessPoint);
      pt = item.aisle.accessPoint;
    }
    if (entries.length > 0) {
      sum += getDist(pt, layout.checkoutPoint);
    }
    return sum;
  };

  // Baseline distance if the shopper walked remaining pending items in naive entry order
  const entryOrderDistanceMeters =
    pendingCandidates.length > 0
      ? Math.round(calcOrderDistance(pendingCandidates))
      : entries.length > 0
        ? Math.round(getDist(shopperPosition, layout.checkoutPoint))
        : 0;

  // Optimize pending stops considering ALL locations together
  let bestOrder: CandidateStop[] = [];
  let isExactOptimal = true;

  if (pendingCandidates.length > 0 && pendingCandidates.length <= 8) {
    bestOrder = solveExactOrder(
      pendingCandidates,
      shopperPosition,
      layout.checkoutPoint,
      getDist,
    );
    isExactOptimal = true;
  } else if (pendingCandidates.length > 8) {
    isExactOptimal = false;
    const remaining = [...pendingCandidates];
    let cursorPoint = shopperPosition;
    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      for (let i = 0; i < remaining.length; i += 1) {
        const d = getDist(cursorPoint, remaining[i]!.aisle.accessPoint);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      const [picked] = remaining.splice(bestIdx, 1);
      if (!picked) break;
      bestOrder.push(picked);
      cursorPoint = picked.aisle.accessPoint;
    }

    let bestDist = calcOrderDistance(bestOrder);
    let improved = true;
    let guard = 0;
    while (improved && guard < 16) {
      improved = false;
      guard += 1;
      for (let i = 0; i < bestOrder.length - 1; i += 1) {
        for (let k = i + 1; k < bestOrder.length; k += 1) {
          const swapped = [
            ...bestOrder.slice(0, i),
            ...bestOrder.slice(i, k + 1).reverse(),
            ...bestOrder.slice(k + 1),
          ];
          const d = calcOrderDistance(swapped);
          if (d + 0.25 < bestDist) {
            bestOrder = swapped;
            bestDist = d;
            improved = true;
          }
        }
      }
    }
  }

  // Remaining obstacle-aware path: shopper → optimized pending stops → checkout
  const waypoints: ShelfPoint[] = [shopperPosition];
  const orderedStops: RouteStop[] = [];
  const directions: RouteStepInstruction[] = [];
  let totalDistance = 0;
  let current = shopperPosition;

  for (const item of bestOrder) {
    const seg = getSegment(current, item.aisle.accessPoint);
    appendWaypoints(waypoints, seg.waypoints);
    const stepDistance = Math.round(seg.distance);
    totalDistance += seg.distance;

    const stop: RouteStop = {
      productId: item.product.id,
      productName: item.product.name,
      aisleId: item.aisle.id,
      aisleCode: item.aisle.code,
      shelfNumber: item.product.shelfNumber,
      order: allStops.length + 1,
      status: 'pending',
      distanceFromPrevMeters: stepDistance,
      point: item.aisle.accessPoint,
    };
    orderedStops.push(stop);
    allStops.push(stop);

    directions.push({
      stepOrder: directions.length + 1,
      kind: 'pickup',
      title: `Pick up ${item.product.name}`,
      detail: `Aisle ${item.aisle.code} (${item.aisle.name}) • Shelf ${item.product.shelfNumber}`,
      productId: item.product.id,
      aisleId: item.aisle.id,
      aisleCode: item.aisle.code,
      shelfNumber: item.product.shelfNumber,
      distanceMeters: stepDistance,
      toPoint: item.aisle.accessPoint,
    });

    current = item.aisle.accessPoint;
  }

  // Record skipped items in stepper ONLY (excluded from remaining walking path!)
  for (const item of skippedCandidates) {
    allStops.push({
      productId: item.product.id,
      productName: item.product.name,
      aisleId: item.aisle.id,
      aisleCode: item.aisle.code,
      shelfNumber: item.product.shelfNumber,
      order: allStops.length + 1,
      status: 'skipped',
      distanceFromPrevMeters: 0,
      point: item.aisle.accessPoint,
    });
  }

  // Final leg to Checkout
  if (entries.length > 0) {
    const checkoutSeg = getSegment(current, layout.checkoutPoint);
    appendWaypoints(waypoints, checkoutSeg.waypoints);
    totalDistance += checkoutSeg.distance;

    directions.push({
      stepOrder: directions.length + 1,
      kind: 'checkout',
      title: 'Proceed to Checkout',
      detail:
        orderedStops.length === 0
          ? 'Shopping list finished — head to Self-Checkout'
          : 'Head to Self-Checkout after your final pickup',
      distanceMeters: Math.round(checkoutSeg.distance),
      toPoint: layout.checkoutPoint,
    });
  }

  const totalDistanceMeters = Math.round(totalDistance);
  const distanceSavedMeters = Math.max(0, entryOrderDistanceMeters - totalDistanceMeters);
  const safeSpeed = walkingSpeedMps > 0 ? walkingSpeedMps : 0.9;
  const estimatedSeconds =
    totalDistanceMeters / safeSpeed + orderedStops.length * 25;
  const estimatedMinutes =
    entries.length === 0 ? 0 : Math.max(1, Math.round(estimatedSeconds / 60));

  return {
    storeId: layout.storeId,
    stops: allStops,
    orderedStops,
    waypoints,
    completedWaypoints,
    totalDistanceMeters,
    entryOrderDistanceMeters,
    distanceSavedMeters,
    isExactOptimal,
    estimatedMinutes,
    estimatedTimeMinutes: estimatedMinutes,
    currentNextStop: orderedStops[0] ?? null,
    shopperPosition,
    checkoutPoint: layout.checkoutPoint,
    directions,
  };
}
