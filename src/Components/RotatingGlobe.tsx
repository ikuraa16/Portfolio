import { useEffect, useRef } from "react";

type GlobePoint = {
  theta: number;
  phi: number;
  isLand: boolean;
  ch: string;
};

type RotatingGlobeProps = {
  /** Width/height in px — the canvas is always square. */
  size?: number;
  /** Radians of rotation added per frame. Higher = faster spin. */
  speed?: number;
  /** Accent color as "R,G,B" — used for fill and the outer ring. */
  colorRgb?: string;
  className?: string;
};

const CHARS = ["0", "1", "X", "+", ":", ".", "#"];

/** Same continent-blob mask used to decide "land" vs sparse "ocean" dots. */
function isLandAt(theta: number, phi: number): boolean {
  const v =
    Math.sin(theta * 2.0 + 1.0) * Math.cos(phi * 2.2 - 0.3) +
    Math.sin(theta * 3.6 - phi * 2.6) * 0.55 +
    Math.sin(theta * 0.6 + phi * 4.4) * 0.3;
  return v > 0.42;
}

function buildPointGrid(): GlobePoint[] {
  const points: GlobePoint[] = [];
  const stepPhi = 0.036;
  const stepTheta = 0.034;

  for (let phi = -Math.PI / 2; phi <= Math.PI / 2; phi += stepPhi) {
    for (let theta = 0; theta < Math.PI * 2; theta += stepTheta) {
      const land = isLandAt(theta, phi);
      const r = Math.random();
      // sparser ocean dots, occasional gaps in land for texture
      if (!land && r > 0.3) continue;
      if (land && r > 0.85) continue;
      points.push({ theta, phi, isLand: land, ch: CHARS[Math.floor(Math.random() * CHARS.length)] });
    }
  }
  return points;
}

export default function RotatingGlobe({
  size = 460,
  speed = 0.0035,
  colorRgb = "43,232,200",
  className = "",
}: RotatingGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<GlobePoint[] | undefined>(undefined);
  const rotRef = useRef(0);
  const frameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!pointsRef.current) pointsRef.current = buildPointGrid();

    const cx = size / 2;
    const cy = size / 2;
    const R = size * 0.41;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      ctx.font = "7px 'Courier New', monospace";
      ctx.textAlign = "center";

      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${colorRgb},0.15)`;
      ctx.stroke();

      for (const p of pointsRef.current!) {
        const z = Math.cos(p.phi) * Math.cos(p.theta - rotRef.current);
        if (z <= 0.02) continue;
        const x = cx + R * Math.cos(p.phi) * Math.sin(p.theta - rotRef.current);
        const y = cy - R * Math.sin(p.phi);
        const alpha = Math.min(1, z + 0.15) * (p.isLand ? 1 : 0.14);
        ctx.fillStyle = `rgba(${colorRgb},${alpha.toFixed(2)})`;
        ctx.fillText(p.ch, x, y);
      }

      rotRef.current += speed;
      frameRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [size, speed, colorRgb]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={className}
      style={{ display: "block" }}
    />
  );
}
