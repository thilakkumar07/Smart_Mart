import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  KeyRound,
  MapPin,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { verificationService, type VerificationResult } from '../../services';
import type { AisleDefinition, Product } from '../../types';
import { ProductImage } from '../../components/common/ProductImage';

interface CameraVerificationModalProps {
  storeId: string;
  product: Product;
  aisle: AisleDefinition | null;
  onClose: () => void;
  onVerifiedAndCollect: () => void;
}

/**
 * Live camera verification modal using `navigator.mediaDevices.getUserMedia()`.
 * Gracefully falls back to SKU/code verification when no camera is available
 * or permission is denied. Always stops active media tracks on unmount/close.
 */
export function CameraVerificationModal({
  storeId,
  product,
  aisle,
  onClose,
  onVerifiedAndCollect,
}: CameraVerificationModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraState, setCameraState] = useState<'starting' | 'ready' | 'unavailable'>('starting');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [skuInput, setSkuInput] = useState('');

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let active = true;

    async function startCamera() {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        if (!active) return;
        setCameraState('unavailable');
        setCameraError('Camera API is unavailable on this browser or device.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setCameraState('ready');
      } catch {
        if (!active) return;
        setCameraState('unavailable');
        setCameraError(
          'Camera permission denied or no camera detected. Use SKU / manual confirmation below.',
        );
      }
    }

    void startCamera();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  async function handleCaptureAndVerify() {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
    setCapturedPreview(dataUrl);
    setIsAnalyzing(true);
    setResult(null);

    try {
      const res = await verificationService.verifyProduct({
        storeId,
        product,
        method: 'camera',
        imageDataUrl: dataUrl,
      });
      setResult(res);
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleVerifySku(event: React.FormEvent) {
    event.preventDefault();
    if (!skuInput.trim()) return;
    setIsAnalyzing(true);
    setResult(null);
    try {
      const res = await verificationService.verifyProduct({
        storeId,
        product,
        method: 'sku',
        enteredCode: skuInput,
      });
      setResult(res);
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="verify-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
    >
      <div className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-elevated)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <h2 id="verify-dialog-title" className="text-sm font-extrabold text-ink">
                Verify Product Collection
              </h2>
              <p className="text-[11px] text-ink-muted">
                {product.name} &bull; {aisle ? `Aisle ${aisle.code}` : 'Store'} &bull; Shelf{' '}
                {product.shelfNumber}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera verification"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-3 overflow-y-auto p-4">
          {/* Expected Target Preview */}
          <div className="flex items-center gap-3 rounded-xl border border-border bg-canvas p-2.5">
            <ProductImage product={product} className="h-12 w-12 shrink-0" />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-sm font-bold text-ink">{product.name}</div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-ink-secondary">
                <span className="inline-flex items-center gap-0.5">
                  <MapPin className="h-3 w-3 text-primary" aria-hidden="true" />
                  {aisle ? `Aisle ${aisle.code}` : '—'} • Shelf {product.shelfNumber}
                </span>
                <span className="font-mono font-bold text-ink-muted">
                  SKU: {product.sku}
                </span>
              </div>
            </div>
          </div>

          {/* Live Camera Viewfinder */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
            {cameraState === 'ready' && !capturedPreview && (
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="h-full w-full object-cover"
              />
            )}

            {capturedPreview && (
              <img
                src={capturedPreview}
                alt="Captured product frame"
                className="h-full w-full object-cover"
              />
            )}

            {cameraState === 'starting' && !capturedPreview && (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-slate-300">
                <Camera className="h-7 w-7 animate-pulse" aria-hidden="true" />
                <span>Requesting camera access...</span>
              </div>
            )}

            {cameraState === 'unavailable' && !capturedPreview && (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-xs text-slate-300">
                <Camera className="h-8 w-8 text-slate-500" aria-hidden="true" />
                <p>{cameraError}</p>
              </div>
            )}

            {/* Scanning frame reticle */}
            {(cameraState === 'ready' || capturedPreview) && (
              <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-sky-400/90 shadow-[0_0_0_9999px_rgba(15,23,42,0.28)]">
                <div className="absolute inset-x-3 top-1/2 h-0.5 -translate-y-1/2 bg-sky-400/80" />
              </div>
            )}
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {/* Capture / Retry Camera button */}
          {cameraState === 'ready' && (
            <div className="flex gap-2">
              {capturedPreview ? (
                <button
                  type="button"
                  onClick={() => {
                    setCapturedPreview(null);
                    setResult(null);
                  }}
                  className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted text-xs font-bold text-ink hover:bg-surface-hover"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Retake Photo</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => void handleCaptureAndVerify()}
                  className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60"
                >
                  <ScanLine className="h-4 w-4" aria-hidden="true" />
                  <span>{isAnalyzing ? 'Analyzing...' : 'Scan & Verify Product'}</span>
                </button>
              )}
            </div>
          )}

          {/* Alternative SKU / Barcode input (accessible fallback) */}
          <form onSubmit={(e) => void handleVerifySku(e)} className="flex gap-2">
            <div className="relative flex-1">
              <KeyRound
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="text"
                value={skuInput}
                onChange={(event) => setSkuInput(event.target.value)}
                placeholder={`Or enter SKU (${product.sku})`}
                aria-label="Enter product SKU or barcode"
                className="h-9 w-full rounded-xl border border-border bg-surface-muted pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-primary focus:bg-surface focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isAnalyzing || !skuInput.trim()}
              className="h-9 shrink-0 rounded-xl border border-border bg-surface px-3 text-xs font-bold text-ink hover:bg-surface-muted disabled:opacity-50"
            >
              Check SKU
            </button>
          </form>

          {/* Verification Result Banner */}
          {result && (
            <div
              role="status"
              className={`rounded-xl border p-3 text-xs ${
                result.verified
                  ? 'border-success/30 bg-success-soft text-ink'
                  : 'border-danger/30 bg-danger-soft text-ink'
              }`}
            >
              <div className="flex items-start gap-2">
                {result.verified ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
                )}
                <div className="space-y-0.5">
                  <div className="font-extrabold">
                    {result.verified ? 'Product Verified' : 'Verification Failed'}
                    {result.isSimulated && ' (Demo CV)'}
                  </div>
                  <p className="text-[11px] text-ink-secondary">{result.message}</p>
                </div>
              </div>
            </div>
          )}

          {/* Confirm & Next CTA */}
          <div className="flex gap-2 border-t border-border pt-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 flex-1 rounded-xl border border-border bg-surface-muted text-xs font-bold text-ink-secondary hover:bg-surface-hover hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onVerifiedAndCollect}
              className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-success text-xs font-bold text-white shadow-sm hover:bg-success/90"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{result?.verified ? 'Collect & Next' : 'Confirm Manually'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
