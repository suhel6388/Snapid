import React from "react";
import Link from "next/link";
import { Check, Download, ExternalLink, Monitor } from "lucide-react";
import WorkflowAnimation from "./WorkflowAnimation";

const TRUST_ITEMS = [
  { icon: Check, text: "100% Offline Processing" },
  { icon: Check, text: "Free & Open Source" },
  { icon: Monitor, text: "Windows, macOS & Linux" },
];

export default function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="pt-12 pb-16 md:pt-16 md:pb-24"
    >
      <div className="landing-container">
        <div className="mx-auto max-w-3xl text-center">
          <h1
            id="hero-heading"
            className="animate-snapid-enter min-w-0 break-words text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl"
            style={{ color: "var(--land-ink)", lineHeight: 1.08 }}
          >
            Your perfect passport photo.
            <span className="block mt-1" style={{ color: "var(--land-accent)" }}>
              Made in minutes.
            </span>
          </h1>

          <p
            className="animate-snapid-enter snapid-delay-1 mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:text-lg"
            style={{ color: "var(--land-ink-muted)" }}
          >
            Create professional passport and ID photos right from your desktop.
            Remove backgrounds, align portraits, and export print-ready photos —
            all privately on your device.
          </p>

          {/* Actions */}
          <div className="animate-snapid-enter snapid-delay-2 mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#downloads"
              className="inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white hover:-translate-y-0.5 active:scale-[0.98]"
              style={{
                backgroundColor: "var(--land-accent)",
                boxShadow: "var(--land-shadow-md)",
                transition:
                  "transform 240ms var(--land-ease-spring), box-shadow 240ms var(--land-ease-spring)",
              }}
            >
              <Download className="h-4 w-4" />
              <span>Download for Free</span>
            </a>

            <a
              href="https://github.com/suhel6388/Snapid"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-xl border px-5 text-sm font-semibold hover:-translate-y-0.5 active:scale-[0.98]"
              style={{
                backgroundColor: "var(--land-surface)",
                borderColor: "var(--land-border-strong)",
                color: "var(--land-ink)",
                boxShadow: "var(--land-shadow-sm)",
                transition:
                  "transform 240ms var(--land-ease-spring), border-color 240ms var(--land-ease-spring), box-shadow 240ms var(--land-ease-spring)",
              }}
            >
              <span>Explore on GitHub</span>
              <ExternalLink className="h-4 w-4" />
            </a>

            {process.env.NEXT_PUBLIC_LANDING_ONLY !== "1" && (
              <Link
                href="/studio"
                className="inline-flex h-11 items-center rounded-xl px-4 text-sm font-medium underline-offset-4 hover:underline"
                style={{ color: "var(--land-ink-muted)" }}
              >
                Open Web Studio
              </Link>
            )}
          </div>

          {/* Trust Indicators */}
          <ul className="animate-snapid-enter snapid-delay-3 mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {TRUST_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.text}
                  className="inline-flex items-center gap-1.5 text-xs font-medium sm:text-sm"
                  style={{ color: "var(--land-ink-muted)" }}
                >
                  <Icon
                    className="h-4 w-4 shrink-0"
                    style={{ color: "var(--land-success)" }}
                  />
                  <span>{item.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Connected 3-Step Animated Workflow */}
        <div className="animate-snapid-enter snapid-delay-4">
          <WorkflowAnimation />
        </div>
      </div>
    </section>
  );
}
