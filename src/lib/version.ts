export const APP_VERSION = "1.0.0";
export const GITHUB_REPO = "suhel6388/Snapid";
export const GITHUB_RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;
export const RELEASES_PAGE_URL = `https://github.com/${GITHUB_REPO}/releases/latest`;

export const UPDATE_CACHE_KEY = "snapid-update-cache";
export const SKIPPED_VERSION_KEY = "snapid-skipped-version";
export const NOTIFIED_VERSION_KEY = "snapid-notified-version";
export const UPDATE_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours

export interface ReleaseAsset {
  name: string;
  downloadUrl: string;
  sizeBytes: number;
}

export type UpdateStatus =
  | "idle"
  | "checking"
  | "up-to-date"
  | "update-available"
  | "offline";

export interface UpdateCheckResult {
  status: UpdateStatus;
  currentVersion: string;
  latestVersion: string | null;
  releaseName: string | null;
  releaseUrl: string;
  downloadUrl: string;
  releaseNotes: string | null;
  publishedAt: string | null;
  assets: ReleaseAsset[];
  checkedAt: number;
  skipped: boolean;
}

interface ParsedSemver {
  major: number;
  minor: number;
  patch: number;
  prerelease: string[];
}

export function normalizeVersion(raw: string): string {
  return raw.trim().replace(/^v/i, "");
}

export function parseSemver(raw: string): ParsedSemver | null {
  const cleaned = normalizeVersion(raw);
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(
    cleaned
  );
  if (!match) return null;

  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split(".") : [],
  };
}

function compareIdentifiers(a: string, b: string): number {
  const aNum = /^\d+$/.test(a);
  const bNum = /^\d+$/.test(b);
  if (aNum && bNum) {
    const diff = Number(a) - Number(b);
    return diff === 0 ? 0 : diff > 0 ? 1 : -1;
  }
  if (aNum && !bNum) return -1;
  if (!aNum && bNum) return 1;
  return a === b ? 0 : a > b ? 1 : -1;
}

export function compareSemver(aRaw: string, bRaw: string): number {
  const a = parseSemver(aRaw);
  const b = parseSemver(bRaw);
  if (!a || !b) {
    const normA = normalizeVersion(aRaw);
    const normB = normalizeVersion(bRaw);
    return normA === normB ? 0 : normA > normB ? 1 : -1;
  }

  for (const [x, y] of [
    [a.major, b.major],
    [a.minor, b.minor],
    [a.patch, b.patch],
  ] as const) {
    if (x !== y) return x > y ? 1 : -1;
  }

  // No prerelease has higher precedence than a prerelease
  if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0;
  if (a.prerelease.length === 0) return 1;
  if (b.prerelease.length === 0) return -1;

  const len = Math.max(a.prerelease.length, b.prerelease.length);
  for (let i = 0; i < len; i++) {
    const partA = a.prerelease[i];
    const partB = b.prerelease[i];
    if (partA === undefined) return -1;
    if (partB === undefined) return 1;
    const cmp = compareIdentifiers(partA, partB);
    if (cmp !== 0) return cmp;
  }

  return 0;
}

export function isNewerVersion(latest: string, current: string): boolean {
  if (!latest.trim()) return false;
  return compareSemver(latest, current) > 0;
}

export function pickPlatformDownloadUrl(
  assets: ReleaseAsset[],
  platformHint = "",
  fallbackUrl = RELEASES_PAGE_URL
): string {
  if (!assets.length) return fallbackUrl;
  const p = platformHint.toLowerCase();

  const patterns: RegExp[] = p.includes("win")
    ? [/\.exe$/i, /\.msi$/i]
    : p.includes("mac") || p.includes("darwin")
      ? [/\.dmg$/i]
      : p.includes("linux") || p.includes("x11")
        ? [/\.AppImage$/i, /\.deb$/i]
        : [];

  for (const regex of patterns) {
    const hit = assets.find((a) => regex.test(a.name) && a.downloadUrl);
    if (hit) return hit.downloadUrl;
  }

  return fallbackUrl;
}

export function getSkippedVersion(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(SKIPPED_VERSION_KEY);
  } catch {
    return null;
  }
}

export function setSkippedVersion(version: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (version) {
      window.localStorage.setItem(SKIPPED_VERSION_KEY, normalizeVersion(version));
    } else {
      window.localStorage.removeItem(SKIPPED_VERSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function hasNotifiedVersion(version: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    return (
      window.localStorage.getItem(NOTIFIED_VERSION_KEY) ===
      normalizeVersion(version)
    );
  } catch {
    return false;
  }
}

export function markVersionNotified(version: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(NOTIFIED_VERSION_KEY, normalizeVersion(version));
  } catch {
    // Ignore storage errors
  }
}

export function readCachedUpdate(currentVersion: string): UpdateCheckResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(UPDATE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UpdateCheckResult;
    if (
      !parsed ||
      typeof parsed.checkedAt !== "number" ||
      Date.now() - parsed.checkedAt > UPDATE_CHECK_INTERVAL_MS ||
      normalizeVersion(parsed.currentVersion) !== normalizeVersion(currentVersion)
    ) {
      return null;
    }

    const skipped = getSkippedVersion();
    const isSkipped =
      Boolean(skipped) &&
      Boolean(parsed.latestVersion) &&
      compareSemver(parsed.latestVersion!, skipped!) <= 0;

    return {
      ...parsed,
      skipped: isSkipped,
    };
  } catch {
    return null;
  }
}

export function writeCachedUpdate(result: UpdateCheckResult): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(UPDATE_CACHE_KEY, JSON.stringify(result));
  } catch {
    // Ignore storage errors
  }
}

export interface RawReleaseResponse {
  tagName: string;
  releaseName: string | null;
  releaseUrl: string;
  releaseNotes: string | null;
  publishedAt: string | null;
  assets: ReleaseAsset[];
}

export function evaluateReleaseAgainstVersion(
  release: RawReleaseResponse | null,
  currentVersion: string,
  platformHint = ""
): UpdateCheckResult {
  const checkedAt = Date.now();
  if (!release) {
    return {
      status: "up-to-date",
      currentVersion: normalizeVersion(currentVersion),
      latestVersion: normalizeVersion(currentVersion),
      releaseName: null,
      releaseUrl: RELEASES_PAGE_URL,
      downloadUrl: RELEASES_PAGE_URL,
      releaseNotes: null,
      publishedAt: null,
      assets: [],
      checkedAt,
      skipped: false,
    };
  }

  const latestVersion = normalizeVersion(release.tagName);
  const hasUpdate = isNewerVersion(latestVersion, currentVersion);
  const skippedVer = getSkippedVersion();
  const isSkipped =
    hasUpdate &&
    Boolean(skippedVer) &&
    compareSemver(latestVersion, skippedVer!) <= 0;

  return {
    status: hasUpdate ? "update-available" : "up-to-date",
    currentVersion: normalizeVersion(currentVersion),
    latestVersion,
    releaseName: release.releaseName,
    releaseUrl: release.releaseUrl || RELEASES_PAGE_URL,
    downloadUrl: pickPlatformDownloadUrl(
      release.assets,
      platformHint,
      release.releaseUrl || RELEASES_PAGE_URL
    ),
    releaseNotes: release.releaseNotes,
    publishedAt: release.publishedAt,
    assets: release.assets,
    checkedAt,
    skipped: isSkipped,
  };
}
