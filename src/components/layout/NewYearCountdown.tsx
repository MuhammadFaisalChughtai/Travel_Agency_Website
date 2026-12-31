"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X, PartyPopper } from "lucide-react";

// UK is on GMT (UTC+0) on Dec 31 / Jan 1
const NEW_YEAR_UK_UTC_MS = Date.UTC(2027, 0, 1, 0, 0, 0);
const AUTO_EXPIRE_UTC_MS = Date.UTC(2027, 0, 2, 0, 0, 0); // Auto-hide after Jan 1, 2027
const FIREWORKS_DURATION_MS = 25000; // 25s lightweight fireworks burst at midnight

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

const FIREWORK_COLORS = [
  "#f5d0a9",
  "#fde68a",
  "#fbbf24",
  "#f87171",
  "#34d399",
  "#60a5fa",
  "#f472b6",
  "#ffffff",
];

function pad(n: number) {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

export function NewYearCountdown() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [nowMs, setNowMs] = useState<number>(0);
  const [showFireworks, setShowFireworks] = useState(false);
  const fireworksTriggeredRef = useRef(false);

  const isExcludedRoute =
    pathname?.startsWith("/admin") || pathname?.startsWith("/login");

  useEffect(() => {
    setMounted(true);
    setNowMs(Date.now());

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const remainingMs = NEW_YEAR_UK_UTC_MS - nowMs;
  const isExpired = nowMs >= AUTO_EXPIRE_UTC_MS;
  const isNewYear = nowMs > 0 && remainingMs <= 0 && !isExpired;

  // Trigger fireworks automatically at UK Midnight (or on first load on Jan 1)
  useEffect(() => {
    if (!mounted || isExcludedRoute || isExpired) return;
    if (isNewYear && !fireworksTriggeredRef.current) {
      fireworksTriggeredRef.current = true;
      setShowFireworks(true);
    }
  }, [mounted, isExcludedRoute, isExpired, isNewYear]);

  // Lightweight, zero-shadowBlur fireworks canvas that auto-stops after 25s
  useEffect(() => {
    if (!showFireworks) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setShowFireworks(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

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

    const particles: Particle[] = [];
    const startTime = Date.now();
    let lastBurst = 0;
    let animId = 0;

    const spawnBurst = () => {
      const cx = width * (0.15 + Math.random() * 0.7);
      const cy = height * (0.15 + Math.random() * 0.42);
      const count = 28;
      const baseColor =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const accentColor =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.8 + Math.random() * 4.2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.012,
          color: i % 2 === 0 ? baseColor : accentColor,
          size: 2 + Math.random() * 2,
        });
      }
    };

    // Initial celebratory double burst
    spawnBurst();
    spawnBurst();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const stillSpawning = elapsed < FIREWORKS_DURATION_MS;

      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);

        if (stillSpawning && Date.now() - lastBurst > 950) {
          lastBurst = Date.now();
          spawnBurst();
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.055; // gentle gravity
          p.vx *= 0.985;
          p.vy *= 0.985;
          p.alpha -= p.decay;

          if (p.alpha <= 0.02) {
            particles.splice(i, 1);
            continue;
          }

          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      if (stillSpawning || particles.length > 0) {
        animId = window.requestAnimationFrame(animate);
      } else {
        setShowFireworks(false);
      }
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [showFireworks]);

  if (!mounted || isExcludedRoute || isExpired || dismissed) return null;

  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return (
    <>
      {showFireworks && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-[47]"
        />
      )}

      {/* Sleek Bottom-Center Floating New Year Countdown / Celebration Bar */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[48] w-[calc(100%-6.5rem)] max-w-md sm:max-w-lg pointer-events-auto">
        <div className="rounded-2xl bg-[#382626]/95 backdrop-blur-md border border-[#eed6c4]/50 shadow-2xl px-4 py-2.5 text-[#fff3e4] flex items-center justify-between gap-3">
          {isNewYear ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#eed6c4]/20 border border-[#eed6c4]/40 flex items-center justify-center shrink-0">
                <PartyPopper className="w-4 h-4 text-[#fde68a]" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-heading font-black tracking-tight text-[#fde68a] truncate">
                  Happy New Year 2027!
                </p>
                <p className="text-[10px] sm:text-xs text-[#fff3e4]/85 truncate">
                  Wishing you blessed &amp; unforgettable journeys ahead.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 flex-1 min-w-0">
              <div className="min-w-0">
                <span className="block text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#eed6c4]">
                  New Year 2027 · UK Time
                </span>
                <span className="block text-xs font-bold text-white truncate">
                  Countdown to Midnight
                </span>
              </div>

              <div className="flex items-center gap-1.5 font-mono shrink-0">
                <div className="bg-white/10 border border-[#eed6c4]/30 rounded-lg px-2 py-1 text-center min-w-[40px]">
                  <span className="block text-sm font-black leading-none text-[#fde68a]">
                    {pad(hours)}
                  </span>
                  <span className="block text-[8px] uppercase tracking-wider text-[#eed6c4]/80 mt-0.5">
                    Hrs
                  </span>
                </div>
                <span className="text-[#eed6c4] font-black text-sm">:</span>
                <div className="bg-white/10 border border-[#eed6c4]/30 rounded-lg px-2 py-1 text-center min-w-[40px]">
                  <span className="block text-sm font-black leading-none text-[#fde68a]">
                    {pad(minutes)}
                  </span>
                  <span className="block text-[8px] uppercase tracking-wider text-[#eed6c4]/80 mt-0.5">
                    Min
                  </span>
                </div>
                <span className="text-[#eed6c4] font-black text-sm">:</span>
                <div className="bg-white/10 border border-[#eed6c4]/30 rounded-lg px-2 py-1 text-center min-w-[40px]">
                  <span className="block text-sm font-black leading-none text-[#fde68a]">
                    {pad(seconds)}
                  </span>
                  <span className="block text-[8px] uppercase tracking-wider text-[#eed6c4]/80 mt-0.5">
                    Sec
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            {isNewYear && !showFireworks && (
              <button
                type="button"
                onClick={() => setShowFireworks(true)}
                className="px-2.5 py-1.5 rounded-lg bg-[#eed6c4]/20 hover:bg-[#eed6c4]/30 border border-[#eed6c4]/40 text-[10px] font-extrabold uppercase tracking-wider text-[#fde68a] transition-colors"
              >
                Fireworks
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setDismissed(true);
                setShowFireworks(false);
              }}
              aria-label="Close New Year banner"
              className="p-1.5 rounded-lg text-[#eed6c4]/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
