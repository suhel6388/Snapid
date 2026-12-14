"use client";

import React, { useEffect, useState } from "react";
import { Crosshair, Scissors, Sparkles } from "lucide-react";
import LandingImage from "./LandingImage";

const STAGES = [
  { id: 1, label: "1. Upload" },
  { id: 2, label: "2. AI Process" },
  { id: 3, label: "3. Export & Print" },
] as const;

const BG_SWATCHES = [
  { name: "White", color: "#ffffff" },
  { name: "Passport Blue", color: "#dbeafe" },
  { name: "Studio Grey", color: "#e5e7eb" },
];

function HorizontalWire({
  id,
  color,
  glowColor,
  curveDir,
  isActive,
}: {
  id: string;
  color: string;
  glowColor: string;
  curveDir: "up" | "down";
  isActive: boolean;
}) {
  const pathD =
    curveDir === "up"
      ? "M 2 64 C 22 64, 22 36, 62 36"
      : "M 2 36 C 28 36, 32 64, 62 64";

  return (
    <div
      aria-hidden="true"
      className="hidden lg:flex items-center justify-center self-center"
    >
      <svg viewBox="0 0 64 100" className="h-24 w-14 overflow-visible">
        <defs>
          <filter id={`glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle static wire track */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeOpacity={isActive ? "0.4" : "0.2"}
          strokeWidth={isActive ? "2.25" : "1.75"}
          style={{
            transition:
              "stroke-opacity 320ms var(--land-ease-spring), stroke-width 320ms var(--land-ease-spring)",
          }}
        />

        {/* Animated dashed signal flow */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeOpacity={isActive ? "0.95" : "0.55"}
          strokeWidth={isActive ? "2.25" : "1.75"}
          strokeLinecap="round"
          className="animate-snapid-dash"
          style={{
            transition:
              "stroke-opacity 320ms var(--land-ease-spring), stroke-width 320ms var(--land-ease-spring)",
          }}
        />

        {/* Glowing moving dot */}
        <circle
          r={isActive ? "4.75" : "3.5"}
          fill={glowColor}
          filter={`url(#glow-${id})`}
          opacity={isActive ? 1 : 0.72}
        >
          <animateMotion dur="2s" repeatCount="indefinite" path={pathD} />
        </circle>
      </svg>
    </div>
  );
}

function VerticalWire({
  color,
  isActive,
}: {
  color: string;
  isActive: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center py-1 lg:hidden"
    >
      <svg viewBox="0 0 24 44" className="h-10 w-6 overflow-visible">
        <line
          x1="12"
          y1="2"
          x2="12"
          y2="42"
          stroke={color}
          strokeOpacity={isActive ? "0.35" : "0.2"}
          strokeWidth={isActive ? "2.25" : "1.75"}
        />
        <line
          x1="12"
          y1="2"
          x2="12"
          y2="42"
          stroke={color}
          strokeOpacity={isActive ? "0.95" : "0.6"}
          strokeWidth={isActive ? "2.25" : "1.75"}
          strokeLinecap="round"
          className="animate-snapid-dash"
        />
        <circle r={isActive ? "4" : "3.2"} fill={color} opacity={isActive ? 1 : 0.75}>
          <animateMotion dur="1.8s" repeatCount="indefinite" path="M 12 2 L 12 42" />
        </circle>
      </svg>
    </div>
  );
}

export default function WorkflowAnimation() {
  const [stage, setStage] = useState<number>(2);
  const [paused, setPaused] = useState<boolean>(false);
  const [selectedBg, setSelectedBg] = useState<string>(BG_SWATCHES[0].color);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setStage((prev) => (prev % 3) + 1);
    }, 3800);

    return () => window.clearInterval(timer);
  }, [paused]);

  const handleSelectStage = (nextStage: number) => {
    setStage(nextStage);
    setPaused(true);
  };

  return (
    <div className="w-full flex flex-col items-center gap-6 pt-4">
      {/* Interactive Stage Pill Bar */}
      <div
        role="tablist"
        aria-label="Studio workflow stages"
        className="inline-flex flex-wrap items-center justify-center gap-1 p-1 rounded-full border"
        style={{
          backgroundColor: "var(--land-surface-mid)",
          borderColor: "var(--land-border-strong)",
        }}
      >
        {STAGES.map((item) => {
          const isActive = stage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectStage(item.id)}
              className="px-4 py-2 rounded-full text-sm font-semibold cursor-pointer hover:text-[var(--land-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--land-primary)]"
              style={{
                backgroundColor: isActive ? "var(--land-accent)" : "transparent",
                color: isActive ? "var(--land-on-accent)" : "var(--land-ink-muted)",
                transition:
                  "background-color 240ms var(--land-ease-spring), color 240ms var(--land-ease-spring), transform 240ms var(--land-ease-spring)",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Connected 3-Panel Cinematic Triptych with Glowing Wire Connectors */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_56px_minmax(0,5.5fr)_56px_minmax(0,3fr)] items-center gap-2 lg:gap-0 text-left">
        {/* Stage 1: Upload */}
        <article
          onClick={() => handleSelectStage(1)}
          className="mx-auto w-full max-w-[320px] lg:max-w-none cursor-pointer rounded-xl p-4 flex flex-col gap-4"
          style={{
            backgroundColor: "var(--land-surface-low)",
            border:
              stage === 1
                ? "2px solid var(--land-primary)"
                : "1px solid var(--land-border-strong)",
            boxShadow: stage === 1 ? "var(--land-shadow-lg)" : "var(--land-shadow-sm)",
            transform: stage === 1 ? "translateY(-6px)" : "translateY(0)",
            transition:
              "transform 380ms var(--land-ease-spring), border-color 240ms var(--land-ease-spring), box-shadow 380ms var(--land-ease-spring)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-sm font-semibold"
              style={{ color: "var(--land-ink)" }}
            >
              1. Upload your photo
            </span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium"
              style={{
                fontFamily: "var(--land-font-mono)",
                backgroundColor: "var(--land-surface-high)",
                color: "var(--land-ink-muted)",
              }}
            >
              Input
            </span>
          </div>

          <div
            className="relative rounded-lg overflow-hidden aspect-[3/4] border"
            style={{
              backgroundColor: "var(--land-surface-mid)",
              borderColor: "var(--land-border-strong)",
            }}
          >
            <LandingImage
              asset="raw"
              alt="Original portrait before background removal"
              fill
              sizes="(max-width: 1024px) 280px, 240px"
              priority
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="animate-snapid-scan pointer-events-none absolute inset-x-0 top-0 h-0.5"
              style={{
                backgroundColor: "var(--land-primary)",
                boxShadow: "0 0 14px 2px rgba(158, 202, 255, 0.65)",
              }}
            />
            <div
              className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md border"
              style={{
                backgroundColor: "var(--land-overlay-pill-bg)",
                borderColor: "var(--land-border-strong)",
              }}
            >
              <span
                className="text-xs font-medium"
                style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-ink)" }}
              >
                raw.jpg
              </span>
            </div>
          </div>
        </article>

        {/* Wire 1 -> 2 */}
        <HorizontalWire
          id="upload-to-process"
          color="var(--land-primary)"
          glowColor="var(--land-primary)"
          curveDir="up"
          isActive={stage === 1 || stage === 2}
        />
        <VerticalWire color="var(--land-primary)" isActive={stage === 1 || stage === 2} />

        {/* Stage 2: AI Process (Focal Centerpiece) */}
        <article
          onClick={() => handleSelectStage(2)}
          className="mx-auto w-full max-w-[380px] lg:max-w-none cursor-pointer rounded-xl p-6 flex flex-col gap-4"
          style={{
            backgroundColor: "var(--land-surface-mid)",
            border:
              stage === 2
                ? "2px solid var(--land-primary)"
                : "1px solid var(--land-border-strong)",
            boxShadow: stage === 2 ? "var(--land-shadow-lg)" : "var(--land-shadow-md)",
            transform: stage === 2 ? "translateY(-8px)" : "translateY(0)",
            transition:
              "transform 420ms var(--land-ease-spring), border-color 240ms var(--land-ease-spring), box-shadow 420ms var(--land-ease-spring)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-lg font-semibold"
              style={{ color: "var(--land-ink)" }}
            >
              2. Perfect your photo
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium"
              style={{
                fontFamily: "var(--land-font-mono)",
                backgroundColor: "var(--land-accent-soft)",
                borderColor: "var(--land-primary)",
                color: "var(--land-primary)",
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Local AI</span>
            </span>
          </div>

          <div
            className="relative rounded-lg overflow-hidden aspect-[4/3] border flex items-center justify-center"
            style={{
              backgroundColor: selectedBg,
              borderColor: "var(--land-border-strong)",
              transition: "background-color 320ms var(--land-ease-spring)",
            }}
          >
            {/* Clean isolated passport portrait */}
            <LandingImage
              asset="passport"
              alt="Studio passport portrait with biometric alignment reticle"
              fill
              sizes="(max-width: 1024px) 360px, 480px"
              priority
              className="object-contain"
            />

            {/* Raw photo layer smoothly cycling out to reveal clean passport background */}
            <div className="animate-snapid-bg-cycle pointer-events-none absolute inset-0">
              <LandingImage
                asset="raw"
                alt="Original uploaded photo transitioning to clean passport background"
                fill
                sizes="(max-width: 1024px) 360px, 480px"
                priority
                className="object-cover"
              />
            </div>

            {/* Precision Biometric Reticle SVG Overlay */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 300"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <rect
                x="85"
                y="18"
                width="230"
                height="264"
                stroke="#3595EA"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <ellipse
                cx="200"
                cy="135"
                rx="68"
                ry="92"
                stroke="#9ECAFF"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <line
                x1="85"
                y1="126"
                x2="315"
                y2="126"
                stroke="#2DD4BF"
                strokeWidth="1.2"
                strokeDasharray="5 3"
              />
              <line
                x1="200"
                y1="18"
                x2="200"
                y2="282"
                stroke="#38BDF8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            </svg>

            {/* Top-left floating studio pill */}
            <div
              className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border"
              style={{
                backgroundColor: "var(--land-overlay-pill-bg)",
                borderColor: "var(--land-border-strong)",
              }}
            >
              <Scissors className="h-3.5 w-3.5" style={{ color: "var(--land-primary)" }} />
              <span className="text-xs font-semibold" style={{ color: "var(--land-ink)" }}>
                AI Background Removal
              </span>
            </div>

            {/* Bottom-right floating alignment pill */}
            <div
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border"
              style={{
                backgroundColor: "var(--land-overlay-pill-bg)",
                borderColor: "var(--land-border-strong)",
              }}
            >
              <Crosshair className="h-3.5 w-3.5" style={{ color: "var(--land-signal)" }} />
              <span className="text-xs font-semibold" style={{ color: "var(--land-ink)" }}>
                Face Alignment
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: "var(--land-ink-muted)" }}>
                Passport-Ready Crop
              </span>
              <div className="flex items-center gap-1.5" role="group" aria-label="Backdrop color">
                {BG_SWATCHES.map((swatch) => {
                  const active = selectedBg === swatch.color;
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedBg(swatch.color);
                      }}
                      title={swatch.name}
                      aria-label={`Set ${swatch.name} backdrop`}
                      aria-pressed={active}
                      className="h-4 w-4 rounded-full border"
                      style={{
                        backgroundColor: swatch.color,
                        borderColor: active ? "var(--land-primary)" : "var(--land-border-strong)",
                        boxShadow: active ? "0 0 0 2px var(--land-primary)" : "none",
                      }}
                    />
                  );
                })}
              </div>
            </div>
            <span
              className="px-2.5 py-1 rounded-md text-xs font-medium tabular-nums"
              style={{
                fontFamily: "var(--land-font-mono)",
                backgroundColor: "var(--land-surface-high)",
                color: "var(--land-signal)",
              }}
            >
              35 × 45 mm
            </span>
          </div>
        </article>

        {/* Wire 2 -> 3 */}
        <HorizontalWire
          id="process-to-export"
          color="var(--land-signal)"
          glowColor="var(--land-signal)"
          curveDir="down"
          isActive={stage === 2 || stage === 3}
        />
        <VerticalWire color="var(--land-signal)" isActive={stage === 2 || stage === 3} />

        {/* Stage 3: Export & Print */}
        <article
          onClick={() => handleSelectStage(3)}
          className="mx-auto w-full max-w-[320px] lg:max-w-none cursor-pointer rounded-xl p-4 flex flex-col gap-4"
          style={{
            backgroundColor: "var(--land-surface-low)",
            border:
              stage === 3
                ? "2px solid var(--land-primary)"
                : "1px solid var(--land-border-strong)",
            boxShadow: stage === 3 ? "var(--land-shadow-lg)" : "var(--land-shadow-sm)",
            transform: stage === 3 ? "translateY(-6px)" : "translateY(0)",
            transition:
              "transform 380ms var(--land-ease-spring), border-color 240ms var(--land-ease-spring), box-shadow 380ms var(--land-ease-spring)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold" style={{ color: "var(--land-ink)" }}>
              3. Download &amp; print
            </span>
            <span
              className="px-2 py-0.5 rounded-md text-xs font-medium tabular-nums"
              style={{
                fontFamily: "var(--land-font-mono)",
                backgroundColor: "var(--land-surface-high)",
                color: "var(--land-signal)",
              }}
            >
              300 DPI
            </span>
          </div>

          <div
            className="rounded-lg border p-3 flex flex-col gap-3"
            style={{
              backgroundColor: "var(--land-bg)",
              borderColor: "var(--land-border-strong)",
            }}
          >
            <div className="flex items-center justify-between text-xs">
              <span style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-ink-muted)" }}>
                4×6 Print Sheet
              </span>
              <span style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-primary)" }}>
                6 Photos
              </span>
            </div>

            <div
              className="relative aspect-[4/3] w-full overflow-hidden rounded-md border bg-white"
              style={{ borderColor: "var(--land-border-strong)" }}
            >
              <LandingImage
                asset="sheet"
                alt="4×6 printable passport photo sheet preview"
                fill
                sizes="(max-width: 1024px) 260px, 220px"
                loading="eager"
                fetchPriority="auto"
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1">
                {["PNG", "JPEG", "PDF"].map((fmt) => (
                  <span
                    key={fmt}
                    className="px-1.5 py-0.5 rounded text-[11px] font-medium"
                    style={{
                      fontFamily: "var(--land-font-mono)",
                      backgroundColor: "var(--land-surface-mid)",
                      color: "var(--land-ink-muted)",
                    }}
                  >
                    {fmt}
                  </span>
                ))}
              </div>
              <span className="text-xs font-semibold" style={{ color: "var(--land-primary)" }}>
                Ready
              </span>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
