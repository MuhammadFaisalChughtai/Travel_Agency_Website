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

/**
 * Pre-renders a single crisp 6-pointed snowflake sprite once on an offscreen canvas.
 * Blitting a cached sprite with drawImage is ~100x faster than stroking paths with shadowBlur each frame.
 */
function createSnowflakeSprite(): HTMLCanvasElement {
  const spriteSize = 32;
  const half = spriteSize / 2;
  const arm = 11;

  const offscreen = document.createElement("canvas");
  offscreen.width = spriteSize;
  offscreen.height = spriteSize;
  const octx = offscreen.getContext("2d");
  if (!octx) return offscreen;

  octx.translate(half, half);
  octx.lineCap = "round";

  // Subtle darker outline pass (zero shadowBlur cost) so crystal is visible on both light & dark backgrounds
  const drawArms = (color: string, width: number) => {
    octx.strokeStyle = color;
    octx.lineWidth = width;
    octx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      // Main arm
      octx.moveTo(0, 0);
      octx.lineTo(cos * arm, sin * arm);

      // Side crystalline V-branches
      const bx = cos * (arm * 0.58);
      const by = sin * (arm * 0.58);
      const bLen = arm * 0.3;

      const leftAngle = angle - 0.7;
      octx.moveTo(bx, by);
      octx.lineTo(bx + Math.cos(leftAngle) * bLen, by + Math.sin(leftAngle) * bLen);

      const rightAngle = angle + 0.7;
      octx.moveTo(bx, by);
      octx.lineTo(bx + Math.cos(rightAngle) * bLen, by + Math.sin(rightAngle) * bLen);
    }
    octx.stroke();
  };

  drawArms("rgba(100, 116, 139, 0.35)", 2.2);
  drawArms("rgba(255, 255, 255, 0.95)", 1.2);

  return offscreen;
}

/**
 * Ultra-lightweight pure winter snowfall overlay across all public website pages.
 * Uses a pre-rendered offscreen sprite for zero-lag GPU blitting.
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
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const sprite = createSnowflakeSprite();

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    // Light flake count for smooth zero-lag rendering
    const flakeCount = width < 640 ? 22 : width < 1024 ? 32 : 42;
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 10 + 10, // 10px to 20px crystal diameter
      speedY: Math.random() * 0.7 + 0.35,
      speedX: (Math.random() - 0.5) * 0.25,
      opacity: Math.random() * 0.45 + 0.45,
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.012 + 0.005,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.015,
    }));

    let tick = 0;

    const render = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        tick += 1;

        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.speedY;
          f.x += f.speedX + Math.sin(tick * f.swaySpeed + f.swayOffset) * 0.3;
          f.rotation += f.rotationSpeed;

          if (f.y > height + f.size) {
            f.y = -f.size;
            f.x = Math.random() * width;
          }
          if (f.x > width + f.size) {
            f.x = -f.size;
          } else if (f.x < -f.size) {
            f.x = width + f.size;
          }

          ctx.globalAlpha = f.opacity;
          ctx.setTransform(
            Math.cos(f.rotation),
            Math.sin(f.rotation),
            -Math.sin(f.rotation),
            Math.cos(f.rotation),
            f.x,
            f.y
          );
          const half = f.size / 2;
          ctx.drawImage(sprite, -half, -half, f.size, f.size);
        }

        // Reset transform & alpha once per frame
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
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
      style={{ willChange: "transform" }}
    />
  );
}
