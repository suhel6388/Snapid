"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Is Snapid free?",
    a: "Yes. Snapid is 100% free and open-source software with no subscriptions, watermarks, or usage limits.",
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
    q: "Can I contribute to the project?",
    a: "Yes. Snapid is open source on GitHub at github.com/suhel6388/Snapid. You can report issues, suggest templates, or submit pull requests.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-t py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-surface)",
        borderColor: "var(--land-border)",
      }}
    >
      <div className="landing-container">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="faq-heading"
            className="min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ color: "var(--land-ink)" }}
          >
            Frequently asked questions
          </h2>
          <p
            className="mt-3 text-base leading-relaxed"
            style={{ color: "var(--land-ink-muted)" }}
          >
            Everything you need to know about offline processing, templates, and
            printing.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const btnId = `faq-btn-${idx}`;
            return (
              <div
                key={item.q}
                className="rounded-2xl border"
                style={{
                  backgroundColor: "var(--land-bg)",
                  borderColor: "var(--land-border)",
                }}
              >
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold sm:text-base cursor-pointer"
                    style={{ color: "var(--land-ink)" }}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className="h-4 w-4 shrink-0 transition-transform duration-200"
                      style={{
                        color: "var(--land-ink-muted)",
                        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                      }}
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className="border-t px-5 py-4 text-sm leading-relaxed"
                    style={{
                      borderColor: "var(--land-border)",
                      color: "var(--land-ink-muted)",
                    }}
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
