import React from "react";
import { APP_VERSION } from "@/lib/version";
import LandingImage from "./LandingImage";

const FOOTER_LINKS = [
  { href: "#features", label: "Features", external: false },
  { href: "#how-it-works", label: "How It Works", external: false },
  { href: "#downloads", label: "Downloads", external: false },
  { href: "#privacy", label: "Privacy", external: false },
  { href: "https://github.com/suhel6388/Snapid", label: "GitHub", external: true },
  { href: "https://github.com/suhel6388/Snapid/blob/main/LICENSE", label: "License", external: true },
  { href: "https://github.com/suhel6388/Snapid/issues", label: "Issues", external: true },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="border-t py-8 sm:py-10"
      style={{
        backgroundColor: "var(--land-surface)",
        borderColor: "var(--land-border-strong)",
      }}
    >
      <div className="landing-container flex flex-col gap-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1 max-w-md">
            <div className="flex items-center gap-2">
              <LandingImage
                asset="brand-mark"
                alt="Snapid logo"
                width={26}
                height={26}
                sizes="26px"
                className="h-6 w-6 object-contain"
              />
              <span
                className="text-lg font-semibold"
                style={{
                  fontFamily: "var(--land-font-display)",
                  color: "var(--land-ink)",
                }}
              >
                Snapid
              </span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: "var(--land-ink-muted)" }}>
              A source-available desktop application for creating professional
              passport and ID photos. Private, simple and completely offline.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:gap-6">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className="py-1 text-sm font-semibold transition-colors hover:text-[var(--land-ink)]"
                style={{ color: "var(--land-ink-muted)" }}
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div
          className="pt-5 border-t flex flex-col items-center justify-between gap-2 sm:flex-row text-xs"
          style={{
            borderColor: "var(--land-border-strong)",
            color: "var(--land-ink-muted)",
          }}
        >
          <span>Made with care for a more private world.</span>
          <div
            className="flex items-center gap-3 tabular-nums"
            style={{ fontFamily: "var(--land-font-mono)" }}
          >
            <span>v{APP_VERSION}</span>
            <span>© {currentYear} Snapid</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
