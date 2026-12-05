export type BgModelId =
  | "rmbg-1.4-quantized"
  | "rmbg-1.4"
  | "modnet"
  | "u2netp";

export type ExecutionBackend = "auto" | "webgpu" | "wasm";

export interface BgModelSpec {
  id: BgModelId;
  name: string;
  shortName: string;
  badge: string;
  fileName: string;
  publicPath: string;
  sizeLabel: string;
  minExpectedBytes: number;
  inputSize: number;
  /** Normalization: (pixel/255 - mean[c]) / std[c] */
  mean: [number, number, number];
  std: [number, number, number];
  /** Whether model output needs min-max normalization instead of direct [0..1] clamp */
  normalizeOutput: boolean;
  description: string;
}

export const BUNDLED_MODELS: BgModelSpec[] = [
  {
    id: "rmbg-1.4-quantized",
    name: "BRIA RMBG-1.4 (Quantized)",
    shortName: "RMBG-1.4 Fast",
    badge: "Default",
    fileName: "rmbg-1.4-quantized.onnx",
    publicPath: "/models/rmbg-1.4-quantized.onnx",
    sizeLabel: "44 MB",
    minExpectedBytes: 40_000_000,
    inputSize: 1024,
    mean: [0.5, 0.5, 0.5],
    std: [1.0, 1.0, 1.0],
    normalizeOutput: true,
    description:
      "Recommended offline studio model. Balanced speed and crisp hair/shoulder edges on CPU or GPU.",
  },
  {
    id: "rmbg-1.4",
    name: "BRIA RMBG-1.4 (Full Precision)",
    shortName: "RMBG-1.4 Studio",
    badge: "Highest Accuracy",
    fileName: "rmbg-1.4.onnx",
    publicPath: "/models/rmbg-1.4.onnx",
    sizeLabel: "176 MB",
    minExpectedBytes: 150_000_000,
    inputSize: 1024,
    mean: [0.5, 0.5, 0.5],
    std: [1.0, 1.0, 1.0],
    normalizeOutput: true,
    description:
      "Full FP32 BRIA RMBG-1.4 model for maximum edge fidelity on complex hair and studio lighting.",
  },
  {
    id: "modnet",
    name: "MODNet Portrait Matting",
    shortName: "MODNet Portrait",
    badge: "Lightweight",
    fileName: "modnet.onnx",
    publicPath: "/models/modnet.onnx",
    sizeLabel: "25 MB",
    minExpectedBytes: 20_000_000,
    inputSize: 512,
    mean: [0.5, 0.5, 0.5],
    std: [0.5, 0.5, 0.5],
    normalizeOutput: false,
    description:
      "Lightweight human-portrait alpha matting model. Very fast with smooth portrait contours.",
  },
  {
    id: "u2netp",
    name: "U2-Netp Ultra-Light",
    shortName: "U2-Netp Ultra",
    badge: "Fastest",
    fileName: "u2netp.onnx",
    publicPath: "/models/u2netp.onnx",
    sizeLabel: "4.6 MB",
    minExpectedBytes: 4_000_000,
    inputSize: 320,
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    normalizeOutput: true,
    description:
      "Ultra-compact 4.6 MB segmentation model for older laptops or instant draft previews.",
  },
];

export const DEFAULT_MODEL_ID: BgModelId = "rmbg-1.4-quantized";

export function getModelSpec(id: BgModelId): BgModelSpec {
  return BUNDLED_MODELS.find((m) => m.id === id) ?? BUNDLED_MODELS[0];
}
