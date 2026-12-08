import React from "react";
import Image from "next/image";
import { UploadCloud } from "lucide-react";

const WAVEFORM_BARS = [10, 18, 14, 22, 12, 20, 16, 24, 14, 18, 11];

export default function UploadCard() {
  return (
    <div
      className="relative flex flex-col rounded-2xl border p-4"
      style={{
        backgroundColor: "var(--land-surface)",
        borderColor: "var(--land-border)",
        boxShadow: "var(--land-shadow-md)",
      }}
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-2 pb-3">
        <span
          className="text-xs font-semibold"
          style={{ color: "var(--land-ink)" }}
        >
          1. Upload your photo
        </span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
          style={{
            backgroundColor: "var(--land-signal-soft)",
            color: "var(--land-signal)",
          }}
        >
          <UploadCloud className="h-3.5 w-3.5" />
          <span>Input</span>
        </span>
      </div>

      {/* Portrait Preview with subtle scanning line */}
      <div
        className="relative aspect-[5/6] w-full overflow-hidden rounded-xl"
        style={{ backgroundColor: "var(--land-surface-muted)" }}
      >
        <Image
          src="/images/snapid-original-photo.webp"
          alt="Original uploaded portrait with red studio background"
          fill
          sizes="(max-width: 768px) 260px, 240px"
          priority
          className="object-cover"
        />

        {/* Subtle scanning beam */}
        <div
          aria-hidden="true"
          className="animate-snapid-scan pointer-events-none absolute inset-x-0 top-0 h-0.5"
          style={{
            backgroundColor: "var(--land-signal)",
            boxShadow: "0 0 12px 2px rgba(234, 88, 12, 0.45)",
          }}
        />
      </div>

      {/* File & Waveform Strip */}
      <div className="mt-3 flex items-center justify-between gap-2 pt-1">
        <span
          className="truncate text-xs"
          style={{
            fontFamily: "var(--land-font-mono)",
            color: "var(--land-ink-muted)",
          }}
        >
          portrait_raw.jpg
        </span>

        <div
          aria-hidden="true"
          className="flex items-end gap-0.5 h-4 shrink-0"
        >
          {WAVEFORM_BARS.map((height, idx) => (
            <span
              key={idx}
              className="w-0.5 rounded-full"
              style={{
                height: `${Math.round((height / 24) * 14)}px`,
                backgroundColor: idx % 3 === 0 ? "var(--land-signal)" : "var(--land-border-strong)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
