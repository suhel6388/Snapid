"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import {
  ArrowUpCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  RefreshCw,
  WifiOff,
  X,
} from "lucide-react";
import { type AppRuntimeInfo, openExternalUrlNative } from "@/lib/tauri-bridge";
import { RELEASES_PAGE_URL } from "@/lib/version";
import { useStudioStore } from "@/store/studio-store";
import { Badge, Button } from "@/components/ui/primitives";

interface UpdateModalProps {
  runtimeInfo: AppRuntimeInfo;
}

export default function UpdateModal({ runtimeInfo }: UpdateModalProps) {
  const open = useStudioStore((s) => s.showUpdateModal);
  const updateInfo = useStudioStore((s) => s.updateInfo);
  const isCheckingUpdates = useStudioStore((s) => s.isCheckingUpdates);
  const setOpen = useStudioStore((s) => s.setShowUpdateModal);
  const checkForUpdates = useStudioStore((s) => s.checkForUpdates);
  const skipAvailableUpdate = useStudioStore((s) => s.skipAvailableUpdate);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, setOpen]);

  if (!open) return null;

  const currentVersion = updateInfo?.currentVersion ?? runtimeInfo.version;
  const hasUpdate = updateInfo?.status === "update-available";
  const isOffline = updateInfo?.status === "offline";
  const latestVersion = updateInfo?.latestVersion ?? currentVersion;

  const publishedDate = updateInfo?.publishedAt
    ? new Date(updateInfo.publishedAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  const handleRecheck = () => {
    void checkForUpdates({
      force: true,
      currentVersion: runtimeInfo.version,
      platform: runtimeInfo.platform,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="snapid-update-title"
        className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-[#12151c]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Image
              src="/brand-mark.png"
              alt="Snapid"
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
            />
            <span id="snapid-update-title">Snapid Version &amp; Updates</span>
          </div>
          <button
            type="button"
            aria-label="Close update dialog"
            onClick={() => setOpen(false)}
            className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Status Card */}
        <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {hasUpdate ? (
                <ArrowUpCircle className="h-5 w-5 shrink-0 text-indigo-500" />
              ) : isOffline ? (
                <WifiOff className="h-5 w-5 shrink-0 text-amber-500" />
              ) : (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
              )}
              <div>
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {isCheckingUpdates
                    ? "Checking for updates..."
                    : hasUpdate
                      ? `New version v${latestVersion} available`
                      : isOffline
                        ? "Offline mode — update check paused"
                        : "You are on the latest version"}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Installed: <span className="font-mono">v{currentVersion}</span>
                  {hasUpdate && (
                    <>
                      {" "}
                      → Latest: <span className="font-mono text-indigo-600 dark:text-indigo-400">v{latestVersion}</span>
                    </>
                  )}
                  {publishedDate ? ` · Released ${publishedDate}` : ""}
                </p>
              </div>
            </div>

            <Badge variant={hasUpdate ? "default" : isOffline ? "warning" : "success"}>
              {hasUpdate ? `v${latestVersion}` : `v${currentVersion}`}
            </Badge>
          </div>

          {hasUpdate && updateInfo?.releaseNotes && (
            <div className="mt-3 max-h-36 overflow-y-auto rounded-lg border border-zinc-200 bg-white p-2.5 text-[11px] leading-relaxed whitespace-pre-wrap text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-300">
              {updateInfo.releaseNotes}
            </div>
          )}

          {isOffline && (
            <p className="mt-2.5 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
              Snapid works 100% offline. Connect to the internet and click Check Again to fetch the latest release from GitHub.
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isCheckingUpdates}
              onClick={handleRecheck}
            >
              <RefreshCw className={isCheckingUpdates ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
              <span>{isCheckingUpdates ? "Checking..." : "Check Again"}</span>
            </Button>

            {hasUpdate && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={skipAvailableUpdate}
              >
                Skip v{latestVersion}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {hasUpdate ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    void openExternalUrlNative(updateInfo?.releaseUrl || RELEASES_PAGE_URL)
                  }
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Release Notes</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    void openExternalUrlNative(updateInfo?.downloadUrl || RELEASES_PAGE_URL)
                  }
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download v{latestVersion}</span>
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setOpen(false)}
              >
                Close
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
