import * as ort from "onnxruntime-web";
import {
  BUNDLED_MODELS,
  type BgModelId,
  type BgModelSpec,
  type ExecutionBackend,
  getModelSpec,
} from "./models";
import { getOptionalModelSizes, loadModelBuffer } from "./model-storage";

export interface ModelAvailability {
  id: BgModelId;
  bundled: boolean;
  available: boolean;
  sizeBytes: number | null;
  error?: string;
}

export interface BgRemovalProgress {
  stage: "verifying" | "loading-model" | "preprocessing" | "inference" | "postprocessing";
  message: string;
  percent: number;
}

export interface BgRemovalResult {
  /** Single-channel alpha mask (0..255) at sourceImage width x height */
  alphaMask: Uint8ClampedArray;
  width: number;
  height: number;
  modelId: BgModelId;
  backendUsed: "webgpu" | "wasm";
  durationMs: number;
}

let cachedSession: ort.InferenceSession | null = null;
let cachedModelId: BgModelId | null = null;
let cachedBackendUsed: "webgpu" | "wasm" = "wasm";
let ortConfigured = false;

function configureOrtEnvironment(): void {
  if (ortConfigured) return;
  ort.env.wasm.wasmPaths = "/ort/";
  const hasSharedArrayBuffer =
    typeof window !== "undefined" &&
    window.crossOriginIsolated === true &&
    typeof SharedArrayBuffer !== "undefined";
  ort.env.wasm.numThreads = hasSharedArrayBuffer
    ? Math.min(4, Math.max(1, navigator.hardwareConcurrency || 2))
    : 1;
  ort.env.wasm.simd = true;
  ortConfigured = true;
}

export async function isWebGpuSupported(): Promise<boolean> {
  if (typeof navigator === "undefined" || !("gpu" in navigator)) {
    return false;
  }
  try {
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu;
    if (!gpu) return false;
    const adapter = await gpu.requestAdapter();
    return adapter !== null && adapter !== undefined;
  } catch {
    return false;
  }
}

export async function verifyModelAvailable(
  modelId: BgModelId,
  optionalSizes?: Record<string, number>
): Promise<ModelAvailability> {
  const spec = getModelSpec(modelId);

  if (!spec.bundled) {
    const sizes = optionalSizes ?? (await getOptionalModelSizes());
    const sizeBytes = sizes[spec.fileName] ?? null;
    if (sizeBytes !== null && sizeBytes >= spec.minExpectedBytes) {
      return { id: modelId, bundled: false, available: true, sizeBytes };
    }
    return {
      id: modelId,
      bundled: false,
      available: false,
      sizeBytes,
      error: `Not downloaded yet (${spec.sizeLabel}). Click Download to save locally for offline use.`,
    };
  }

  try {
    const res = await fetch(spec.publicPath, { method: "HEAD", cache: "no-store" });
    if (!res.ok) {
      return {
        id: modelId,
        bundled: true,
        available: false,
        sizeBytes: null,
        error: `Bundled model "${spec.fileName}" was not found (HTTP ${res.status}).`,
      };
    }
    const contentLenHeader = res.headers.get("content-length");
    const sizeBytes = contentLenHeader ? Number(contentLenHeader) : null;
    if (sizeBytes !== null && sizeBytes < spec.minExpectedBytes) {
      return {
        id: modelId,
        bundled: true,
        available: false,
        sizeBytes,
        error: `Bundled model "${spec.fileName}" appears incomplete (${sizeBytes} bytes).`,
      };
    }
    return { id: modelId, bundled: true, available: true, sizeBytes };
  } catch (err) {
    return {
      id: modelId,
      bundled: true,
      available: false,
      sizeBytes: null,
      error:
        err instanceof Error
          ? `Unable to verify bundled model "${spec.fileName}": ${err.message}`
          : `Unable to verify bundled model "${spec.fileName}".`,
    };
  }
}

export async function verifyAllBundledModels(): Promise<Record<BgModelId, ModelAvailability>> {
  const optionalSizes = await getOptionalModelSizes();
  const results = await Promise.all(
    BUNDLED_MODELS.map((m) => verifyModelAvailable(m.id, optionalSizes))
  );
  return results.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<BgModelId, ModelAvailability>
  );
}

export async function releaseCachedModel(): Promise<void> {
  if (cachedSession) {
    try {
      await cachedSession.release();
    } catch {
      // Ignore release errors during cleanup
    }
    cachedSession = null;
    cachedModelId = null;
  }
}

async function getOrCreateSession(
  spec: BgModelSpec,
  preferredBackend: ExecutionBackend,
  onProgress?: (p: BgRemovalProgress) => void
): Promise<{ session: ort.InferenceSession; backendUsed: "webgpu" | "wasm" }> {
  configureOrtEnvironment();

  const webGpuOk = preferredBackend !== "wasm" && (await isWebGpuSupported());
  const desiredBackend: "webgpu" | "wasm" =
    preferredBackend === "webgpu"
      ? webGpuOk
        ? "webgpu"
        : "wasm"
      : preferredBackend === "auto"
      ? webGpuOk
        ? "webgpu"
        : "wasm"
      : "wasm";

  if (cachedSession && cachedModelId === spec.id && cachedBackendUsed === desiredBackend) {
    return { session: cachedSession, backendUsed: cachedBackendUsed };
  }

  await releaseCachedModel();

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
      cachedSession = session;
      cachedModelId = spec.id;
      cachedBackendUsed = "webgpu";
      return { session, backendUsed: "webgpu" };
    } catch (webGpuErr) {
      console.warn("[bg-removal] WebGPU initialization failed, falling back to WASM:", webGpuErr);
    }
  }

  const wasmSession = await ort.InferenceSession.create(modelBuffer, {
    executionProviders: ["wasm"],
    graphOptimizationLevel: "all",
  });
  cachedSession = wasmSession;
  cachedModelId = spec.id;
  cachedBackendUsed = "wasm";
  return { session: wasmSession, backendUsed: "wasm" };
}

function buildInputTensor(
  image: HTMLImageElement | HTMLCanvasElement,
  spec: BgModelSpec
): ort.Tensor {
  const size = spec.inputSize;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Could not acquire 2D canvas context for model preprocessing.");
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

function upscaleMaskBilinear(
  rawMask: Float32Array,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  normalize: boolean
): Uint8ClampedArray {
  let minVal = 0;
  let maxVal = 1;
  if (normalize) {
    minVal = Infinity;
    maxVal = -Infinity;
    for (let i = 0; i < rawMask.length; i++) {
      const v = rawMask[i];
      if (v < minVal) minVal = v;
      if (v > maxVal) maxVal = v;
    }
  }
  const range = maxVal - minVal;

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

      const v00 = rawMask[y0 * srcW + x0];
      const v10 = rawMask[y0 * srcW + x1];
      const v01 = rawMask[y1 * srcW + x0];
      const v11 = rawMask[y1 * srcW + x1];

      const top = v00 + (v10 - v00) * fx;
      const bottom = v01 + (v11 - v01) * fx;
      let val = top + (bottom - top) * fy;

      if (normalize) {
        val = range > 1e-6 ? (val - minVal) / range : 0;
      }

      const clamped = val < 0 ? 0 : val > 1 ? 1 : val;
      out[y * dstW + x] = Math.round(clamped * 255);
    }
  }
  return out;
}

export async function removeBackgroundOffline(params: {
  sourceImage: HTMLImageElement | HTMLCanvasElement;
  targetWidth: number;
  targetHeight: number;
  modelId: BgModelId;
  backend: ExecutionBackend;
  onProgress?: (p: BgRemovalProgress) => void;
}): Promise<BgRemovalResult> {
  const { sourceImage, targetWidth, targetHeight, modelId, backend, onProgress } = params;
  const spec = getModelSpec(modelId);
  const startedAt = performance.now();

  onProgress?.({
    stage: "verifying",
    message: `Verifying offline availability of ${spec.shortName}...`,
    percent: 8,
  });

  const availability = await verifyModelAvailable(modelId);
  if (!availability.available) {
    throw new Error(
      availability.error || `Model "${spec.name}" is not available locally.`
    );
  }

  const { session, backendUsed } = await getOrCreateSession(spec, backend, onProgress);

  onProgress?.({
    stage: "preprocessing",
    message: `Preparing ${spec.inputSize}×${spec.inputSize} tensor...`,
    percent: 45,
  });

  let inputTensor: ort.Tensor | null = null;
  let outputs: ort.InferenceSession.OnnxValueMapType | null = null;

  try {
    inputTensor = buildInputTensor(sourceImage, spec);
    const inputName = session.inputNames[0];

    onProgress?.({
      stage: "inference",
      message: `Running ${spec.shortName} locally via ${backendUsed.toUpperCase()}...`,
      percent: 65,
    });

    outputs = await session.run({ [inputName]: inputTensor });
    const outputName = session.outputNames[0];
    const outputTensor = outputs[outputName];
    if (!outputTensor) {
      throw new Error(`Model "${spec.shortName}" returned no output tensor "${outputName}".`);
    }

    onProgress?.({
      stage: "postprocessing",
      message: "Refining alpha matte & upscaling to photo resolution...",
      percent: 90,
    });

    const dims = outputTensor.dims;
    const outH = dims.length >= 2 ? Number(dims[dims.length - 2]) : spec.inputSize;
    const outW = dims.length >= 1 ? Number(dims[dims.length - 1]) : spec.inputSize;
    const rawData = outputTensor.data as Float32Array;
    const planeLen = outW * outH;
    const firstPlane =
      rawData.length > planeLen ? rawData.subarray(0, planeLen) : rawData;

    const alphaMask = upscaleMaskBilinear(
      firstPlane,
      outW,
      outH,
      targetWidth,
      targetHeight,
      spec.normalizeOutput
    );

    const durationMs = Math.round(performance.now() - startedAt);
    return {
      alphaMask,
      width: targetWidth,
      height: targetHeight,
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
