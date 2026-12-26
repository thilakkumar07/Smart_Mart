import { type ComponentRef, type MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { Line, OrbitControls, RoundedBox } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  CameraPreset,
  Product,
  RoutePlan,
  ShelfPoint,
  StoreConfig,
  StoreLayout,
} from '../../types';
import { createFloorTileTexture, createStoreSignTexture } from '../utils/textures';
import { GondolaAisle } from './GondolaAisle';
import { SelfCheckoutZone } from './SelfCheckoutZone';
import { ShoppingTrolley } from './ShoppingTrolley';

/**
 * Pure presentation-only 3D supermarket scene driven strictly by props.
 * Zero per-frame Vector3 allocations inside `useFrame` for smooth 60fps.
 * Zero imports from `src/data/` or `src/services/`.
 */

export interface TouchWalkInput {
  forward: number; // -1..1
  strafe: number; // -1..1
}

export interface SupermarketSceneContentProps {
  store: StoreConfig;
  layout: StoreLayout;
  routePlan: RoutePlan;
  products: Product[];
  collectedProducts: Product[];
  basketTotalFormatted: string;
  activeProductId: string | null;
  selectedAisleId: string | null;
  collectedIds: ReadonlySet<string>;
  cameraPreset: CameraPreset;
  cameraRequestKey: number;
  jumpAisleId: string | null;
  jumpRequestKey: number;
  ownerPreviewMode?: boolean;
  ecoMode?: boolean;
  touchWalkRef: MutableRefObject<TouchWalkInput>;
  onSelectAisle?: (aisleId: string) => void;
  onSelectProduct?: (productId: string) => void;
  onSelectCheckout?: () => void;
}

const CEILING_HEIGHT = 5.4;

function toWorld(point: ShelfPoint, layout: StoreLayout, y = 0): [number, number, number] {
  return [point.x - layout.widthMeters / 2, y, point.y - layout.depthMeters / 2];
}

function samplePolylineInto(
  points: THREE.Vector3[],
  t: number,
  outPos: THREE.Vector3,
  outDir: THREE.Vector3,
): void {
  if (points.length === 0) {
    outPos.set(0, 0, 0);
    outDir.set(0, 0, -1);
    return;
  }
  if (points.length === 1) {
    outPos.copy(points[0]!);
    outDir.set(0, 0, -1);
    return;
  }

  let totalLen = 0;
  for (let i = 1; i < points.length; i += 1) {
    totalLen += points[i - 1]!.distanceTo(points[i]!);
  }
  if (totalLen <= 0.001) {
    outPos.copy(points[0]!);
    outDir.set(0, 0, -1);
    return;
  }

  let remaining = (t % 1) * totalLen;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const segLen = a.distanceTo(b);
    if (remaining <= segLen || i === points.length - 1) {
      const ratio = segLen > 0.001 ? remaining / segLen : 0;
      outPos.lerpVectors(a, b, ratio);
      outDir.subVectors(b, a).normalize();
      return;
    }
    remaining -= segLen;
  }
}

function AnimatedPathChevrons({
  points,
  ecoMode,
}: {
  points: THREE.Vector3[];
  ecoMode: boolean;
}) {
  const arrowRefs = useRef<Array<THREE.Mesh | null>>([]);
  const scratchPos = useRef(new THREE.Vector3());
  const scratchDir = useRef(new THREE.Vector3());
  const count = ecoMode ? 3 : 6;

  useFrame(({ clock }) => {
    if (points.length < 2) return;
    const baseTime = clock.getElapsedTime() * 0.14;
    for (let i = 0; i < count; i += 1) {
      const mesh = arrowRefs.current[i];
      if (!mesh) continue;
      const t = (baseTime + i / count) % 1;
      samplePolylineInto(points, t, scratchPos.current, scratchDir.current);
      mesh.position.set(scratchPos.current.x, 0.09, scratchPos.current.z);
      mesh.rotation.y = Math.atan2(scratchDir.current.x, scratchDir.current.z);
    }
  });

  if (points.length < 2) return null;

  return (
    <group>
      {Array.from({ length: count }).map((_, index) => (
        <mesh
          key={index}
          ref={(el) => {
            arrowRefs.current[index] = el;
          }}
        >
          <coneGeometry args={[0.25, 0.52, 3]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.8}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Promotional featured island placed cleanly in open front lobby between Entrance & Checkout. */
function PromoIsland({
  position,
  featuredProducts,
  ecoMode,
  onSelectProduct,
}: {
  position: [number, number, number];
  featuredProducts: Product[];
  ecoMode: boolean;
  onSelectProduct?: (productId: string) => void;
}) {
  return (
    <group position={position}>
      <RoundedBox
        args={[2.4, 0.9, 1.6]}
        radius={0.08}
        position={[0, 0.45, 0]}
        castShadow={!ecoMode}
        receiveShadow={!ecoMode}
      >
        <meshStandardMaterial color="#d97706" roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[2.6, 0.1, 1.8]} radius={0.04} position={[0, 0.95, 0]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </RoundedBox>
      {featuredProducts.slice(0, 4).map((product, idx) => {
        const px = idx % 2 === 0 ? -0.6 : 0.6;
        const pz = idx < 2 ? -0.35 : 0.35;
        return (
          <mesh
            key={product.id}
            position={[px, 1.24, pz]}
            onClick={(event) => {
              event.stopPropagation();
              onSelectProduct?.(product.id);
            }}
          >
            {idx % 2 === 0 ? (
              <cylinderGeometry args={[0.14, 0.16, 0.48, 12]} />
            ) : (
              <boxGeometry args={[0.28, 0.44, 0.22]} />
            )}
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#dc2626' : '#1e293b'}
              roughness={0.35}
            />
          </mesh>
        );
      })}
    </group>
  );
}

/** Zero-GC camera rig supporting desktop WASD/Arrows AND mobile thumb-pad walking. */
function CameraAndWalkRig({
  layout,
  routePlan,
  preset,
  requestKey,
  jumpAisleId,
  jumpRequestKey,
  collectedProducts,
  ownerPreviewMode,
  promoCenterWorld,
  touchWalkRef,
}: {
  layout: StoreLayout;
  routePlan: RoutePlan;
  preset: CameraPreset;
  requestKey: number;
  jumpAisleId: string | null;
  jumpRequestKey: number;
  collectedProducts: Product[];
  ownerPreviewMode: boolean;
  promoCenterWorld: [number, number];
  touchWalkRef: MutableRefObject<TouchWalkInput>;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const trolleyRef = useRef<THREE.Group>(null);
  const keysPressed = useRef<Set<string>>(new Set());

  const goalPos = useRef<THREE.Vector3 | null>(null);
  const goalTarget = useRef<THREE.Vector3 | null>(null);

  // Pre-allocated scratch vectors (zero per-frame allocations)
  const scratchForward = useRef(new THREE.Vector3());
  const scratchRight = useRef(new THREE.Vector3());
  const scratchMove = useRef(new THREE.Vector3());
  const scratchTrolleyTarget = useRef(new THREE.Vector3());

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      const k = event.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keysPressed.current.add(k);
        goalPos.current = null;
        goalTarget.current = null;
      }
    }
    function onKeyUp(event: KeyboardEvent) {
      keysPressed.current.delete(event.key.toLowerCase());
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (ownerPreviewMode) {
      goalTarget.current = new THREE.Vector3(0, 0.8, 0);
      goalPos.current = new THREE.Vector3(16, 22, 22);
      return;
    }

    if (preset === 'walk') {
      const [sx, , sz] = toWorld(routePlan.shopperPosition, layout, 0);
      const nextPt = routePlan.currentNextStop?.point ?? {
        x: layout.widthMeters / 2,
        y: layout.depthMeters / 2 - 4,
      };
      const [tx, , tz] = toWorld(nextPt, layout, 1.4);
      const dx = tx - sx;
      const dz = tz - sz;
      const len = Math.hypot(dx, dz) || 1;
      const fx = dx / len;
      const fz = dz / len;
      goalPos.current = new THREE.Vector3(sx - fx * 0.5, 2.05, sz - fz * 0.5);
      goalTarget.current = new THREE.Vector3(sx + fx * 6.5, 1.45, sz + fz * 6.5);
      return;
    }

    if (preset === 'checkout') {
      const [cx, , cz] = toWorld(layout.checkoutPoint, layout, 0);
      // Camera stands inside the store (-Z) looking straight at the rotated kiosk screen
      goalPos.current = new THREE.Vector3(cx + 0.6, 2.25, cz - 5.2);
      goalTarget.current = new THREE.Vector3(cx, 1.45, cz + 0.35);
      return;
    }

    if (preset === 'follow' && routePlan.currentNextStop) {
      const [tx, , tz] = toWorld(routePlan.currentNextStop.point, layout, 1.1);
      const [sx, , sz] = toWorld(routePlan.shopperPosition, layout, 0);
      const dx = sx - tx;
      const dz = sz - tz;
      const len = Math.hypot(dx, dz) || 1;
      goalTarget.current = new THREE.Vector3(tx, 1.2, tz);
      goalPos.current = new THREE.Vector3(
        tx + (dx / len) * 6.5,
        3.2,
        tz + (dz / len) * 6.5,
      );
      return;
    }

    if (preset === 'reset') {
      goalTarget.current = new THREE.Vector3(0, 0.8, 0);
      goalPos.current = new THREE.Vector3(0, 24, 24);
      return;
    }

    goalTarget.current = new THREE.Vector3(0, 0.8, -1);
    goalPos.current = new THREE.Vector3(16, 22, 22);
    // Intentionally exclude live routePlan mutations so user orbiting is never hijacked
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, requestKey, layout.id, ownerPreviewMode]);

  useEffect(() => {
    if (!jumpAisleId || jumpRequestKey === 0) return;
    if (jumpAisleId === '__entrance__') {
      const [ex, , ez] = toWorld(layout.entrance, layout, 0);
      goalPos.current = new THREE.Vector3(ex, 2.05, ez - 0.5);
      goalTarget.current = new THREE.Vector3(ex, 1.5, ez - 8);
      return;
    }
    if (jumpAisleId === '__checkout__') {
      const [cx, , cz] = toWorld(layout.checkoutPoint, layout, 0);
      goalPos.current = new THREE.Vector3(cx + 0.6, 2.25, cz - 5.2);
      goalTarget.current = new THREE.Vector3(cx, 1.45, cz + 0.35);
      return;
    }
    const aisle = layout.aisles.find((item) => item.id === jumpAisleId);
    if (!aisle) return;
    const [ax, , az] = toWorld(aisle.accessPoint, layout, 0);
    const centerX = aisle.x + aisle.width / 2 - layout.widthMeters / 2;
    const centerZ = aisle.y + aisle.depth / 2 - layout.depthMeters / 2;
    goalTarget.current = new THREE.Vector3(centerX, 1.5, centerZ);
    goalPos.current = new THREE.Vector3(ax, 2.3, az + 5.2);
  }, [jumpAisleId, jumpRequestKey, layout]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(0.05, rawDelta);
    const controls = controlsRef.current;

    if (goalPos.current && goalTarget.current && controls) {
      const alpha = Math.min(1, delta * 5.2);
      camera.position.lerp(goalPos.current, alpha);
      controls.target.lerp(goalTarget.current, alpha);
      controls.update();

      if (
        camera.position.distanceTo(goalPos.current) < 0.08 &&
        controls.target.distanceTo(goalTarget.current) < 0.08
      ) {
        goalPos.current = null;
        goalTarget.current = null;
      }
    }

    // Combined keyboard + mobile touch-pad walking (zero allocations)
    const keys = keysPressed.current;
    const fwdInput =
      (keys.has('w') || keys.has('arrowup') ? 1 : 0) -
      (keys.has('s') || keys.has('arrowdown') ? 1 : 0) +
      touchWalkRef.current.forward;
    const strInput =
      (keys.has('d') || keys.has('arrowright') ? 1 : 0) -
      (keys.has('a') || keys.has('arrowleft') ? 1 : 0) +
      touchWalkRef.current.strafe;

    if ((fwdInput !== 0 || strInput !== 0) && controls && !ownerPreviewMode) {
      goalPos.current = null;
      goalTarget.current = null;

      const forward = scratchForward.current;
      const right = scratchRight.current;
      const move = scratchMove.current;

      camera.getWorldDirection(forward);
      forward.y = 0;
      if (forward.lengthSq() > 0.0001) forward.normalize();
      right.set(-forward.z, 0, forward.x);

      move.set(0, 0, 0);
      if (fwdInput !== 0) move.addScaledVector(forward, fwdInput);
      if (strInput !== 0) move.addScaledVector(right, strInput);

      if (move.lengthSq() > 0.0001) {
        move.normalize().multiplyScalar(delta * 7.2);
        const halfW = layout.widthMeters / 2 - 1.0;
        const halfD = layout.depthMeters / 2 - 1.0;
        const clampedX = Math.max(-halfW, Math.min(halfW, camera.position.x + move.x));
        const clampedZ = Math.max(-halfD, Math.min(halfD, camera.position.z + move.z));

        let blocked = false;
        if (camera.position.y < 3.6) {
          const storeX = clampedX + layout.widthMeters / 2;
          const storeY = clampedZ + layout.depthMeters / 2;

          for (const aisle of layout.aisles) {
            if (
              storeX > aisle.x - 0.8 &&
              storeX < aisle.x + aisle.width + 0.8 &&
              storeY > aisle.y - 0.8 &&
              storeY < aisle.y + aisle.depth + 0.8
            ) {
              blocked = true;
              break;
            }
          }

          // Collide safely with PromoIsland too
          if (
            !blocked &&
            Math.abs(clampedX - promoCenterWorld[0]) < 1.9 &&
            Math.abs(clampedZ - promoCenterWorld[1]) < 1.5
          ) {
            blocked = true;
          }
        }

        if (!blocked) {
          const dx = clampedX - camera.position.x;
          const dz = clampedZ - camera.position.z;
          camera.position.x += dx;
          camera.position.z += dz;
          controls.target.x += dx;
          controls.target.z += dz;
          controls.update();
        }
      }
    }

    // Smoothly guide the 3D wire shopping trolley without snapping at y=6
    if (trolleyRef.current && !ownerPreviewMode) {
      const forward = scratchForward.current;
      const tTarget = scratchTrolleyTarget.current;
      camera.getWorldDirection(forward);
      forward.y = 0;
      if (forward.lengthSq() < 0.001) forward.set(0, 0, -1);
      forward.normalize();

      const isCloseView = camera.position.y < 6.0;
      if (isCloseView) {
        tTarget.set(
          camera.position.x + forward.x * 1.95,
          0,
          camera.position.z + forward.z * 1.95,
        );
        trolleyRef.current.position.lerp(tTarget, Math.min(1, delta * 9));
        trolleyRef.current.rotation.y = Math.atan2(-forward.x, -forward.z);
      } else {
        const [sx, , sz] = toWorld(routePlan.shopperPosition, layout, 0);
        tTarget.set(sx, 0, sz);
        trolleyRef.current.position.lerp(tTarget, Math.min(1, delta * 4));
      }
    }
  });

  const [initX, , initZ] = toWorld(routePlan.shopperPosition, layout, 0);

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={1.8}
        maxDistance={58}
        onStart={() => {
          goalPos.current = null;
          goalTarget.current = null;
        }}
      />

      {!ownerPreviewMode && (
        <group ref={trolleyRef} position={[initX, 0, initZ]}>
          <ShoppingTrolley items={collectedProducts} />
        </group>
      )}
    </>
  );
}

export function SupermarketSceneContent({
  store,
  layout,
  routePlan,
  products,
  collectedProducts,
  basketTotalFormatted,
  activeProductId,
  selectedAisleId,
  collectedIds,
  cameraPreset,
  cameraRequestKey,
  jumpAisleId,
  jumpRequestKey,
  ownerPreviewMode = false,
  ecoMode = false,
  touchWalkRef,
  onSelectAisle,
  onSelectProduct,
  onSelectCheckout,
}: SupermarketSceneContentProps) {
  const showCeiling =
    !ownerPreviewMode &&
    (cameraPreset === 'walk' || cameraPreset === 'follow' || cameraPreset === 'checkout');

  const floorTexture = useMemo(
    () =>
      createFloorTileTexture(
        Math.max(4, Math.round(layout.widthMeters / 4)),
        Math.max(4, Math.round(layout.depthMeters / 4)),
      ),
    [layout.widthMeters, layout.depthMeters],
  );
  const storeSignTexture = useMemo(
    () => createStoreSignTexture(store.name, store.tagline),
    [store.name, store.tagline],
  );

  useEffect(
    () => () => {
      floorTexture.dispose();
      storeSignTexture.dispose();
    },
    [floorTexture, storeSignTexture],
  );

  const productsByAisle = useMemo(() => {
    const map = new Map<string, Product[]>();
    for (const product of products) {
      const list = map.get(product.aisleId) ?? [];
      list.push(product);
      map.set(product.aisleId, list);
    }
    return map;
  }, [products]);

  const activeAisleId = useMemo(() => {
    if (selectedAisleId) return selectedAisleId;
    const targetStop = routePlan.stops.find((s) => s.productId === activeProductId);
    return targetStop?.aisleId ?? routePlan.currentNextStop?.aisleId ?? null;
  }, [selectedAisleId, activeProductId, routePlan.stops, routePlan.currentNextStop]);

  const remainingVectors = useMemo(
    () =>
      routePlan.waypoints.map((pt) => {
        const [wx, , wz] = toWorld(pt, layout, 0);
        return new THREE.Vector3(wx, 0.06, wz);
      }),
    [routePlan.waypoints, layout],
  );

  const completedVectors = useMemo(
    () =>
      routePlan.completedWaypoints.map((pt) => {
        const [wx, , wz] = toWorld(pt, layout, 0);
        return new THREE.Vector3(wx, 0.05, wz);
      }),
    [routePlan.completedWaypoints, layout],
  );

  const [entranceX, , entranceZ] = toWorld(layout.entrance, layout, 0);
  const [checkoutX, , checkoutZ] = toWorld(layout.checkoutPoint, layout, 0);
  // Placed cleanly in open front lobby midway between Entrance & Checkout (never blocks E1 or spawn)
  const promoCenterWorld: [number, number] = [
    (entranceX + checkoutX) / 2,
    Math.max(entranceZ, checkoutZ) - 0.8,
  ];
  const wallHeight = showCeiling ? CEILING_HEIGHT : 3.4;
  const wallThickness = 0.45;

  return (
    <>
      <color attach="background" args={['#edf2f7']} />
      <fog attach="fog" args={['#edf2f7', 45, 95]} />

      <ambientLight intensity={ecoMode ? 1.05 : 0.85} />
      <hemisphereLight args={['#ffffff', '#cbd5e1', 0.68]} />
      <directionalLight
        position={[16, 26, 18]}
        intensity={0.9}
        castShadow={!ecoMode}
        shadow-mapSize={[512, 512]}
      />

      <CameraAndWalkRig
        layout={layout}
        routePlan={routePlan}
        preset={cameraPreset}
        requestKey={cameraRequestKey}
        jumpAisleId={jumpAisleId}
        jumpRequestKey={jumpRequestKey}
        collectedProducts={collectedProducts}
        ownerPreviewMode={ownerPreviewMode}
        promoCenterWorld={promoCenterWorld}
        touchWalkRef={touchWalkRef}
      />

      {/* Clean tiled white supermarket floor */}
      <mesh
        position={[0, -0.05, 0]}
        receiveShadow={!ecoMode}
        onClick={() => onSelectAisle?.('')}
      >
        <boxGeometry args={[layout.widthMeters, 0.1, layout.depthMeters]} />
        <meshStandardMaterial map={floorTexture} roughness={0.62} />
      </mesh>

      {/* Architectural walls with crisp teal accent stripe */}
      <mesh position={[0, wallHeight / 2, -layout.depthMeters / 2]}>
        <boxGeometry args={[layout.widthMeters + wallThickness, wallHeight, wallThickness]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.78} />
      </mesh>
      <mesh position={[0, wallHeight - 0.55, -layout.depthMeters / 2 + 0.25]}>
        <boxGeometry args={[layout.widthMeters, 0.45, 0.06]} />
        <meshStandardMaterial color="#0f4c5c" roughness={0.5} />
      </mesh>

      <mesh position={[-layout.widthMeters / 2, wallHeight / 2, 0]}>
        <boxGeometry args={[wallThickness, wallHeight, layout.depthMeters]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.78} />
      </mesh>
      <mesh position={[-layout.widthMeters / 2 + 0.25, wallHeight - 0.55, 0]}>
        <boxGeometry args={[0.06, 0.45, layout.depthMeters]} />
        <meshStandardMaterial color="#0f4c5c" roughness={0.5} />
      </mesh>

      <mesh position={[layout.widthMeters / 2, wallHeight / 2, 0]}>
        <boxGeometry args={[wallThickness, wallHeight, layout.depthMeters]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.78} />
      </mesh>
      <mesh position={[layout.widthMeters / 2 - 0.25, wallHeight - 0.55, 0]}>
        <boxGeometry args={[0.06, 0.45, layout.depthMeters]} />
        <meshStandardMaterial color="#0f4c5c" roughness={0.5} />
      </mesh>

      {/* Back-wall store brand sign */}
      <mesh position={[0, 3.25, -layout.depthMeters / 2 + 0.3]}>
        <planeGeometry args={[9.2, 2.25]} />
        <meshBasicMaterial map={storeSignTexture} />
      </mesh>

      {/* Supermarket ceiling + recessed LED light strips (walkthrough views) */}
      {showCeiling && (
        <group>
          <mesh position={[0, CEILING_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[layout.widthMeters, layout.depthMeters]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.9} />
          </mesh>
          {[-10, -3.5, 3.5, 10].map((lx) => (
            <mesh key={lx} position={[lx, CEILING_HEIGHT - 0.05, -2]}>
              <boxGeometry args={[0.42, 0.08, layout.depthMeters - 6]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#f8fafc"
                emissiveIntensity={1.15}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Entrance welcome mat */}
      <group position={[entranceX, 0, entranceZ]}>
        <mesh position={[0, 0.025, 0]}>
          <boxGeometry args={[4.4, 0.05, 2.4]} />
          <meshStandardMaterial color="#dcfce7" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.055, 0]}>
          <boxGeometry args={[4.4, 0.02, 0.25]} />
          <meshStandardMaterial color="#16a34a" />
        </mesh>
      </group>

      {/* Promotional display island in open front lobby */}
      <PromoIsland
        position={[promoCenterWorld[0], 0, promoCenterWorld[1]]}
        featuredProducts={products}
        ecoMode={ecoMode}
        onSelectProduct={onSelectProduct}
      />

      {/* Properly oriented 3D Self-Checkout kiosk facing shopper inside store */}
      <SelfCheckoutZone
        position={[checkoutX, 0, checkoutZ]}
        storeName={store.name}
        collectedCount={collectedIds.size}
        totalCount={routePlan.stops.length}
        basketTotalFormatted={basketTotalFormatted}
        onSelectCheckout={onSelectCheckout}
      />

      {/* Realistic open Gondola Aisles */}
      {layout.aisles.map((aisle) => (
        <GondolaAisle
          key={aisle.id}
          aisle={aisle}
          worldCenterX={aisle.x + aisle.width / 2 - layout.widthMeters / 2}
          worldCenterZ={aisle.y + aisle.depth / 2 - layout.depthMeters / 2}
          isHighlighted={aisle.id === activeAisleId}
          aisleProducts={productsByAisle.get(aisle.id) ?? []}
          activeProductId={activeProductId}
          collectedIds={collectedIds}
          showCeilingRods={showCeiling}
          ceilingHeight={CEILING_HEIGHT}
          ownerPreviewMode={ownerPreviewMode}
          ecoMode={ecoMode}
          onSelectAisle={onSelectAisle}
          onSelectProduct={onSelectProduct}
        />
      ))}

      {/* Completed path */}
      {!ownerPreviewMode && completedVectors.length > 1 && (
        <Line
          points={completedVectors}
          color="#94a3b8"
          lineWidth={2.5}
          dashed
          dashSize={0.5}
          gapSize={0.35}
        />
      )}

      {/* Glowing remaining A* route path + animated directional chevrons */}
      {!ownerPreviewMode && remainingVectors.length > 1 && (
        <>
          <Line points={remainingVectors} color="#2563eb" lineWidth={5} />
          <AnimatedPathChevrons points={remainingVectors} ecoMode={ecoMode} />
        </>
      )}
    </>
  );
}
