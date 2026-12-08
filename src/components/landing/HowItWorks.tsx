import React from "react";
import Image from "next/image";
import MotionReveal from "./MotionReveal";

const STEPS = [
  {
    number: "01",
    title: "Upload",
    description: "Choose an image from your computer.",
    preview: "upload" as const,
  },
  {
    number: "02",
    title: "Customize",
    description:
      "Remove the background, adjust alignment and choose your required passport template.",
    preview: "customize" as const,
  },
  {
    number: "03",
    title: "Export",
    description:
      "Generate your professional passport photo or print-ready sheet.",
    preview: "export" as const,
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-heading"
      className="border-t py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-bg)",
        borderColor: "var(--land-border)",
      }}
    >
      <div className="landing-container">
        <MotionReveal>
          <div className="max-w-2xl">
            <h2
              id="how-heading"
              className="min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: "var(--land-ink)" }}
            >
              From raw portrait to print-ready sheet in three steps.
            </h2>
            <p
              className="mt-3 text-base leading-relaxed"
              style={{ color: "var(--land-ink-muted)" }}
            >
              Every step runs locally in the desktop studio with full manual
              control when you need it.
            </p>
          </div>
        </MotionReveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-[repeat(3,minmax(0,1fr))]">
          {STEPS.map((step, idx) => (
            <MotionReveal key={step.number} delayMs={idx * 90}>
              <article
                className="snapid-card-hover flex h-full flex-col rounded-2xl border p-5"
                style={{
                  backgroundColor: "var(--land-surface)",
                  borderColor: "var(--land-border)",
                  boxShadow: "var(--land-shadow-sm)",
                }}
              >
              {/* Visual Preview */}
              <div
                className="relative mb-5 aspect-[16/10] w-full overflow-hidden rounded-xl border"
                style={{
                  backgroundColor: "var(--land-surface-muted)",
                  borderColor: "var(--land-border)",
                }}
              >
                {step.preview === "upload" && (
                  <div className="flex h-full items-center justify-center gap-4 px-5">
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-black/10">
                      <Image
                        src="/images/snapid-original-photo.webp"
                        alt="Sample raw portrait photo"
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <div
                        className="text-xs font-semibold truncate"
                        style={{ color: "var(--land-ink)" }}
                      >
                        JPG, PNG, WebP, BMP
                      </div>
                      <div
                        className="text-xs"
                        style={{
                          fontFamily: "var(--land-font-mono)",
                          color: "var(--land-ink-muted)",
                        }}
                      >
                        Drag &amp; drop or Open
                      </div>
                    </div>
                  </div>
                )}

                {step.preview === "customize" && (
                  <div className="flex h-full items-center justify-center gap-4 bg-white px-5">
                    <div
                      className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border"
                      style={{ borderColor: "var(--land-accent)" }}
                    >
                      <Image
                        src="/images/snapid-portrait.webp"
                        alt="Aligned passport portrait preview"
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-[42%] border-t border-dashed"
                        style={{ borderColor: "var(--land-accent)" }}
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div
                        className="text-xs font-semibold"
                        style={{ color: "var(--land-ink)" }}
                      >
                        India 35 × 45 mm
                      </div>
                      <div
                        className="text-xs"
                        style={{ color: "var(--land-ink-muted)" }}
                      >
                        Eye line &amp; crown aligned
                      </div>
                    </div>
                  </div>
                )}

                {step.preview === "export" && (
                  <div className="flex h-full items-center justify-center gap-4 px-5">
                    <div className="grid grid-cols-3 gap-1 rounded-lg border bg-white p-1.5" style={{ borderColor: "var(--land-border)" }}>
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="relative h-9 w-7 overflow-hidden rounded-[2px] border border-zinc-200">
                          <Image
                            src="/images/snapid-portrait.webp"
                            alt=""
                            fill
                            sizes="28px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div
                        className="text-xs font-semibold"
                        style={{ color: "var(--land-ink)" }}
                      >
                        4×6 &amp; A4 Sheets
                      </div>
                      <div
                        className="text-xs"
                        style={{
                          fontFamily: "var(--land-font-mono)",
                          color: "var(--land-ink-muted)",
                        }}
                      >
                        PNG / JPEG / PDF
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Step Label & Description */}
              <div className="flex items-baseline gap-2.5">
                <span
                  className="text-sm font-semibold tabular-nums"
                  style={{
                    fontFamily: "var(--land-font-mono)",
                    color: "var(--land-signal)",
                  }}
                >
                  {step.number}
                </span>
                <h3
                  className="text-lg font-semibold"
                  style={{ color: "var(--land-ink)" }}
                >
                  {step.title}
                </h3>
              </div>
              <p
                className="mt-2 text-sm leading-relaxed"
                style={{ color: "var(--land-ink-muted)" }}
              >
                {step.description}
              </p>
              </article>
            </MotionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
