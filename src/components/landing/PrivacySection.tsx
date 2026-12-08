import React from "react";
import {
  CloudOff,
  Code2,
  DatabaseZap,
  ExternalLink,
  ServerOff,
  ShieldCheck,
} from "lucide-react";
import MotionReveal from "./MotionReveal";

const TRUST_POINTS = [
  {
    icon: CloudOff,
    title: "No Cloud Uploads",
    detail: "Your portraits stay on your local disk from import to export.",
  },
  {
    icon: ServerOff,
    title: "No External Processing Servers",
    detail: "AI background removal runs locally via ONNX Runtime Web.",
  },
  {
    icon: DatabaseZap,
    title: "No Database Required",
    detail: "Zero accounts, zero tracking, and zero stored photo history.",
  },
  {
    icon: Code2,
    title: "Open-Source Code",
    detail: "Inspect every line of the Next.js, Tauri, and Rust codebase.",
  },
];

export default function PrivacySection() {
  return (
    <section
      id="privacy"
      aria-labelledby="privacy-heading"
      className="py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-dark-bg)",
        color: "var(--land-dark-ink)",
      }}
    >
      <div className="landing-container">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          {/* Left Copy & CTA */}
          <MotionReveal>
            <div>
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium"
                style={{
                  backgroundColor: "var(--land-dark-surface)",
                  borderColor: "var(--land-dark-border)",
                  color: "var(--land-dark-muted)",
                }}
              >
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Offline-first architecture</span>
              </div>

              <h2
                id="privacy-heading"
                className="mt-5 min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ color: "var(--land-dark-ink)" }}
              >
                Your photos stay yours. Always.
              </h2>

              <p
                className="mt-4 max-w-xl text-base leading-relaxed"
                style={{ color: "var(--land-dark-muted)" }}
              >
                Your personal photographs never leave your computer. Snapid
                processes your images locally, without cloud uploads or external
                processing servers.
              </p>

              <div className="mt-7">
                <a
                  href="https://github.com/suhel6388/Snapid"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white hover:-translate-y-0.5 active:scale-[0.98]"
                  style={{
                    backgroundColor: "var(--land-accent)",
                    transition:
                      "transform 240ms var(--land-ease-spring), box-shadow 240ms var(--land-ease-spring)",
                  }}
                >
                  <span>Explore Our Source Code</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </MotionReveal>

          {/* Right 4 Trust Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {TRUST_POINTS.map((point, idx) => {
              const Icon = point.icon;
              return (
                <MotionReveal key={point.title} delayMs={idx * 75}>
                  <div
                    className="snapid-card-hover h-full rounded-2xl border p-5"
                    style={{
                      backgroundColor: "var(--land-dark-surface)",
                      borderColor: "var(--land-dark-border)",
                    }}
                  >
                    <div
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border"
                      style={{
                        backgroundColor: "var(--land-dark-bg)",
                        borderColor: "var(--land-dark-border)",
                        color: "#60a5fa",
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3
                      className="mt-3.5 text-sm font-semibold"
                      style={{ color: "var(--land-dark-ink)" }}
                    >
                      {point.title}
                    </h3>
                    <p
                      className="mt-1.5 text-sm leading-relaxed"
                      style={{ color: "var(--land-dark-muted)" }}
                    >
                      {point.detail}
                    </p>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
