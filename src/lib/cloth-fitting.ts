import * as ort from "onnxruntime-web";
import { isWebGpuSupported } from "./bg-removal";
import {
  ATTIRE_MODELS,
  type AttireModelId,
  type AttireModelSpec,
  type ExecutionBackend,
  getAttireModelSpec,
} from "./models";
import { getOptionalModelSizes, loadModelBuffer } from "./model-storage";

export interface AttireModelAvailability {
  id: AttireModelId;
  available: boolean;
  sizeBytes: number | null;
  error?: string;
}

export interface AttireSegmentationProgress {
  stage: "verifying" | "loading-model" | "preprocessing" | "inference" | "postprocessing";
  message: string;
  percent: number;
}

export interface AttireAutoPlacement {
  /** Normalized X center (0..1 of working image width) */
  centerX: number;
  /** Normalized Y of collar/neck base (0..1 of working image height) */
  collarY: number;
  /** Normalized shoulder-to-shoulder garment width (0..1 of working image width) */
  garmentWidth: number;
  /** Normalized height of garment canvas (0..1 of working image height) */
  garmentHeight: number;
}

export interface ClothSegmentationResult {
  /** Single-channel mask (0..255) for detected upper-clothes / dress / scarf */
  clothesMask: Uint8ClampedArray;
  /** Single-channel mask (0..255) for face, hair, and glasses to keep in foreground */
  headProtectMask: Uint8ClampedArray;
  width: number;
  height: number;
  autoPlacement: AttireAutoPlacement;
  modelId: AttireModelId;
  backendUsed: "webgpu" | "wasm";
  durationMs: number;
}

// ATR human-parsing class indices used by SegFormer clothes models
const CLASS_HAIR = 2;
const CLASS_SUNGLASSES = 3;
const CLASS_UPPER_CLOTHES = 4;
const CLASS_DRESS = 7;
const CLASS_FACE = 11;
const CLASS_SCARF = 17;

let cachedAttireSession: ort.InferenceSession | null = null;
let cachedAttireModelId: AttireModelId | null = null;
let cachedAttireBackend: "webgpu" | "wasm" = "wasm";
let ortAttireConfigured = false;

function configureOrtEnv(): void {
  if (ortAttireConfigured) return;
  ort.env.wasm.wasmPaths = "/ort/";
  const hasSharedArrayBuffer =
    typeof window !== "undefined" &&
    window.crossOriginIsolated === true &&
    typeof SharedArrayBuffer !== "undefined";
  ort.env.wasm.numThreads = hasSharedArrayBuffer
    ? Math.min(4, Math.max(1, navigator.hardwareConcurrency || 2))
    : 1;
  ort.env.wasm.simd = true;
  ortAttireConfigured = true;
}

export async function verifyAttireModelAvailable(
  modelId: AttireModelId,
  optionalSizes?: Record<string, number>
): Promise<AttireModelAvailability> {
  const spec = getAttireModelSpec(modelId);
  const sizes = optionalSizes ?? (await getOptionalModelSizes());
  const sizeBytes = sizes[spec.fileName] ?? null;

  if (sizeBytes !== null && sizeBytes >= spec.minExpectedBytes) {
    return { id: modelId, available: true, sizeBytes };
  }

  return {
    id: modelId,
    available: false,
    sizeBytes,
    error: `Not downloaded yet (${spec.sizeLabel} from Hugging Face). Click Download Model to enable AI cloth detection.`,
  };
}

export async function verifyAllAttireModels(): Promise<
  Record<AttireModelId, AttireModelAvailability>
> {
  const optionalSizes = await getOptionalModelSizes();
  const results = await Promise.all(
    ATTIRE_MODELS.map((m) => verifyAttireModelAvailable(m.id, optionalSizes))
  );
  return results.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<AttireModelId, AttireModelAvailability>
  );
}

export async function releaseCachedAttireModel(): Promise<void> {
  if (cachedAttireSession) {
    try {
      await cachedAttireSession.release();
    } catch {
      // Ignore release errors during cleanup
    }
    cachedAttireSession = null;
    cachedAttireModelId = null;
  }
}

async function getOrCreateAttireSession(
  spec: AttireModelSpec,
  preferredBackend: ExecutionBackend,
  onProgress?: (p: AttireSegmentationProgress) => void
): Promise<{ session: ort.InferenceSession; backendUsed: "webgpu" | "wasm" }> {
  configureOrtEnv();

  const webGpuOk = preferredBackend !== "wasm" && (await isWebGpuSupported());
  const desiredBackend: "webgpu" | "wasm" =
    preferredBackend === "webgpu" || preferredBackend === "auto"
      ? webGpuOk
        ? "webgpu"
        : "wasm"
      : "wasm";

  if (
    cachedAttireSession &&
    cachedAttireModelId === spec.id &&
    cachedAttireBackend === desiredBackend
  ) {
    return { session: cachedAttireSession, backendUsed: cachedAttireBackend };
  }

  await releaseCachedAttireModel();

  onProgress?.({
    stage: "loading-model",
    message: `Loading ${spec.shortName} (${spec.sizeLabel}) locally...`,
    percent: 20,
  });

  const modelBuffer = await loadModelBuffer(spec);

  if (desiredBackend === "webgpu") {
    try {
      const session = await ort.InferenceSession.create(modelBuffer, {
        executionProviders: ["webgpu"],
        graphOptimizationLevel: "all",
      });
      cachedAttireSession = session;
      cachedAttireModelId = spec.id;
      cachedAttireBackend = "webgpu";
      return { session, backendUsed: "webgpu" };
    } catch (webGpuErr) {
      console.warn(
        "[cloth-fitting] WebGPU initialization failed, falling back to WASM:",
        webGpuErr
      );
    }
  }

  const wasmSession = await ort.InferenceSession.create(modelBuffer, {
    executionProviders: ["wasm"],
    graphOptimizationLevel: "all",
  });
  cachedAttireSession = wasmSession;
  cachedAttireModelId = spec.id;
  cachedAttireBackend = "wasm";
  return { session: wasmSession, backendUsed: "wasm" };
}

function buildSegFormerTensor(
  image: HTMLImageElement | HTMLCanvasElement,
  spec: AttireModelSpec
): ort.Tensor {
  const size = spec.inputSize;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Could not acquire 2D canvas context for cloth preprocessing.");
  }

  ctx.drawImage(image, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  const pixelCount = size * size;
  const floatData = new Float32Array(3 * pixelCount);
  const [meanR, meanG, meanB] = spec.mean;
  const [stdR, stdG, stdB] = spec.std;

  for (let i = 0; i < pixelCount; i++) {
    const rgbaIdx = i * 4;
    floatData[i] = (data[rgbaIdx] / 255 - meanR) / stdR;
    floatData[pixelCount + i] = (data[rgbaIdx + 1] / 255 - meanG) / stdG;
    floatData[pixelCount * 2 + i] = (data[rgbaIdx + 2] / 255 - meanB) / stdB;
  }

  canvas.width = 0;
  canvas.height = 0;

  return new ort.Tensor("float32", floatData, [1, 3, size, size]);
}

function upscaleBinaryMaskBilinear(
  srcMask: Uint8Array,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(dstW * dstH);
  const xRatio = srcW > 1 && dstW > 1 ? (srcW - 1) / (dstW - 1) : 0;
  const yRatio = srcH > 1 && dstH > 1 ? (srcH - 1) / (dstH - 1) : 0;

  for (let y = 0; y < dstH; y++) {
    const sy = y * yRatio;
    const y0 = Math.floor(sy);
    const y1 = Math.min(srcH - 1, y0 + 1);
    const fy = sy - y0;

    for (let x = 0; x < dstW; x++) {
      const sx = x * xRatio;
      const x0 = Math.floor(sx);
      const x1 = Math.min(srcW - 1, x0 + 1);
      const fx = sx - x0;

      const v00 = srcMask[y0 * srcW + x0];
      const v10 = srcMask[y0 * srcW + x1];
      const v01 = srcMask[y1 * srcW + x0];
      const v11 = srcMask[y1 * srcW + x1];

      const top = v00 + (v10 - v00) * fx;
      const bottom = v01 + (v11 - v01) * fx;
      out[y * dstW + x] = Math.round(top + (bottom - top) * fy);
    }
  }
  return out;
}

export async function runClothSegmentationOffline(params: {
  sourceImage: HTMLImageElement | HTMLCanvasElement;
  targetWidth: number;
  targetHeight: number;
  modelId: AttireModelId;
  backend: ExecutionBackend;
  onProgress?: (p: AttireSegmentationProgress) => void;
}): Promise<ClothSegmentationResult> {
  const { sourceImage, targetWidth, targetHeight, modelId, backend, onProgress } = params;
  const spec = getAttireModelSpec(modelId);
  const startedAt = performance.now();

  onProgress?.({
    stage: "verifying",
    message: `Checking local copy of ${spec.shortName}...`,
    percent: 8,
  });

  const availability = await verifyAttireModelAvailable(modelId);
  if (!availability.available) {
    throw new Error(
      availability.error || `Model "${spec.name}" is not downloaded locally.`
    );
  }

  const { session, backendUsed } = await getOrCreateAttireSession(spec, backend, onProgress);

  onProgress?.({
    stage: "preprocessing",
    message: `Preparing ${spec.inputSize}×${spec.inputSize} clothes parsing tensor...`,
    percent: 45,
  });

  let inputTensor: ort.Tensor | null = null;
  let outputs: ort.InferenceSession.OnnxValueMapType | null = null;

  try {
    inputTensor = buildSegFormerTensor(sourceImage, spec);
    const inputName = session.inputNames[0];

    onProgress?.({
      stage: "inference",
      message: `Segmenting face & upper clothing via ${backendUsed.toUpperCase()}...`,
      percent: 68,
    });

    outputs = await session.run({ [inputName]: inputTensor });
    const outputName = session.outputNames[0];
    const outputTensor = outputs[outputName];
    if (!outputTensor) {
      throw new Error(`Model "${spec.shortName}" returned no output tensor "${outputName}".`);
    }

    onProgress?.({
      stage: "postprocessing",
      message: "Computing collar anchor & shoulder fit...",
      percent: 90,
    });

    const dims = outputTensor.dims;
    if (dims.length < 4) {
      throw new Error(`Unexpected SegFormer output rank (${dims.length}).`);
    }
    const numClasses = Number(dims[1]);
    const outH = Number(dims[2]);
    const outW = Number(dims[3]);
    const planeLen = outW * outH;
    const logits = outputTensor.data as Float32Array;

    const lowClothes = new Uint8Array(planeLen);
    const lowHead = new Uint8Array(planeLen);

    let faceMinX = outW;
    let faceMaxX = -1;
    let faceMinY = outH;
    let faceMaxY = -1;
    let faceSumX = 0;
    let faceCount = 0;

    let clothMinX = outW;
    let clothMaxX = -1;
    let clothMinY = outH;
    let clothMaxY = -1;
    let clothSumX = 0;
    let clothCount = 0;

    for (let y = 0; y < outH; y++) {
      for (let x = 0; x < outW; x++) {
        const p = y * outW + x;
        let bestClass = 0;
        let bestScore = -Infinity;
        for (let c = 0; c < numClasses; c++) {
          const score = logits[c * planeLen + p];
          if (score > bestScore) {
            bestScore = score;
            bestClass = c;
          }
        }

        if (
          bestClass === CLASS_UPPER_CLOTHES ||
          bestClass === CLASS_DRESS ||
          bestClass === CLASS_SCARF
        ) {
          lowClothes[p] = 255;
          if (x < clothMinX) clothMinX = x;
          if (x > clothMaxX) clothMaxX = x;
          if (y < clothMinY) clothMinY = y;
          if (y > clothMaxY) clothMaxY = y;
          clothSumX += x;
          clothCount++;
        }

        if (
          bestClass === CLASS_FACE ||
          bestClass === CLASS_HAIR ||
          bestClass === CLASS_SUNGLASSES
        ) {
          lowHead[p] = 255;
        }

        if (bestClass === CLASS_FACE) {
          if (x < faceMinX) faceMinX = x;
          if (x > faceMaxX) faceMaxX = x;
          if (y < faceMinY) faceMinY = y;
          if (y > faceMaxY) faceMaxY = y;
          faceSumX += x;
          faceCount++;
        }
      }
    }

    // Compute normalized collar & shoulder placement from detected face + clothing geometry
    const hasFace = faceCount > 8;
    const hasClothes = clothCount > 12;

    const faceCenterX = hasFace ? faceSumX / faceCount / outW : 0.5;
    const faceWidthNorm = hasFace ? (faceMaxX - faceMinX + 1) / outW : 0.24;
    const faceHeightNorm = hasFace ? (faceMaxY - faceMinY + 1) / outH : 0.26;
    const faceBottomNorm = hasFace ? (faceMaxY + 1) / outH : 0.56;

    const clothCenterX = hasClothes ? clothSumX / clothCount / outW : faceCenterX;
    const clothWidthNorm = hasClothes ? (clothMaxX - clothMinX + 1) / outW : faceWidthNorm * 2.55;
    const clothTopNorm = hasClothes ? clothMinY / outH : faceBottomNorm + 0.04;

    const centerX = hasFace
      ? faceCenterX * 0.78 + clothCenterX * 0.22
      : clothCenterX;

    // Collar anchor sits naturally below the chin, snapped near detected neckline top
    const idealCollarY = hasFace
      ? faceBottomNorm + Math.max(0.012, faceHeightNorm * 0.14)
      : clothTopNorm;
    const collarY = hasClothes
      ? Math.min(
          Math.max(idealCollarY, faceBottomNorm + 0.005),
          Math.max(idealCollarY, clothTopNorm + 0.03)
        )
      : idealCollarY;

    const garmentWidth = Math.min(
      1.35,
      Math.max(
        faceWidthNorm * 2.35,
        hasClothes ? clothWidthNorm * 1.06 : faceWidthNorm * 2.65
      )
    );
    const garmentHeight = garmentWidth * (targetWidth / Math.max(1, targetHeight)) * 0.85;

    const clothesMask = upscaleBinaryMaskBilinear(
      lowClothes,
      outW,
      outH,
      targetWidth,
      targetHeight
    );
    const headProtectMask = upscaleBinaryMaskBilinear(
      lowHead,
      outW,
      outH,
      targetWidth,
      targetHeight
    );

    const durationMs = Math.round(performance.now() - startedAt);
    return {
      clothesMask,
      headProtectMask,
      width: targetWidth,
      height: targetHeight,
      autoPlacement: {
        centerX: Number(centerX.toFixed(4)),
        collarY: Number(Math.min(0.85, Math.max(0.25, collarY)).toFixed(4)),
        garmentWidth: Number(garmentWidth.toFixed(4)),
        garmentHeight: Number(Math.max(0.35, garmentHeight).toFixed(4)),
      },
      modelId,
      backendUsed,
      durationMs,
    };
  } finally {
    if (inputTensor) {
      inputTensor.dispose();
    }
    if (outputs) {
      for (const key of Object.keys(outputs)) {
        try {
          outputs[key].dispose();
        } catch {
          // ignore
        }
      }
    }
  }
}
