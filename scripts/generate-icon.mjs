import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const svgPath = path.join(root, "scripts", "app-icon.svg");
const pngPath = path.join(root, "scripts", "app-icon.png");
const iconsDir = path.join(root, "src-tauri", "icons");

fs.mkdirSync(iconsDir, { recursive: true });
const svgBuffer = fs.readFileSync(svgPath);

await sharp(svgBuffer).resize(1024, 1024).png().toFile(pngPath);

const renderPng = async (size) =>
  sharp(svgBuffer).resize(size, size).png().toBuffer();

// Standard PNG icons for Tauri
await fs.promises.writeFile(path.join(iconsDir, "32x32.png"), await renderPng(32));
await fs.promises.writeFile(path.join(iconsDir, "128x128.png"), await renderPng(128));
await fs.promises.writeFile(path.join(iconsDir, "128x128@2x.png"), await renderPng(256));
await fs.promises.writeFile(path.join(iconsDir, "icon.png"), await renderPng(512));

// Build multi-resolution Windows .ico (PNG-encoded entries)
const icoSizes = [16, 32, 48, 64, 128, 256];
const icoImages = await Promise.all(icoSizes.map((s) => renderPng(s)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type 1 = ICO
header.writeUInt16LE(icoSizes.length, 4);

const entries = [];
let offset = 6 + icoSizes.length * 16;
for (let i = 0; i < icoSizes.length; i++) {
  const size = icoSizes[i];
  const img = icoImages[i];
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size === 256 ? 0 : size, 0);
  entry.writeUInt8(size === 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4); // planes
  entry.writeUInt16LE(32, 6); // bpp
  entry.writeUInt32LE(img.length, 8);
  entry.writeUInt32LE(offset, 12);
  entries.push(entry);
  offset += img.length;
}
await fs.promises.writeFile(
  path.join(iconsDir, "icon.ico"),
  Buffer.concat([header, ...entries, ...icoImages])
);

// Build macOS .icns (modern PNG-wrapped icon types)
const icnsSpecs = [
  { type: "icp4", size: 16 },
  { type: "icp5", size: 32 },
  { type: "ic07", size: 128 },
  { type: "ic08", size: 256 },
  { type: "ic09", size: 512 },
  { type: "ic10", size: 1024 },
];
const icnsChunks = [];
let totalIcnsSize = 8;
for (const spec of icnsSpecs) {
  const png = await renderPng(spec.size);
  const chunkHeader = Buffer.alloc(8);
  chunkHeader.write(spec.type, 0, 4, "ascii");
  chunkHeader.writeUInt32BE(png.length + 8, 4);
  icnsChunks.push(chunkHeader, png);
  totalIcnsSize += png.length + 8;
}
const icnsHeader = Buffer.alloc(8);
icnsHeader.write("icns", 0, 4, "ascii");
icnsHeader.writeUInt32BE(totalIcnsSize, 4);
await fs.promises.writeFile(
  path.join(iconsDir, "icon.icns"),
  Buffer.concat([icnsHeader, ...icnsChunks])
);

console.log("Generated all Tauri platform icons in src-tauri/icons/");
