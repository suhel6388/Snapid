<p align="center">
  <img src="public/brand-banner.png" alt="Snapid — Passport Photo Studio" width="380" />
</p>

# Snapid · Passport Photo Studio

Offline-first cross-platform desktop application for creating Indian and international passport/ID photos, powered by **Tauri 2**, **Next.js (static export)**, **React Konva**, **ONNX Runtime Web**, and **Rust**.

## Download Desktop Installers (v1.0.0)

Download prebuilt installers directly from the latest **[Build & Package Run](https://github.com/suhel6388/Snapid/actions/runs/47789573049)** artifacts (GitHub sign-in required for Actions artifacts) or **[GitHub Releases](https://github.com/suhel6388/Snapid/releases/latest)**:

| Platform | Installer File | Size | SHA-256 | Download |
| :--- | :--- | ---: | :--- | :--- |
| **Linux (AppImage)** | `Passport Photo Studio_1.0.0_amd64.AppImage` | 131.33 MB | `14c5add0d07c23c3f7be17149bfb06e861e8414745d1835d1cec1c84e1e1d6d1` | [Download Linux](https://github.com/suhel6388/Snapid/actions/runs/47789573049/artifacts/16046556273) |
| **Linux (Debian/Ubuntu)** | `Passport Photo Studio_1.0.0_amd64.deb` | 188 MB | `edbe813796b731f66d53712c1356487c4c8eafae56ae2b95f84ae77dda0e7a2e` | [Download Linux](https://github.com/suhel6388/Snapid/actions/runs/47789573049/artifacts/16046556273) |
| **macOS (Universal Apple Silicon + Intel)** | `Passport Photo Studio_1.0.0_universal.dmg` | 221 MB | `213831e8efd0b3186b92f682d673960080be05516ed7fbd23e458fcf3633651c` | [Download macOS](https://github.com/suhel6388/Snapid/actions/runs/47789573049/artifacts/16046462823) |
| **Windows (NSIS Installer)** | `Passport Photo Studio_1.0.0_x64-setup.exe` | 54.04 MB | `1340c4f55e84230d531b8ffaf93bb9e600d27a46c5a924ef2d2bad44a0d941db` | [Download Windows](https://github.com/suhel6388/Snapid/actions/runs/47789573049/artifacts/16045553647) |
| **Windows (MSI Installer)** | `Passport Photo Studio_1.0.0_x64_en-US.msi` | 109.10 MB | `cac30848b89b23fbfc087d65cd3cd1bdf7198d5b3589c8118b53ed59484adf30` | [Download Windows](https://github.com/suhel6388/Snapid/actions/runs/47789573049/artifacts/16045553647) |

### Quick Install & Checksum Verification
- **Linux AppImage:**
  ```bash
  sha256sum "Passport Photo Studio_1.0.0_amd64.AppImage"
  chmod +x "Passport Photo Studio_1.0.0_amd64.AppImage"
  ./"Passport Photo Studio_1.0.0_amd64.AppImage"
  ```
- **Linux `.deb`:**
  ```bash
  sudo apt install ./"Passport Photo Studio_1.0.0_amd64.deb"
  ```
- **macOS `.dmg`:** Open the `.dmg` and drag **Passport Photo Studio** to **Applications** (supports both Apple Silicon and Intel Macs).
- **Windows `.exe` / `.msi`:** Run either installer (`x64-setup.exe` for per-user setup or `x64_en-US.msi` for standard Windows Installer).

> **Note:** Every push automatically builds and uploads these packages under **GitHub Actions → Artifacts**, and pushing a `v*` tag (e.g. `git tag v1.0.0 && git push origin v1.0.0`) publishes them directly to **GitHub Releases** alongside `SHA256SUMS.txt`.

## Key Feature

- **100% Offline & Private**: Photographs never leave your machine. Zero servers, zero cloud API,  zero databases.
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

## License

Copyright © 2026 Snapid (`suhel6388`). All rights reserved.

Snapid is **source-available** under the [Snapid Proprietary Source-Available License (v1.1)](./LICENSE):
- **Allowed (Non-Commercial):** Personal non-commercial use of official releases, reading the source code for security/privacy verification, and submitting Pull Requests back to `suhel6388/Snapid`.
- **Exclusive to Author:** Only the creator (`suhel6388`) holds the right to distribute, monetize, sell, or earn revenue from Snapid.
- **Prohibited:** Copying, cloning, re-uploading, mirroring, redistributing, rebranding, or commercially exploiting Snapid (or derivatives) on GitHub or any other platform without a signed commercial license from the author.
