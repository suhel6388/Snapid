import React from "react";
import Image from "next/image";
import { CheckCircle2, Crop, ScanFace, Sparkles } from "lucide-react";

export default function ProcessingCard() {
  return (
    <div
      className="relative flex flex-col rounded-3xl border p-5"
      style={{
        backgroundColor: "var(--land-surface)",
        borderColor: "var(--land-border-strong)",
        boxShadow: "var(--land-shadow-lg)",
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
          backgroundColor: "var(--land-surface)",
          borderColor: "var(--land-border)",
        }}
      >
        {/* Clean white-backdrop isolated portrait (always underneath) */}
        <Image
          src="/images/snapid-portrait.webp"
          alt="Isolated portrait on clean white passport background"
          fill
          sizes="(max-width: 768px) 300px, 280px"
          priority
          className="object-cover"
        />

        {/* Original red-backdrop layer cycling smoothly out to reveal white BG */}
        <div className="animate-snapid-bg-cycle absolute inset-0">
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
          {/* Center vertical axis */}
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
          {/* Crown guide */}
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
          {/* Eye line guide */}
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
          {/* Chin guide */}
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
          className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium shadow-sm"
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
          className="absolute top-1/2 right-2.5 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium shadow-sm"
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
          className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium shadow-sm"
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

      {/* Subtle Success Footer */}
      <div className="mt-3.5 flex items-center justify-between gap-2 pt-0.5">
        <span
          className="inline-flex items-center gap-1.5 text-xs font-medium"
          style={{ color: "var(--land-success)" }}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Biometric guides aligned</span>
        </span>
        <span
          className="text-xs tabular-nums"
          style={{
            fontFamily: "var(--land-font-mono)",
            color: "var(--land-ink-muted)",
          }}
        >
          35 × 45 mm
        </span>
      </div>
    </div>
  );
}
