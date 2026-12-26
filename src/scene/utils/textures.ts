import * as THREE from 'three';

/**
 * Pure procedural CanvasTexture helpers for crisp, lightweight supermarket
 * packaging, hanging aisle signs, floor tiles, and the self-checkout screen.
 * Zero external asset downloads, zero CORS issues, works 100% offline.
 */

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeat?: [number, number],
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  if (repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  texture.needsUpdate = true;
  return texture;
}

export function createFloorTileTexture(repeatX: number, repeatY: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle tile tone variation
    const tile = 128;
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 4; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#f8fafc' : '#f1f5f9';
        ctx.fillRect(x * tile + 2, y * tile + 2, tile - 4, tile - 4);
      }
    }

    // Crisp grout lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 4; i += 1) {
      const p = i * tile;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(512, p);
      ctx.stroke();
    }
  }
  return finalizeTexture(canvas, [repeatX, repeatY]);
}

export function createProductLabelTexture(params: {
  name: string;
  brand: string;
  accentHex: string;
  bgHex?: string;
}): THREE.CanvasTexture {
  const { name, brand, accentHex, bgHex = '#ffffff' } = params;
  const [canvas, ctx] = makeCanvas(256, 256);

  if (ctx) {
    // Base packaging background
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 256);

    // Top color band
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 256, 78);

    // Bottom accent bar
    ctx.fillRect(0, 214, 256, 42);

    // Brand caption in top band
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(brand.slice(0, 16).toUpperCase(), 128, 40);

    // Subtle graphic emblem
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.arc(128, 134, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Product name
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 32px system-ui, -apple-system, sans-serif';
    const shortName = name.length > 13 ? `${name.slice(0, 12)}…` : name;
    ctx.fillText(shortName, 128, 140);

    // Decorative barcode stripes on bottom bar
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    for (let x = 76; x < 180; x += 8) {
      const w = x % 16 === 0 ? 4 : 2;
      ctx.fillRect(x, 224, w, 22);
    }
  }

  return finalizeTexture(canvas);
}

export function createAisleSignTexture(params: {
  code: string;
  name: string;
  isHighlighted: boolean;
  subtitle?: string;
}): THREE.CanvasTexture {
  const { code, name, isHighlighted, subtitle } = params;
  const [canvas, ctx] = makeCanvas(512, 160);

  if (ctx) {
    // Background plate
    ctx.fillStyle = isHighlighted ? '#1d4ed8' : '#0f172a';
    ctx.fillRect(0, 0, 512, 160);

    // Left accent strip
    ctx.fillStyle = isHighlighted ? '#38bdf8' : '#0d9488';
    ctx.fillRect(0, 0, 18, 160);

    // Border outline
    ctx.strokeStyle = isHighlighted ? '#93c5fd' : '#334155';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 506, 154);

    // Aisle Code badge
    ctx.fillStyle = isHighlighted ? '#ffffff' : '#0d9488';
    ctx.fillRect(36, 28, 108, 104);
    ctx.fillStyle = isHighlighted ? '#1d4ed8' : '#ffffff';
    ctx.font = '800 50px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(code, 90, 82);

    // Aisle Name
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.font = '800 34px system-ui, -apple-system, sans-serif';
    const label = name.length > 18 ? `${name.slice(0, 17)}…` : name;
    ctx.fillText(label, 166, subtitle ? 64 : 82);

    // Optional subtitle (e.g. Owner coordinates / shelf info)
    if (subtitle) {
      ctx.fillStyle = isHighlighted ? '#bfdbfe' : '#94a3b8';
      ctx.font = '600 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(subtitle, 166, 108);
    }
  }

  return finalizeTexture(canvas);
}

export function createStoreSignTexture(storeName: string, tagline: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(768, 192);

  if (ctx) {
    ctx.fillStyle = '#0f3d3e';
    ctx.fillRect(0, 0, 768, 192);

    ctx.fillStyle = '#2563eb';
    ctx.fillRect(0, 172, 768, 20);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 60px system-ui, -apple-system, sans-serif';
    ctx.fillText(storeName.toUpperCase(), 384, 78);

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '600 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(tagline, 384, 134);
  }

  return finalizeTexture(canvas);
}

export function createCheckoutScreenTexture(params: {
  storeName: string;
  collectedCount: number;
  totalCount: number;
  totalFormatted: string;
}): THREE.CanvasTexture {
  const { storeName, collectedCount, totalCount, totalFormatted } = params;
  const [canvas, ctx] = makeCanvas(512, 320);

  if (ctx) {
    ctx.fillStyle = '#0b192c';
    ctx.fillRect(0, 0, 512, 320);

    // Header bar
    ctx.fillStyle = '#0f4c5c';
    ctx.fillRect(0, 0, 512, 62);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 21px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${storeName.toUpperCase()} SELF-CHECKOUT • LANE 01`, 256, 32);

    // Status line
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Scanning & Bagging (${collectedCount}/${totalCount})`, 256, 120);

    // Progress bar background
    const pct = totalCount > 0 ? Math.min(1, collectedCount / totalCount) : 0;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(56, 162, 400, 26);
    ctx.fillStyle = pct >= 1 ? '#22c55e' : '#38bdf8';
    ctx.fillRect(56, 162, Math.max(8, 400 * pct), 26);

    // Total readout
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 19px system-ui, -apple-system, sans-serif';
    ctx.fillText('Estimated Basket Total', 256, 224);

    ctx.fillStyle = '#34d399';
    ctx.font = '800 44px system-ui, -apple-system, sans-serif';
    ctx.fillText(totalFormatted, 256, 268);
  }

  return finalizeTexture(canvas);
}

/** Picks a pleasing, readable packaging color accent based on product id/category. */
export function getPackagingColor(seed: string): { accent: string; bg: string } {
  const palette: Array<{ accent: string; bg: string }> = [
    { accent: '#2563eb', bg: '#eff6ff' },
    { accent: '#0d9488', bg: '#f0fdfa' },
    { accent: '#d97706', bg: '#fffbeb' },
    { accent: '#dc2626', bg: '#fef2f2' },
    { accent: '#16a34a', bg: '#f0fdf4' },
    { accent: '#4f46e5', bg: '#eef2ff' },
    { accent: '#7c3aed', bg: '#f5f3ff' },
    { accent: '#0284c7', bg: '#f0f9ff' },
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return palette[Math.abs(hash) % palette.length]!;
}
