"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import MotionReveal from "./MotionReveal";

const FAQS = [
  {
    q: "Is Snapid free?",
    a: "Yes. Snapid is 100% free for personal, non-commercial passport and ID photo preparation with no watermarks or usage limits. Commercial licensing is available exclusively from the creator.",
  },
  {
    q: "Does Snapid work without an internet connection?",
    a: "Yes. The default BRIA RMBG-1.4 quantized AI model (44 MB) is bundled inside the desktop app, so background removal, editing, and 300 DPI exports work completely offline.",
  },
  {
    q: "Are my photos uploaded to a server?",
    a: "Never. All image processing runs locally on your computer using ONNX Runtime Web (WebGPU or WASM CPU) and HTML5 Canvas, with zero cloud uploads or external servers.",
  },
  {
    q: "Which passport photo sizes are supported?",
    a: "Snapid includes presets for India, US, UK, Schengen, Canada, Australia, China, Japan, UAE, and custom dimensions in mm, inches, or pixels at 300 or 600 DPI.",
  },
  {
    q: "Can I create Indian passport-size photos?",
    a: "Yes. Dedicated templates are built in for India Passport & Visa (35×45 mm), India OCI / 2×2 (51×51 mm), and PAN Card (25×35 mm), complete with crown, eye-line, and chin biometric guides.",
  },
  {
    q: "Can I print multiple photos on one sheet?",
    a: "Yes. The built-in print sheet generator arranges copies onto 4×6 in, A4, 5×7 in, and US Letter layouts at 300 DPI with configurable margins, spacing, and cut marks.",
  },
  {
    q: "Which operating systems are supported?",
    a: "Snapid provides native desktop packages for Windows (.exe and .msi), macOS (universal .dmg for Apple Silicon and Intel), and Linux (.AppImage and .deb).",
  },
  {
    q: "What is Snapid's license and can I contribute?",
    a: "Snapid is source-available on GitHub at github.com/suhel6388/Snapid under a custom proprietary license: you can inspect the code, report issues, and submit pull requests, while only the creator may distribute or earn revenue from Snapid. Copying, mirroring, redistributing, or monetizing the product without written permission is strictly prohibited.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-12 sm:py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-bg)",
      }}
    >
      <div className="landing-container max-w-[960px]">
        <MotionReveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2
              id="faq-heading"
              className="min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
              style={{
                fontFamily: "var(--land-font-display)",
                color: "var(--land-ink)",
              }}
            >
              Frequently asked questions
            </h2>
            <p
              className="mt-3 text-base leading-relaxed sm:text-lg"
              style={{ color: "var(--land-ink-muted)" }}
            >
              Everything you need to know about offline processing, templates,
              and printing.
            </p>
          </div>
        </MotionReveal>

        <div className="mx-auto mt-10 max-w-3xl space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const btnId = `faq-btn-${idx}`;
            return (
              <MotionReveal key={item.q} delayMs={idx * 45}>
                <div
                  className="overflow-hidden rounded-lg border"
                  style={{
                    backgroundColor: "var(--land-surface-mid)",
                    borderColor: isOpen
                      ? "var(--land-primary)"
                      : "var(--land-btn-secondary-border)",
                    transition:
                      "border-color 240ms var(--land-ease-spring)",
                  }}
                >
                  <h3>
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-semibold hover:bg-[var(--land-btn-secondary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--land-primary)] sm:px-5 sm:py-4 sm:text-base"
                      style={{
                        color: "var(--land-ink)",
                        transition: "background-color 150ms ease-out",
                      }}
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className="h-4 w-4 shrink-0"
                        style={{
                          color: "var(--land-primary)",
                          transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                          transition:
                            "transform 280ms var(--land-ease-spring)",
                        }}
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      className="animate-snapid-enter border-t px-4 py-3.5 text-sm leading-relaxed sm:px-5 sm:py-4"
                      style={{
                        borderColor: "var(--land-border-strong)",
                        color: "var(--land-ink-muted)",
                      }}
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              </MotionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
