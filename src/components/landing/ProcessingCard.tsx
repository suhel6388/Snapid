"use client";

import React, { useState } from "react";
import Image from "next/image";
import { CheckCircle2, Crop, ScanFace, Sparkles } from "lucide-react";

const BG_SWATCHES = [
  { id: "white", label: "White", color: "#ffffff" },
  { id: "blue", label: "Passport Blue", color: "#dbeafe" },
  { id: "grey", label: "Studio Grey", color: "#f1f5f9" },
];

export default function ProcessingCard({ isActive = false }: { isActive?: boolean }) {
  const [selectedBg, setSelectedBg] = useState("#ffffff");

  return (
    <div
      className="relative flex flex-col rounded-3xl border p-5"
      style={{
        backgroundColor: "var(--land-surface)",
        borderColor: isActive ? "var(--land-accent)" : "var(--land-border-strong)",
        boxShadow: isActive
          ? "0 24px 56px -14px rgba(37, 99, 235, 0.18), 0 8px 20px -4px rgba(20, 21, 25, 0.08)"
          : "var(--land-shadow-lg)",
        transform: isActive ? "translateY(-4px) scale(1.015)" : "translateY(0) scale(1)",
        transition:
          "transform 420ms var(--land-ease-spring), box-shadow 420ms var(--land-ease-spring), border-color 280ms ease",
      }}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 pb-3.5">
        <span
          className="text-sm font-semibold"
          style={{ color: "var(--land-ink)" }}
        >
          2. Perfect your photo
        </span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
          style={{
            backgroundColor: "var(--land-accent-soft)",
            color: "var(--land-accent)",
          }}
        >
          <Sparkles className="h-3.5 w-3.5 animate-snapid-pulse" />
          <span>Local AI</span>
        </span>
      </div>

      {/* Central Portrait Stage */}
      <div
        className="relative aspect-[7/9] w-full overflow-hidden rounded-2xl border"
        style={{
          backgroundColor: selectedBg,
          borderColor: "var(--land-border)",
          transition: "background-color 320ms var(--land-ease-spring)",
        }}
      >
        {/* Clean isolated portrait */}
        <Image
          src="/images/snapid-portrait.webp"
          alt="Isolated portrait on clean passport background"
          fill
          sizes="(max-width: 768px) 300px, 280px"
          priority
          className="object-cover"
        />

        {/* Original red-backdrop layer cycling smoothly out to reveal clean background */}
        <div className="animate-snapid-bg-cycle pointer-events-none absolute inset-0">
          <Image
            src="/images/snapid-original-photo.webp"
            alt="Original red background transitioning to white"
            fill
            sizes="(max-width: 768px) 300px, 280px"
            priority
            className="object-cover"
          />
        </div>

        {/* Subtle biometric alignment lines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 280 360"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <line
            x1="140"
            y1="16"
            x2="140"
            y2="344"
            stroke="#2563eb"
            strokeOpacity="0.32"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <line
            x1="28"
            y1="66"
            x2="252"
            y2="66"
            stroke="#15803d"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1="28"
            y1="144"
            x2="252"
            y2="144"
            stroke="#2563eb"
            strokeOpacity="0.55"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <line
            x1="28"
            y1="214"
            x2="252"
            y2="214"
            stroke="#ea580c"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        </svg>

        {/* Floating Feature Labels */}
        <div
          className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium shadow-sm"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.94)",
            borderColor: "var(--land-border)",
            color: "var(--land-ink)",
          }}
        >
          <Sparkles className="h-3 w-3" style={{ color: "var(--land-accent)" }} />
          <span>AI Background Removal</span>
        </div>

        <div
          className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium shadow-sm"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.94)",
            borderColor: "var(--land-border)",
            color: "var(--land-ink)",
          }}
        >
          <ScanFace className="h-3 w-3" style={{ color: "var(--land-signal)" }} />
          <span>Face Alignment</span>
        </div>

        <div
          className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium shadow-sm"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.94)",
            borderColor: "var(--land-border)",
            color: "var(--land-ink)",
          }}
        >
          <Crop className="h-3 w-3" style={{ color: "var(--land-accent)" }} />
          <span>Passport-Ready Crop</span>
        </div>
      </div>

      {/* Interactive Backdrop Switcher + Status */}
      <div className="mt-3.5 flex items-center justify-between gap-2 pt-0.5">
        <span
          className="inline-flex items-center gap-1.5 text-xs font-medium"
          style={{ color: "var(--land-success)" }}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>35 × 45 mm</span>
        </span>

        <div className="flex items-center gap-1.5" role="group" aria-label="Preview background color">
          {BG_SWATCHES.map((swatch) => {
            const active = selectedBg === swatch.color;
            return (
              <button
                key={swatch.id}
                type="button"
                title={swatch.label}
                aria-label={`Set preview background to ${swatch.label}`}
                aria-pressed={active}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedBg(swatch.color);
                }}
                className="h-5 w-5 rounded-full border cursor-pointer"
                style={{
                  backgroundColor: swatch.color,
                  borderColor: active ? "var(--land-accent)" : "var(--land-border-strong)",
                  transform: active ? "scale(1.15)" : "scale(1)",
                  transition: "transform 220ms var(--land-ease-spring), border-color 180ms ease",
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
