import { useEffect, useMemo, useState } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { AisleDefinition, Product } from '../../types';
import {
  createAisleSignTexture,
  createProductLabelTexture,
  getPackagingColor,
} from '../utils/textures';

interface GondolaAisleProps {
  aisle: AisleDefinition;
  worldCenterX: number;
  worldCenterZ: number;
  isHighlighted: boolean;
  aisleProducts: Product[];
  activeProductId: string | null;
  collectedIds: ReadonlySet<string>;
  showCeilingRods: boolean;
  ceilingHeight: number;
  ownerPreviewMode: boolean;
  ecoMode: boolean;
  onSelectAisle?: (aisleId: string) => void;
  onSelectProduct?: (productId: string) => void;
}

const GONDOLA_HEIGHT = 2.75;
const RAIL_COLORS = ['#0f766e', '#2563eb', '#d97706', '#334155'];

function ProductUnitMesh({
  product,
  position,
  rotationY,
  isTarget,
  isCollected,
  ecoMode,
  onSelectProduct,
}: {
  product: Product;
  position: [number, number, number];
  rotationY: number;
  isTarget: boolean;
  isCollected: boolean;
  ecoMode: boolean;
  onSelectProduct?: (productId: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const isOutOfStock = product.availability === 'out_of_stock';

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const { accent, bg } = useMemo(() => getPackagingColor(product.id), [product.id]);
  const labelTexture = useMemo(
    () =>
      createProductLabelTexture({
        name: product.name,
        brand: product.brand,
        accentHex: isOutOfStock ? '#94a3b8' : isCollected ? '#16a34a' : accent,
        bgHex: isOutOfStock ? '#f1f5f9' : bg,
      }),
    [product.name, product.brand, accent, bg, isCollected, isOutOfStock],
  );

  useEffect(() => () => labelTexture.dispose(), [labelTexture]);

  const lower = product.name.toLowerCase();
  const isBottle = lower.includes('oil') || lower.includes('milk');
  const isJar = lower.includes('coffee') || lower.includes('yogurt') || lower.includes('tea');

  const materials = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({
      color: isOutOfStock ? '#cbd5e1' : isCollected ? '#dcfce7' : accent,
      roughness: 0.45,
      transparent: isOutOfStock,
      opacity: isOutOfStock ? 0.52 : 1,
      emissive: isTarget || hovered ? '#2563eb' : '#000000',
      emissiveIntensity: hovered ? 0.35 : isTarget ? 0.22 : 0,
    });
    const front = new THREE.MeshStandardMaterial({
      map: labelTexture,
      roughness: 0.35,
      transparent: isOutOfStock,
      opacity: isOutOfStock ? 0.6 : 1,
      emissive: isTarget || hovered ? '#3b82f6' : '#000000',
      emissiveIntensity: hovered ? 0.28 : isTarget ? 0.18 : 0,
    });
    return [side, side, side, side, front, front];
  }, [accent, isCollected, isTarget, isOutOfStock, hovered, labelTexture]);

  useEffect(
    () => () => {
      materials[0]?.dispose();
      materials[4]?.dispose();
    },
    [materials],
  );

  const scale = hovered ? 1.12 : isTarget ? 1.06 : 1;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation();
        onSelectProduct?.(product.id);
      }}
    >
      {/* Target or hover ring on shelf surface */}
      {(isTarget || hovered) && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.26, 0.38, 24]} />
          <meshBasicMaterial
            color={isOutOfStock ? '#dc2626' : '#2563eb'}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {isBottle ? (
        <group>
          <mesh position={[0, 0.25, 0]} castShadow={!ecoMode}>
            <cylinderGeometry args={[0.145, 0.165, 0.5, 14]} />
            <meshStandardMaterial
              color={isOutOfStock ? '#94a3b8' : isCollected ? '#22c55e' : accent}
              roughness={0.28}
              transparent={isOutOfStock}
              opacity={isOutOfStock ? 0.55 : 1}
              emissive={isTarget || hovered ? '#2563eb' : '#000000'}
              emissiveIntensity={hovered ? 0.35 : isTarget ? 0.25 : 0}
            />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 0.12, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.05, 10]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
        </group>
      ) : isJar ? (
        <group>
          <mesh position={[0, 0.21, 0]} castShadow={!ecoMode}>
            <cylinderGeometry args={[0.175, 0.175, 0.4, 14]} />
            <meshStandardMaterial
              color={isOutOfStock ? '#94a3b8' : isCollected ? '#16a34a' : accent}
              roughness={0.35}
              transparent={isOutOfStock}
              opacity={isOutOfStock ? 0.55 : 1}
              emissive={isTarget || hovered ? '#2563eb' : '#000000'}
              emissiveIntensity={hovered ? 0.35 : isTarget ? 0.22 : 0}
            />
          </mesh>
          <mesh position={[0, 0.44, 0]}>
            <cylinderGeometry args={[0.185, 0.185, 0.07, 14]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, 0.26, 0]} material={materials} castShadow={!ecoMode}>
          <boxGeometry args={[0.38, 0.52, 0.25]} />
        </mesh>
      )}
    </group>
  );
}

export function GondolaAisle({
  aisle,
  worldCenterX,
  worldCenterZ,
  isHighlighted,
  aisleProducts,
  activeProductId,
  collectedIds,
  showCeilingRods,
  ceilingHeight,
  ownerPreviewMode,
  ecoMode,
  onSelectAisle,
  onSelectProduct,
}: GondolaAisleProps) {
  const isAlongZ = aisle.depth >= aisle.width;
  const length = isAlongZ ? aisle.depth : aisle.width;
  const thickness = isAlongZ ? aisle.width : aisle.depth;
  const shelfCount = Math.max(3, Math.min(5, aisle.shelfCount));
  const rotationY = isAlongZ ? Math.PI / 2 : 0;

  const signTexture = useMemo(
    () =>
      createAisleSignTexture({
        code: aisle.code,
        name: aisle.name,
        isHighlighted,
        subtitle: ownerPreviewMode
          ? `(${aisle.x}, ${aisle.y}) • ${aisle.shelfCount}S • ${aisleProducts.length} SKUs`
          : undefined,
      }),
    [aisle.code, aisle.name, aisle.x, aisle.y, aisle.shelfCount, isHighlighted, ownerPreviewMode, aisleProducts.length],
  );

  useEffect(() => () => signTexture.dispose(), [signTexture]);

  const bayCount = Math.max(2, Math.round(length / 2.8));
  const shelfHeights = useMemo(
    () =>
      Array.from({ length: shelfCount }).map(
        (_, i) => 0.42 + (i * (GONDOLA_HEIGHT - 0.68)) / Math.max(1, shelfCount - 1),
      ),
    [shelfCount],
  );

  const fillerColors = useMemo(
    () => ['#0f4c5c', '#1e3a8a', '#0d9488', '#b45309', '#334155', '#2563eb'],
    [],
  );

  const signY = GONDOLA_HEIGHT + 1.05;
  const rodHeight = Math.max(0.4, ceilingHeight - signY);
  const shelfDepth = Math.max(1.2, thickness - 0.25);

  return (
    <group
      position={[worldCenterX, 0, worldCenterZ]}
      rotation={[0, rotationY, 0]}
      onClick={(event) => {
        event.stopPropagation();
        onSelectAisle?.(aisle.id);
      }}
    >
      {/* Subtle floor outline pad */}
      <mesh position={[0, 0.015, 0]} receiveShadow={!ecoMode}>
        <boxGeometry args={[length + 0.35, 0.03, thickness + 0.35]} />
        <meshStandardMaterial
          color={isHighlighted ? '#dbeafe' : '#e2e8f0'}
          roughness={0.85}
        />
      </mesh>

      {/* Dark base kickplate */}
      <mesh position={[0, 0.14, 0]} castShadow={!ecoMode} receiveShadow={!ecoMode}>
        <boxGeometry args={[length, 0.28, thickness - 0.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>

      {/* Center vertical spine panel */}
      <mesh position={[0, GONDOLA_HEIGHT / 2 + 0.05, 0]}>
        <boxGeometry args={[length - 0.06, GONDOLA_HEIGHT - 0.1, 0.16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} />
      </mesh>

      {/* Upright bay posts */}
      {Array.from({ length: bayCount + 1 }).map((_, idx) => {
        const px = -length / 2 + (idx * length) / bayCount;
        return (
          <mesh key={idx} position={[px, GONDOLA_HEIGHT / 2 + 0.05, 0]}>
            <boxGeometry args={[0.14, GONDOLA_HEIGHT + 0.05, 0.28]} />
            <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.2} />
          </mesh>
        );
      })}

      {/* Endcap dark fascia panels */}
      {[-1, 1].map((side) => (
        <RoundedBox
          key={side}
          args={[0.16, GONDOLA_HEIGHT + 0.06, thickness - 0.1]}
          radius={0.04}
          position={[side * (length / 2), GONDOLA_HEIGHT / 2 + 0.05, 0]}
          castShadow={!ecoMode}
        >
          <meshStandardMaterial
            color={isHighlighted ? '#1d4ed8' : '#0f2933'}
            roughness={0.5}
          />
        </RoundedBox>
      ))}

      {/* Multi-tier gondola shelves with price-tag rails */}
      {shelfHeights.map((sy, levelIdx) => {
        const railColor = isHighlighted
          ? '#2563eb'
          : RAIL_COLORS[levelIdx % RAIL_COLORS.length]!;
        const slotCount = ecoMode
          ? Math.max(3, Math.floor(length / 1.85))
          : Math.max(4, Math.floor(length / 1.25));

        return (
          <group key={levelIdx} position={[0, sy, 0]}>
            <mesh receiveShadow={!ecoMode}>
              <boxGeometry args={[length - 0.04, 0.07, shelfDepth]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.48} />
            </mesh>

            {[-1, 1].map((dir) => (
              <mesh key={dir} position={[0, -0.01, dir * (shelfDepth / 2 + 0.01)]}>
                <boxGeometry args={[length - 0.02, 0.08, 0.04]} />
                <meshStandardMaterial
                  color={ownerPreviewMode ? railColor : '#d97706'}
                  roughness={0.35}
                />
              </mesh>
            ))}

            {/* Lightweight background filler packs (no shadows for 60fps performance) */}
            {[-1, 1].map((dir) =>
              Array.from({ length: slotCount }).map((__, sIdx) => {
                const sx =
                  -length / 2 + 0.65 + (sIdx * (length - 1.3)) / Math.max(1, slotCount - 1);
                const sz = dir * (shelfDepth / 2 - 0.44);
                const c = fillerColors[(levelIdx * 3 + sIdx) % fillerColors.length]!;
                return (
                  <mesh key={`${dir}-${sIdx}`} position={[sx, 0.23, sz]}>
                    <boxGeometry args={[0.38, 0.38, 0.24]} />
                    <meshStandardMaterial color={c} roughness={0.45} />
                  </mesh>
                );
              }),
            )}
          </group>
        );
      })}

      {/* Actual clickable Store Products */}
      {aisleProducts.map((product, idx) => {
        const clampedShelf = Math.max(1, Math.min(shelfCount, product.shelfNumber));
        const sy = shelfHeights[clampedShelf - 1] ?? shelfHeights[0]!;
        const side = idx % 2 === 0 ? 1 : -1;
        const spread = Math.max(1, aisleProducts.length - 1);
        const offsetX =
          aisleProducts.length === 1
            ? 0
            : -length / 2 + 1.2 + (idx / spread) * (length - 2.4);
        const frontZ = side * (shelfDepth / 2 - 0.24);

        return (
          <ProductUnitMesh
            key={product.id}
            product={product}
            position={[offsetX, sy + 0.035, frontZ]}
            rotationY={side === 1 ? 0 : Math.PI}
            isTarget={product.id === activeProductId}
            isCollected={collectedIds.has(product.id)}
            ecoMode={ecoMode}
            onSelectProduct={onSelectProduct}
          />
        );
      })}

      {/* Hanging double-sided aisle sign */}
      <group position={[0, signY, 0]}>
        <mesh>
          <boxGeometry args={[Math.min(length - 0.4, 3.6), 0.95, 0.14]} />
          <meshStandardMaterial color={isHighlighted ? '#1d4ed8' : '#0f172a'} />
        </mesh>
        {[-1, 1].map((face) => (
          <mesh
            key={face}
            position={[0, 0, face * 0.075]}
            rotation={[0, face === 1 ? 0 : Math.PI, 0]}
          >
            <planeGeometry args={[Math.min(length - 0.5, 3.45), 0.88]} />
            <meshBasicMaterial map={signTexture} />
          </mesh>
        ))}

        {showCeilingRods &&
          [-1.1, 1.1].map((rx) => (
            <mesh key={rx} position={[rx, rodHeight / 2 + 0.45, 0]}>
              <cylinderGeometry args={[0.025, 0.025, rodHeight, 6]} />
              <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.4} />
            </mesh>
          ))}
      </group>
    </group>
  );
}
