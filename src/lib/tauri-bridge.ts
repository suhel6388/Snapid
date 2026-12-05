"use client";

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
      version: "1.0.0",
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
      version: "1.0.0",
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
