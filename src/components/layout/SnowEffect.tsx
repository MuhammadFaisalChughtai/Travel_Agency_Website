"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

interface Snowflake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  swayOffset: number;
  swaySpeed: number;
  rotation: number;
  rotationSpeed: number;
}

function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  opacity: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
  ctx.lineWidth = Math.max(0.8, size * 0.14);
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(100, 116, 139, 0.45)";
  ctx.shadowBlur = 3;

  // Draw 6-pointed symmetrical winter snowflake crystal
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -size);

    // Side crystalline branches along each arm
    const branchStart = -size * 0.58;
    const branchLen = size * 0.28;
    ctx.moveTo(0, branchStart);
    ctx.lineTo(-branchLen * 0.7, branchStart - branchLen * 0.7);
    ctx.moveTo(0, branchStart);
    ctx.lineTo(branchLen * 0.7, branchStart - branchLen * 0.7);

    ctx.stroke();
    ctx.rotate(Math.PI / 3);
  }

  ctx.restore();
}

/**
 * Pure winter snowfall overlay across all public website pages.
 * Automatically turns off on January 5th (active Dec 1 – Jan 4).
 */
export function SnowEffect() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pathname = usePathname();
  const [isActive, setIsActive] = useState(false);

  const isExcludedRoute =
    pathname?.startsWith("/admin") || pathname?.startsWith("/login");

  useEffect(() => {
    if (isExcludedRoute) {
      setIsActive(false);
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setIsActive(false);
      return;
    }

    const now = new Date();
    const month = now.getMonth(); // 0 = Jan, 11 = Dec
    const day = now.getDate();

    // Active during December (1–31) and January 1–4; automatically off on January 5th
    const inSnowWindow = month === 11 || (month === 0 && day < 5);
    setIsActive(inSnowWindow);
  }, [isExcludedRoute]);

  useEffect(() => {
    if (!isActive) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    // Subtle flake count scaled to viewport width
    const flakeCount = width < 640 ? 32 : width < 1024 ? 50 : 68;
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 5 + 3.5, // 3.5px to 8.5px radius delicate crystals
      speedY: Math.random() * 0.75 + 0.35,
      speedX: (Math.random() - 0.5) * 0.25,
      opacity: Math.random() * 0.45 + 0.4,
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.012 + 0.005,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.018,
    }));

    let tick = 0;

    const render = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        tick += 1;

        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.speedY;
          f.x += f.speedX + Math.sin(tick * f.swaySpeed + f.swayOffset) * 0.35;
          f.rotation += f.rotationSpeed;

          if (f.y > height + f.size * 2) {
            f.y = -f.size * 2;
            f.x = Math.random() * width;
          }
          if (f.x > width + f.size * 2) {
            f.x = -f.size * 2;
          } else if (f.x < -f.size * 2) {
            f.x = width + f.size * 2;
          }

          drawSnowflake(ctx, f.x, f.y, f.size, f.rotation, f.opacity);
        }
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
    };
  }, [isActive]);

  if (!isActive) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[45]"
    />
  );
}
