import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DEFAULT_BORDER_COLOR,
  DEFAULT_BORDER_SETTINGS,
  BORDER_MAX_MM,
  BORDER_MIN_MM,
  computeBorderWidthPx,
  computeBorderedDimensions,
  computePreviewBorderPx,
  normalizeBorderThicknessMm,
  resolveEffectiveBorderMm,
} from "../src/lib/border.ts";
import {
  APP_VERSION,
  RELEASE_ASSET_NAMES,
  RELEASE_DOWNLOAD_URLS,
  compareSemver,
  evaluateReleaseAgainstVersion,
  formatAssetSize,
  isNewerVersion,
  pickPlatformDownloadUrl,
  resolvePlatformDownloadUrls,
} from "../src/lib/version.ts";

const root = process.cwd();

test("default bundled ONNX model exists and meets minimum byte size", () => {
  const modelsDir = path.join(root, "public", "models");
  const full = path.join(modelsDir, "rmbg-1.4-quantized.onnx");
  assert.equal(fs.existsSync(full), true, "Missing default bundled model: rmbg-1.4-quantized.onnx");
  const stat = fs.statSync(full);
  assert.ok(
    stat.size >= 40_000_000,
    `Default model rmbg-1.4-quantized.onnx too small (${stat.size} < 40000000)`
  );
});

test("ONNX Runtime Web WASM assets are copied locally to public/ort", () => {
  const ortDir = path.join(root, "public", "ort");
  assert.equal(fs.existsSync(ortDir), true, "public/ort directory missing");
  const files = fs.readdirSync(ortDir);
  assert.ok(
    files.some((f) => f.endsWith(".wasm")),
    "No .wasm files found in public/ort"
  );
  assert.ok(
    files.some((f) => f.endsWith(".mjs")),
    "No .mjs runtime files found in public/ort"
  );
});

test("Next.js static export out/ contains index.html and bundled models", () => {
  const outDir = path.join(root, "out");
  assert.equal(fs.existsSync(path.join(outDir, "index.html")), true, "out/index.html missing");
  assert.equal(
    fs.existsSync(path.join(outDir, "models", "rmbg-1.4-quantized.onnx")),
    true,
    "out/models/rmbg-1.4-quantized.onnx missing"
  );
  assert.equal(
    fs.existsSync(path.join(outDir, "ort")),
    true,
    "out/ort missing"
  );
});

test("Tauri 2 configuration and platform icons are present", () => {
  const confPath = path.join(root, "src-tauri", "tauri.conf.json");
  const conf = JSON.parse(fs.readFileSync(confPath, "utf8"));
  assert.equal(conf.productName, "Passport Photo Studio");
  assert.equal(conf.build.frontendDist, "../out");

  for (const iconRel of conf.bundle.icon) {
    const iconFull = path.join(root, "src-tauri", iconRel);
    assert.equal(fs.existsSync(iconFull), true, `Missing Tauri icon: ${iconRel}`);
  }
});

test("4x6 and A4 print sheet geometry math fits expected India 35x45mm copies", () => {
  const mmToPx = (mm, dpi) => Math.round((mm / 25.4) * dpi);
  const dpi = 300;
  const photoW = mmToPx(35, dpi); // 413 px
  const photoH = mmToPx(45, dpi); // 531 px
  assert.equal(photoW, 413);
  assert.equal(photoH, 531);

  // 4x6 in portrait (101.6 x 152.4 mm) with 4mm margin & 2.5mm gap -> 2 cols x 2 rows = 4; landscape (152.4 x 101.6) -> 3x1 or 3x2
  const usableW = mmToPx(101.6 - 8, dpi);
  const usableH = mmToPx(152.4 - 8, dpi);
  const gap = mmToPx(2.5, dpi);
  const cols = Math.floor((usableW + gap) / (photoW + gap));
  const rows = Math.floor((usableH + gap) / (photoH + gap));
  assert.equal(cols, 2);
  assert.equal(rows, 3);

  // A4 portrait (210 x 297 mm) -> 5 cols x 5 rows = 25 copies
  const a4W = mmToPx(210 - 8, dpi);
  const a4H = mmToPx(297 - 8, dpi);
  const a4Cols = Math.floor((a4W + gap) / (photoW + gap));
  const a4Rows = Math.floor((a4H + gap) / (photoH + gap));
  assert.equal(a4Cols, 5);
  assert.equal(a4Rows, 6);
});

test("Hugging Face attire models are optional (not bundled in public/models)", () => {
  const modelsSrc = fs.readFileSync(path.join(root, "src", "lib", "models.ts"), "utf8");
  assert.match(modelsSrc, /segformer-b0-clothes/);
  assert.match(modelsSrc, /https:\/\/huggingface\.co\/Xenova\/segformer_b0_clothes/);
  assert.equal(
    fs.existsSync(path.join(root, "public", "models", "segformer-b0-clothes-quantized.onnx")),
    false,
    "Optional attire model must not be bundled locally by default"
  );
});

test("retouch adjustments include skinSmoothness, sharpness, and tonal controls", () => {
  const procSrc = fs.readFileSync(
    path.join(root, "src", "lib", "image-processing.ts"),
    "utf8"
  );
  for (const field of [
    "skinSmoothness",
    "sharpness",
    "clarity",
    "denoise",
    "exposure",
    "highlights",
    "shadows",
    "vibrance",
    "tint",
  ]) {
    assert.match(procSrc, new RegExp(`\\b${field}\\b`), `Missing adjustment field: ${field}`);
  }
});

test("Snapid brand assets exist in public, app icon, and static export out/", () => {
  for (const rel of [
    ["public", "brand-mark.png"],
    ["public", "brand-banner.png"],
    ["src", "app", "icon.png"],
    ["out", "brand-mark.png"],
    ["out", "brand-banner.png"],
  ]) {
    const full = path.join(root, ...rel);
    assert.equal(fs.existsSync(full), true, `Missing brand asset: ${rel.join("/")}`);
    const stat = fs.statSync(full);
    assert.ok(stat.size > 1024 && stat.size < 512_000, `Unexpected size for ${rel.join("/")}: ${stat.size}`);
  }
});

test("uploaded cloth extraction and try-on helpers are wired", () => {
  const clothSrc = fs.readFileSync(
    path.join(root, "src", "lib", "cloth-fitting.ts"),
    "utf8"
  );
  const storeSrc = fs.readFileSync(
    path.join(root, "src", "store", "studio-store.ts"),
    "utf8"
  );
  assert.match(clothSrc, /extractGarmentFromImageOffline/);
  assert.match(storeSrc, /runUploadedClothTryOn/);
  assert.match(storeSrc, /customClothPhoto/);
});

test("landing page, studio route, and hero portrait assets export cleanly", () => {
  for (const rel of [
    ["public", "images", "raw.jpg"],
    ["public", "images", "passport.png"],
    ["public", "images", "sheet.jpg"],
    ["out", "index.html"],
    ["out", "studio", "index.html"],
  ]) {
    const full = path.join(root, ...rel);
    assert.equal(fs.existsSync(full), true, `Missing landing/studio file: ${rel.join("/")}`);
  }
  const downloadSrc = fs.readFileSync(
    path.join(root, "src", "components", "landing", "DownloadSection.tsx"),
    "utf8"
  );
  const downloadCardsSrc = fs.readFileSync(
    path.join(root, "src", "components", "landing", "DownloadCards.tsx"),
    "utf8"
  );
  const readmeSrc = fs.readFileSync(path.join(root, "README.md"), "utf8");

  assert.doesNotMatch(downloadSrc, /actions\/runs\/\d+\/artifacts/);
  assert.doesNotMatch(downloadCardsSrc, /actions\/runs\/\d+\/artifacts/);
  assert.doesNotMatch(readmeSrc, /actions\/runs\/\d+\/artifacts/);
  assert.match(downloadSrc, /DownloadCards/);
  assert.match(downloadCardsSrc, /RELEASE_DOWNLOAD_URLS/);
  assert.match(readmeSrc, /releases\/latest\/download\/Snapid-windows-x64-setup\.exe/);
  assert.match(readmeSrc, /releases\/latest\/download\/Snapid-macos-universal\.dmg/);
  assert.match(readmeSrc, /releases\/latest\/download\/Snapid-linux-x64\.AppImage/);
});

test("landing page images have optimized AVIF/WebP variants within strict size budgets", () => {
  const variantBudgets = [
    ["raw-400.avif", 25_000],
    ["raw-800.avif", 50_000],
    ["raw-400.webp", 30_000],
    ["raw-800.webp", 65_000],
    ["raw.jpg", 120_000],
    ["passport-400.avif", 25_000],
    ["passport-785.avif", 45_000],
    ["passport-400.webp", 30_000],
    ["passport-785.webp", 50_000],
    ["passport.png", 160_000],
    ["sheet-400.avif", 25_000],
    ["sheet-800.avif", 45_000],
    ["sheet-400.webp", 30_000],
    ["sheet-800.webp", 50_000],
    ["sheet.jpg", 80_000],
    ["brand-mark-64.webp", 10_000],
  ];

  for (const [filename, maxBytes] of variantBudgets) {
    for (const dir of ["public", "out"]) {
      const full = path.join(root, dir, "images", filename);
      assert.equal(fs.existsSync(full), true, `Missing optimized image: ${dir}/images/${filename}`);
      const size = fs.statSync(full).size;
      assert.ok(
        size > 0 && size <= maxBytes,
        `${dir}/images/${filename} size ${size}B exceeds budget ${maxBytes}B`
      );
    }
  }

  const indexHtml = fs.readFileSync(path.join(root, "out", "index.html"), "utf8");
  assert.match(indexHtml, /type="image\/avif"/);
  assert.match(indexHtml, /type="image\/webp"/);
  assert.match(indexHtml, /fetchpriority="high"/i);
});

test("transparent @reui/c-button-61 theme toggle is wired across landing and desktop studio", () => {
  const toggleSrc = fs.readFileSync(
    path.join(root, "src", "components", "reui", "c-button-61.tsx"),
    "utf8"
  );
  assert.match(toggleSrc, /bg-transparent/);
  assert.match(toggleSrc, /hover:bg-transparent/);
  assert.match(toggleSrc, /useTheme/);
  assert.match(toggleSrc, /System/);

  const themeSrc = fs.readFileSync(
    path.join(root, "src", "lib", "theme.ts"),
    "utf8"
  );
  assert.match(themeSrc, /"system"/);
  assert.match(themeSrc, /prefers-color-scheme: dark/);

  const layoutSrc = fs.readFileSync(
    path.join(root, "src", "app", "layout.tsx"),
    "utf8"
  );
  assert.match(layoutSrc, /prefers-color-scheme: dark/);
  assert.match(layoutSrc, /"system"/);

  const navbarSrc = fs.readFileSync(
    path.join(root, "src", "components", "landing", "Navbar.tsx"),
    "utf8"
  );
  const topHeaderSrc = fs.readFileSync(
    path.join(root, "src", "components", "studio", "TopHeader.tsx"),
    "utf8"
  );
  assert.match(navbarSrc, /ThemeToggleButton/);
  assert.match(topHeaderSrc, /ThemeToggleButton/);

  const globalsCss = fs.readFileSync(path.join(root, "src", "app", "globals.css"), "utf8");
  assert.match(globalsCss, /@custom-variant dark/);
  assert.match(globalsCss, /html\.dark\s*\{/);

  for (const rel of [
    ["out", "index.html"],
    ["out", "studio", "index.html"],
  ]) {
    const html = fs.readFileSync(path.join(root, ...rel), "utf8");
    assert.match(html, /Toggle theme/);
    assert.match(html, /snapid-theme/);
  }
});

test("custom source-available anti-copy LICENSE is present and wired", () => {
  const licenseTxt = fs.readFileSync(path.join(root, "LICENSE"), "utf8");
  assert.match(licenseTxt, /Snapid Proprietary Source-Available License/);
  assert.match(licenseTxt, /EXCLUSIVE COMMERCIAL & DISTRIBUTION RIGHTS/);
  assert.match(licenseTxt, /STRICTLY PROHIBITED USES/);
  assert.match(licenseTxt, /GitHub/);

  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.equal(pkg.license, "SEE LICENSE IN LICENSE");

  const cargo = fs.readFileSync(path.join(root, "src-tauri", "Cargo.toml"), "utf8");
  assert.match(cargo, /license-file\s*=\s*"\.\.\/LICENSE"/);

  const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  assert.match(readme, /Snapid Proprietary Source-Available License/);
});

test("version metadata is synced across package, Tauri, manifest, and library", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const tauriConf = JSON.parse(
    fs.readFileSync(path.join(root, "src-tauri", "tauri.conf.json"), "utf8")
  );
  const cargoToml = fs.readFileSync(
    path.join(root, "src-tauri", "Cargo.toml"),
    "utf8"
  );
  const publicManifest = JSON.parse(
    fs.readFileSync(path.join(root, "public", "version.json"), "utf8")
  );
  const outManifest = JSON.parse(
    fs.readFileSync(path.join(root, "out", "version.json"), "utf8")
  );

  assert.equal(APP_VERSION, pkg.version);
  assert.equal(tauriConf.version, APP_VERSION);
  assert.match(cargoToml, new RegExp(`version\\s*=\\s*"${APP_VERSION}"`));
  assert.equal(publicManifest.version, APP_VERSION);
  assert.equal(outManifest.version, APP_VERSION);
});

test("semver comparison and update evaluation detect newer releases and platform assets", () => {
  assert.equal(compareSemver("v1.0.1", "1.0.0"), 1);
  assert.equal(compareSemver("1.1.0", "1.0.9"), 1);
  assert.equal(compareSemver("1.1.0-beta.1", "1.1.0"), -1);
  assert.equal(compareSemver("v1.0.0", "1.0.0"), 0);
  assert.equal(isNewerVersion("v1.2.0", "1.0.0"), true);
  assert.equal(isNewerVersion("1.0.0", "1.0.0"), false);

  const sampleAssets = [
    { name: "Passport Photo Studio_1.2.0_x64-setup.exe", downloadUrl: "https://example.com/win.exe", sizeBytes: 100 },
    { name: "Passport Photo Studio_1.2.0_universal.dmg", downloadUrl: "https://example.com/mac.dmg", sizeBytes: 100 },
    { name: "Passport Photo Studio_1.2.0_amd64.AppImage", downloadUrl: "https://example.com/linux.AppImage", sizeBytes: 100 },
  ];

  assert.equal(pickPlatformDownloadUrl(sampleAssets, "Win32"), "https://example.com/win.exe");
  assert.equal(pickPlatformDownloadUrl(sampleAssets, "MacIntel"), "https://example.com/mac.dmg");
  assert.equal(pickPlatformDownloadUrl(sampleAssets, "Linux x86_64"), "https://example.com/linux.AppImage");

  const evaluated = evaluateReleaseAgainstVersion(
    {
      tagName: "v1.2.0",
      releaseName: "Snapid v1.2.0",
      releaseUrl: "https://github.com/suhel6388/Snapid/releases/tag/v1.2.0",
      releaseNotes: "Added batch export.",
      publishedAt: "2026-12-20T00:00:00Z",
      assets: sampleAssets,
    },
    "1.0.0",
    "linux"
  );
  assert.equal(evaluated.status, "update-available");
  assert.equal(evaluated.latestVersion, "1.2.0");
  assert.equal(evaluated.downloadUrl, "https://example.com/linux.AppImage");
});

test("Tauri backend and Studio shell wire check_for_updates and UpdateModal", () => {
  const rustSrc = fs.readFileSync(
    path.join(root, "src-tauri", "src", "lib.rs"),
    "utf8"
  );
  assert.match(rustSrc, /fn check_for_updates/);
  assert.match(rustSrc, /check-updates/);

  const caps = fs.readFileSync(
    path.join(root, "src-tauri", "capabilities", "default.json"),
    "utf8"
  );
  assert.match(caps, /opener:allow-open-url/);

  const shellSrc = fs.readFileSync(
    path.join(root, "src", "components", "studio", "StudioShell.tsx"),
    "utf8"
  );
  assert.match(shellSrc, /UpdateModal/);
  assert.match(shellSrc, /check-updates/);
});

test("adjustment sliders use staged preview processor, rAF coalescing, and isolated subscriptions", () => {
  const procSrc = fs.readFileSync(
    path.join(root, "src", "lib", "image-processing.ts"),
    "utf8"
  );
  assert.match(procSrc, /createSubjectPreviewProcessor/);
  assert.match(procSrc, /DEFAULT_MAX_PREVIEW_DIMENSION/);
  assert.match(procSrc, /applyToneColorPass/);
  assert.match(procSrc, /buildFeatheredThresholdAlpha/);

  const editorSrc = fs.readFileSync(
    path.join(root, "src", "components", "studio", "EditorCanvas.tsx"),
    "utf8"
  );
  assert.match(editorSrc, /createSubjectPreviewProcessor/);
  assert.match(editorSrc, /requestAnimationFrame/);
  assert.match(editorSrc, /FULL_RES_REFINE_DELAY_MS/);
  assert.match(editorSrc, /useStudioStore\.subscribe/);
  assert.doesNotMatch(editorSrc, /useDeferredValue/);

  const sheetSrc = fs.readFileSync(
    path.join(root, "src", "components", "studio", "PrintSheetCanvas.tsx"),
    "utf8"
  );
  assert.match(sheetSrc, /createSubjectPreviewProcessor/);
  assert.match(sheetSrc, /requestAnimationFrame/);
  assert.match(sheetSrc, /useStudioStore\.subscribe/);

  const inspectorSrc = fs.readFileSync(
    path.join(root, "src", "components", "studio", "RightInspector.tsx"),
    "utf8"
  );
  assert.match(inspectorSrc, /const AdjustmentSlider = React\.memo/);
  assert.match(inspectorSrc, /s\.adjustments\[field\]/);
  assert.doesNotMatch(inspectorSrc, /const adjustments = useStudioStore/);

  const primitivesSrc = fs.readFileSync(
    path.join(root, "src", "components", "ui", "primitives.tsx"),
    "utf8"
  );
  assert.match(primitivesSrc, /export const SliderControl = React\.memo/);
});

test("release workflow publishes latest GitHub Releases and canonical download helpers resolve assets", () => {
  const workflowSrc = fs.readFileSync(
    path.join(root, ".github", "workflows", "build.yml"),
    "utf8"
  );
  assert.match(workflowSrc, /softprops\/action-gh-release@v2/);
  assert.match(workflowSrc, /make_latest:\s*\$\{\{/);
  assert.match(workflowSrc, /refs\/heads\/main/);
  assert.match(workflowSrc, /workflow_dispatch/);
  assert.match(workflowSrc, /Snapid-windows-x64-setup\.exe/);
  assert.match(workflowSrc, /Snapid-windows-x64\.msi/);
  assert.match(workflowSrc, /Snapid-macos-universal\.dmg/);
  assert.match(workflowSrc, /Snapid-linux-x64\.AppImage/);
  assert.match(workflowSrc, /Snapid-linux-x64\.deb/);
  assert.doesNotMatch(workflowSrc, /if:\s*startsWith\(github\.ref,\s*'refs\/tags\/v'\)/);

  assert.equal(
    RELEASE_DOWNLOAD_URLS.windowsExe,
    `https://github.com/suhel6388/Snapid/releases/latest/download/${RELEASE_ASSET_NAMES.windowsExe}`
  );

  const canonicalResolved = resolvePlatformDownloadUrls([
    {
      name: RELEASE_ASSET_NAMES.windowsExe,
      downloadUrl: "https://example.com/win.exe",
      sizeBytes: 60_000_000,
    },
    {
      name: RELEASE_ASSET_NAMES.macosDmg,
      downloadUrl: "https://example.com/mac.dmg",
      sizeBytes: 120_000_000,
    },
    {
      name: RELEASE_ASSET_NAMES.checksums,
      downloadUrl: "https://example.com/SHA256SUMS.txt",
      sizeBytes: 512,
    },
  ]);
  assert.equal(canonicalResolved.windowsExe.available, true);
  assert.equal(canonicalResolved.windowsExe.url, "https://example.com/win.exe");
  assert.equal(canonicalResolved.macosDmg.available, true);
  assert.equal(canonicalResolved.linuxAppImage.available, false);
  assert.equal(canonicalResolved.checksumsUrl, "https://example.com/SHA256SUMS.txt");
  assert.equal(formatAssetSize(120 * 1024 * 1024), "120 MB");
  assert.equal(formatAssetSize(58.5 * 1024 * 1024), "58.5 MB");
});

test("outside photo border defaults, thickness clamping, and pixel/mm geometry math", () => {
  assert.equal(DEFAULT_BORDER_SETTINGS.enabled, false);
  assert.equal(DEFAULT_BORDER_SETTINGS.color, DEFAULT_BORDER_COLOR);
  assert.equal(DEFAULT_BORDER_COLOR, "#000000");

  assert.equal(normalizeBorderThicknessMm(0.01), BORDER_MIN_MM);
  assert.equal(normalizeBorderThicknessMm(12), BORDER_MAX_MM);
  assert.equal(normalizeBorderThicknessMm(1.26), 1.3);
  assert.equal(normalizeBorderThicknessMm(Number.NaN), 0.5);

  assert.equal(resolveEffectiveBorderMm(DEFAULT_BORDER_SETTINGS), 0);
  assert.equal(
    resolveEffectiveBorderMm({ enabled: true, thicknessMm: 0.8, color: "#000000" }),
    0.8
  );

  // Disabled border leaves dimensions untouched
  const off = computeBorderedDimensions({
    widthPx: 413,
    heightPx: 531,
    widthMm: 35,
    heightMm: 45,
    dpi: 300,
    border: { enabled: false, thicknessMm: 1.0, color: "#000000" },
  });
  assert.equal(off.borderPx, 0);
  assert.equal(off.outerWidthPx, 413);
  assert.equal(off.outerHeightPx, 531);
  assert.equal(off.outerWidthMm, 35);
  assert.equal(off.outerHeightMm, 45);

  // India 35x45mm + 0.5mm outside border @ 300 DPI -> 6px each side -> 425x543px outer
  const on = computeBorderedDimensions({
    widthPx: 413,
    heightPx: 531,
    widthMm: 35,
    heightMm: 45,
    dpi: 300,
    border: { enabled: true, thicknessMm: 0.5, color: "#000000" },
  });
  assert.equal(on.borderPx, 6);
  assert.equal(on.outerWidthPx, 425);
  assert.equal(on.outerHeightPx, 543);
  assert.ok(on.outerWidthMm > 35.9 && on.outerWidthMm < 36.1);
  assert.ok(on.outerHeightMm > 45.9 && on.outerHeightMm < 46.1);

  // Higher DPI scales border pixel width proportionally while keeping physical size identical
  assert.equal(
    computeBorderWidthPx({ enabled: true, thicknessMm: 0.5, color: "#000000" }, 600),
    12
  );
  assert.equal(
    computeBorderWidthPx({ enabled: true, thicknessMm: 0.1, color: "#000000" }, 150),
    1
  );

  // Live preview border scales accurately to rendered frame width
  assert.equal(
    computePreviewBorderPx({ enabled: false, thicknessMm: 1, color: "#000000" }, 350, 35),
    0
  );
  assert.equal(
    computePreviewBorderPx({ enabled: true, thicknessMm: 1, color: "#000000" }, 350, 35),
    10
  );
  assert.equal(
    computePreviewBorderPx({ enabled: true, thicknessMm: 0.1, color: "#000000" }, 200, 35),
    1
  );
});

test("outside photo border is wired across store, canvas, sheet preview, inspector, and exports", () => {
  const procSrc = fs.readFileSync(
    path.join(root, "src", "lib", "image-processing.ts"),
    "utf8"
  );
  assert.match(procSrc, /drawOutsideBorderRects/);
  assert.match(procSrc, /borderEnabled\?: boolean/);
  assert.match(procSrc, /ctx\.clip\(\)/);

  const storeSrc = fs.readFileSync(
    path.join(root, "src", "store", "studio-store.ts"),
    "utf8"
  );
  assert.match(storeSrc, /border: PhotoBorderSettings/);
  assert.match(storeSrc, /updateBorder:/);
  assert.match(storeSrc, /toggleBorder:/);
  assert.match(storeSrc, /resetBorder:/);

  const controlSrc = fs.readFileSync(
    path.join(root, "src", "components", "studio", "PhotoBorderControl.tsx"),
    "utf8"
  );
  assert.match(controlSrc, /Add Black Border/);
  assert.match(controlSrc, /Remove Border/);
  assert.match(controlSrc, /BORDER_THICKNESS_PRESETS/);

  const editorSrc = fs.readFileSync(
    path.join(root, "src", "components", "studio", "EditorCanvas.tsx"),
    "utf8"
  );
  assert.match(editorSrc, /computePreviewBorderPx/);
  assert.match(editorSrc, /Outside Solid Border/);

  const sheetSrc = fs.readFileSync(
    path.join(root, "src", "components", "studio", "PrintSheetCanvas.tsx"),
    "utf8"
  );
  assert.match(sheetSrc, /next\.border !== prev\.border/);
  assert.match(sheetSrc, /borderEnabled:/);

  const shellSrc = fs.readFileSync(
    path.join(root, "src", "components", "studio", "StudioShell.tsx"),
    "utf8"
  );
  assert.match(shellSrc, /computeBorderedDimensions/);
  assert.match(shellSrc, /physicalWidthMm:\s*bordered\.outerWidthMm/);
  assert.match(shellSrc, /borderEnabled:\s*bordered\.borderPx > 0/);

  const inspectorSrc = fs.readFileSync(
    path.join(root, "src", "components", "studio", "RightInspector.tsx"),
    "utf8"
  );
  assert.match(inspectorSrc, /<PhotoBorderControl/);
  assert.match(inspectorSrc, /<BorderQuickToggle/);
});
