"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

interface FlakeConfig {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
}

// 18 small, lightweight GPU-composited winter snowflakes (zero JS animation loop, zero canvas repaint)
const FLAKES: FlakeConfig[] = [
  { id: 1, left: "4%", size: 10, duration: 13, delay: -2, opacity: 0.65, drift: 18 },
  { id: 2, left: "10%", size: 8, duration: 16, delay: -8, opacity: 0.55, drift: -15 },
  { id: 3, left: "16%", size: 12, duration: 11, delay: -4, opacity: 0.7, drift: 22 },
  { id: 4, left: "22%", size: 9, duration: 15, delay: -11, opacity: 0.55, drift: -18 },
  { id: 5, left: "28%", size: 11, duration: 12, delay: -1, opacity: 0.65, drift: 14 },
  { id: 6, left: "34%", size: 8, duration: 17, delay: -6, opacity: 0.5, drift: -20 },
  { id: 7, left: "40%", size: 13, duration: 10, delay: -9, opacity: 0.7, drift: 16 },
  { id: 8, left: "46%", size: 9, duration: 14, delay: -3, opacity: 0.55, drift: -14 },
  { id: 9, left: "52%", size: 11, duration: 12, delay: -12, opacity: 0.65, drift: 20 },
  { id: 10, left: "58%", size: 8, duration: 16, delay: -5, opacity: 0.5, drift: -16 },
  { id: 11, left: "64%", size: 12, duration: 11, delay: -7, opacity: 0.7, drift: 18 },
  { id: 12, left: "70%", size: 9, duration: 15, delay: -13, opacity: 0.55, drift: -22 },
  { id: 13, left: "76%", size: 11, duration: 13, delay: -2, opacity: 0.65, drift: 15 },
  { id: 14, left: "82%", size: 8, duration: 17, delay: -10, opacity: 0.5, drift: -18 },
  { id: 15, left: "88%", size: 12, duration: 11, delay: -4, opacity: 0.7, drift: 20 },
  { id: 16, left: "94%", size: 9, duration: 14, delay: -8, opacity: 0.6, drift: -15 },
  { id: 17, left: "19%", size: 10, duration: 14, delay: -14, opacity: 0.55, drift: 12 },
  { id: 18, left: "73%", size: 10, duration: 13, delay: -6, opacity: 0.6, drift: -12 },
];

/**
 * Ultra-lightweight pure-CSS winter snowflake overlay (zero canvas, zero JS loop).
 * Automatically turns off on January 5th (active Dec 1 – Jan 4).
 */
export function SnowEffect() {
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

    // Active Dec 1 – Jan 4; automatically turns off on January 5th
    const inSnowWindow = month === 11 || (month === 0 && day < 5);
    setIsActive(inSnowWindow);
  }, [isExcludedRoute]);

  if (!isActive) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[45] overflow-hidden"
    >
      <style>{`
        @keyframes tt-snow-fall {
          0% {
            transform: translate3d(0, -20px, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(var(--drift), 52vh, 0) rotate(180deg);
          }
          100% {
            transform: translate3d(0, 104vh, 0) rotate(360deg);
          }
        }
        .tt-snowflake {
          position: absolute;
          top: -16px;
          animation-name: tt-snow-fall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          will-change: transform;
        }
      `}</style>

      {FLAKES.map((f) => (
        <svg
          key={f.id}
          viewBox="0 0 24 24"
          width={f.size}
          height={f.size}
          className="tt-snowflake"
          style={
            {
              left: f.left,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
            } as React.CSSProperties
          }
        >
          <g
            stroke="rgba(255,255,255,0.95)"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M12 2v20M3.34 7l17.32 10M20.66 7L3.34 17" />
            <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5" />
          </g>
        </svg>
      ))}
    </div>
  );
}
