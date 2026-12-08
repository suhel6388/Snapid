import React from "react";
import Image from "next/image";
import { Download, Printer } from "lucide-react";

const EXPORT_FORMATS = ["PNG", "JPEG", "PDF"];
const SHEET_CELLS = [0, 1, 2, 3, 4, 5];

export default function ExportCard() {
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
          3. Download &amp; print
        </span>
        <span
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
          style={{
            backgroundColor: "var(--land-success-soft)",
            color: "var(--land-success)",
          }}
        >
          <Printer className="h-3.5 w-3.5" />
          <span>300 DPI</span>
        </span>
      </div>

      {/* Final Passport Photo + Mini 4x6 Print Sheet Preview */}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-2.5 items-stretch">
        {/* Single Passport Photo */}
        <div
          className="relative aspect-[7/9] overflow-hidden rounded-xl border"
          style={{
            backgroundColor: "#ffffff",
            borderColor: "var(--land-border)",
          }}
        >
          <Image
            src="/images/snapid-portrait.webp"
            alt="Final passport-size photo on white background"
            fill
            sizes="140px"
            priority
            className="object-cover"
          />
        </div>

        {/* Printable 4x6 Sheet Preview */}
        <div
          className="flex flex-col justify-between rounded-xl border p-2"
          style={{
            backgroundColor: "var(--land-surface-muted)",
            borderColor: "var(--land-border)",
          }}
        >
          <div className="grid grid-cols-2 gap-1.5 flex-1">
            {SHEET_CELLS.map((cell) => (
              <div
                key={cell}
                className="relative aspect-[7/9] overflow-hidden rounded-sm border bg-white"
                style={{ borderColor: "var(--land-border)" }}
              >
                <Image
                  src="/images/snapid-portrait.webp"
                  alt=""
                  fill
                  sizes="60px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
          <span
            className="mt-1.5 text-center text-[11px] font-medium"
            style={{ color: "var(--land-ink-muted)" }}
          >
            4×6 Print Sheet
          </span>
        </div>
      </div>

      {/* Formats + Download CTA */}
      <div className="mt-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {EXPORT_FORMATS.map((fmt) => (
            <span
              key={fmt}
              className="rounded-md border px-2 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--land-surface-muted)",
                borderColor: "var(--land-border)",
                color: "var(--land-ink)",
                fontFamily: "var(--land-font-mono)",
              }}
            >
              {fmt}
            </span>
          ))}
        </div>

        <a
          href="#downloads"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-white transition-transform active:scale-[0.98]"
          style={{ backgroundColor: "var(--land-accent)" }}
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download</span>
        </a>
      </div>
    </div>
  );
}
