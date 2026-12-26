import { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { createCheckoutScreenTexture } from '../utils/textures';

interface SelfCheckoutZoneProps {
  position: [number, number, number];
  storeName: string;
  collectedCount: number;
  totalCount: number;
  basketTotalFormatted: string;
  onSelectCheckout?: () => void;
}

/**
 * Realistic 3D Self-Checkout counter & touchscreen kiosk inspired by ref 1 & ref 2.
 * Screen displays live store progress via procedural CanvasTexture.
 */
export function SelfCheckoutZone({
  position,
  storeName,
  collectedCount,
  totalCount,
  basketTotalFormatted,
  onSelectCheckout,
}: SelfCheckoutZoneProps) {
  const screenTexture = useMemo(
    () =>
      createCheckoutScreenTexture({
        storeName,
        collectedCount,
        totalCount,
        totalFormatted: basketTotalFormatted,
      }),
    [storeName, collectedCount, totalCount, basketTotalFormatted],
  );

  useEffect(() => () => screenTexture.dispose(), [screenTexture]);

  return (
    <group
      position={position}
      /* Rotate 180° so monitor, scanner LED, card terminal & bag face -Z (inside store toward shopper) */
      rotation={[0, Math.PI, 0]}
      onClick={(event) => {
        event.stopPropagation();
        onSelectCheckout?.();
      }}
    >
      {/* Clean floor zone mat */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.04, 3.6]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.85} />
      </mesh>

      {/* Main white cabinet base */}
      <RoundedBox args={[3.2, 1.0, 1.45]} radius={0.08} position={[0, 0.52, -0.45]} castShadow receiveShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.45} />
      </RoundedBox>

      {/* Dark teal/slate countertop */}
      <RoundedBox args={[3.3, 0.14, 1.55]} radius={0.04} position={[0, 1.06, -0.45]} castShadow>
        <meshStandardMaterial color="#0f4c5c" roughness={0.38} />
      </RoundedBox>

      {/* Inset flatbed barcode scanner glass */}
      <mesh position={[0.15, 1.14, -0.35]}>
        <boxGeometry args={[0.92, 0.03, 0.68]} />
        <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.5} />
      </mesh>
      {/* Subtle scanner LED bar */}
      <mesh position={[0.15, 1.16, -0.35]}>
        <boxGeometry args={[0.68, 0.01, 0.03]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.6} />
      </mesh>

      {/* Vertical monitor stand pole */}
      <mesh position={[0.15, 1.65, -0.82]} castShadow>
        <boxGeometry args={[0.16, 1.15, 0.14]} />
        <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
      </mesh>

      {/* Pole-mounted touchscreen monitor */}
      <group position={[0.15, 2.08, -0.7]} rotation={[-0.12, 0, 0]}>
        <RoundedBox args={[1.95, 1.24, 0.12]} radius={0.05} castShadow>
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0, 0.066]}>
          <planeGeometry args={[1.82, 1.12]} />
          <meshBasicMaterial map={screenTexture} />
        </mesh>
      </group>

      {/* Bagging area side shelf + paper grocery bag */}
      <RoundedBox args={[1.4, 0.85, 1.3]} radius={0.06} position={[-2.25, 0.44, -0.45]} castShadow>
        <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
      </RoundedBox>
      <mesh position={[-2.25, 0.88, -0.45]}>
        <boxGeometry args={[1.45, 0.06, 1.35]} />
        <meshStandardMaterial color="#334155" roughness={0.45} />
      </mesh>
      <group position={[-2.25, 1.22, -0.45]}>
        <mesh castShadow>
          <boxGeometry args={[0.68, 0.62, 0.48]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.02, 0.245]}>
          <planeGeometry args={[0.38, 0.24]} />
          <meshStandardMaterial color="#0f4c5c" />
        </mesh>
      </group>

      {/* Card payment terminal */}
      <group position={[1.15, 1.25, -0.35]} rotation={[-0.35, -0.25, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.42, 0.12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.08, 0.065]}>
          <planeGeometry args={[0.2, 0.14]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* Tall lane pole light indicator */}
      <mesh position={[1.65, 2.5, -1.0]}>
        <cylinderGeometry args={[0.045, 0.045, 3.0, 10]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[1.65, 4.05, -1.0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.9} />
      </mesh>
    </group>
  );
}
