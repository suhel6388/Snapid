"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpCircle, ExternalLink } from "lucide-react";
import { checkForAppUpdates } from "@/lib/tauri-bridge";
import { APP_VERSION, type UpdateCheckResult } from "@/lib/version";
import LandingButton from "@/components/reui/c-button-30";

export default function ReleaseVersionBanner() {
  const [update, setUpdate] = useState<UpdateCheckResult | null>(null);

  useEffect(() => {
    let active = true;
    checkForAppUpdates({ currentVersion: APP_VERSION }).then((res) => {
      if (active && res.status === "update-available" && res.latestVersion) {
        setUpdate(res);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (!update || !update.latestVersion) {
    return null;
  }

  return (
    <div
      role="status"
      className="animate-snapid-enter flex flex-col items-start justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center"
      style={{
        backgroundColor: "var(--land-surface-mid)",
        borderColor: "var(--land-primary)",
      }}
    >
      <div className="flex items-start gap-2.5 sm:items-center">
        <ArrowUpCircle
          className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0"
          style={{ color: "var(--land-primary)" }}
        />
        <p className="text-sm leading-snug" style={{ color: "var(--land-ink)" }}>
          <span className="font-semibold">
            Snapid v{update.latestVersion} is available
          </span>{" "}
          <span style={{ color: "var(--land-ink-muted)" }}>
            (latest release over v{APP_VERSION}).
          </span>
        </p>
      </div>

      <LandingButton
        href={update.downloadUrl || update.releaseUrl}
        external
        variant="primary"
        size="sm"
      >
        <span>Get v{update.latestVersion}</span>
        <ExternalLink className="size-3.5" />
      </LandingButton>
    </div>
  );
}
