import { type AttirePresetId, renderAttireToCanvas } from "./attire-presets";
import {
  computeBorderWidthPx,
  DEFAULT_BORDER_COLOR,
  drawOutsideBorderRects,
  type PhotoBorderSettings,
} from "./border";
import {
  type AttireAutoPlacement,
  type ExtractedGarmentData,
} from "./cloth-fitting";
import { buildSinglePagePdfFromJpeg } from "./pdf-export";
import { computePrintSheetLayout, type PrintPaperPreset } from "./templates";

export interface ImageAdjustments {
  // Lighting & Tone
  brightness: number; // -50..50
  exposure?: number; // -50..50
  contrast: number; // -50..50
  highlights?: number; // -50..50
  shadows?: number; // -50..50
  // Color & White Balance
  saturation: number; // -50..50
  vibrance?: number; // -50..50
  warmth: number; // -50..50
  tint?: number; // -50..50
  // Portrait Retouch & Detail
  skinSmoothness?: number; // 0..100
  sharpness?: number; // 0..100
  clarity?: number; // -40..40
  denoise?: number; // 0..100
}

export const DEFAULT_ADJUSTMENTS: Required<ImageAdjustments> = {
  brightness: 0,
  exposure: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  saturation: 0,
  vibrance: 0,
  warmth: 0,
  tint: 0,
  skinSmoothness: 0,
  sharpness: 0,
  clarity: 0,
  denoise: 0,
};

export interface AdjustmentPreset {
  id: string;
  label: string;
  values: Partial<ImageAdjustments>;
}

export const ADJUSTMENT_PRESETS: AdjustmentPreset[] = [
  {
    id: "natural-studio",
    label: "Natural Studio",
    values: {
      exposure: 4,
      highlights: -10,
      shadows: 14,
      vibrance: 8,
      skinSmoothness: 28,
      sharpness: 22,
    },
  },
  {
    id: "passport-crisp",
    label: "Passport Crisp",
    values: {
      contrast: 8,
      highlights: -8,
      shadows: 12,
      clarity: 10,
      sharpness: 38,
      skinSmoothness: 14,
    },
  },
  {
    id: "soft-portrait",
    label: "Soft Portrait",
    values: {
      brightness: 6,
      contrast: -4,
      shadows: 10,
      warmth: 6,
      skinSmoothness: 48,
      sharpness: 16,
      denoise: 18,
    },
  },
];

export interface AttirePlacementSettings {
  enabled: boolean;
  sourceMode?: "preset" | "custom";
  presetId: AttirePresetId;
  offsetX: number; // -0.35..0.35
  offsetY: number; // -0.35..0.35
  scale: number; // 0.6..1.6
  widthScale: number; // 0.75..1.35
  rotation: number; // -20..20 deg
  neckScoop?: number; // 0..30 %
  suitColor: string;
  shirtColor: string;
  tieColor: string;
  hideOriginalClothes: boolean;
}

export interface AttireSegmentationData {
  clothesMask: Uint8ClampedArray;
  headProtectMask: Uint8ClampedArray;
  width: number;
  height: number;
  autoPlacement: AttireAutoPlacement;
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
const DEFAULT_MAX_PREVIEW_DIMENSION = 960;

interface BlurRgbScratch {
  tmp: Uint8ClampedArray;
  dst: Uint8ClampedArray;
}

interface BlurChannelScratch {
  tmp: Uint8ClampedArray;
  dst: Uint8ClampedArray;
}

export interface SubjectRenderParams {
  sourceCanvas: HTMLCanvasElement;
  alphaMask: Uint8ClampedArray | null;
  maskThreshold: number; // 0..100 (default 50 = neutral)
  maskFeather: number; // 0..12 px
  adjustments: ImageAdjustments;
  attire?: AttirePlacementSettings | null;
  attireSegmentation?: AttireSegmentationData | null;
  customGarment?: ExtractedGarmentData | null;
}

export interface SubjectPreviewProcessor {
  render: (params: SubjectRenderParams) => {
    canvas: HTMLCanvasElement;
    scale: number;
    width: number;
    height: number;
  };
  dispose: () => void;
}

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
    img.onerror = () =>
      reject(new Error("Failed to decode image file. Use PNG, JPEG, WebP, or BMP."));
    img.src = src;
  });
}

function resolveAdjustments(adj: ImageAdjustments): Required<ImageAdjustments> {
  return {
    brightness: adj.brightness ?? 0,
    exposure: adj.exposure ?? 0,
    contrast: adj.contrast ?? 0,
    highlights: adj.highlights ?? 0,
    shadows: adj.shadows ?? 0,
    saturation: adj.saturation ?? 0,
    vibrance: adj.vibrance ?? 0,
    warmth: adj.warmth ?? 0,
    tint: adj.tint ?? 0,
    skinSmoothness: adj.skinSmoothness ?? 0,
    sharpness: adj.sharpness ?? 0,
    clarity: adj.clarity ?? 0,
    denoise: adj.denoise ?? 0,
  };
}

/**
 * Applies exposure, highlights, shadows, vibrance, warmth, and tint in-place.
 * When `applyBasicFilters` is true, also applies brightness, contrast, and
 * saturation in the same single pass to avoid GPU-to-CPU `getImageData` readbacks.
 */
function applyToneColorPass(
  src: Uint8ClampedArray,
  dst: Uint8ClampedArray,
  adj: Required<ImageAdjustments>,
  applyBasicFilters: boolean
): void {
  const bGain = applyBasicFilters ? Math.max(0, 1 + adj.brightness / 100) : 1;
  const cGain = applyBasicFilters ? Math.max(0, 1 + adj.contrast / 100) : 1;
  const sGain = applyBasicFilters ? Math.max(0, 1 + adj.saturation / 100) : 1;
  const hasBasicB = applyBasicFilters && adj.brightness !== 0;
  const hasBasicC = applyBasicFilters && adj.contrast !== 0;
  const hasBasicS = applyBasicFilters && adj.saturation !== 0;

  // Rec.709 saturate matrix matching CSS/Canvas `saturate()` filter spec
  const sm00 = 0.213 + 0.787 * sGain;
  const sm01 = 0.715 - 0.715 * sGain;
  const sm02 = 0.072 - 0.072 * sGain;
  const sm10 = 0.213 - 0.213 * sGain;
  const sm11 = 0.715 + 0.285 * sGain;
  const sm12 = 0.072 - 0.072 * sGain;
  const sm20 = 0.213 - 0.213 * sGain;
  const sm21 = 0.715 - 0.715 * sGain;
  const sm22 = 0.072 + 0.928 * sGain;

  const expGain = adj.exposure !== 0 ? Math.pow(2, adj.exposure / 55) : 1;
  const shadowStrength = adj.shadows * 0.75;
  const highlightStrength = adj.highlights * 0.7;
  const hasShadowHighlight = shadowStrength !== 0 || highlightStrength !== 0;
  const vibranceAmount = adj.vibrance / 100;
  const warmthShift = adj.warmth * 0.65;
  const tintShift = adj.tint * 0.45;
  const hasWarmthTint = warmthShift !== 0 || tintShift !== 0;
  const tintRB = tintShift * 0.55;

  const len = src.length;
  for (let i = 0; i < len; i += 4) {
    let r = src[i];
    let g = src[i + 1];
    let bVal = src[i + 2];

    if (hasBasicB) {
      r = clampFloat(r * bGain);
      g = clampFloat(g * bGain);
      bVal = clampFloat(bVal * bGain);
    }

    if (hasBasicC) {
      r = clampFloat((r - 127.5) * cGain + 127.5);
      g = clampFloat((g - 127.5) * cGain + 127.5);
      bVal = clampFloat((bVal - 127.5) * cGain + 127.5);
    }

    if (hasBasicS) {
      const nr = r * sm00 + g * sm01 + bVal * sm02;
      const ng = r * sm10 + g * sm11 + bVal * sm12;
      const nb = r * sm20 + g * sm21 + bVal * sm22;
      r = clampFloat(nr);
      g = clampFloat(ng);
      bVal = clampFloat(nb);
    }

    if (expGain !== 1) {
      r *= expGain;
      g *= expGain;
      bVal *= expGain;
    }

    if (hasShadowHighlight) {
      const lum = (0.299 * r + 0.587 * g + 0.114 * bVal) * (1 / 255);
      const clampedLum = lum < 0 ? 0 : lum > 1 ? 1 : lum;
      if (shadowStrength !== 0) {
        const inv = 1 - clampedLum;
        const delta = shadowStrength * inv * inv;
        r += delta;
        g += delta;
        bVal += delta;
      }
      if (highlightStrength !== 0) {
        const delta = highlightStrength * clampedLum * clampedLum;
        r += delta;
        g += delta;
        bVal += delta;
      }
    }

    if (vibranceAmount !== 0) {
      const maxC = r > g ? (r > bVal ? r : bVal) : g > bVal ? g : bVal;
      const minC = r < g ? (r < bVal ? r : bVal) : g < bVal ? g : bVal;
      const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
      const avg = (r + g + bVal) * (1 / 3);
      const boost = vibranceAmount * (1 - sat) * 1.15;
      r += (r - avg) * boost;
      g += (g - avg) * boost;
      bVal += (bVal - avg) * boost;
    }

    if (hasWarmthTint) {
      r += warmthShift + tintRB;
      g -= tintShift;
      bVal += -warmthShift + tintRB;
    }

    dst[i] = clampByte(r);
    dst[i + 1] = clampByte(g);
    dst[i + 2] = clampByte(bVal);
    dst[i + 3] = src[i + 3];
  }
}

function clampFloat(v: number): number {
  return v <= 0 ? 0 : v >= 255 ? 255 : v;
}

function downsampleAlphaMask(
  src: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  dst: Uint8ClampedArray,
  dstW: number,
  dstH: number
): void {
  if (srcW === dstW && srcH === dstH) {
    dst.set(src);
    return;
  }
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;
  const maxX = srcW - 1;
  const maxY = srcH - 1;

  for (let y = 0; y < dstH; y++) {
    const sy = Math.min(maxY, Math.max(0, (y + 0.5) * scaleY - 0.5));
    const y0 = sy | 0;
    const y1 = y0 < maxY ? y0 + 1 : maxY;
    const fy = sy - y0;
    const invFy = 1 - fy;
    const row0 = y0 * srcW;
    const row1 = y1 * srcW;
    const dstRow = y * dstW;

    for (let x = 0; x < dstW; x++) {
      const sx = Math.min(maxX, Math.max(0, (x + 0.5) * scaleX - 0.5));
      const x0 = sx | 0;
      const x1 = x0 < maxX ? x0 + 1 : maxX;
      const fx = sx - x0;
      const v0 = src[row0 + x0] * (1 - fx) + src[row0 + x1] * fx;
      const v1 = src[row1 + x0] * (1 - fx) + src[row1 + x1] * fx;
      dst[dstRow + x] = (v0 * invFy + v1 * fy + 0.5) | 0;
    }
  }
}

function buildFeatheredThresholdAlpha(
  srcMask: Uint8ClampedArray,
  w: number,
  h: number,
  threshold: number,
  featherRadius: number,
  outAlpha: Uint8ClampedArray,
  scratch: BlurChannelScratch
): void {
  const feathered =
    featherRadius > 0
      ? boxBlurChannel(srcMask, w, h, featherRadius, scratch)
      : srcMask;
  const thresholdBias = (threshold - 50) * 1.8;
  if (thresholdBias === 0) {
    outAlpha.set(feathered);
    return;
  }
  const len = outAlpha.length;
  for (let p = 0; p < len; p++) {
    outAlpha[p] = clampByte((feathered[p] - 128 - thresholdBias) * 1.45 + 128);
  }
}

/**
 * Creates a stateful, zero-allocation preview processor that keeps a downscaled
 * source proxy, caches intermediate stages (tone/color, spatial retouch, alpha mask),
 * and reuses typed arrays and its output canvas across slider updates.
 */
export function createSubjectPreviewProcessor(
  maxPreviewDimension = DEFAULT_MAX_PREVIEW_DIMENSION
): SubjectPreviewProcessor {
  const proxyCanvas = document.createElement("canvas");
  const outCanvas = document.createElement("canvas");
  const outCtx = outCanvas.getContext("2d");

  let cachedSourceCanvas: HTMLCanvasElement | null = null;
  let cachedAlphaMaskRef: Uint8ClampedArray | null = null;
  let cachedW = 0;
  let cachedH = 0;
  let cachedScale = 1;

  let sourceData: Uint8ClampedArray | null = null;
  let tonedData: Uint8ClampedArray | null = null;
  let retouchedData: Uint8ClampedArray | null = null;
  let scaledMask: Uint8ClampedArray | null = null;
  let processedAlpha: Uint8ClampedArray | null = null;
  let outImageData: ImageData | null = null;
  let blurRgbScratch: BlurRgbScratch | null = null;
  let blurChScratch: BlurChannelScratch | null = null;

  let lastToneKey = "";
  let lastSpatialKey = "";
  let lastMaskKey = "";
  let fallbackCanvas: HTMLCanvasElement | null = null;

  const ensureBuffers = (w: number, h: number) => {
    const pixelCount = w * h;
    const rgbaLen = pixelCount * 4;
    const rgbLen = pixelCount * 3;
    proxyCanvas.width = w;
    proxyCanvas.height = h;
    outCanvas.width = w;
    outCanvas.height = h;
    sourceData = new Uint8ClampedArray(rgbaLen);
    tonedData = new Uint8ClampedArray(rgbaLen);
    retouchedData = new Uint8ClampedArray(rgbaLen);
    scaledMask = new Uint8ClampedArray(pixelCount);
    processedAlpha = new Uint8ClampedArray(pixelCount);
    outImageData = outCtx ? outCtx.createImageData(w, h) : null;
    blurRgbScratch = {
      tmp: new Uint8ClampedArray(rgbLen),
      dst: new Uint8ClampedArray(rgbLen),
    };
    blurChScratch = {
      tmp: new Uint8ClampedArray(pixelCount),
      dst: new Uint8ClampedArray(pixelCount),
    };
    cachedW = w;
    cachedH = h;
    lastToneKey = "";
    lastSpatialKey = "";
    lastMaskKey = "";
  };

  const clearFallback = () => {
    if (fallbackCanvas) {
      fallbackCanvas.width = 0;
      fallbackCanvas.height = 0;
      fallbackCanvas = null;
    }
  };

  const render = (params: SubjectRenderParams) => {
    const {
      sourceCanvas,
      alphaMask,
      maskThreshold,
      maskFeather,
      attire,
      attireSegmentation,
      customGarment,
    } = params;
    const adj = resolveAdjustments(params.adjustments);

    // Virtual attire compositing falls back to the full builder so all layers stay exact
    if (attire?.enabled) {
      clearFallback();
      fallbackCanvas = buildProcessedSubjectCanvas({
        sourceCanvas,
        alphaMask,
        maskThreshold,
        maskFeather,
        adjustments: adj,
        attire,
        attireSegmentation,
        customGarment,
      });
      return {
        canvas: fallbackCanvas,
        scale: 1,
        width: fallbackCanvas.width,
        height: fallbackCanvas.height,
      };
    }

    clearFallback();

    const srcW = sourceCanvas.width;
    const srcH = sourceCanvas.height;
    const longest = Math.max(srcW, srcH);
    const scale =
      longest > maxPreviewDimension ? maxPreviewDimension / longest : 1;
    const w = Math.max(1, Math.round(srcW * scale));
    const h = Math.max(1, Math.round(srcH * scale));

    if (
      sourceCanvas !== cachedSourceCanvas ||
      w !== cachedW ||
      h !== cachedH
    ) {
      ensureBuffers(w, h);
      cachedSourceCanvas = sourceCanvas;
      cachedScale = w / Math.max(1, srcW);
      cachedAlphaMaskRef = null;
      const pCtx = proxyCanvas.getContext("2d", { willReadFrequently: true });
      if (pCtx && sourceData) {
        pCtx.clearRect(0, 0, w, h);
        pCtx.imageSmoothingEnabled = true;
        pCtx.imageSmoothingQuality = "high";
        pCtx.drawImage(sourceCanvas, 0, 0, w, h);
        sourceData.set(pCtx.getImageData(0, 0, w, h).data);
      }
    }

    if (!outCtx || !sourceData || !tonedData || !retouchedData || !outImageData || !blurRgbScratch || !blurChScratch || !scaledMask || !processedAlpha) {
      return { canvas: outCanvas, scale: cachedScale, width: w, height: h };
    }

    const hasToneOrColor =
      adj.exposure !== 0 ||
      adj.highlights !== 0 ||
      adj.shadows !== 0 ||
      adj.vibrance !== 0 ||
      adj.warmth !== 0 ||
      adj.tint !== 0;

    const hasSpatialRetouch =
      adj.denoise > 0 ||
      adj.skinSmoothness > 0 ||
      adj.clarity !== 0 ||
      adj.sharpness > 0;

    // Ultra-fast GPU path when only brightness/contrast/saturation are active
    if (!alphaMask && !hasToneOrColor && !hasSpatialRetouch) {
      const b = 100 + adj.brightness;
      const c = 100 + adj.contrast;
      const s = 100 + adj.saturation;
      outCtx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
      outCtx.clearRect(0, 0, w, h);
      outCtx.drawImage(proxyCanvas, 0, 0);
      outCtx.filter = "none";
      return { canvas: outCanvas, scale: cachedScale, width: w, height: h };
    }

    // 1. Tone & Color stage (cached across spatial/mask slider moves)
    const toneKey = `${adj.brightness}|${adj.contrast}|${adj.saturation}|${adj.exposure}|${adj.highlights}|${adj.shadows}|${adj.vibrance}|${adj.warmth}|${adj.tint}`;
    const hasAnyColor =
      hasToneOrColor ||
      adj.brightness !== 0 ||
      adj.contrast !== 0 ||
      adj.saturation !== 0;

    if (toneKey !== lastToneKey) {
      if (hasAnyColor) {
        applyToneColorPass(sourceData, tonedData, adj, true);
      } else {
        tonedData.set(sourceData);
      }
      lastToneKey = toneKey;
      lastSpatialKey = "";
    }

    // 2. Spatial Retouch stage (cached across mask slider moves; radii scale with preview size)
    let rgbSource: Uint8ClampedArray;
    if (!hasSpatialRetouch) {
      rgbSource = tonedData;
    } else {
      const spatialKey = `${adj.denoise}|${adj.skinSmoothness}|${adj.clarity}|${adj.sharpness}`;
      if (spatialKey !== lastSpatialKey) {
        retouchedData.set(tonedData);

        if (adj.denoise > 0) {
          applyEdgePreservingSmooth(
            retouchedData,
            w,
            h,
            {
              radius: Math.max(1, Math.round(2 * cachedScale)),
              rangeThreshold: 20 + adj.denoise * 0.25,
              strength: (adj.denoise / 100) * 0.72,
              skinOnly: false,
            },
            blurRgbScratch
          );
        }

        if (adj.skinSmoothness > 0) {
          const fullRadius = Math.max(2, Math.round(2 + (adj.skinSmoothness / 100) * 5));
          applyEdgePreservingSmooth(
            retouchedData,
            w,
            h,
            {
              radius: Math.max(1, Math.round(fullRadius * cachedScale)),
              rangeThreshold: 26 + adj.skinSmoothness * 0.2,
              strength: (adj.skinSmoothness / 100) * 0.82,
              skinOnly: true,
            },
            blurRgbScratch
          );
        }

        if (adj.clarity !== 0) {
          applyUnsharpPass(
            retouchedData,
            w,
            h,
            {
              radius: Math.max(1, Math.round(6 * cachedScale)),
              amount: (adj.clarity / 40) * 0.45,
              threshold: 2,
            },
            blurRgbScratch
          );
        }

        if (adj.sharpness > 0) {
          applyUnsharpPass(
            retouchedData,
            w,
            h,
            {
              radius: 1,
              amount: (adj.sharpness / 100) * 1.35,
              threshold: 2.5,
            },
            blurRgbScratch
          );
        }

        lastSpatialKey = spatialKey;
      }
      rgbSource = retouchedData;
    }

    // 3. Output composition + cached alpha mask
    const outData = outImageData.data;
    outData.set(rgbSource);

    if (alphaMask) {
      if (alphaMask !== cachedAlphaMaskRef) {
        downsampleAlphaMask(alphaMask, srcW, srcH, scaledMask, w, h);
        cachedAlphaMaskRef = alphaMask;
        lastMaskKey = "";
      }

      const scaledFeather =
        maskFeather > 0 ? Math.max(1, Math.round(maskFeather * cachedScale)) : 0;
      const maskKey = `${maskThreshold}|${scaledFeather}`;
      if (maskKey !== lastMaskKey) {
        buildFeatheredThresholdAlpha(
          scaledMask,
          w,
          h,
          maskThreshold,
          scaledFeather,
          processedAlpha,
          blurChScratch
        );
        lastMaskKey = maskKey;
      }

      const len = outData.length;
      for (let i = 0, p = 0; i < len; i += 4, p++) {
        outData[i + 3] = (outData[i + 3] * processedAlpha[p] * (1 / 255) + 0.5) | 0;
      }
    }

    outCtx.putImageData(outImageData, 0, 0);
    return { canvas: outCanvas, scale: cachedScale, width: w, height: h };
  };

  const dispose = () => {
    clearFallback();
    cachedSourceCanvas = null;
    cachedAlphaMaskRef = null;
    sourceData = null;
    tonedData = null;
    retouchedData = null;
    scaledMask = null;
    processedAlpha = null;
    outImageData = null;
    blurRgbScratch = null;
    blurChScratch = null;
    cachedW = 0;
    cachedH = 0;
    proxyCanvas.width = 0;
    proxyCanvas.height = 0;
    outCanvas.width = 0;
    outCanvas.height = 0;
  };

  return { render, dispose };
}

/**
 * Generates a composite foreground canvas with optional AI alpha mask,
 * skin smoothing, sharpness, tonal/color adjustments, and fitted attire.
 */
export function buildProcessedSubjectCanvas(
  params: SubjectRenderParams
): HTMLCanvasElement {
  const {
    sourceCanvas,
    alphaMask,
    maskThreshold,
    maskFeather,
    attire,
    attireSegmentation,
    customGarment,
  } = params;
  const adj = resolveAdjustments(params.adjustments);
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;

  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const outCtx = out.getContext("2d", { willReadFrequently: true });
  if (!outCtx) return out;

  // Baseline brightness / contrast / saturation via GPU-backed canvas filter
  const b = 100 + adj.brightness;
  const c = 100 + adj.contrast;
  const s = 100 + adj.saturation;
  outCtx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
  outCtx.drawImage(sourceCanvas, 0, 0);
  outCtx.filter = "none";

  const hasToneOrColor =
    adj.exposure !== 0 ||
    adj.highlights !== 0 ||
    adj.shadows !== 0 ||
    adj.vibrance !== 0 ||
    adj.warmth !== 0 ||
    adj.tint !== 0;

  const hasSpatialRetouch =
    adj.denoise > 0 ||
    adj.skinSmoothness > 0 ||
    adj.clarity !== 0 ||
    adj.sharpness > 0;

  const attireActive = Boolean(attire?.enabled);

  if (!alphaMask && !hasToneOrColor && !hasSpatialRetouch && !attireActive) {
    return out;
  }

  const imgData = outCtx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // 1. Exposure, Highlights, Shadows, Vibrance, Warmth, Tint
  if (hasToneOrColor) {
    applyToneColorPass(data, data, adj, false);
  }

  // Shared scratch buffers when multiple blur passes run in sequence
  const rgbScratch: BlurRgbScratch | undefined = hasSpatialRetouch
    ? {
        tmp: new Uint8ClampedArray(w * h * 3),
        dst: new Uint8ClampedArray(w * h * 3),
      }
    : undefined;

  // 2. Noise reduction (edge-preserving surface smooth)
  if (adj.denoise > 0) {
    applyEdgePreservingSmooth(
      data,
      w,
      h,
      {
        radius: 2,
        rangeThreshold: 20 + adj.denoise * 0.25,
        strength: (adj.denoise / 100) * 0.72,
        skinOnly: false,
      },
      rgbScratch
    );
  }

  // 3. Skin smoothness (skin-tone aware bilateral-like surface smooth)
  if (adj.skinSmoothness > 0) {
    const radius = Math.max(2, Math.round(2 + (adj.skinSmoothness / 100) * 5));
    applyEdgePreservingSmooth(
      data,
      w,
      h,
      {
        radius,
        rangeThreshold: 26 + adj.skinSmoothness * 0.2,
        strength: (adj.skinSmoothness / 100) * 0.82,
        skinOnly: true,
      },
      rgbScratch
    );
  }

  // 4. Clarity (wide local midtone contrast)
  if (adj.clarity !== 0) {
    applyUnsharpPass(
      data,
      w,
      h,
      {
        radius: 6,
        amount: (adj.clarity / 40) * 0.45,
        threshold: 2,
      },
      rgbScratch
    );
  }

  // 5. Sharpness (crisp fine-detail unsharp mask)
  if (adj.sharpness > 0) {
    applyUnsharpPass(
      data,
      w,
      h,
      {
        radius: 1,
        amount: (adj.sharpness / 100) * 1.35,
        threshold: 2.5,
      },
      rgbScratch
    );
  }

  // 6. Cutout Alpha Mask
  if (alphaMask) {
    let featheredMask = alphaMask;
    if (maskFeather > 0) {
      featheredMask = boxBlurChannel(alphaMask, w, h, Math.round(maskFeather));
    }
    const thresholdBias = (maskThreshold - 50) * 1.8;
    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      let a = featheredMask[p];
      if (thresholdBias !== 0) {
        a = clampByte((a - 128 - thresholdBias) * 1.45 + 128);
      }
      data[i + 3] = (data[i + 3] * a * (1 / 255) + 0.5) | 0;
    }
  }

  outCtx.putImageData(imgData, 0, 0);

  // 7. Virtual Attire (Wear Formal Cloth) compositing
  if (attireActive && attire) {
    compositeAttireLayer({
      outCtx,
      subjectData: new Uint8ClampedArray(data),
      width: w,
      height: h,
      attire,
      attireSegmentation: attireSegmentation ?? null,
      customGarment: customGarment ?? null,
      hasBgCutout: Boolean(alphaMask),
    });
  }

  return out;
}

function compositeAttireLayer(params: {
  outCtx: CanvasRenderingContext2D;
  subjectData: Uint8ClampedArray;
  width: number;
  height: number;
  attire: AttirePlacementSettings;
  attireSegmentation: AttireSegmentationData | null;
  customGarment: ExtractedGarmentData | null;
  hasBgCutout: boolean;
}): void {
  const {
    outCtx,
    subjectData,
    width,
    height,
    attire,
    attireSegmentation,
    customGarment,
    hasBgCutout,
  } = params;

  const isCustomMode = attire.sourceMode === "custom";
  if (isCustomMode && !customGarment) {
    return;
  }

  const hasValidSeg =
    attireSegmentation !== null &&
    attireSegmentation.width === width &&
    attireSegmentation.height === height;

  // Optionally erase old detected upper clothing outside protected face/hair region
  if (hasValidSeg && attireSegmentation && attire.hideOriginalClothes) {
    const cleaned = outCtx.getImageData(0, 0, width, height);
    const cd = cleaned.data;
    const { clothesMask, headProtectMask } = attireSegmentation;

    for (let i = 0, p = 0; i < cd.length; i += 4, p++) {
      const clothAmt = clothesMask[p] / 255;
      const headAmt = headProtectMask[p] / 255;
      const eraseAmt = Math.max(0, clothAmt - headAmt);
      if (eraseAmt > 0.05 && hasBgCutout) {
        cd[i + 3] = Math.round(cd[i + 3] * Math.max(0, 1 - eraseAmt * 1.15));
      }
    }
    outCtx.putImageData(cleaned, 0, 0);
  }

  const basePlacement = hasValidSeg && attireSegmentation
    ? attireSegmentation.autoPlacement
    : {
        centerX: 0.5,
        collarY: 0.58,
        garmentWidth: 0.68,
        garmentHeight: 0.56,
      };

  const anchorX = (basePlacement.centerX + attire.offsetX) * width;
  const anchorY = (basePlacement.collarY + attire.offsetY) * height;

  if (isCustomMode && customGarment) {
    const garmentW = Math.max(
      48,
      Math.round(width * basePlacement.garmentWidth * attire.scale * attire.widthScale)
    );
    const garmentAspect = customGarment.height / Math.max(1, customGarment.width);
    const garmentH = Math.max(
      48,
      Math.round((garmentW * garmentAspect) / Math.max(0.5, attire.widthScale))
    );

    const scratch = document.createElement("canvas");
    scratch.width = garmentW;
    scratch.height = garmentH;
    const sCtx = scratch.getContext("2d");
    if (sCtx) {
      sCtx.imageSmoothingEnabled = true;
      sCtx.imageSmoothingQuality = "high";
      sCtx.drawImage(customGarment.canvas, 0, 0, garmentW, garmentH);

      const scoopPct = attire.neckScoop ?? 0;
      if (scoopPct > 0) {
        const scoopX = garmentW * customGarment.neckAnchorX;
        const scoopY = garmentH * customGarment.neckAnchorY;
        const scoopRadius = garmentW * (0.07 + (scoopPct / 100) * 0.25);
        sCtx.save();
        sCtx.globalCompositeOperation = "destination-out";
        const grad = sCtx.createRadialGradient(
          scoopX,
          scoopY - scoopRadius * 0.25,
          scoopRadius * 0.15,
          scoopX,
          scoopY,
          scoopRadius
        );
        grad.addColorStop(0, "rgba(0,0,0,1)");
        grad.addColorStop(0.7, "rgba(0,0,0,0.65)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        sCtx.fillStyle = grad;
        sCtx.beginPath();
        sCtx.arc(scoopX, scoopY, scoopRadius, 0, Math.PI * 2);
        sCtx.fill();
        sCtx.restore();
      }

      outCtx.save();
      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = "high";
      outCtx.translate(anchorX, anchorY);
      outCtx.rotate((attire.rotation * Math.PI) / 180);
      outCtx.drawImage(
        scratch,
        -garmentW * customGarment.neckAnchorX,
        -garmentH * customGarment.neckAnchorY
      );
      outCtx.restore();
    }
    scratch.width = 0;
    scratch.height = 0;
  } else {
    const garmentW = Math.max(
      48,
      Math.round(width * basePlacement.garmentWidth * attire.scale * attire.widthScale)
    );
    const garmentH = Math.max(
      48,
      Math.round(height * basePlacement.garmentHeight * attire.scale)
    );

    const outfitCanvas = renderAttireToCanvas({
      presetId: attire.presetId,
      width: garmentW,
      height: garmentH,
      suitColor: attire.suitColor,
      shirtColor: attire.shirtColor,
      tieColor: attire.tieColor,
    });

    outCtx.save();
    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = "high";
    outCtx.translate(anchorX, anchorY);
    outCtx.rotate((attire.rotation * Math.PI) / 180);
    // Collar anchor in renderAttireToCanvas is at (0.5 * w, 0.14 * h)
    outCtx.drawImage(outfitCanvas, -garmentW * 0.5, -garmentH * 0.14);
    outCtx.restore();

    outfitCanvas.width = 0;
    outfitCanvas.height = 0;
  }

  // Restore face, hair, and chin pixels smoothly ON TOP of the collar/shirt
  if (hasValidSeg && attireSegmentation) {
    const featheredHead = boxBlurChannel(attireSegmentation.headProtectMask, width, height, 2);
    const merged = outCtx.getImageData(0, 0, width, height);
    const md = merged.data;

    for (let i = 0, p = 0; i < md.length; i += 4, p++) {
      const headAlpha = featheredHead[p] / 255;
      if (headAlpha > 0.02) {
        const srcAlpha = subjectData[i + 3] / 255;
        const blend = headAlpha * srcAlpha;
        if (blend > 0) {
          md[i] = Math.round(md[i] * (1 - blend) + subjectData[i] * blend);
          md[i + 1] = Math.round(md[i + 1] * (1 - blend) + subjectData[i + 1] * blend);
          md[i + 2] = Math.round(md[i + 2] * (1 - blend) + subjectData[i + 2] * blend);
          md[i + 3] = Math.max(md[i + 3], subjectData[i + 3]);
        }
      }
    }
    outCtx.putImageData(merged, 0, 0);
  }
}

function boxBlurRgb(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  radius: number,
  scratch?: BlurRgbScratch
): Uint8ClampedArray {
  const r = Math.min(12, Math.max(1, radius));
  const len = w * h * 3;
  const tmp =
    scratch && scratch.tmp.length === len
      ? scratch.tmp
      : new Uint8ClampedArray(len);
  const dst =
    scratch && scratch.dst.length === len
      ? scratch.dst
      : new Uint8ClampedArray(len);
  const windowSize = r * 2 + 1;
  const invWindow = 1 / windowSize;
  const maxX = w - 1;
  const maxY = h - 1;

  // Horizontal pass
  for (let y = 0; y < h; y++) {
    const rowPix = y * w;
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    for (let k = -r; k <= r; k++) {
      const x = k < 0 ? 0 : k > maxX ? maxX : k;
      const idx = (rowPix + x) * 4;
      sumR += data[idx];
      sumG += data[idx + 1];
      sumB += data[idx + 2];
    }
    for (let x = 0; x < w; x++) {
      const tIdx = (rowPix + x) * 3;
      tmp[tIdx] = (sumR * invWindow + 0.5) | 0;
      tmp[tIdx + 1] = (sumG * invWindow + 0.5) | 0;
      tmp[tIdx + 2] = (sumB * invWindow + 0.5) | 0;

      const addX = x + r + 1;
      const subX = x - r;
      const addIdx = (rowPix + (addX > maxX ? maxX : addX)) * 4;
      const subIdx = (rowPix + (subX < 0 ? 0 : subX)) * 4;
      sumR += data[addIdx] - data[subIdx];
      sumG += data[addIdx + 1] - data[subIdx + 1];
      sumB += data[addIdx + 2] - data[subIdx + 2];
    }
  }

  // Vertical pass
  for (let x = 0; x < w; x++) {
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    for (let k = -r; k <= r; k++) {
      const y = k < 0 ? 0 : k > maxY ? maxY : k;
      const idx = (y * w + x) * 3;
      sumR += tmp[idx];
      sumG += tmp[idx + 1];
      sumB += tmp[idx + 2];
    }
    for (let y = 0; y < h; y++) {
      const dIdx = (y * w + x) * 3;
      dst[dIdx] = (sumR * invWindow + 0.5) | 0;
      dst[dIdx + 1] = (sumG * invWindow + 0.5) | 0;
      dst[dIdx + 2] = (sumB * invWindow + 0.5) | 0;

      const addY = y + r + 1;
      const subY = y - r;
      const addIdx = ((addY > maxY ? maxY : addY) * w + x) * 3;
      const subIdx = ((subY < 0 ? 0 : subY) * w + x) * 3;
      sumR += tmp[addIdx] - tmp[subIdx];
      sumG += tmp[addIdx + 1] - tmp[subIdx + 1];
      sumB += tmp[addIdx + 2] - tmp[subIdx + 2];
    }
  }

  return dst;
}

function skinLikelihood(r: number, g: number, b: number): number {
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  const dCb = (cb - 103) * (1 / 28);
  const dCr = (cr - 152) * (1 / 24);
  const distSq = dCb * dCb + dCr * dCr;
  if (distSq >= 1.5625) return 0; // 1.25^2
  const weight = 1 - Math.sqrt(distSq) * 0.8; // / 1.25
  // Slightly reduce weight on very dark hair/shadows
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  if (luma < 32) return weight * (luma * (1 / 32));
  return weight;
}

function applyEdgePreservingSmooth(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  opts: {
    radius: number;
    rangeThreshold: number;
    strength: number;
    skinOnly: boolean;
  },
  scratch?: BlurRgbScratch
): void {
  if (opts.strength <= 0) return;
  const blurred = boxBlurRgb(data, w, h, opts.radius, scratch);
  const invThresh = 1 / Math.max(1, opts.rangeThreshold);
  const inv3 = 1 / 3;

  for (let i = 0, bIdx = 0; i < data.length; i += 4, bIdx += 3) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const sr = blurred[bIdx];
    const sg = blurred[bIdx + 1];
    const sb = blurred[bIdx + 2];

    const dr = r > sr ? r - sr : sr - r;
    const dg = g > sg ? g - sg : sg - g;
    const db = b > sb ? b - sb : sb - b;
    const diff = (dr + dg + db) * inv3;
    const edgeWeight = 1 - diff * invThresh;
    if (edgeWeight <= 0) continue;

    const domainWeight = opts.skinOnly ? skinLikelihood(r, g, b) : 1;
    if (domainWeight <= 0) continue;

    const mix = opts.strength * edgeWeight * domainWeight;
    data[i] = (r + (sr - r) * mix + 0.5) | 0;
    data[i + 1] = (g + (sg - g) * mix + 0.5) | 0;
    data[i + 2] = (b + (sb - b) * mix + 0.5) | 0;
  }
}

function applyUnsharpPass(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  opts: { radius: number; amount: number; threshold: number },
  scratch?: BlurRgbScratch
): void {
  if (opts.amount === 0) return;
  const blurred = boxBlurRgb(data, w, h, opts.radius, scratch);
  const thresh = opts.threshold;
  const amount = opts.amount;

  for (let i = 0, bIdx = 0; i < data.length; i += 4, bIdx += 3) {
    const dr = data[i] - blurred[bIdx];
    const dg = data[i + 1] - blurred[bIdx + 1];
    const db = data[i + 2] - blurred[bIdx + 2];

    if (
      dr < thresh &&
      dr > -thresh &&
      dg < thresh &&
      dg > -thresh &&
      db < thresh &&
      db > -thresh
    ) {
      continue;
    }

    data[i] = clampByte(data[i] + dr * amount);
    data[i + 1] = clampByte(data[i + 1] + dg * amount);
    data[i + 2] = clampByte(data[i + 2] + db * amount);
  }
}

function boxBlurChannel(
  mask: Uint8ClampedArray,
  w: number,
  h: number,
  radius: number,
  scratch?: BlurChannelScratch
): Uint8ClampedArray {
  if (radius <= 0) return mask;
  const r = Math.min(10, radius);
  const len = mask.length;
  const tmp =
    scratch && scratch.tmp.length === len
      ? scratch.tmp
      : new Uint8ClampedArray(len);
  const dst =
    scratch && scratch.dst.length === len
      ? scratch.dst
      : new Uint8ClampedArray(len);
  const windowSize = r * 2 + 1;
  const invWindow = 1 / windowSize;
  const maxX = w - 1;
  const maxY = h - 1;

  // Horizontal pass
  for (let y = 0; y < h; y++) {
    const rowOffset = y * w;
    let sum = 0;
    for (let k = -r; k <= r; k++) {
      const x = k < 0 ? 0 : k > maxX ? maxX : k;
      sum += mask[rowOffset + x];
    }
    for (let x = 0; x < w; x++) {
      tmp[rowOffset + x] = (sum * invWindow + 0.5) | 0;
      const addX = x + r + 1;
      const subX = x - r;
      sum +=
        mask[rowOffset + (addX > maxX ? maxX : addX)] -
        mask[rowOffset + (subX < 0 ? 0 : subX)];
    }
  }

  // Vertical pass
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let k = -r; k <= r; k++) {
      const y = k < 0 ? 0 : k > maxY ? maxY : k;
      sum += tmp[y * w + x];
    }
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = (sum * invWindow + 0.5) | 0;
      const addY = y + r + 1;
      const subY = y - r;
      sum +=
        tmp[(addY > maxY ? maxY : addY) * w + x] -
        tmp[(subY < 0 ? 0 : subY) * w + x];
    }
  }

  return dst;
}

function clampByte(v: number): number {
  return v <= 0 ? 0 : v >= 255 ? 255 : (v + 0.5) | 0;
}

/**
 * Renders the exact cropped & styled single passport photograph at target pixel dimensions.
 * When an outside border is enabled, the canvas expands evenly around all 4 sides so
 * 100% of the inner passport photo stays uncropped.
 */
export function renderSinglePassportCanvas(params: {
  subjectCanvas: HTMLCanvasElement;
  targetWidthPx: number;
  targetHeightPx: number;
  backgroundColor: string;
  transform: PhotoTransform;
  border?: PhotoBorderSettings | null;
  dpi?: number;
}): HTMLCanvasElement {
  const {
    subjectCanvas,
    targetWidthPx,
    targetHeightPx,
    backgroundColor,
    transform,
    border,
    dpi = 300,
  } = params;
  const borderPx = computeBorderWidthPx(border, dpi);
  const outWidth = targetWidthPx + borderPx * 2;
  const outHeight = targetHeightPx + borderPx * 2;

  const out = document.createElement("canvas");
  out.width = outWidth;
  out.height = outHeight;
  const ctx = out.getContext("2d");
  if (!ctx) return out;

  // Clip photo rendering to the inner passport frame so rotated/zoomed pixels never bleed into the border
  ctx.save();
  ctx.beginPath();
  ctx.rect(borderPx, borderPx, targetWidthPx, targetHeightPx);
  ctx.clip();

  if (backgroundColor !== "transparent") {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(borderPx, borderPx, targetWidthPx, targetHeightPx);
  }

  const coverScale = Math.max(
    targetWidthPx / subjectCanvas.width,
    targetHeightPx / subjectCanvas.height
  );
  const effectiveScale = coverScale * transform.scale;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(
    borderPx + targetWidthPx / 2 + transform.offsetX * targetWidthPx,
    borderPx + targetHeightPx / 2 + transform.offsetY * targetHeightPx
  );
  ctx.rotate((transform.rotation * Math.PI) / 180);
  ctx.scale(transform.flipX ? -effectiveScale : effectiveScale, effectiveScale);
  ctx.drawImage(
    subjectCanvas,
    -subjectCanvas.width / 2,
    -subjectCanvas.height / 2
  );
  ctx.restore();

  if (borderPx > 0 && border) {
    drawOutsideBorderRects(
      ctx,
      borderPx,
      borderPx,
      targetWidthPx,
      targetHeightPx,
      borderPx,
      border.color || DEFAULT_BORDER_COLOR
    );
  }

  return out;
}

/**
 * Renders a 300-DPI printable photo sheet (4x6, A4, 5x7, Letter) with optional cut marks.
 * Pass outer bordered photo dimensions (mm) in `photoWidthMm` / `photoHeightMm` so
 * bordered photos never overlap or clip on the printed sheet.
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
  borderEnabled?: boolean;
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
      if (!params.borderEnabled) {
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = Math.max(1, Math.round(params.dpi / 300));
        ctx.strokeRect(cell.xPx, cell.yPx, cell.widthPx, cell.heightPx);
      }

      const tick = Math.max(10, Math.round(params.dpi * 0.06));
      const tickOffset = params.borderEnabled
        ? Math.max(2, Math.round(params.dpi / 120))
        : 0;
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
        ctx.moveTo(cx + dx * tickOffset, cy);
        ctx.lineTo(cx + dx * (tickOffset + tick), cy);
        ctx.moveTo(cx, cy + dy * tickOffset);
        ctx.lineTo(cx, cy + dy * (tickOffset + tick));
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
