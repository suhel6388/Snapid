import { buildSinglePagePdfFromJpeg } from "./pdf-export";
import { computePrintSheetLayout, type PrintPaperPreset } from "./templates";

export interface ImageAdjustments {
  brightness: number; // -50..50
  contrast: number; // -50..50
  saturation: number; // -50..50
  warmth: number; // -50..50
}

export interface PhotoTransform {
  /** Normalized offset relative to frame center (in frame-pixel units at 1x) */
  offsetX: number;
  offsetY: number;
  /** Scale multiplier where 1 = cover-fit */
  scale: number;
  /** Rotation in degrees */
  rotation: number;
  flipX: boolean;
}

export interface LoadedPhoto {
  fileName: string;
  objectUrl: string;
  /** Working canvas (capped at 2400px longest side for responsive studio editing & 300-DPI passport crispness) */
  workingCanvas: HTMLCanvasElement;
  originalWidth: number;
  originalHeight: number;
  workingWidth: number;
  workingHeight: number;
}

const MAX_WORKING_DIMENSION = 2400;

export async function loadImageFromBytes(
  bytes: Uint8Array,
  fileName: string,
  mimeType = "image/jpeg"
): Promise<LoadedPhoto> {
  const safeBuffer = new Uint8Array(bytes).buffer;
  const blob = new Blob([safeBuffer], { type: mimeType });
  return loadImageFromBlob(blob, fileName);
}

export async function loadImageFromBlob(
  blob: Blob,
  fileName: string
): Promise<LoadedPhoto> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await decodeImage(objectUrl);
    const originalWidth = img.naturalWidth || img.width;
    const originalHeight = img.naturalHeight || img.height;

    if (!originalWidth || !originalHeight) {
      throw new Error("The selected file has invalid image dimensions.");
    }

    const longest = Math.max(originalWidth, originalHeight);
    const downscale =
      longest > MAX_WORKING_DIMENSION ? MAX_WORKING_DIMENSION / longest : 1;
    const workingWidth = Math.max(1, Math.round(originalWidth * downscale));
    const workingHeight = Math.max(1, Math.round(originalHeight * downscale));

    const workingCanvas = document.createElement("canvas");
    workingCanvas.width = workingWidth;
    workingCanvas.height = workingHeight;
    const ctx = workingCanvas.getContext("2d");
    if (!ctx) {
      throw new Error("Unable to create working image canvas.");
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, workingWidth, workingHeight);

    return {
      fileName,
      objectUrl,
      workingCanvas,
      originalWidth,
      originalHeight,
      workingWidth,
      workingHeight,
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export function disposeLoadedPhoto(photo: LoadedPhoto | null): void {
  if (!photo) return;
  try {
    URL.revokeObjectURL(photo.objectUrl);
  } catch {
    // ignore
  }
  photo.workingCanvas.width = 0;
  photo.workingCanvas.height = 0;
}

function decodeImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to decode image file. Use PNG, JPEG, WebP, or BMP."));
    img.src = src;
  });
}

/**
 * Generates a composite foreground canvas with optional AI alpha mask,
 * feather/threshold refinement, and color adjustments applied.
 */
export function buildProcessedSubjectCanvas(params: {
  sourceCanvas: HTMLCanvasElement;
  alphaMask: Uint8ClampedArray | null;
  maskThreshold: number; // 0..100 (default 50 = neutral)
  maskFeather: number; // 0..12 px
  adjustments: ImageAdjustments;
}): HTMLCanvasElement {
  const { sourceCanvas, alphaMask, maskThreshold, maskFeather, adjustments } = params;
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;

  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const outCtx = out.getContext("2d", { willReadFrequently: true });
  if (!outCtx) return out;

  // Apply standard brightness / contrast / saturation via canvas filter when supported
  const b = 100 + adjustments.brightness;
  const c = 100 + adjustments.contrast;
  const s = 100 + adjustments.saturation;
  outCtx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
  outCtx.drawImage(sourceCanvas, 0, 0);
  outCtx.filter = "none";

  const needsPixelPass = Boolean(alphaMask) || adjustments.warmth !== 0;
  if (!needsPixelPass) {
    return out;
  }

  let featheredMask = alphaMask;
  if (alphaMask && maskFeather > 0) {
    featheredMask = boxBlurAlpha(alphaMask, w, h, Math.round(maskFeather));
  }

  const imgData = outCtx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const warmthShift = adjustments.warmth * 0.6;
  // Threshold shift: 50 is neutral (0 offset). Lower keeps more edge, higher tightens cutout.
  const thresholdBias = (maskThreshold - 50) * 1.8;

  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    if (warmthShift !== 0) {
      data[i] = clampByte(data[i] + warmthShift);
      data[i + 2] = clampByte(data[i + 2] - warmthShift);
    }
    if (featheredMask) {
      let a = featheredMask[p];
      if (thresholdBias !== 0) {
        // Contrast curve around 128 shifted by bias
        a = clampByte((a - 128 - thresholdBias) * 1.45 + 128);
      }
      data[i + 3] = Math.round((data[i + 3] * a) / 255);
    }
  }

  outCtx.putImageData(imgData, 0, 0);
  return out;
}

function boxBlurAlpha(
  mask: Uint8ClampedArray,
  w: number,
  h: number,
  radius: number
): Uint8ClampedArray {
  if (radius <= 0) return mask;
  const r = Math.min(10, radius);
  const tmp = new Uint8ClampedArray(mask.length);
  const dst = new Uint8ClampedArray(mask.length);
  const windowSize = r * 2 + 1;

  // Horizontal pass
  for (let y = 0; y < h; y++) {
    const rowOffset = y * w;
    let sum = 0;
    for (let k = -r; k <= r; k++) {
      const x = Math.min(w - 1, Math.max(0, k));
      sum += mask[rowOffset + x];
    }
    for (let x = 0; x < w; x++) {
      tmp[rowOffset + x] = Math.round(sum / windowSize);
      const addX = Math.min(w - 1, x + r + 1);
      const subX = Math.max(0, x - r);
      sum += mask[rowOffset + addX] - mask[rowOffset + subX];
    }
  }

  // Vertical pass
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let k = -r; k <= r; k++) {
      const y = Math.min(h - 1, Math.max(0, k));
      sum += tmp[y * w + x];
    }
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = Math.round(sum / windowSize);
      const addY = Math.min(h - 1, y + r + 1);
      const subY = Math.max(0, y - r);
      sum += tmp[addY * w + x] - tmp[subY * w + x];
    }
  }

  return dst;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

/**
 * Renders the exact cropped & styled single passport photograph at target pixel dimensions.
 */
export function renderSinglePassportCanvas(params: {
  subjectCanvas: HTMLCanvasElement;
  targetWidthPx: number;
  targetHeightPx: number;
  backgroundColor: string;
  transform: PhotoTransform;
}): HTMLCanvasElement {
  const { subjectCanvas, targetWidthPx, targetHeightPx, backgroundColor, transform } = params;
  const out = document.createElement("canvas");
  out.width = targetWidthPx;
  out.height = targetHeightPx;
  const ctx = out.getContext("2d");
  if (!ctx) return out;

  if (backgroundColor !== "transparent") {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, targetWidthPx, targetHeightPx);
  }

  const coverScale = Math.max(
    targetWidthPx / subjectCanvas.width,
    targetHeightPx / subjectCanvas.height
  );
  const effectiveScale = coverScale * transform.scale;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(
    targetWidthPx / 2 + transform.offsetX * targetWidthPx,
    targetHeightPx / 2 + transform.offsetY * targetHeightPx
  );
  ctx.rotate((transform.rotation * Math.PI) / 180);
  ctx.scale(transform.flipX ? -effectiveScale : effectiveScale, effectiveScale);
  ctx.drawImage(
    subjectCanvas,
    -subjectCanvas.width / 2,
    -subjectCanvas.height / 2
  );
  ctx.restore();

  return out;
}

/**
 * Renders a 300-DPI printable photo sheet (4x6, A4, 5x7, Letter) with optional cut marks.
 */
export function renderPrintSheetCanvas(params: {
  singlePhotoCanvas: HTMLCanvasElement;
  paper: PrintPaperPreset;
  landscape: boolean;
  photoWidthMm: number;
  photoHeightMm: number;
  dpi: number;
  marginMm: number;
  gapMm: number;
  requestedCopies: number;
  showCutMarks: boolean;
}): { canvas: HTMLCanvasElement; layout: ReturnType<typeof computePrintSheetLayout> } {
  const layout = computePrintSheetLayout({
    paperWidthMm: params.paper.widthMm,
    paperHeightMm: params.paper.heightMm,
    landscape: params.landscape,
    photoWidthMm: params.photoWidthMm,
    photoHeightMm: params.photoHeightMm,
    dpi: params.dpi,
    marginMm: params.marginMm,
    gapMm: params.gapMm,
    requestedCopies: params.requestedCopies,
  });

  const sheet = document.createElement("canvas");
  sheet.width = layout.paperWidthPx;
  sheet.height = layout.paperHeightPx;
  const ctx = sheet.getContext("2d");
  if (!ctx) return { canvas: sheet, layout };

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  for (const cell of layout.placements) {
    ctx.drawImage(
      params.singlePhotoCanvas,
      cell.xPx,
      cell.yPx,
      cell.widthPx,
      cell.heightPx
    );

    // Subtle hairline border + corner crop ticks when cut marks enabled
    if (params.showCutMarks) {
      ctx.save();
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = Math.max(1, Math.round(params.dpi / 300));
      ctx.strokeRect(cell.xPx, cell.yPx, cell.widthPx, cell.heightPx);

      const tick = Math.max(10, Math.round(params.dpi * 0.06));
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = Math.max(1.5, Math.round(params.dpi / 220));
      const corners = [
        [cell.xPx, cell.yPx, -1, -1],
        [cell.xPx + cell.widthPx, cell.yPx, 1, -1],
        [cell.xPx, cell.yPx + cell.heightPx, -1, 1],
        [cell.xPx + cell.widthPx, cell.yPx + cell.heightPx, 1, 1],
      ];
      for (const [cx, cy, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + dx * tick, cy);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy + dy * tick);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  return { canvas: sheet, layout };
}

export type ExportFormat = "png" | "jpeg" | "pdf";

export async function canvasToExportBytes(params: {
  canvas: HTMLCanvasElement;
  format: ExportFormat;
  jpegQuality: number; // 0.7..1.0
  physicalWidthMm: number;
  physicalHeightMm: number;
}): Promise<{ bytes: Uint8Array; mimeType: string; extension: string }> {
  const { canvas, format, jpegQuality, physicalWidthMm, physicalHeightMm } = params;

  if (format === "png") {
    const blob = await canvasToBlob(canvas, "image/png");
    return {
      bytes: new Uint8Array(await blob.arrayBuffer()),
      mimeType: "image/png",
      extension: "png",
    };
  }

  // For JPEG and PDF, flatten transparent pixels onto white so JPEG never renders black transparency
  const flatCanvas = document.createElement("canvas");
  flatCanvas.width = canvas.width;
  flatCanvas.height = canvas.height;
  const fCtx = flatCanvas.getContext("2d");
  if (!fCtx) throw new Error("Unable to allocate export canvas.");
  fCtx.fillStyle = "#FFFFFF";
  fCtx.fillRect(0, 0, flatCanvas.width, flatCanvas.height);
  fCtx.drawImage(canvas, 0, 0);

  const blob = await canvasToBlob(flatCanvas, "image/jpeg", jpegQuality);
  const jpegBytes = new Uint8Array(await blob.arrayBuffer());
  flatCanvas.width = 0;
  flatCanvas.height = 0;

  if (format === "jpeg") {
    return {
      bytes: jpegBytes,
      mimeType: "image/jpeg",
      extension: "jpg",
    };
  }

  const pdfBytes = buildSinglePagePdfFromJpeg(
    jpegBytes,
    physicalWidthMm,
    physicalHeightMm
  );
  return {
    bytes: pdfBytes,
    mimeType: "application/pdf",
    extension: "pdf",
  };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Failed to encode image as ${type}.`));
          return;
        }
        resolve(blob);
      },
      type,
      quality
    );
  });
}
