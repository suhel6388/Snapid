# Passport Photo Studio

Offline-first cross-platform desktop application for creating Indian and international passport/ID photos, powered by **Tauri 2**, **Next.js (static export)**, **React Konva**, **ONNX Runtime Web**, and **Rust**.

## Key Features

- **100% Offline & Private**: Photographs never leave your machine. Zero servers, zero cloud APIs, zero databases.
- **Bundled Default AI + On-Demand Optional Models**:
  - **BRIA RMBG-1.4 (Quantized, 44 MB)** — Bundled offline by default for instant background removal out of the box.
  - **Optional Models (Selectable via Dropdown & Downloaded Locally on Demand)**:
    - **BRIA RMBG-1.4 (Full Precision, 176 MB)** — Maximum edge accuracy
    - **MODNet Portrait Matting (25 MB)** — Lightweight human portrait model
    - **U2-Netp Ultra-Light (4.6 MB)** — Ultra-fast model for low-spec hardware
  - Automatic **WebGPU** acceleration with **WASM CPU** fallback.
- **Interactive Studio Canvas**:
  - Pan, zoom, rotate, straighten, flip horizontal, and live biometric passport alignment guides (Crown, Eye Line, Chin Zone).
  - Manual **Erase** & **Restore** mask refinement brush with Undo/Redo (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`).
  - Edge threshold, feathering, brightness, contrast, saturation, and warmth controls.
- **Indian & International Templates + Custom Sizes**:
  - India Passport & Visa (`35×45 mm`), India OCI / 2×2 (`51×51 mm`), India PAN (`25×35 mm`), US (`2×2 in`), UK/Schengen (`35×45 mm`), Canada (`50×70 mm`), Australia, China, Japan, UAE, and Custom (`mm` / `in` / `px` at 300/600 DPI).
- **Printable 4×6 & A4 Photo Sheets**:
  - High-DPI (`300 DPI`) layout generator for `4×6 in`, `A4`, `5×7 in`, and `US Letter` with configurable margins, gaps, copy count, and cut marks.
  - Export as **JPEG**, **PNG**, or exact-scale **PDF** directly via native OS dialogs or quick-save folders.

## Development Commands

```bash
# Install dependencies and sync local ONNX Runtime WASM assets
pnpm install

# Verify all 4 local ONNX models in public/models/
pnpm models:verify

# Run Next.js frontend in development mode
pnpm dev

# Run Tauri 2 desktop app in development mode
pnpm tauri:dev

# Typecheck, test, and build static Next.js export (out/)
pnpm typecheck
pnpm test
pnpm build
```

## Production Packaging Commands

### Windows (NSIS `.exe` & MSI `.msi`)
Requires Rust (`x86_64-pc-windows-msvc`), Visual Studio C++ Build Tools, and WebView2:
```bash
pnpm tauri:build:win
```

### macOS (`.app` & `.dmg` for Apple Silicon + Intel)
Requires Xcode Command Line Tools and Rust targets `aarch64-apple-darwin` & `x86_64-apple-darwin`:
```bash
pnpm tauri:build:mac
```

### Linux (`.deb` & `.AppImage`)
Requires `libwebkit2gtk-4.1-dev`, `libappindicator3-dev`, `librsvg2-dev`, `patchelf`:
```bash
pnpm tauri:build:linux
```

### Docker Compose (Next.js & Tauri-Only Container)
Start the Next.js frontend container (`http://localhost:3000`):
```bash
docker compose up next
```

Run the Tauri-only container (installs Node + Rust + WebKitGTK dependencies and builds Linux `.deb` / `.AppImage` bundles):
```bash
docker compose run --rm tauri
```

Run Tauri in dev mode inside the container (using Xvfb/X11):
```bash
TAURI_MODE=dev docker compose up tauri
```

Automated cross-platform builds are also configured in `.github/workflows/build.yml`.
