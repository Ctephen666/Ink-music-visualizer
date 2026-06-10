import { useEffect, useRef } from "react";
import type { AudioFeatures } from "../types/audio";
import type { VisualConfig } from "../types/visual";
import { useAnimationFrame } from "../hooks/useAnimationFrame";
import { InkRenderer } from "../rendering/InkRenderer";
import type { CanvasSize } from "../rendering/RenderContext";

interface InkCanvasProps {
  features: AudioFeatures;
  visualConfig: VisualConfig;
  isPlaying: boolean;
}

export function InkCanvas({ features, visualConfig, isPlaying }: InkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<InkRenderer | null>(null);
  const sizeRef = useRef<CanvasSize>({ width: 0, height: 0, dpr: 1 });

  if (!rendererRef.current) {
    rendererRef.current = new InkRenderer();
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) {
      return undefined;
    }

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(320, Math.floor(rect.width));
      const height = Math.max(360, Math.floor(rect.height));

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nextSize = { width, height, dpr };
      sizeRef.current = nextSize;
      rendererRef.current?.resize(nextSize);
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // React owns the canvas lifecycle; InkRenderer owns all paper, mountain, motif and trail rendering.
  useAnimationFrame((deltaTime, elapsedTime) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const size = sizeRef.current;
    if (!canvas || !ctx || !size.width || !size.height) {
      return;
    }

    rendererRef.current?.render({
      ctx,
      size,
      deltaTime,
      elapsedTime,
      features,
      config: visualConfig,
      isPlaying,
    });
  }, true);

  return (
    <div className="relative h-full min-h-[420px] overflow-hidden rounded-md bg-ink-50">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
