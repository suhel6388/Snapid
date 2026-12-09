import React from "react";
import {
  CloudOff,
  Code2,
  Cpu,
  DatabaseZap,
  ExternalLink,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import MotionReveal from "./MotionReveal";

const TRUST_POINTS = [
  {
    icon: CloudOff,
    title: "No Cloud Uploads",
    detail: "Your portraits stay on your local disk from import to export.",
    accent: "primary" as const,
  },
  {
    icon: Cpu,
    title: "No External Processing Servers",
    detail: "AI background removal runs locally via ONNX Runtime Web.",
    accent: "primary" as const,
  },
  {
    icon: DatabaseZap,
    title: "No Database Required",
    detail: "Zero accounts, zero tracking, and zero stored photo history.",
    accent: "signal" as const,
  },
  {
    icon: Terminal,
    title: "Open-Source Code",
    detail: "Inspect every line of the Next.js, Tauri, and Rust codebase.",
    accent: "primary" as const,
  },
];

export default function PrivacySection() {
  return (
    <section
      id="privacy"
      aria-labelledby="privacy-heading"
      className="border-b py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-surface)",
        borderColor: "var(--land-border-strong)",
      }}
    >
      <div className="landing-container">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Copy Card */}
          <div className="lg:col-span-5">
            <MotionReveal>
              <div
                className="relative overflow-hidden rounded-xl border p-7 flex flex-col justify-between gap-6"
                style={{
                  backgroundColor: "var(--land-bg)",
                  borderColor: "var(--land-border-strong)",
                  boxShadow: "var(--land-shadow-md)",
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(53, 149, 234, 0.22), transparent 70%)",
                  }}
                />

                <div className="relative z-10 flex flex-col gap-4">
                  <div
                    className="inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium"
                    style={{
                      fontFamily: "var(--land-font-mono)",
                      backgroundColor: "var(--land-surface-mid)",
                      borderColor: "var(--land-border-strong)",
                      color: "var(--land-primary)",
                    }}
                  >
                    <ShieldCheck className="h-4 w-4" style={{ color: "var(--land-success)" }} />
                    <span>Offline-first architecture</span>
                  </div>

                  <h2
                    id="privacy-heading"
                    className="min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
                    style={{
                      fontFamily: "var(--land-font-display)",
                      color: "var(--land-ink)",
                    }}
                  >
                    Your photos stay yours. Always.
                  </h2>

                  <p
                    className="text-base leading-relaxed"
                    style={{ color: "var(--land-ink-muted)" }}
                  >
                    Your personal photographs never leave your computer. Snapid
                    processes your images locally, without cloud uploads or
                    external processing servers.
                  </p>
                </div>

                <div className="relative z-10 pt-2">
                  <a
                    href="https://github.com/suhel6388/Snapid"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-md border px-5 text-sm font-semibold hover:-translate-y-0.5 hover:bg-[var(--land-surface-highest)] active:scale-[0.98]"
                    style={{
                      backgroundColor: "var(--land-surface-high)",
                      borderColor: "var(--land-border-strong)",
                      color: "var(--land-ink)",
                      transition:
                        "transform 240ms var(--land-ease-spring), background-color 200ms ease-out",
                    }}
                  >
                    <Code2 className="h-4 w-4" />
                    <span>Explore Our Source Code</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </MotionReveal>
          </div>

          {/* Right 4 Trust Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2 items-stretch">
            {TRUST_POINTS.map((point, idx) => {
              const Icon = point.icon;
              const accentColor =
                point.accent === "signal"
                  ? "var(--land-signal)"
                  : "var(--land-primary)";

              return (
                <MotionReveal key={point.title} delayMs={idx * 75}>
                  <article
                    className="snapid-card-hover h-full rounded-lg border p-6 flex flex-col gap-3"
                    style={{
                      backgroundColor: "var(--land-surface-mid)",
                      borderColor: "var(--land-border-strong)",
                    }}
                  >
                    <Icon className="h-6 w-6 shrink-0" style={{ color: accentColor }} />
                    <h3
                      className="text-base font-semibold"
                      style={{ color: "var(--land-ink)" }}
                    >
                      {point.title}
                    </h3>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: "var(--land-ink-muted)" }}
                    >
                      {point.detail}
                    </p>
                  </article>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
