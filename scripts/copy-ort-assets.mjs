import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const ortDist = path.join(root, "node_modules", "onnxruntime-web", "dist");
const publicOrt = path.join(root, "public", "ort");

if (!fs.existsSync(ortDist)) {
  console.warn("[copy-ort-assets] onnxruntime-web/dist not found yet; skipping.");
  process.exit(0);
}

fs.mkdirSync(publicOrt, { recursive: true });

const files = fs.readdirSync(ortDist).filter((file) => {
  return (
    file.endsWith(".wasm") ||
    file.endsWith(".mjs") ||
    file.endsWith(".js")
  );
});

let copied = 0;
for (const file of files) {
  const src = path.join(ortDist, file);
  const dst = path.join(publicOrt, file);
  const srcStat = fs.statSync(src);
  if (fs.existsSync(dst)) {
    const dstStat = fs.statSync(dst);
    if (dstStat.size === srcStat.size && dstStat.mtimeMs >= srcStat.mtimeMs) {
      continue;
    }
  }
  fs.copyFileSync(src, dst);
  copied++;
}

console.log(`[copy-ort-assets] Synced ${files.length} ONNX Runtime assets (${copied} updated) -> public/ort/`);
