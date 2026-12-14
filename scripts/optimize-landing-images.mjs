import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const imagesDir = path.join(root, "public", "images");

const TARGETS = [
  {
    name: "raw",
    source: path.join(imagesDir, "raw.jpg"),
    fallbackExt: "jpg",
    widths: [400, 800],
    maxFallbackWidth: 800,
    hasAlpha: false,
    avifQuality: 55,
    webpQuality: 78,
    jpegQuality: 80,
    blurPlaceholder: true,
  },
  {
    name: "passport",
    source: path.join(imagesDir, "passport.png"),
    fallbackExt: "png",
    widths: [400, 785],
    maxFallbackWidth: 785,
    hasAlpha: true,
    avifQuality: 62,
    webpQuality: 82,
    pngQuality: 85,
    blurPlaceholder: false,
  },
  {
    name: "sheet",
    source: path.join(imagesDir, "sheet.jpg"),
    fallbackExt: "jpg",
    widths: [400, 800],
    maxFallbackWidth: 800,
    hasAlpha: false,
    avifQuality: 55,
    webpQuality: 78,
    jpegQuality: 80,
    blurPlaceholder: true,
  },
  {
    name: "brand-mark",
    source: path.join(root, "public", "brand-mark.png"),
    fallbackExt: null,
    widths: [64],
    maxFallbackWidth: null,
    hasAlpha: true,
    skipAvif: true,
    webpQuality: 86,
    blurPlaceholder: false,
  },
];

async function writeIfSmallerOrNew(targetPath, buffer) {
  const tempPath = `${targetPath}.tmp`;
  fs.writeFileSync(tempPath, buffer);
  fs.renameSync(tempPath, targetPath);
}

async function optimizeTarget(target) {
  const inputBuffer = fs.readFileSync(target.source);
  const baseMeta = await sharp(inputBuffer).rotate().metadata();
  const variantOutputs = [];

  for (const width of target.widths) {
    const resized = sharp(inputBuffer)
      .rotate()
      .resize({ width, withoutEnlargement: true });

    let avifBytes = null;
    if (!target.skipAvif) {
      const { data: avifBuf, info: avifInfo } = await resized
        .clone()
        .avif({ quality: target.avifQuality, effort: 6 })
        .toBuffer({ resolveWithObject: true });

      const avifPath = path.join(imagesDir, `${target.name}-${avifInfo.width}.avif`);
      await writeIfSmallerOrNew(avifPath, avifBuf);
      avifBytes = avifBuf.length;
    }

    const { data: webpBuf, info: webpInfo } = await resized
      .clone()
      .webp({
        quality: target.webpQuality,
        alphaQuality: target.hasAlpha ? 92 : undefined,
        effort: 6,
      })
      .toBuffer({ resolveWithObject: true });

    const webpPath = path.join(imagesDir, `${target.name}-${webpInfo.width}.webp`);
    await writeIfSmallerOrNew(webpPath, webpBuf);

    variantOutputs.push({
      width: webpInfo.width,
      height: webpInfo.height,
      avifBytes,
      webpBytes: webpBuf.length,
    });
  }

  let fallbackInfo = null;
  if (target.fallbackExt && target.maxFallbackWidth) {
    const pipeline = sharp(inputBuffer)
      .rotate()
      .resize({ width: target.maxFallbackWidth, withoutEnlargement: true });

    let fallbackResult;
    if (target.fallbackExt === "jpg") {
      fallbackResult = await pipeline
        .jpeg({
          quality: target.jpegQuality,
          progressive: true,
          mozjpeg: true,
        })
        .toBuffer({ resolveWithObject: true });
    } else {
      fallbackResult = await pipeline
        .png({
          compressionLevel: 9,
          palette: true,
          quality: target.pngQuality,
        })
        .toBuffer({ resolveWithObject: true });
    }

    const fallbackPath = path.join(imagesDir, `${target.name}.${target.fallbackExt}`);
    // Only overwrite fallback if it's smaller or we resized a large source
    if (
      fallbackResult.data.length < inputBuffer.length ||
      (baseMeta.width ?? 0) > target.maxFallbackWidth
    ) {
      await writeIfSmallerOrNew(fallbackPath, fallbackResult.data);
    }
    fallbackInfo = {
      path: fallbackPath,
      width: fallbackResult.info.width,
      height: fallbackResult.info.height,
      bytes: fs.statSync(fallbackPath).size,
    };
  }

  let blurDataURL = null;
  if (target.blurPlaceholder) {
    const blurBuf = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 16 })
      .webp({ quality: 45 })
      .toBuffer();
    blurDataURL = `data:image/webp;base64,${blurBuf.toString("base64")}`;
  }

  return {
    name: target.name,
    sourceBytes: inputBuffer.length,
    sourceDimensions: `${baseMeta.width}x${baseMeta.height}`,
    variants: variantOutputs,
    fallback: fallbackInfo,
    blurDataURL,
  };
}

async function main() {
  fs.mkdirSync(imagesDir, { recursive: true });
  const results = [];
  for (const target of TARGETS) {
    results.push(await optimizeTarget(target));
  }
  console.log(JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
