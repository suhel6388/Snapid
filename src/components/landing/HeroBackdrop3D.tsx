"use client";

import React, { useEffect, useState } from "react";

export default function HeroBackdrop3D() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setTilt({ x: nx, y: ny });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="hero-3d-stage pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Top architectural studio neon glow */}
      <div
        className="absolute inset-x-0 -top-24 h-[520px]"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 20%, rgba(53, 149, 234, 0.22), rgba(158, 202, 255, 0.06) 45%, transparent 75%)",
        }}
      />

      {/* Receding 3D perspective studio grid */}
      <div
        className="hero-3d-grid absolute -inset-x-24 top-8 h-[460px] opacity-80"
        style={{
          transformOrigin: "50% 40%",
        }}
      />

      {/* Pointer-parallax 3D floating holographic wireframe frames behind hero text */}
      <div
        className="relative mx-auto h-full max-w-[1280px]"
        style={{
          transform: `rotateX(${(-tilt.y * 4).toFixed(2)}deg) rotateY(${(tilt.x * 5).toFixed(2)}deg)`,
          transformStyle: "preserve-3d",
          transition: "transform 280ms var(--land-ease-spring)",
        }}
      >
        {/* Left floating 3D biometric frame */}
        <div
          className="hero-3d-frame-left hidden md:flex flex-col justify-between absolute left-6 top-16 h-48 w-36 rounded-xl border p-3 backdrop-blur-[2px]"
          style={{
            backgroundColor: "rgba(16, 20, 25, 0.48)",
            borderColor: "rgba(158, 202, 255, 0.24)",
            boxShadow:
              "0 0 28px -6px rgba(53, 149, 234, 0.32), inset 0 0 18px rgba(158, 202, 255, 0.06)",
          }}
        >
          <div className="flex items-center justify-between text-[10px]" style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-primary)" }}>
            <span>35×45</span>
            <span>MM</span>
          </div>
          <svg viewBox="0 0 100 120" className="h-24 w-full" fill="none">
            <rect x="8" y="6" width="84" height="108" rx="4" stroke="rgba(158,202,255,0.45)" strokeDasharray="4 3" />
            <ellipse cx="50" cy="52" rx="22" ry="30" stroke="rgba(53,149,234,0.75)" />
            <line x1="14" y1="48" x2="86" y2="48" stroke="rgba(255,183,129,0.75)" strokeDasharray="3 3" />
          </svg>
          <div className="h-1 w-12 rounded-full" style={{ backgroundColor: "rgba(158, 202, 255, 0.35)" }} />
        </div>

        {/* Right floating 3D print-sheet frame */}
        <div
          className="hero-3d-frame-right hidden md:flex flex-col justify-between absolute right-6 top-20 h-44 w-40 rounded-xl border p-3 backdrop-blur-[2px]"
          style={{
            backgroundColor: "rgba(16, 20, 25, 0.48)",
            borderColor: "rgba(255, 183, 129, 0.24)",
            boxShadow:
              "0 0 28px -6px rgba(255, 183, 129, 0.24), inset 0 0 18px rgba(255, 183, 129, 0.05)",
          }}
        >
          <div className="flex items-center justify-between text-[10px]" style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-signal)" }}>
            <span>300 DPI</span>
            <span>4×6</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 my-auto">
            {[0, 1, 2, 3, 4, 5].map((cell) => (
              <div
                key={cell}
                className="aspect-[3/4] rounded-[2px] border"
                style={{
                  borderColor: "rgba(158, 202, 255, 0.28)",
                  backgroundColor: "rgba(53, 149, 234, 0.08)",
                }}
              />
            ))}
          </div>
          <div className="h-1 w-16 rounded-full" style={{ backgroundColor: "rgba(255, 183, 129, 0.35)" }} />
        </div>
      </div>
    </div>
  );
}
