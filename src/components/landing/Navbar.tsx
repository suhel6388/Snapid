"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Code2, Download, Menu, X } from "lucide-react";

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
          ? "rgba(11, 14, 19, 0.96)"
          : "rgba(11, 14, 19, 0.88)",
        borderColor: scrolled ? "var(--land-border-strong)" : "var(--land-border)",
        boxShadow: scrolled ? "var(--land-shadow-sm)" : "none",
        transition:
          "background-color 280ms var(--land-ease-spring), border-color 280ms var(--land-ease-spring), box-shadow 280ms var(--land-ease-spring)",
      }}
    >
      <div className="landing-container flex h-16 items-center justify-between gap-6">
        {/* Left: Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <Image
            src="/brand-mark.png"
            alt="Snapid logo"
            width={32}
            height={32}
            priority
            className="h-8 w-8 rounded-md object-cover border"
            style={{ borderColor: "var(--land-border-strong)" }}
          />
          <span
            className="text-xl font-semibold tracking-tight"
            style={{
              fontFamily: "var(--land-font-display)",
              color: "var(--land-ink)",
            }}
          >
            Snapid
          </span>
          <span
            className="hidden sm:inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium"
            style={{
              fontFamily: "var(--land-font-mono)",
              backgroundColor: "var(--land-surface-mid)",
              borderColor: "var(--land-border-strong)",
              color: "var(--land-ink-muted)",
            }}
          >
            Open Source
          </span>
        </Link>

        {/* Center: Desktop Nav Links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-semibold transition-colors hover:text-[var(--land-ink)]"
              style={{ color: "var(--land-ink-muted)" }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <a
            href="https://github.com/suhel6388/Snapid"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-md border px-3.5 text-sm font-semibold transition-colors hover:bg-[var(--land-surface-highest)]"
            style={{
              backgroundColor: "var(--land-surface-high)",
              borderColor: "var(--land-border-strong)",
              color: "var(--land-ink)",
            }}
          >
            <Code2 className="h-4 w-4" />
            <span>GitHub</span>
          </a>

          <a
            href="#downloads"
            className="inline-flex h-9 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-opacity hover:opacity-90 active:scale-[0.98]"
            style={{
              backgroundColor: "var(--land-accent)",
              color: "var(--land-on-accent)",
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
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border md:hidden"
          style={{
            backgroundColor: "var(--land-surface-high)",
            borderColor: "var(--land-border-strong)",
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
            borderColor: "var(--land-border-strong)",
          }}
        >
          <nav aria-label="Mobile" className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1 text-sm font-semibold"
                style={{ color: "var(--land-ink)" }}
              >
                {item.label}
              </a>
            ))}
            <div
              className="mt-2 flex flex-col gap-2 pt-3 border-t"
              style={{ borderColor: "var(--land-border-strong)" }}
            >
              <a
                href="https://github.com/suhel6388/Snapid"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border text-sm font-semibold"
                style={{
                  backgroundColor: "var(--land-surface-high)",
                  borderColor: "var(--land-border-strong)",
                  color: "var(--land-ink)",
                }}
              >
                GitHub Repository
              </a>
              <a
                href="#downloads"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md text-sm font-semibold"
                style={{
                  backgroundColor: "var(--land-accent)",
                  color: "var(--land-on-accent)",
                }}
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
