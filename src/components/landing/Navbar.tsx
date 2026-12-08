"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Download, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#privacy", label: "Privacy" },
  { href: "#downloads", label: "Downloads" },
  { href: "#faq", label: "FAQ" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 border-b backdrop-blur-md"
      style={{
        backgroundColor: scrolled
          ? "rgba(250, 250, 248, 0.96)"
          : "rgba(250, 250, 248, 0.86)",
        borderColor: scrolled ? "var(--land-border-strong)" : "var(--land-border)",
        boxShadow: scrolled ? "var(--land-shadow-sm)" : "none",
        transition:
          "background-color 280ms var(--land-ease-spring), border-color 280ms var(--land-ease-spring), box-shadow 280ms var(--land-ease-spring)",
      }}
    >
      <div className="landing-container flex h-16 items-center justify-between gap-4">
        {/* Left: Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <Image
            src="/brand-mark.png"
            alt="Snapid logo"
            width={34}
            height={34}
            priority
            className="h-8 w-8 rounded-lg object-cover"
          />
          <span
            className="text-base font-semibold tracking-tight"
            style={{ color: "var(--land-ink)" }}
          >
            Snapid
          </span>
          <span
            className="hidden sm:inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: "var(--land-surface)",
              borderColor: "var(--land-border)",
              color: "var(--land-ink-muted)",
            }}
          >
            Open Source
          </span>
        </Link>

        {/* Center: Desktop Nav Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium transition-colors hover:opacity-80"
              style={{ color: "var(--land-ink-muted)" }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <a
            href="https://github.com/suhel6388/Snapid"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors"
            style={{
              backgroundColor: "var(--land-surface)",
              borderColor: "var(--land-border)",
              color: "var(--land-ink)",
            }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 fill-current"
            >
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            <span>GitHub</span>
          </a>

          <a
            href="#downloads"
            className="inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: "var(--land-accent)",
              boxShadow: "var(--land-shadow-sm)",
            }}
          >
            <Download className="h-4 w-4" />
            <span>Download Snapid</span>
          </a>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border md:hidden"
          style={{
            backgroundColor: "var(--land-surface)",
            borderColor: "var(--land-border)",
            color: "var(--land-ink)",
          }}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="animate-snapid-enter border-t px-5 py-4 md:hidden"
          style={{
            backgroundColor: "var(--land-surface)",
            borderColor: "var(--land-border)",
          }}
        >
          <nav aria-label="Mobile" className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1 text-sm font-medium"
                style={{ color: "var(--land-ink)" }}
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 pt-2 border-t" style={{ borderColor: "var(--land-border)" }}>
              <a
                href="https://github.com/suhel6388/Snapid"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border text-sm font-medium"
                style={{
                  borderColor: "var(--land-border)",
                  color: "var(--land-ink)",
                }}
              >
                GitHub Repository
              </a>
              <a
                href="#downloads"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium text-white"
                style={{ backgroundColor: "var(--land-accent)" }}
              >
                <Download className="h-4 w-4" />
                <span>Download Snapid</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
