import { useEffect, useMemo } from 'react';
import type { Product } from '../../types';
import { createProductLabelTexture, getPackagingColor } from '../utils/textures';

interface ShoppingTrolleyProps {
  /** Products currently placed inside the shopper's trolley */
  items: Product[];
}

function BasketProductBox({
  product,
  position,
  rotationY,
}: {
  product: Product;
  position: [number, number, number];
  rotationY: number;
}) {
  const { accent, bg } = useMemo(() => getPackagingColor(product.id), [product.id]);
  const tex = useMemo(
    () =>
      createProductLabelTexture({
        name: product.name,
        brand: product.brand,
        accentHex: accent,
        bgHex: bg,
      }),
    [product.name, product.brand, accent, bg],
  );

  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <mesh position={position} rotation={[0, rotationY, 0]} castShadow>
      <boxGeometry args={[0.28, 0.34, 0.2]} />
      <meshStandardMaterial map={tex} roughness={0.35} />
    </mesh>
  );
}

/**
 * Realistic wireframe metal 3D shopping trolley inspired by ref 3 & ref 4.
 * Dynamically displays collected items sitting neatly inside the basket.
 */
export function ShoppingTrolley({ items }: ShoppingTrolleyProps) {
  const wireColor = '#334155';
  const handleColor = '#0f766e';

  const basketSlots: Array<[number, number, number, number]> = [
    [-0.24, 0.62, -0.18, 0.12],
    [0.14, 0.62, -0.15, -0.15],
    [-0.08, 0.62, 0.16, 0.08],
    [0.24, 0.64, 0.16, -0.22],
    [-0.24, 0.9, -0.1, 0.2],
    [0.1, 0.9, 0.04, -0.1],
  ];

  const visibleItems = items.slice(0, basketSlots.length);

  return (
    <group>
      {/* Caster wheels */}
      {[
        [-0.4, 0.1, -0.45],
        [0.4, 0.1, -0.45],
        [-0.4, 0.1, 0.45],
        [0.4, 0.1, 0.45],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x!, y!, z!]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, 0.05, 14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
      ))}

      {/* Lower tubular chassis */}
      {[-0.4, 0.4].map((x) => (
        <mesh key={x} position={[x, 0.22, 0]}>
          <boxGeometry args={[0.04, 0.04, 0.96]} />
          <meshStandardMaterial color={wireColor} metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.84, 0.03, 0.9]} />
        <meshStandardMaterial color="#64748b" wireframe />
      </mesh>

      {/* Rear angled push-handle posts */}
      {[-0.42, 0.42].map((x) => (
        <mesh key={x} position={[x, 0.66, 0.48]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[0.045, 0.9, 0.045]} />
          <meshStandardMaterial color={wireColor} metalness={0.6} roughness={0.35} />
        </mesh>
      ))}

      {/* Ergonomic colored push handle */}
      <mesh position={[0, 1.08, 0.56]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.042, 0.042, 0.92, 16]} />
        <meshStandardMaterial color={handleColor} roughness={0.35} />
      </mesh>

      {/* Yellow handle end caps */}
      {[-0.45, 0.45].map((x) => (
        <mesh key={x} position={[x, 1.08, 0.56]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 0.06, 12]} />
          <meshStandardMaterial color="#eab308" roughness={0.4} />
        </mesh>
      ))}

      {/* Basket base plate */}
      <mesh position={[0, 0.44, -0.04]}>
        <boxGeometry args={[0.86, 0.03, 0.94]} />
        <meshStandardMaterial color="#475569" wireframe />
      </mesh>

      {/* Basket wire ribs around all 4 sides */}
      {[0.46, 0.62, 0.78, 0.94].map((by, idx) => {
        const w = 0.88 + idx * 0.035;
        const d = 0.96 + idx * 0.035;
        return (
          <group key={by} position={[0, by, -0.04]}>
            {/* Front & back horizontal bars */}
            <mesh position={[0, 0, -d / 2]}>
              <boxGeometry args={[w, 0.025, 0.025]} />
              <meshStandardMaterial color={wireColor} metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, d / 2]}>
              <boxGeometry args={[w, 0.025, 0.025]} />
              <meshStandardMaterial color={wireColor} metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Left & right horizontal bars */}
            <mesh position={[-w / 2, 0, 0]}>
              <boxGeometry args={[0.025, 0.025, d]} />
              <meshStandardMaterial color={wireColor} metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[w / 2, 0, 0]}>
              <boxGeometry args={[0.025, 0.025, d]} />
              <meshStandardMaterial color={wireColor} metalness={0.7} roughness={0.3} />
            </mesh>
          </group>
        );
      })}

      {/* Vertical basket struts */}
      {[-0.44, -0.22, 0, 0.22, 0.44].map((x) => (
        <group key={`fb-${x}`}>
          <mesh position={[x, 0.7, -0.54]}>
            <boxGeometry args={[0.02, 0.52, 0.02]} />
            <meshStandardMaterial color={wireColor} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[x, 0.7, 0.46]}>
            <boxGeometry args={[0.02, 0.52, 0.02]} />
            <meshStandardMaterial color={wireColor} metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {[-0.4, -0.2, 0, 0.2, 0.4].map((z) => (
        <group key={`lr-${z}`}>
          <mesh position={[-0.47, 0.7, z]}>
            <boxGeometry args={[0.02, 0.52, 0.02]} />
            <meshStandardMaterial color={wireColor} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0.47, 0.7, z]}>
            <boxGeometry args={[0.02, 0.52, 0.02]} />
            <meshStandardMaterial color={wireColor} metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Dynamic collected products inside trolley */}
      {visibleItems.map((product, idx) => {
        const slot = basketSlots[idx]!;
        return (
          <BasketProductBox
            key={product.id}
            product={product}
            position={[slot[0], slot[1], slot[2]]}
            rotationY={slot[3]}
          />
        );
      })}
    </group>
  );
}
