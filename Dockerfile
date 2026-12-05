# syntax=docker/dockerfile:1

FROM node:22-bookworm AS base
WORKDIR /app
RUN npm install -g pnpm@12.18.0

# ------------------------------------------------------------
# Stage 1: Next.js Frontend Container
# ------------------------------------------------------------
FROM base AS next
ENV NEXT_TELEMETRY_DISABLED=1
EXPOSE 3000
CMD ["sh", "-c", "pnpm install && node scripts/copy-ort-assets.mjs && node scripts/ensure-default-model.mjs && pnpm exec next dev --hostname 0.0.0.0 --port 3000"]

# ------------------------------------------------------------
# Stage 2: Tauri 2 Desktop Build & Runtime Container (Linux)
# ------------------------------------------------------------
FROM base AS tauri
ENV DEBIAN_FRONTEND=noninteractive \
    NEXT_TELEMETRY_DISABLED=1 \
    CARGO_HOME=/usr/local/cargo \
    RUSTUP_HOME=/usr/local/rustup \
    PATH=/usr/local/cargo/bin:$PATH

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    wget \
    file \
    patchelf \
    pkg-config \
    libssl-dev \
    libwebkit2gtk-4.1-dev \
    libgtk-3-dev \
    libayatana-appindicator3-dev \
    librsvg2-dev \
    libxdo-dev \
    xdg-utils \
    xvfb \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain stable \
    && rustc --version \
    && cargo --version

# Default: install deps, verify models/tests, and build Linux Tauri bundles (.deb & .AppImage)
# Set TAURI_MODE=dev to launch `tauri dev` under Xvfb/X11 instead.
CMD ["sh", "-c", "pnpm install && node scripts/copy-ort-assets.mjs && node scripts/ensure-default-model.mjs && if [ \"$TAURI_MODE\" = \"dev\" ]; then xvfb-run -a pnpm tauri:dev; else pnpm typecheck && pnpm test && pnpm build && pnpm tauri:build:linux; fi"]
