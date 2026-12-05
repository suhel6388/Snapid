import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";

const require = createRequire(import.meta.url);
const args = process.argv.slice(2);

let tauriCli = null;
let loadError = null;

try {
  tauriCli = require("@tauri-apps/cli");
} catch (err) {
  loadError = err;
}

if (tauriCli && typeof tauriCli.run === "function") {
  Promise.resolve(tauriCli.run(args)).catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  // Fallback to Rust-installed `cargo tauri` when Node native `.node` addon is blocked by OS policy
  const cargoCheck = spawnSync("cargo", ["tauri", "--version"], {
    stdio: "ignore",
    shell: process.platform === "win32",
  });

  if (cargoCheck.status === 0) {
    const res = spawnSync("cargo", ["tauri", ...args], {
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    process.exit(res.status ?? 1);
  }

  const causeMsg = loadError?.cause?.message || loadError?.message || "Unknown error";
  console.error("\n[Passport Photo Studio] Tauri CLI could not start:");
  console.error(`  ${causeMsg.trim()}\n`);
  console.error("Why this happened:");
  console.error("  Windows Application Control (Smart App Control) blocked the unsigned .node addon");
  console.error("  in node_modules/@tauri-apps/cli-win32-x64-msvc.\n");
  console.error("How to fix:");
  console.error("  1. For frontend preview in browser: run `pnpm dev` (http://localhost:3000).");
  console.error("  2. For native Windows Tauri build: install Visual Studio C++ Build Tools,");
  console.error("     install the Rust CLI (`cargo install tauri-cli --version ^2`),");
  console.error("     and re-run `pnpm tauri:dev` or `pnpm tauri:build` (this script falls back to `cargo tauri`).");
  console.error("  3. Or push to GitHub to build Windows/macOS/Linux installers via .github/workflows/build.yml.\n");
  process.exit(1);
}
