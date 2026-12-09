import React from "react";
import { Download, ExternalLink, Info } from "lucide-react";
import MotionReveal from "./MotionReveal";

const WINDOWS_ARTIFACT_URL =
  "https://github.com/suhel6388/Snapid/actions/runs/47789573049/artifacts/16045553647";
const MACOS_ARTIFACT_URL =
  "https://github.com/suhel6388/Snapid/actions/runs/47789573049/artifacts/16046462823";
const LINUX_ARTIFACT_URL =
  "https://github.com/suhel6388/Snapid/actions/runs/47789573049/artifacts/16046556273";

function WindowsIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 fill-current">
      <path d="M3 5.5L10.5 4.4V11.3H3V5.5ZM11.5 4.25L21 2.8V11.3H11.5V4.25ZM3 12.3H10.5V19.3L3 18.2V12.3ZM11.5 12.3H21V20.8L11.5 19.45V12.3Z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 fill-current">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

function LinuxIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 fill-current">
      <path d="M12 2C9.5 2 8 4.2 8 7c0 1.3.3 2.3.5 3.1-.9 1.1-1.9 2.7-2.4 4.4-.5 1.7-.3 3.2.6 4.2-.6.4-1.1 1-1.1 1.7 0 1 1.2 1.6 2.8 1.6 1.3 0 2.4-.4 3.1-.9h1c.7.5 1.8.9 3.1.9 1.6 0 2.8-.6 2.8-1.6 0-.7-.5-1.3-1.1-1.7.9-1 1.1-2.5.6-4.2-.5-1.7-1.5-3.3-2.4-4.4.2-.8.5-1.8.5-3.1 0-2.8-1.5-5-4-5zm-1.4 4.5a.8.8 0 110 1.6.8.8 0 010-1.6zm2.8 0a.8.8 0 110 1.6.8.8 0 010-1.6zM12 8.8c1 0 2 .5 2 .9 0 .4-1 .8-2 .8s-2-.4-2-.8c0-.4 1-.9 2-.9zm0 3.1c1.8 0 3.2 2.1 3.2 4.6 0 1.5-.8 2.7-2 3.1h-2.4c-1.2-.4-2-1.6-2-3.1 0-2.5 1.4-4.6 3.2-4.6z" />
    </svg>
  );
}

export default function DownloadSection() {
  return (
    <section
      id="downloads"
      aria-labelledby="downloads-heading"
      className="border-b py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-bg)",
        borderColor: "var(--land-border-strong)",
      }}
    >
      <div className="landing-container flex flex-col gap-10">
        <MotionReveal>
          <div className="flex flex-col gap-3 max-w-2xl">
            <h2
              id="downloads-heading"
              className="min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
              style={{
                fontFamily: "var(--land-font-display)",
                color: "var(--land-ink)",
              }}
            >
              Ready to create your perfect photo?
            </h2>
            <p
              className="text-base leading-relaxed sm:text-lg"
              style={{ color: "var(--land-ink-muted)" }}
            >
              Get Snapid for your operating system. Free, open source, and ready
              to use.
            </p>
          </div>
        </MotionReveal>

        {/* 3 Platform Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[repeat(3,minmax(0,1fr))] items-stretch">
          {/* Windows */}
          <MotionReveal delayMs={0}>
            <article
              className="snapid-card-hover flex h-full flex-col justify-between gap-6 rounded-lg border p-6"
              style={{
                backgroundColor: "var(--land-surface-low)",
                borderColor: "var(--land-border-strong)",
              }}
            >
              <div className="flex flex-col gap-4">
                <header className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <h3
                      className="text-xl font-semibold"
                      style={{ color: "var(--land-ink)" }}
                    >
                      Windows
                    </h3>
                    <p
                      className="text-xs font-medium"
                      style={{
                        fontFamily: "var(--land-font-mono)",
                        color: "var(--land-primary)",
                      }}
                    >
                      Release Build Artifact
                    </p>
                  </div>
                  <span style={{ color: "var(--land-ink-muted)" }}>
                    <WindowsIcon />
                  </span>
                </header>

                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--land-ink-muted)" }}
                >
                  Windows 10 &amp; 11 (x64). Choose the standard NSIS setup or
                  MSI enterprise installer.
                </p>
              </div>

              <footer
                className="flex flex-wrap items-center gap-2.5 pt-4 border-t"
                style={{ borderColor: "var(--land-border-strong)" }}
              >
                <a
                  href={WINDOWS_ARTIFACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-opacity hover:opacity-90 active:scale-[0.98]"
                  style={{
                    backgroundColor: "var(--land-accent)",
                    color: "var(--land-on-accent)",
                  }}
                >
                  <Download className="h-4 w-4" />
                  <span>Download .exe</span>
                </a>

                <a
                  href={WINDOWS_ARTIFACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-md border px-4 text-sm font-semibold transition-colors hover:bg-[var(--land-surface-highest)]"
                  style={{
                    backgroundColor: "var(--land-surface-high)",
                    borderColor: "var(--land-border-strong)",
                    color: "var(--land-ink)",
                  }}
                >
                  <span>Download .msi</span>
                </a>
              </footer>
            </article>
          </MotionReveal>

          {/* macOS */}
          <MotionReveal delayMs={90}>
            <article
              className="snapid-card-hover flex h-full flex-col justify-between gap-6 rounded-lg border p-6"
              style={{
                backgroundColor: "var(--land-surface-low)",
                borderColor: "var(--land-border-strong)",
              }}
            >
              <div className="flex flex-col gap-4">
                <header className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <h3
                      className="text-xl font-semibold"
                      style={{ color: "var(--land-ink)" }}
                    >
                      macOS
                    </h3>
                    <p
                      className="text-xs font-medium"
                      style={{
                        fontFamily: "var(--land-font-mono)",
                        color: "var(--land-signal)",
                      }}
                    >
                      Release Build Artifact
                    </p>
                  </div>
                  <span style={{ color: "var(--land-ink-muted)" }}>
                    <AppleIcon />
                  </span>
                </header>

                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--land-ink-muted)" }}
                >
                  Universal installer supporting both Apple Silicon (M1–M4) and
                  Intel Macs.
                </p>
              </div>

              <footer
                className="flex flex-wrap items-center gap-2.5 pt-4 border-t"
                style={{ borderColor: "var(--land-border-strong)" }}
              >
                <a
                  href={MACOS_ARTIFACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-opacity hover:opacity-90 active:scale-[0.98]"
                  style={{
                    backgroundColor: "var(--land-accent)",
                    color: "var(--land-on-accent)",
                  }}
                >
                  <Download className="h-4 w-4" />
                  <span>Download Universal .dmg</span>
                </a>
              </footer>
            </article>
          </MotionReveal>

          {/* Linux */}
          <MotionReveal delayMs={180}>
            <article
              className="snapid-card-hover flex h-full flex-col justify-between gap-6 rounded-lg border p-6"
              style={{
                backgroundColor: "var(--land-surface-low)",
                borderColor: "var(--land-border-strong)",
              }}
            >
              <div className="flex flex-col gap-4">
                <header className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <h3
                      className="text-xl font-semibold"
                      style={{ color: "var(--land-ink)" }}
                    >
                      Linux
                    </h3>
                    <p
                      className="text-xs font-medium"
                      style={{
                        fontFamily: "var(--land-font-mono)",
                        color: "var(--land-primary)",
                      }}
                    >
                      Release Build Artifact
                    </p>
                  </div>
                  <span style={{ color: "var(--land-ink-muted)" }}>
                    <LinuxIcon />
                  </span>
                </header>

                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--land-ink-muted)" }}
                >
                  Portable AppImage for all major distributions and native .deb
                  package for Debian &amp; Ubuntu.
                </p>
              </div>

              <footer
                className="flex flex-wrap items-center gap-2.5 pt-4 border-t"
                style={{ borderColor: "var(--land-border-strong)" }}
              >
                <a
                  href={LINUX_ARTIFACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-opacity hover:opacity-90 active:scale-[0.98]"
                  style={{
                    backgroundColor: "var(--land-accent)",
                    color: "var(--land-on-accent)",
                  }}
                >
                  <Download className="h-4 w-4" />
                  <span>AppImage</span>
                </a>

                <a
                  href={LINUX_ARTIFACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-md border px-4 text-sm font-semibold transition-colors hover:bg-[var(--land-surface-highest)]"
                  style={{
                    backgroundColor: "var(--land-surface-high)",
                    borderColor: "var(--land-border-strong)",
                    color: "var(--land-ink)",
                  }}
                >
                  <span>.deb Package</span>
                </a>
              </footer>
            </article>
          </MotionReveal>
        </div>

        {/* Artifact sign-in note + GitHub Releases secondary link */}
        <MotionReveal delayMs={240}>
          <div
            className="flex flex-col items-start justify-between gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
            style={{
              backgroundColor: "var(--land-surface-mid)",
              borderColor: "var(--land-border-strong)",
            }}
          >
            <div
              className="flex items-start gap-2.5 text-xs leading-relaxed sm:items-center"
              style={{ color: "var(--land-ink-muted)" }}
            >
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0"
                style={{ color: "var(--land-primary)" }}
              />
              <span>
                These links point to verified GitHub Actions release build
                artifacts. GitHub may ask you to sign in before downloading
                workflow artifacts.
              </span>
            </div>

            <a
              href="https://github.com/suhel6388/Snapid/releases"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold hover:underline underline-offset-4"
              style={{ color: "var(--land-primary)" }}
            >
              <span>View GitHub Releases</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
