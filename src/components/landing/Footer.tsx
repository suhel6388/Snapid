import React from "react";
import Image from "next/image";
import Link from "next/link";

const FOOTER_LINKS = [
  { href: "#features", label: "Features", external: false },
  { href: "#how-it-works", label: "How It Works", external: false },
  { href: "#downloads", label: "Downloads", external: false },
  { href: "#privacy", label: "Privacy", external: false },
  {
    href: "https://github.com/suhel6388/Snapid",
    label: "GitHub",
    external: true,
  },
  {
    href: "https://github.com/suhel6388/Snapid/issues",
    label: "Issues",
    external: true,
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="border-t py-12"
      style={{
        backgroundColor: "var(--land-bg)",
        borderColor: "var(--land-border)",
      }}
    >
      <div className="landing-container">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          {/* Brand & Description */}
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/brand-mark.png"
                alt="Snapid logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg object-cover"
              />
              <span
                className="text-base font-semibold"
                style={{ color: "var(--land-ink)" }}
              >
                Snapid
              </span>
            </Link>
            <p
              className="mt-3 text-sm leading-relaxed"
              style={{ color: "var(--land-ink-muted)" }}
            >
              An open-source desktop application for creating professional
              passport and ID photos. Private, simple and completely offline.
            </p>
          </div>

          {/* Navigation Links */}
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5"
          >
            {FOOTER_LINKS.map((link) =>
              link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium hover:underline underline-offset-4"
                  style={{ color: "var(--land-ink-muted)" }}
                >
                  {link.label}
                </a>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm font-medium hover:underline underline-offset-4"
                  style={{ color: "var(--land-ink-muted)" }}
                >
                  {link.label}
                </a>
              )
            )}
          </nav>
        </div>

        <div
          className="mt-10 flex flex-col items-start justify-between gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center"
          style={{
            borderColor: "var(--land-border)",
            color: "var(--land-ink-subtle)",
          }}
        >
          <span>Made with care for a more private world.</span>
          <span>© {year} Snapid</span>
        </div>
      </div>
    </footer>
  );
}
