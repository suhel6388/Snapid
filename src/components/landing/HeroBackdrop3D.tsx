"use client";

import React, { useEffect, useState } from "react";
import LandingImage from "./LandingImage";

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
            "radial-gradient(ellipse 68% 58% at 50% 20%, rgba(53, 149, 234, 0.24), rgba(158, 202, 255, 0.08) 45%, transparent 75%)",
        }}
      />

      {/* Receding 3D perspective studio grid */}
      <div
        className="hero-3d-grid absolute -inset-x-24 top-8 h-[460px] opacity-80"
        style={{
          transformOrigin: "50% 40%",
        }}
      />

      {/* Pointer-parallax 3D floating portrait frames behind hero text */}
      <div
        className="relative mx-auto h-full max-w-[1280px]"
        style={{
          transform: `rotateX(${(-tilt.y * 4).toFixed(2)}deg) rotateY(${(tilt.x * 5).toFixed(2)}deg)`,
          transformStyle: "preserve-3d",
          transition: "transform 280ms var(--land-ease-spring)",
        }}
      >
        {/* Left floating 3D raw.jpg frame */}
        <div
          className="hero-3d-frame-left hidden lg:flex flex-col justify-between absolute left-6 top-12 h-52 w-40 rounded-xl border p-2.5 backdrop-blur-[2px]"
          style={{
            backgroundColor: "rgba(16, 20, 25, 0.62)",
            borderColor: "rgba(158, 202, 255, 0.3)",
            boxShadow:
              "0 0 32px -6px rgba(53, 149, 234, 0.38), inset 0 0 18px rgba(158, 202, 255, 0.08)",
          }}
        >
          <div
            className="flex items-center justify-between text-[10px]"
            style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-primary)" }}
          >
            <span>RAW</span>
            <span>INPUT</span>
          </div>
          <div
            className="relative my-1.5 flex-1 overflow-hidden rounded-lg border"
            style={{ borderColor: "rgba(158, 202, 255, 0.28)" }}
          >
            <LandingImage
              asset="raw"
              alt=""
              fill
              sizes="140px"
              className="object-cover opacity-70"
            />
            <div
              className="animate-snapid-scan pointer-events-none absolute inset-x-0 top-0 h-0.5"
              style={{
                backgroundColor: "var(--land-primary)",
                boxShadow: "0 0 10px 2px rgba(158, 202, 255, 0.65)",
              }}
            />
          </div>
          <div
            className="text-[10px]"
            style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-ink-muted)" }}
          >
            raw.jpg
          </div>
        </div>

        {/* Right floating 3D passport.png frame */}
        <div
          className="hero-3d-frame-right hidden lg:flex flex-col justify-between absolute right-6 top-16 h-52 w-40 rounded-xl border p-2.5 backdrop-blur-[2px]"
          style={{
            backgroundColor: "rgba(16, 20, 25, 0.62)",
            borderColor: "rgba(255, 183, 129, 0.32)",
            boxShadow:
              "0 0 32px -6px rgba(255, 183, 129, 0.28), inset 0 0 18px rgba(255, 183, 129, 0.06)",
          }}
        >
          <div
            className="flex items-center justify-between text-[10px]"
            style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-signal)" }}
          >
            <span>35×45</span>
            <span>300 DPI</span>
          </div>
          <div
            className="relative my-1.5 flex-1 overflow-hidden rounded-lg border bg-white/90"
            style={{ borderColor: "rgba(255, 183, 129, 0.35)" }}
          >
            <LandingImage
              asset="passport"
              alt=""
              fill
              sizes="140px"
              className="object-cover opacity-85"
            />
            <svg viewBox="0 0 100 120" className="absolute inset-0 h-full w-full" fill="none">
              <ellipse cx="50" cy="52" rx="22" ry="30" stroke="rgba(53,149,234,0.65)" strokeDasharray="3 3" />
              <line x1="12" y1="48" x2="88" y2="48" stroke="rgba(255,183,129,0.8)" strokeDasharray="3 3" />
            </svg>
          </div>
          <div
            className="text-[10px]"
            style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-signal)" }}
          >
            passport.png
          </div>
        </div>
      </div>
    </div>
  );
}
