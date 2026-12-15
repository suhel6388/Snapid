"use client";

import React, { useState } from "react";
import LandingImage from "./LandingImage";
import {
  FileOutput,
  Globe,
  Layers,
  Printer,
  ScanFace,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import MotionReveal from "./MotionReveal";

type LayerId = "back" | "mid" | "front";

const PIPELINE_LAYERS: {
  id: LayerId;
  code: string;
  title: string;
  subtitle: string;
  badge: string;
  accent: "primary" | "signal" | "muted";
}[] = [
  {
    id: "back",
    code: "L1",
    title: "Raw Portrait Capture",
    subtitle: "Any lighting or background straight from your disk",
    badge: "Input",
    accent: "muted",
  },
  {
    id: "mid",
    code: "L2",
    title: "ONNX Alpha & Biometric Mesh",
    subtitle: "Local neural cutout with crown, eye-line & chin guides",
    badge: "Local AI",
    accent: "primary",
  },
  {
    id: "front",
    code: "L3",
    title: "300 DPI Print-Ready Sheet",
    subtitle: "Exact-scale PNG, JPEG, or PDF with cut marks",
    badge: "300 DPI",
    accent: "signal",
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI Background Removal",
    tag: "Bundled ONNX Models",
    accent: "primary" as const,
    description:
      "Remove unwanted backgrounds automatically using bundled local ONNX models, with manual erase and restore brushes.",
  },
  {
    icon: Globe,
    title: "Global Passport Templates",
    tag: "10+ Country Standards",
    accent: "primary" as const,
    description:
      "Preconfigured sizes for India Passport (35×45 mm), OCI (51×51 mm), PAN (25×35 mm), US, UK, Schengen, Canada, Australia, Japan, and UAE.",
  },
  {
    icon: ScanFace,
    title: "Smart Face Alignment",
    tag: "Biometric Guides",
    accent: "signal" as const,
    description:
      "Biometric positioning guides for crown top, eye line, and chin zone keep proportions compliant before export.",
  },
  {
    icon: SlidersHorizontal,
    title: "Professional Photo Editor",
    tag: "Fine Studio Controls",
    accent: "primary" as const,
    description:
      "Crop, zoom, rotate, straighten, flip horizontally, and refine skin smoothness, sharpness, brightness, and contrast.",
  },
  {
    icon: Printer,
    title: "Print-Ready Layouts",
    tag: "300 DPI Precision",
    accent: "signal" as const,
    description:
      "Generate 300 DPI printable sheets in 4×6, A4, 5×7, and US Letter sizes with configurable margins, gaps, and cut marks.",
  },
  {
    icon: FileOutput,
    title: "Multiple Export Formats",
    tag: "PNG · JPEG · PDF",
    accent: "primary" as const,
    description:
      "Save individual photos or full print sheets as high-quality PNG, JPEG, or exact-scale PDF straight to your disk.",
  },
];

export default function FeaturesSection() {
  const [activeLayer, setActiveLayer] = useState<LayerId>("mid");

  const getPlaneStyle = (id: LayerId): React.CSSProperties => {
    if (id === activeLayer) {
      return {
        opacity: 1,
        transform: "translateZ(88px) scale(1.03)",
      };
    }
    if (id === "back") {
      return {
        opacity: 0.55,
        transform:
          "translateZ(-48px) translateX(calc(var(--stack-dx) * -1)) translateY(calc(var(--stack-dy) * -1))",
      };
    }
    if (id === "mid") {
      return {
        opacity: 0.72,
        transform: "translateZ(12px)",
      };
    }
    return {
      opacity: 0.76,
      transform:
        "translateZ(48px) translateX(var(--stack-dx)) translateY(var(--stack-dy))",
    };
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateZ(6px)`;
  };

  const handleCardPointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.transform = "";
  };

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="overflow-hidden border-b py-12 sm:py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-surface)",
        borderColor: "var(--land-border-strong)",
      }}
    >
      <div className="landing-container flex flex-col gap-16">
        {/* Top Split: Capabilities Header + 3D Layered Depth Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <MotionReveal>
              <div className="flex flex-col gap-3">
                <div
                  className="inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1"
                  style={{
                    backgroundColor: "var(--land-surface-mid)",
                    borderColor: "var(--land-border-strong)",
                  }}
                >
                  <Layers className="h-4 w-4" style={{ color: "var(--land-primary)" }} />
                  <span
                    className="text-xs font-medium"
                    style={{
                      fontFamily: "var(--land-font-mono)",
                      color: "var(--land-ink-muted)",
                    }}
                  >
                    Studio Capabilities
                  </span>
                </div>

                <h2
                  id="features-heading"
                  className="min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
                  style={{
                    fontFamily: "var(--land-font-display)",
                    color: "var(--land-ink)",
                  }}
                >
                  Everything you need for the perfect ID photo.
                </h2>

                <p
                  className="text-base leading-relaxed sm:text-lg"
                  style={{ color: "var(--land-ink-muted)" }}
                >
                  Built for home printing and photo studios alike, without
                  subscriptions or cloud dependencies. Inspect the 3D optical
                  pipeline powering every export.
                </p>
              </div>
            </MotionReveal>

            {/* Interactive 3D Layer Selector */}
            <div
              role="tablist"
              aria-label="3D pipeline layers"
              className="flex flex-col gap-2.5"
            >
              {PIPELINE_LAYERS.map((layer) => {
                const isSelected = activeLayer === layer.id;
                const badgeColor =
                  layer.accent === "signal"
                    ? "var(--land-signal)"
                    : layer.accent === "primary"
                      ? "var(--land-primary)"
                      : "var(--land-ink-muted)";

                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveLayer(layer.id)}
                    className="flex items-center justify-between gap-3 rounded-lg p-3.5 text-left cursor-pointer hover:bg-[var(--land-btn-secondary-hover)] sm:gap-4 sm:p-4"
                    style={{
                      backgroundColor: isSelected
                        ? "var(--land-btn-secondary-bg)"
                        : "var(--land-surface-low)",
                      border: isSelected
                        ? "2px solid var(--land-primary)"
                        : "1px solid var(--land-btn-secondary-border)",
                      boxShadow: isSelected
                        ? "var(--land-btn-secondary-shadow-hover)"
                        : "none",
                      transition:
                        "background-color 200ms ease-out, border-color 200ms ease-out, box-shadow 220ms var(--land-ease-spring)",
                    }}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className="text-xs font-semibold tabular-nums shrink-0"
                        style={{
                          fontFamily: "var(--land-font-mono)",
                          color: badgeColor,
                        }}
                      >
                        {layer.code}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span
                          className="text-sm font-semibold sm:text-base"
                          style={{ color: "var(--land-ink)" }}
                        >
                          {layer.title}
                        </span>
                        <span
                          className="text-xs sm:text-sm"
                          style={{ color: "var(--land-ink-muted)" }}
                        >
                          {layer.subtitle}
                        </span>
                      </div>
                    </div>
                    <span
                      className="text-xs font-medium shrink-0 tabular-nums"
                      style={{
                        fontFamily: "var(--land-font-mono)",
                        color: badgeColor,
                      }}
                    >
                      {layer.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: 3D Floating Optical Stack */}
          <div className="lg:col-span-6 studio-3d-scene px-4 py-6 sm:px-8 sm:py-8 flex items-center justify-center">
            <div className="studio-3d-stack relative w-full max-w-[260px] sm:max-w-[320px] lg:max-w-[360px] aspect-[3/4]">
              {/* Layer 1 (Back): Raw Input Plane */}
              <div
                onClick={() => setActiveLayer("back")}
                className="studio-3d-layer-back cursor-pointer absolute inset-0 rounded-xl border p-3 flex flex-col gap-2"
                style={{
                  ...getPlaneStyle("back"),
                  backgroundColor: "var(--land-surface-low)",
                  borderColor: "var(--land-border-strong)",
                }}
              >
                <div className="flex items-center justify-between text-xs">
                  <span style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-ink-muted)" }}>
                    L1 · RAW INPUT
                  </span>
                  <span style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-ink-muted)" }}>
                    raw.jpg
                  </span>
                </div>
                <div
                  className="relative flex-1 rounded-lg overflow-hidden border"
                  style={{ borderColor: "var(--land-border-strong)" }}
                >
                  <LandingImage
                    asset="raw"
                    alt="Raw portrait layer"
                    fill
                    sizes="320px"
                    className="object-cover opacity-85"
                  />
                </div>
              </div>

              {/* Layer 2 (Mid): Translucent Biometric Mesh Plane */}
              <div
                onClick={() => setActiveLayer("mid")}
                className="studio-3d-layer-mid cursor-pointer absolute inset-0 rounded-xl border-2 p-3 flex flex-col justify-between backdrop-blur-xs"
                style={{
                  ...getPlaneStyle("mid"),
                  backgroundColor: "var(--land-mesh-bg)",
                  borderColor: "var(--land-primary)",
                }}
              >
                <div className="flex items-center justify-between text-xs">
                  <span style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-primary)" }}>
                    L2 · BIOMETRIC MESH
                  </span>
                  <span
                    className="px-2 py-0.5 rounded border tabular-nums"
                    style={{
                      fontFamily: "var(--land-font-mono)",
                      backgroundColor: "var(--land-accent-soft)",
                      borderColor: "var(--land-primary)",
                      color: "var(--land-primary)",
                    }}
                  >
                    35 × 45 mm
                  </span>
                </div>
                <svg className="w-full h-full my-2" viewBox="0 0 260 320" fill="none" aria-hidden="true">
                  <rect x="24" y="16" width="212" height="288" rx="8" stroke="var(--land-accent)" strokeWidth="1.5" strokeDasharray="6 4" />
                  <ellipse cx="130" cy="148" rx="68" ry="92" stroke="var(--land-primary)" strokeWidth="1.5" strokeDasharray="4 4" />
                  <line x1="24" y1="138" x2="236" y2="138" stroke="var(--land-signal)" strokeWidth="1.5" strokeDasharray="5 3" />
                  <line x1="130" y1="16" x2="130" y2="304" stroke="var(--land-primary)" strokeWidth="1" strokeDasharray="3 3" />
                  <circle cx="104" cy="138" r="4" fill="var(--land-signal)" />
                  <circle cx="156" cy="138" r="4" fill="var(--land-signal)" />
                </svg>
                <div className="flex items-center justify-between text-xs">
                  <span style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-ink-muted)" }}>
                    ONNX Matte Alpha
                  </span>
                  <span style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-signal)" }}>
                    Eye-line locked
                  </span>
                </div>
              </div>

              {/* Layer 3 (Front): Studio Export Plane */}
              <div
                onClick={() => setActiveLayer("front")}
                className="studio-3d-layer-front cursor-pointer absolute inset-0 rounded-xl border p-3 flex flex-col gap-2"
                style={{
                  ...getPlaneStyle("front"),
                  backgroundColor: "var(--land-surface-highest)",
                  borderColor: "var(--land-border-strong)",
                }}
              >
                <div className="flex items-center justify-between text-xs">
                  <span style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-signal)" }}>
                    L3 · STUDIO OUTPUT
                  </span>
                  <span
                    className="px-2 py-0.5 rounded border tabular-nums"
                    style={{
                      fontFamily: "var(--land-font-mono)",
                      backgroundColor: "var(--land-bg)",
                      borderColor: "var(--land-border-strong)",
                      color: "var(--land-signal)",
                    }}
                  >
                    300 DPI
                  </span>
                </div>
                <div
                  className="relative flex-1 rounded-lg overflow-hidden border bg-white"
                  style={{ borderColor: "var(--land-border-strong)" }}
                >
                  <LandingImage
                    asset="passport"
                    alt="Final studio passport photo output"
                    fill
                    sizes="320px"
                    className="object-contain"
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold" style={{ color: "var(--land-ink)" }}>
                    Print-Ready PDF
                  </span>
                  <span style={{ fontFamily: "var(--land-font-mono)", color: "var(--land-primary)" }}>
                    100% Local
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 6-Card 3D Tilt Capabilities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch studio-3d-scene">
          {FEATURES.map((item, idx) => {
            const Icon = item.icon;
            const isSignal = item.accent === "signal";
            const accentColor = isSignal ? "var(--land-signal)" : "var(--land-primary)";

            return (
              <MotionReveal key={item.title} delayMs={idx * 65}>
                <article
                  onPointerMove={handleCardPointerMove}
                  onPointerLeave={handleCardPointerLeave}
                  className="tilt-card h-full flex flex-col gap-4 p-6 rounded-lg border hover:border-[var(--land-primary)]"
                  style={{
                    backgroundColor: "var(--land-surface-mid)",
                    borderColor: "var(--land-border-strong)",
                  }}
                >
                  <header className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <h3
                        className="text-lg font-semibold"
                        style={{ color: "var(--land-ink)" }}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="text-xs font-medium"
                        style={{
                          fontFamily: "var(--land-font-mono)",
                          color: accentColor,
                        }}
                      >
                        {item.tag}
                      </p>
                    </div>
                    <span
                      className="tilt-card-pop inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border"
                      style={{
                        backgroundColor: "var(--land-surface-high)",
                        borderColor: "var(--land-border-strong)",
                        color: accentColor,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                  </header>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--land-ink-muted)" }}
                  >
                    {item.description}
                  </p>
                </article>
              </MotionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
