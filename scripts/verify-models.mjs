import fs from "node:fs";
import path from "node:path";

const modelsDir = path.join(process.cwd(), "public", "models");
const expected = [
  { file: "rmbg-1.4-quantized.onnx", minBytes: 40_000_000, label: "BRIA RMBG-1.4 (Quantized)" },
  { file: "rmbg-1.4.onnx", minBytes: 150_000_000, label: "BRIA RMBG-1.4 (Full FP32)" },
  { file: "modnet.onnx", minBytes: 20_000_000, label: "MODNet Portrait Matting" },
  { file: "u2netp.onnx", minBytes: 4_000_000, label: "U2-Netp Ultra-Light" },
];

let failed = false;
for (const m of expected) {
  const full = path.join(modelsDir, m.file);
  if (!fs.existsSync(full)) {
    console.error(`MISSING: ${m.label} (${full})`);
    failed = true;
    continue;
  }
  const size = fs.statSync(full).size;
  if (size < m.minBytes) {
    console.error(`INVALID SIZE: ${m.label} (${size} bytes < ${m.minBytes})`);
    failed = true;
    continue;
  }
  console.log(`OK: ${m.label} -> ${(size / 1024 / 1024).toFixed(2)} MB`);
}

if (failed) {
  process.exit(1);
}
