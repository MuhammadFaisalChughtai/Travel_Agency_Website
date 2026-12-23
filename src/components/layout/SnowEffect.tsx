"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  swayOffset: number;
  swaySpeed: number;
}

/**
 * Subtle seasonal snowfall overlay across all public website pages.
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

    // Respect user reduced-motion preference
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
    const flakeCount = width < 640 ? 45 : width < 1024 ? 70 : 95;
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.4 + 1.1,
      speedY: Math.random() * 0.85 + 0.35,
      speedX: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.5 + 0.35,
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.012 + 0.005,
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

          if (f.y > height + f.radius) {
            f.y = -f.radius;
            f.x = Math.random() * width;
          }
          if (f.x > width + f.radius) {
            f.x = -f.radius;
          } else if (f.x < -f.radius) {
            f.x = width + f.radius;
          }

          // Soft shadow so flakes remain delicately visible on both dark heroes and light sections
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
          ctx.shadowColor = "rgba(148, 163, 184, 0.45)";
          ctx.shadowBlur = 3;
          ctx.fill();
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
