import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

const modelsDir = path.join(process.cwd(), "public", "models");
const targetPath = path.join(modelsDir, "rmbg-1.4-quantized.onnx");
const minBytes = 40_000_000;
const modelUrl =
  "https://huggingface.co/briaai/RMBG-1.4/resolve/main/onnx/model_quantized.onnx";

fs.mkdirSync(modelsDir, { recursive: true });

if (fs.existsSync(targetPath) && fs.statSync(targetPath).size >= minBytes) {
  process.exit(0);
}

console.log("[ensure-default-model] Downloading default offline model (rmbg-1.4-quantized.onnx, ~44 MB)...");
const res = await fetch(modelUrl);
if (!res.ok || !res.body) {
  throw new Error(`Failed to download default model: HTTP ${res.status}`);
}

const tmpPath = `${targetPath}.part`;
await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(tmpPath));
fs.renameSync(tmpPath, targetPath);

const size = fs.statSync(targetPath).size;
console.log(`[ensure-default-model] Ready: ${(size / 1024 / 1024).toFixed(2)} MB`);
