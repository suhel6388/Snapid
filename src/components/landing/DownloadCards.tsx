"use client";

import React, { useEffect, useState } from "react";
import { Download, ExternalLink, Info } from "lucide-react";
import LandingButton from "@/components/reui/c-button-30";
import { checkForAppUpdates } from "@/lib/tauri-bridge";
import {
  APP_VERSION,
  RELEASE_DOWNLOAD_URLS,
  RELEASES_LIST_URL,
  type ResolvedPlatformDownloads,
  formatAssetSize,
  resolvePlatformDownloadUrls,
} from "@/lib/version";
import MotionReveal from "./MotionReveal";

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

const DEFAULT_LINKS: ResolvedPlatformDownloads = {
  windowsExe: {
    url: RELEASE_DOWNLOAD_URLS.windowsExe,
    sizeBytes: null,
    available: true,
  },
  windowsMsi: {
    url: RELEASE_DOWNLOAD_URLS.windowsMsi,
    sizeBytes: null,
    available: true,
  },
  macosDmg: {
    url: RELEASE_DOWNLOAD_URLS.macosDmg,
    sizeBytes: null,
    available: true,
  },
  linuxAppImage: {
    url: RELEASE_DOWNLOAD_URLS.linuxAppImage,
    sizeBytes: null,
    available: true,
  },
  linuxDeb: {
    url: RELEASE_DOWNLOAD_URLS.linuxDeb,
    sizeBytes: null,
    available: true,
  },
  checksumsUrl: RELEASE_DOWNLOAD_URLS.checksums,
};

function formatBadgeLabel(
  versionLabel: string,
  sizeBytes: number | null,
  releasePending: boolean
) {
  if (releasePending) return "Publishing soon on GitHub Releases";
  const size = formatAssetSize(sizeBytes);
  return size ? `${versionLabel} · ${size}` : versionLabel;
}

export default function DownloadCards() {
  const [links, setLinks] = useState<ResolvedPlatformDownloads>(DEFAULT_LINKS);
  const [versionLabel, setVersionLabel] = useState<string>(
    `Latest Release · v${APP_VERSION}`
  );
  const [releasesUrl, setReleasesUrl] = useState<string>(RELEASES_LIST_URL);
  const [releasePending, setReleasePending] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    checkForAppUpdates({ currentVersion: APP_VERSION }).then((res) => {
      if (!active) return;

      if (res.assets.length > 0) {
        const resolved = resolvePlatformDownloadUrls(
          res.assets,
          res.releaseUrl || RELEASES_LIST_URL
        );
        setLinks(resolved);
        setReleasesUrl(res.releaseUrl || RELEASES_LIST_URL);
        setVersionLabel(
          `Latest Release · v${res.latestVersion || APP_VERSION}`
        );
        setReleasePending(false);
        return;
      }

      if (res.status !== "offline") {
        // GitHub API responded, but no release assets exist yet — avoid sending users to a 404 download link
        const fallback = RELEASES_LIST_URL;
        setLinks({
          windowsExe: { url: fallback, sizeBytes: null, available: false },
          windowsMsi: { url: fallback, sizeBytes: null, available: false },
          macosDmg: { url: fallback, sizeBytes: null, available: false },
          linuxAppImage: { url: fallback, sizeBytes: null, available: false },
          linuxDeb: { url: fallback, sizeBytes: null, available: false },
          checksumsUrl: fallback,
        });
        setReleasesUrl(fallback);
        setReleasePending(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* 3 Platform Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))] items-stretch">
        {/* Windows */}
        <MotionReveal delayMs={0}>
          <article
            className="snapid-card-hover flex h-full flex-col justify-between gap-6 rounded-lg border p-5 sm:p-6"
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
                    {formatBadgeLabel(
                      versionLabel,
                      links.windowsExe.sizeBytes,
                      releasePending
                    )}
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
                Windows 10 &amp; 11 (x64). Choose the standard NSIS setup or MSI
                enterprise installer.
              </p>
            </div>

            <footer
              className="flex flex-wrap items-center gap-2.5 pt-4 border-t"
              style={{ borderColor: "var(--land-border-strong)" }}
            >
              <LandingButton
                href={links.windowsExe.url}
                external
                variant="primary"
                size="md"
              >
                {links.windowsExe.available ? <Download /> : <ExternalLink />}
                <span>
                  {links.windowsExe.available
                    ? "Download .exe"
                    : "View Releases"}
                </span>
              </LandingButton>

              {links.windowsMsi.available && (
                <LandingButton
                  href={links.windowsMsi.url}
                  external
                  variant="secondary"
                  size="md"
                >
                  <span>Download .msi</span>
                </LandingButton>
              )}
            </footer>
          </article>
        </MotionReveal>

        {/* macOS */}
        <MotionReveal delayMs={90}>
          <article
            className="snapid-card-hover flex h-full flex-col justify-between gap-6 rounded-lg border p-5 sm:p-6"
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
                    {formatBadgeLabel(
                      versionLabel,
                      links.macosDmg.sizeBytes,
                      releasePending
                    )}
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
              <LandingButton
                href={links.macosDmg.url}
                external
                variant="primary"
                size="md"
              >
                {links.macosDmg.available ? <Download /> : <ExternalLink />}
                <span>
                  {links.macosDmg.available
                    ? "Download Universal .dmg"
                    : "View Releases"}
                </span>
              </LandingButton>
            </footer>
          </article>
        </MotionReveal>

        {/* Linux */}
        <MotionReveal
          delayMs={180}
          className="md:col-span-2 md:mx-auto md:w-full md:max-w-[calc(50%-0.75rem)] lg:col-span-1 lg:max-w-none"
        >
          <article
            className="snapid-card-hover flex h-full flex-col justify-between gap-6 rounded-lg border p-5 sm:p-6"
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
                    {formatBadgeLabel(
                      versionLabel,
                      links.linuxAppImage.sizeBytes,
                      releasePending
                    )}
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
              <LandingButton
                href={links.linuxAppImage.url}
                external
                variant="primary"
                size="md"
              >
                {links.linuxAppImage.available ? (
                  <Download />
                ) : (
                  <ExternalLink />
                )}
                <span>
                  {links.linuxAppImage.available ? "AppImage" : "View Releases"}
                </span>
              </LandingButton>

              {links.linuxDeb.available && (
                <LandingButton
                  href={links.linuxDeb.url}
                  external
                  variant="secondary"
                  size="md"
                >
                  <span>.deb Package</span>
                </LandingButton>
              )}
            </footer>
          </article>
        </MotionReveal>
      </div>

      {/* Public release verification note */}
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
              {releasePending
                ? "The first public GitHub Release is being published by CI. Check GitHub Releases to download installers as soon as the build completes."
                : "Direct public downloads from the latest GitHub Release — no sign-in required, with SHA-256 checksums included."}
            </span>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {!releasePending && (
              <LandingButton
                href={links.checksumsUrl}
                external
                variant="ghost"
                size="default"
              >
                <span>SHA-256</span>
                <ExternalLink className="size-3.5" />
              </LandingButton>
            )}
            <LandingButton
              href={releasesUrl}
              external
              variant="ghost"
              size="default"
            >
              <span>View GitHub Releases</span>
              <ExternalLink className="size-3.5" />
            </LandingButton>
          </div>
        </div>
      </MotionReveal>
    </>
  );
}
