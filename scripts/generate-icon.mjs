import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const logoPath = path.join(root, "public", "logo.png");
const svgPath = path.join(root, "scripts", "app-icon.svg");
const pngPath = path.join(root, "scripts", "app-icon.png");
const brandMarkPath = path.join(root, "public", "brand-mark.png");
const brandBannerPath = path.join(root, "public", "brand-banner.png");
const appIconPath = path.join(root, "src", "app", "icon.png");
const iconsDir = path.join(root, "src-tauri", "icons");

fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(path.dirname(brandMarkPath), { recursive: true });
fs.mkdirSync(path.dirname(appIconPath), { recursive: true });

async function buildMasterSquareFromLogo() {
  // Crop the centered geometric Snapid emblem (above the wordmark) and key out #121212 bg
  const crop = await sharp(logoPath)
    .extract({ left: 1019, top: 323, width: 680, height: 608 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { data, info } = crop;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const diff = Math.abs(r - 18) + Math.abs(g - 18) + Math.abs(b - 18);
    if (diff <= 14) {
      data[i + 3] = 0;
    } else if (diff < 46) {
      data[i + 3] = Math.round(((diff - 14) / 32) * 255);
    }
  }

  const emblemPng = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .resize(720, 644, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const squircleBgSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#11131b"/>
          <stop offset="100%" stop-color="#171a26"/>
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stop-color="#6366f1" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect x="24" y="24" width="976" height="976" rx="224" fill="url(#bg)" stroke="#ffffff" stroke-opacity="0.1" stroke-width="6"/>
      <rect x="24" y="24" width="976" height="976" rx="224" fill="url(#glow)"/>
    </svg>
  `);

  return sharp(squircleBgSvg)
    .composite([{ input: emblemPng, gravity: "center" }])
    .png()
    .toBuffer();
}

async function buildCleanBannerFromLogo() {
  // Crop centered emblem + SNAPID wordmark, excluding bottom-right watermark
  await sharp(logoPath)
    .extract({ left: 556, top: 250, width: 1640, height: 1040 })
    .resize(900, 570, { fit: "cover" })
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(brandBannerPath);
}

let masterBuffer;
if (fs.existsSync(logoPath)) {
  masterBuffer = await buildMasterSquareFromLogo();
  await buildCleanBannerFromLogo();
} else if (fs.existsSync(pngPath)) {
  masterBuffer = fs.readFileSync(pngPath);
} else {
  masterBuffer = await sharp(fs.readFileSync(svgPath)).resize(1024, 1024).png().toBuffer();
}

await sharp(masterBuffer).resize(1024, 1024).png({ compressionLevel: 9 }).toFile(pngPath);
await sharp(masterBuffer).resize(256, 256).png({ compressionLevel: 9, palette: true }).toFile(brandMarkPath);
await sharp(masterBuffer).resize(256, 256).png({ compressionLevel: 9, palette: true }).toFile(appIconPath);

const renderPng = async (size) =>
  sharp(masterBuffer).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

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

console.log("Generated Snapid brand marks, web favicon, and Tauri platform icons.");
