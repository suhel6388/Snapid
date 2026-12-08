import React from "react";
import {
  FileOutput,
  Globe,
  Printer,
  ScanFace,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import MotionReveal from "./MotionReveal";

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI Background Removal",
    description:
      "Remove unwanted backgrounds automatically using bundled local ONNX models, with manual erase and restore brushes.",
  },
  {
    icon: Globe,
    title: "Global Passport Templates",
    description:
      "Preconfigured sizes for India Passport (35×45 mm), OCI (51×51 mm), PAN (25×35 mm), US, UK, Schengen, Canada, Australia, Japan, and UAE.",
  },
  {
    icon: ScanFace,
    title: "Smart Face Alignment",
    description:
      "Biometric positioning guides for crown top, eye line, and chin zone keep proportions compliant before export.",
  },
  {
    icon: SlidersHorizontal,
    title: "Professional Photo Editor",
    description:
      "Crop, zoom, rotate, straighten, flip horizontally, and refine skin smoothness, sharpness, brightness, and contrast.",
  },
  {
    icon: Printer,
    title: "Print-Ready Layouts",
    description:
      "Generate 300 DPI printable sheets in 4×6, A4, 5×7, and US Letter sizes with configurable margins, gaps, and cut marks.",
  },
  {
    icon: FileOutput,
    title: "Multiple Export Formats",
    description:
      "Save individual photos or full print sheets as high-quality PNG, JPEG, or exact-scale PDF straight to your disk.",
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="border-t py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-surface)",
        borderColor: "var(--land-border)",
      }}
    >
      <div className="landing-container">
        <MotionReveal>
          <div className="max-w-2xl">
            <h2
              id="features-heading"
              className="min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: "var(--land-ink)" }}
            >
              Everything you need for the perfect ID photo.
            </h2>
            <p
              className="mt-3 text-base leading-relaxed"
              style={{ color: "var(--land-ink-muted)" }}
            >
              Built for home printing and photo studios alike, without subscriptions
              or cloud dependencies.
            </p>
          </div>
        </MotionReveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <MotionReveal key={item.title} delayMs={idx * 65}>
                <article
                  className="snapid-card-hover group h-full rounded-2xl border p-6"
                  style={{
                    backgroundColor: "var(--land-bg)",
                    borderColor: "var(--land-border)",
                    boxShadow: "var(--land-shadow-sm)",
                  }}
                >
                  <div
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: "var(--land-surface)",
                      borderColor: "var(--land-border)",
                      color: "var(--land-accent)",
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3
                    className="mt-4 text-base font-semibold"
                    style={{ color: "var(--land-ink)" }}
                  >
                    {item.title}
                  </h3>
                  <p
                    className="mt-2 text-sm leading-relaxed"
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
