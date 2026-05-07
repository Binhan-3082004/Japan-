import React, { useEffect, useRef } from 'react';

interface StrokeOrderViewerProps {
  svgContent: string;
  size?: number;
  speed?: number;
  onComplete?: () => void;
}

export const StrokeOrderViewer: React.FC<StrokeOrderViewerProps> = ({
  svgContent,
  size = 280,
  speed = 600,
  onComplete
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  const drawStroke = (ctx: CanvasRenderingContext2D, pathData: string, color: string) => {
    const p = new Path2D(pathData);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(p);
  };

  const drawNumber = (ctx: CanvasRenderingContext2D, pathData: string, num: number) => {
    // Basic heuristic to place number near start of path
    const match = pathData.match(/M\s*([\d.]+)[,\s]+([\d.]+)/);
    if (match) {
      const x = parseFloat(match[1]);
      const y = parseFloat(match[2]);
      ctx.fillStyle = '#ff4d4f';
      ctx.font = 'bold 12px Arial';
      ctx.fillText(num.toString(), x - 5, y - 5);
    }
  };

  const animate = async (signal: { cancelled: boolean }) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Parse paths from SVG
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgContent, 'image/svg+xml');
    const svgElement = doc.querySelector('svg');
    const paths = Array.from(doc.querySelectorAll('path')).map(p => p.getAttribute('d')).filter(Boolean) as string[];

    if (paths.length === 0) return;

    // Extract viewBox or use default 109x109 (KanjiVG standard)
    let vbWidth = 109;
    let vbHeight = 109;
    const viewBox = svgElement?.getAttribute('viewBox');
    if (viewBox) {
      const parts = viewBox.trim().split(/[,\s]+/).map(parseFloat);
      if (parts.length === 4) {
        vbWidth = parts[2];
        vbHeight = parts[3];
      }
    }

    // Clear and reset transform
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Calculate scale to fit while maintaining aspect ratio
    // Use 0.75 to leave 12.5% padding on each side
    const scale = Math.min(size / vbWidth, size / vbHeight) * 0.75;
    const offsetX = (size - vbWidth * scale) / 2;
    const offsetY = (size - vbHeight * scale) / 2;
    
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // Draw background (faint strokes)
    paths.forEach(p => drawStroke(ctx, p, 'rgba(0,0,0,0.05)'));

    // Animate each stroke
    for (let i = 0; i < paths.length; i++) {
      if (signal.cancelled) break;
      
      await new Promise(resolve => {
        animationRef.current = window.setTimeout(resolve, speed);
      });
      
      if (signal.cancelled) break;
      
      drawStroke(ctx, paths[i], '#1a1a1a');
      drawNumber(ctx, paths[i], i + 1);
    }

    ctx.restore();
    if (!signal.cancelled && onComplete) onComplete();
  };

  useEffect(() => {
    const signal = { cancelled: false };
    animate(signal);
    return () => {
      signal.cancelled = true;
      if (animationRef.current) clearTimeout(animationRef.current);
    };
  }, [svgContent, size]);

  return (
    <div className="stroke-order-container" style={{ width: size, height: size, background: '#fff', border: '1px solid #eee', borderRadius: '8px', overflow: 'hidden' }}>
      <canvas ref={canvasRef} width={size} height={size} />
    </div>
  );
};
