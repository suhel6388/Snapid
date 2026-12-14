import React from "react";
import Link from "next/link";
import {
  Download,
  ExternalLink,
  LockOpen,
  Monitor,
  ShieldCheck,
  Shield,
} from "lucide-react";
import HeroBackdrop3D from "./HeroBackdrop3D";
import WorkflowAnimation from "./WorkflowAnimation";
import { TextShimmerWave } from "@/components/shadcn-space/animated-text/animated-text-05";

const TRUST_ITEMS = [
  { icon: ShieldCheck, text: "100% Offline Processing" },
  { icon: LockOpen, text: "Free & Open Source" },
  { icon: Monitor, text: "Windows, macOS & Linux" },
];

export default function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b py-16 md:py-20"
      style={{
        backgroundColor: "var(--land-bg)",
        borderColor: "var(--land-border-strong)",
      }}
    >
      {/* 3D Architectural Studio Backdrop behind hero text */}
      <HeroBackdrop3D />

      <div className="landing-container relative z-10 flex flex-col items-center text-center gap-8">
        <div className="flex flex-col items-center gap-4 max-w-3xl">
          <div
            className="animate-snapid-enter inline-flex items-center gap-2 rounded-full border px-3 py-1"
            style={{
              backgroundColor: "var(--land-surface-mid)",
              borderColor: "var(--land-border-strong)",
            }}
          >
            <Shield className="h-4 w-4" style={{ color: "var(--land-primary)" }} />
            <span
              className="text-xs font-medium"
              style={{
                fontFamily: "var(--land-font-mono)",
                color: "var(--land-ink-muted)",
              }}
            >
              100% Offline Desktop Studio
            </span>
          </div>

          <h1
            id="hero-heading"
            className="animate-snapid-enter snapid-delay-1 min-w-0 break-words text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl"
            style={{
              fontFamily: "var(--land-font-display)",
              color: "var(--land-ink)",
              lineHeight: 1.08,
            }}
          >
            <TextShimmerWave
              as="span"
              baseColor="#CBD5E1"
              gradientColor="#FFFFFF"
              lightBaseColor="#334155"
              lightGradientColor="#0F172A"
              duration={1.4}
              spread={1.2}
              zDistance={6}
              scaleDistance={1.06}
              rotateYDistance={12}
            >
              Your passport photo
            </TextShimmerWave>
            <TextShimmerWave
              as="span"
              className="snapid-neon-text block mt-1.5"
              baseColor="#ffffffff"
              gradientColor="#dbf22dff"
              lightBaseColor="#0284C7"
              lightGradientColor="#2563EB"
              duration={1.4}
              spread={1.2}
              zDistance={8}
              scaleDistance={1.08}
              rotateYDistance={14}
            >
              Made in minutes.
            </TextShimmerWave>
          </h1>

          <p
            className="animate-snapid-enter snapid-delay-2 mx-auto max-w-2xl text-base leading-relaxed sm:text-lg"
            style={{ color: "var(--land-ink-muted)" }}
          >
            Create professional passport and ID photos right from your desktop.
            Remove backgrounds, align portraits, and export print-ready photos —
            all privately on your device.
          </p>
        </div>

        {/* Actions */}
        <div className="animate-snapid-enter snapid-delay-2 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#downloads"
            className="snapid-btn-primary inline-flex h-12 items-center gap-2 rounded-md px-6 text-sm font-semibold"
          >
            <Download className="h-4 w-4" />
            <span>Download for Free</span>
          </a>

          <a
            href="https://github.com/suhel6388/Snapid"
            target="_blank"
            rel="noopener noreferrer"
            className="snapid-btn-secondary inline-flex h-12 items-center gap-2 rounded-md border px-6 text-sm font-semibold"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Explore on GitHub</span>
          </a>

          {process.env.NEXT_PUBLIC_LANDING_ONLY !== "1" && (
            <Link
              href="/studio"
              className="inline-flex h-12 items-center rounded-md px-4 text-sm font-medium underline-offset-4 hover:underline"
              style={{ color: "var(--land-ink-muted)" }}
            >
              Open Web Studio
            </Link>
          )}
        </div>

        {/* Trust Indicators */}
        <ul className="animate-snapid-enter snapid-delay-3 flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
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
                  style={{ color: "var(--land-primary)" }}
                />
                <span>{item.text}</span>
              </li>
            );
          })}
        </ul>

        {/* Connected 3-Step Animated Triptych */}
        <div className="animate-snapid-enter snapid-delay-4 w-full">
          <WorkflowAnimation />
        </div>
      </div>
    </section>
  );
}
