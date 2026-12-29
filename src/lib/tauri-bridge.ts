"use client";

import {
  APP_VERSION,
  GITHUB_RELEASES_API_URL,
  RELEASES_PAGE_URL,
  type RawReleaseResponse,
  type UpdateCheckResult,
  evaluateReleaseAgainstVersion,
  normalizeVersion,
  readCachedUpdate,
  writeCachedUpdate,
} from "./version";

export interface AppRuntimeInfo {
  isTauri: boolean;
  appName: string;
  version: string;
  platform: string;
  arch: string;
}

export function isTauriEnvironment(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export async function getRuntimeInfo(): Promise<AppRuntimeInfo> {
  if (!isTauriEnvironment()) {
    return {
      isTauri: false,
      appName: "Passport Photo Studio",
      version: APP_VERSION,
      platform: typeof navigator !== "undefined" ? navigator.platform : "web",
      arch: "wasm",
    };
  }

  const { invoke } = await import("@tauri-apps/api/core");
  try {
    const info = await invoke<{
      app_name: string;
      version: string;
      os: string;
      arch: string;
    }>("get_app_info");
    return {
      isTauri: true,
      appName: info.app_name,
      version: info.version,
      platform: info.os,
      arch: info.arch,
    };
  } catch {
    return {
      isTauri: true,
      appName: "Passport Photo Studio",
      version: APP_VERSION,
      platform: "desktop",
      arch: "native",
    };
  }
}

export async function openPhotoNative(): Promise<{
  bytes: Uint8Array;
  fileName: string;
  mimeType: string;
} | null> {
  if (!isTauriEnvironment()) {
    return null;
  }
  const { open } = await import("@tauri-apps/plugin-dialog");
  const { readFile } = await import("@tauri-apps/plugin-fs");

  const selected = await open({
    title: "Open Photograph",
    multiple: false,
    filters: [
      {
        name: "Image Files",
        extensions: ["png", "jpg", "jpeg", "webp", "bmp"],
      },
    ],
  });

  if (!selected || Array.isArray(selected)) {
    return null;
  }

  const bytes = await readFile(selected);
  const fileName = selected.split(/[/\\]/).pop() || "photo.jpg";
  const ext = fileName.split(".").pop()?.toLowerCase() || "jpg";
  const mimeType =
    ext === "png"
      ? "image/png"
      : ext === "webp"
      ? "image/webp"
      : ext === "bmp"
      ? "image/bmp"
      : "image/jpeg";

  return { bytes, fileName, mimeType };
}

export async function pickOutputFolderNative(): Promise<string | null> {
  if (!isTauriEnvironment()) return null;
  const { open } = await import("@tauri-apps/plugin-dialog");
  const selected = await open({
    title: "Select Default Export Folder",
    directory: true,
    multiple: false,
  });
  if (!selected || Array.isArray(selected)) return null;
  return selected;
}

export async function saveExportNative(params: {
  bytes: Uint8Array;
  defaultFileName: string;
  extension: string;
  targetDirectory?: string | null;
}): Promise<string | null> {
  const { bytes, defaultFileName, extension, targetDirectory } = params;

  if (!isTauriEnvironment()) {
    // Browser preview fallback: download via temporary anchor
    const blob = new Blob([new Uint8Array(bytes).buffer]);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = defaultFileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return defaultFileName;
  }

  const { save } = await import("@tauri-apps/plugin-dialog");
  const { writeFile } = await import("@tauri-apps/plugin-fs");

  if (targetDirectory) {
    const sep = targetDirectory.includes("\\") ? "\\" : "/";
    const fullPath = `${targetDirectory.replace(/[/\\]+$/, "")}${sep}${defaultFileName}`;
    await writeFile(fullPath, bytes);
    return fullPath;
  }

  const filterName =
    extension === "pdf"
      ? "PDF Document"
      : extension === "png"
      ? "PNG Image"
      : "JPEG Image";

  const targetPath = await save({
    title: "Export Passport Photo",
    defaultPath: defaultFileName,
    filters: [{ name: filterName, extensions: [extension] }],
  });

  if (!targetPath) return null;
  await writeFile(targetPath, bytes);
  return targetPath;
}

export async function openExportedFileNative(filePath: string): Promise<void> {
  if (!isTauriEnvironment()) return;
  const { openPath } = await import("@tauri-apps/plugin-opener");
  await openPath(filePath);
}

export async function revealInFolderNative(filePath: string): Promise<void> {
  if (!isTauriEnvironment()) return;
  const { revealItemInDir } = await import("@tauri-apps/plugin-opener");
  await revealItemInDir(filePath);
}

export async function sendDesktopNotification(title: string, body: string): Promise<void> {
  if (!isTauriEnvironment()) return;
  try {
    const {
      isPermissionGranted,
      requestPermission,
      sendNotification,
    } = await import("@tauri-apps/plugin-notification");
    let granted = await isPermissionGranted();
    if (!granted) {
      const perm = await requestPermission();
      granted = perm === "granted";
    }
    if (granted) {
      sendNotification({ title, body });
    }
  } catch {
    // Notifications are best-effort; never fail an export
  }
}

export async function minimizeWindowNative(): Promise<void> {
  if (!isTauriEnvironment()) return;
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  await getCurrentWindow().minimize();
}

export async function toggleMaximizeWindowNative(): Promise<void> {
  if (!isTauriEnvironment()) return;
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  await getCurrentWindow().toggleMaximize();
}

export async function closeWindowNative(): Promise<void> {
  if (!isTauriEnvironment()) return;
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  await getCurrentWindow().close();
}

export async function openExternalUrlNative(url: string): Promise<void> {
  if (isTauriEnvironment()) {
    try {
      const { openUrl } = await import("@tauri-apps/plugin-opener");
      await openUrl(url);
      return;
    } catch {
      // Fallback to window.open if native opener fails
    }
  }
  if (typeof window !== "undefined") {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

async function fetchStaticVersionManifest(): Promise<RawReleaseResponse | null> {
  try {
    const res = await fetch("/version.json", { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      version?: string;
      releaseUrl?: string;
      releaseNotes?: string;
      publishedAt?: string;
    };
    if (!data?.version) return null;
    return {
      tagName: data.version,
      releaseName: `Snapid v${normalizeVersion(data.version)}`,
      releaseUrl: data.releaseUrl || RELEASES_PAGE_URL,
      releaseNotes: data.releaseNotes ?? null,
      publishedAt: data.publishedAt ?? null,
      assets: [],
    };
  } catch {
    return null;
  }
}

let inflightUpdateCheck: Promise<UpdateCheckResult> | null = null;

export async function checkForAppUpdates(options?: {
  currentVersion?: string;
  platform?: string;
  force?: boolean;
}): Promise<UpdateCheckResult> {
  const currentVersion = normalizeVersion(
    options?.currentVersion || APP_VERSION
  );
  const platform =
    options?.platform ||
    (typeof navigator !== "undefined" ? navigator.platform : "");

  if (!options?.force) {
    const cached = readCachedUpdate(currentVersion);
    if (cached) return cached;
    if (inflightUpdateCheck) return inflightUpdateCheck;
  }

  const run = (async (): Promise<UpdateCheckResult> => {
    if (isTauriEnvironment()) {
      try {
        const { invoke } = await import("@tauri-apps/api/core");
        const payload = await invoke<RawReleaseResponse | null>(
          "check_for_updates"
        );
        const result = evaluateReleaseAgainstVersion(
          payload,
          currentVersion,
          platform
        );
        writeCachedUpdate(result);
        return result;
      } catch {
        return {
          status: "offline",
          currentVersion,
          latestVersion: null,
          releaseName: null,
          releaseUrl: RELEASES_PAGE_URL,
          downloadUrl: RELEASES_PAGE_URL,
          releaseNotes: null,
          publishedAt: null,
          assets: [],
          checkedAt: Date.now(),
          skipped: false,
        };
      }
    }

    try {
      const signal =
        typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
          ? AbortSignal.timeout(5000)
          : undefined;
      const response = await fetch(GITHUB_RELEASES_API_URL, {
        headers: { Accept: "application/vnd.github+json" },
        signal,
      });

      if (response.status === 404) {
        const manifest = await fetchStaticVersionManifest();
        return evaluateReleaseAgainstVersion(
          manifest,
          currentVersion,
          platform
        );
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = (await response.json()) as {
        tag_name?: string;
        name?: string | null;
        html_url?: string;
        body?: string | null;
        published_at?: string | null;
        assets?: Array<{
          name: string;
          browser_download_url: string;
          size: number;
        }>;
      };

      const raw: RawReleaseResponse | null = data.tag_name
        ? {
            tagName: data.tag_name,
            releaseName: data.name ?? null,
            releaseUrl: data.html_url || RELEASES_PAGE_URL,
            releaseNotes: data.body ?? null,
            publishedAt: data.published_at ?? null,
            assets: (data.assets ?? []).map((a) => ({
              name: a.name,
              downloadUrl: a.browser_download_url,
              sizeBytes: a.size,
            })),
          }
        : null;

      const result = evaluateReleaseAgainstVersion(raw, currentVersion, platform);
      writeCachedUpdate(result);
      return result;
    } catch {
      const manifest = await fetchStaticVersionManifest();
      if (manifest && normalizeVersion(manifest.tagName) !== currentVersion) {
        const result = evaluateReleaseAgainstVersion(
          manifest,
          currentVersion,
          platform
        );
        writeCachedUpdate(result);
        return result;
      }

      return {
        status: "offline",
        currentVersion,
        latestVersion: null,
        releaseName: null,
        releaseUrl: RELEASES_PAGE_URL,
        downloadUrl: RELEASES_PAGE_URL,
        releaseNotes: null,
        publishedAt: null,
        assets: [],
        checkedAt: Date.now(),
        skipped: false,
      };
    }
  })();

  if (!options?.force) {
    inflightUpdateCheck = run.finally(() => {
      inflightUpdateCheck = null;
    });
    return inflightUpdateCheck;
  }

  return run;
}
