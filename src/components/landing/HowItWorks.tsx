import React from "react";
import { Printer, Ruler, Upload } from "lucide-react";
import LandingImage, { type LandingImageAsset } from "./LandingImage";
import MotionReveal from "./MotionReveal";

const STEPS: {
  number: string;
  title: string;
  badge: string;
  description: string;
  footerText: string;
  icon: typeof Upload;
  accent: "primary" | "signal";
  asset: LandingImageAsset;
  imageAlt: string;
}[] = [
  {
    number: "01",
    title: "Upload",
    badge: "JPG, PNG, WebP, BMP",
    description:
      "Choose an image from your computer via drag & drop or file picker.",
    footerText: "Drag & drop or Open",
    icon: Upload,
    accent: "primary",
    asset: "raw",
    imageAlt: "Sample raw portrait photo",
  },
  {
    number: "02",
    title: "Customize",
    badge: "India 35 × 45 mm",
    description:
      "Remove the background, adjust alignment and choose your required passport template.",
    footerText: "Eye line & crown aligned",
    icon: Ruler,
    accent: "signal",
    asset: "passport",
    imageAlt: "Aligned passport portrait preview",
  },
  {
    number: "03",
    title: "Export",
    badge: "4×6 & A4 Sheets",
    description:
      "Generate your professional passport photo or print-ready sheet.",
    footerText: "PNG / JPEG / PDF",
    icon: Printer,
    accent: "primary",
    asset: "sheet",
    imageAlt: "4×6 printable passport photo sheet preview",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-heading"
      className="border-b py-12 sm:py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-bg)",
        borderColor: "var(--land-border-strong)",
      }}
    >
      <div className="landing-container flex flex-col gap-10">
        <MotionReveal>
          <div className="flex flex-col gap-3 max-w-2xl">
            <h2
              id="how-heading"
              className="min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
              style={{
                fontFamily: "var(--land-font-display)",
                color: "var(--land-ink)",
              }}
            >
              From raw portrait to print-ready sheet in three steps.
            </h2>
            <p
              className="text-base leading-relaxed sm:text-lg"
              style={{ color: "var(--land-ink-muted)" }}
            >
              Every step runs locally in the desktop studio with full manual
              control when you need it.
            </p>
          </div>
        </MotionReveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))] items-stretch">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const accentColor =
              step.accent === "signal" ? "var(--land-signal)" : "var(--land-primary)";

            return (
              <MotionReveal
                key={step.number}
                delayMs={idx * 90}
                className={
                  idx === 2
                    ? "md:col-span-2 md:mx-auto md:w-full md:max-w-[calc(50%-0.75rem)] lg:col-span-1 lg:max-w-none"
                    : undefined
                }
              >
                <article
                  className="snapid-card-hover h-full rounded-xl border p-5 sm:p-6 flex flex-col justify-between gap-6"
                  style={{
                    backgroundColor: "var(--land-surface-low)",
                    borderColor: "var(--land-border-strong)",
                  }}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-2xl font-semibold tabular-nums"
                        style={{
                          fontFamily: "var(--land-font-mono)",
                          color: "var(--land-primary)",
                        }}
                      >
                        {step.number}
                      </span>
                      <span
                        className="px-2.5 py-1 rounded-md text-xs font-medium tabular-nums"
                        style={{
                          fontFamily: "var(--land-font-mono)",
                          backgroundColor: "var(--land-surface-high)",
                          color:
                            step.accent === "signal"
                              ? "var(--land-signal)"
                              : "var(--land-ink-muted)",
                        }}
                      >
                        {step.badge}
                      </span>
                    </div>

                    <div
                      className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border"
                      style={{
                        backgroundColor: "var(--land-surface)",
                        borderColor: "var(--land-border-strong)",
                      }}
                    >
                      <LandingImage
                        asset={step.asset}
                        alt={step.imageAlt}
                        fill
                        sizes="(max-width: 768px) 320px, 340px"
                        className={step.number === "02" ? "object-contain bg-white" : "object-cover"}
                      />
                    </div>

                    <h3
                      className="text-xl font-semibold"
                      style={{ color: "var(--land-ink)" }}
                    >
                      {step.title}
                    </h3>

                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: "var(--land-ink-muted)" }}
                    >
                      {step.description}
                    </p>
                  </div>

                  <div
                    className="pt-4 border-t flex items-center gap-2"
                    style={{
                      borderColor: "var(--land-border-strong)",
                      color: "var(--land-ink-muted)",
                    }}
                  >
                    <Icon className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
                    <span
                      className="text-xs font-medium"
                      style={{ fontFamily: "var(--land-font-mono)" }}
                    >
                      {step.footerText}
                    </span>
                  </div>
                </article>
              </MotionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
