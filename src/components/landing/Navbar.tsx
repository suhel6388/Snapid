"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Menu, X } from "lucide-react";
import LandingButton from "@/components/reui/c-button-30";
import ThemeToggleButton from "@/components/reui/c-button-61";
import GithubDynamicIsland, { GitHubLogo } from "./GithubDynamicIsland";
import LandingImage from "./LandingImage";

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

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileOpen]);

  return (
    <header
      className="sticky top-0 z-50 border-b backdrop-blur-md"
      style={{
        backgroundColor: scrolled
          ? "var(--land-nav-bg-scrolled)"
          : "var(--land-nav-bg)",
        borderColor: scrolled ? "var(--land-border-strong)" : "var(--land-border)",
        boxShadow: scrolled ? "var(--land-shadow-sm)" : "none",
        transition:
          "background-color 280ms var(--land-ease-spring), border-color 280ms var(--land-ease-spring), box-shadow 280ms var(--land-ease-spring)",
      }}
    >
      <div className="landing-container flex h-16 items-center justify-between gap-6">
        {/* Left: Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <LandingImage
            asset="brand-mark"
            alt="Snapid logo"
            width={32}
            height={32}
            sizes="32px"
            priority
            className="h-8 w-8 object-contain"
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
       
        </Link>

        {/* Center: Desktop Nav Links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-semibold transition-colors hover:text-[var(--land-primary)]"
              style={{ color: "var(--land-ink-muted)" }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Actions (Desktop & Tablet) + Hamburger below lg */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggleButton className="text-[var(--land-ink-muted)] hover:text-[var(--land-ink)]" />

          <div className="hidden md:flex items-center gap-2.5">
            <GithubDynamicIsland />

            <LandingButton href="#downloads" variant="primary" size="default">
              <Download />
              <span>Download Snapid</span>
            </LandingButton>
          </div>

          <LandingButton
            variant="secondary"
            size="icon"
            className="lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </LandingButton>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div
          className="animate-snapid-enter border-t px-4 sm:px-6 py-4 lg:hidden"
          style={{
            backgroundColor: "var(--land-surface)",
            borderColor: "var(--land-border-strong)",
          }}
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-md px-2 text-sm font-semibold transition-colors hover:bg-[var(--land-btn-secondary-hover)]"
                style={{ color: "var(--land-ink)" }}
              >
                {item.label}
              </a>
            ))}
            <div
              className="mt-2 flex flex-col gap-2 pt-3 border-t md:hidden"
              style={{ borderColor: "var(--land-border-strong)" }}
            >
              <LandingButton
                href="https://github.com/suhel6388/Snapid"
                external
                variant="secondary"
                size="md"
              >
                <GitHubLogo />
                <span>GitHub Repository</span>
              </LandingButton>
              <LandingButton
                href="#downloads"
                variant="primary"
                size="md"
                onClick={() => setMobileOpen(false)}
              >
                <Download />
                <span>Download Snapid</span>
              </LandingButton>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
