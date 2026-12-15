<p align="center">
  <img src="public/brand-banner.png" alt="Snapid — Passport Photo Studio" width="380" />
</p>

# Snapid · Passport Photo Studio

Offline-first cross-platform desktop application for creating Indian and international passport/ID photos, powered by **Tauri 2**, **Next.js (static export)**, **React Konva**, **ONNX Runtime Web**, and **Rust**.

## Download Desktop Installers (v1.0.0)

Download prebuilt installers directly from the latest **[Build & Package Run (#152)](https://github.com/suhel6388/Snapid/actions/runs/49560868819)** artifacts (GitHub sign-in required for Actions artifacts) or **[GitHub Releases](https://github.com/suhel6388/Snapid/releases/latest)**:

| Platform | Installer File | Size | SHA-256 | Download |
| :--- | :--- | ---: | :--- | :--- |
| **Linux (AppImage)** | `Passport Photo Studio_1.0.0_amd64.AppImage` | 135.36 MB | `d93dd0e401a021a493e08aeb293fec91783696af365acaab4f0330cb89cf42e3` | [Download Linux](https://github.com/suhel6388/Snapid/actions/runs/49560868819/artifacts/16892155763) |
| **Linux (Debian/Ubuntu)** | `Passport Photo Studio_1.0.0_amd64.deb` | 61.12 MB | `a210f9e57ac2a4c2c4226dc42be3caf8fcb16142bec3ce22568797c5ff7449be` | [Download Linux](https://github.com/suhel6388/Snapid/actions/runs/49560868819/artifacts/16892155763) |
| **macOS (Universal Apple Silicon + Intel)** | `Passport Photo Studio_1.0.0_universal.dmg` | 119.45 MB | `8124bb344c01695fc124dbff846d3751ba71bc7a5b9fb56468da0d902877f636` | [Download macOS](https://github.com/suhel6388/Snapid/actions/runs/49560868819/artifacts/16892094180) |
| **Windows (NSIS Installer)** | `Passport Photo Studio_1.0.0_x64-setup.exe` | 58.10 MB | `fca6cac142404d217b16713f805360d662ca9bfbcca1d13e67cebd39cbbc7dfd` | [Download Windows](https://github.com/suhel6388/Snapid/actions/runs/49560868819/artifacts/16892460733) |
| **Windows (MSI Installer)** | `Passport Photo Studio_1.0.0_x64_en-US.msi` | 59.21 MB | `dd7715d6995aa94c1141af34c8c13f6ad2b6a7f4ce553ed18bb7d403564a98bc` | [Download Windows](https://github.com/suhel6388/Snapid/actions/runs/49560868819/artifacts/16892460733) |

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
