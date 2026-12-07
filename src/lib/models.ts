export type BgModelId =
  | "rmbg-1.4-quantized"
  | "rmbg-1.4"
  | "modnet"
  | "u2netp";

export type AttireModelId =
  | "segformer-b0-clothes"
  | "segformer-b2-clothes";

export type AnyModelId = BgModelId | AttireModelId;

export type ExecutionBackend = "auto" | "webgpu" | "wasm";

export interface BgModelSpec {
  id: BgModelId;
  name: string;
  shortName: string;
  badge: string;
  fileName: string;
  /** True only for the default model bundled directly in the installer */
  bundled: boolean;
  publicPath: string;
  downloadUrl?: string;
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

export interface AttireModelSpec {
  id: AttireModelId;
  name: string;
  shortName: string;
  badge: string;
  repoId: string;
  fileName: string;
  /** Always false: downloaded on-demand from Hugging Face when the user chooses */
  bundled: false;
  downloadUrl: string;
  sizeLabel: string;
  minExpectedBytes: number;
  inputSize: number;
  mean: [number, number, number];
  std: [number, number, number];
  description: string;
}

export type AnyModelSpec = BgModelSpec | AttireModelSpec;

export const BUNDLED_MODELS: BgModelSpec[] = [
  {
    id: "rmbg-1.4-quantized",
    name: "BRIA RMBG-1.4 (Quantized) — Default",
    shortName: "RMBG-1.4 Fast",
    badge: "Bundled Default",
    fileName: "rmbg-1.4-quantized.onnx",
    bundled: true,
    publicPath: "/models/rmbg-1.4-quantized.onnx",
    sizeLabel: "44 MB",
    minExpectedBytes: 40_000_000,
    inputSize: 1024,
    mean: [0.5, 0.5, 0.5],
    std: [1.0, 1.0, 1.0],
    normalizeOutput: true,
    description:
      "Included offline by default. Balanced speed and crisp hair/shoulder edges on CPU or GPU.",
  },
  {
    id: "rmbg-1.4",
    name: "BRIA RMBG-1.4 (Full Precision)",
    shortName: "RMBG-1.4 Studio",
    badge: "Optional Download",
    fileName: "rmbg-1.4.onnx",
    bundled: false,
    publicPath: "/models/rmbg-1.4.onnx",
    downloadUrl:
      "https://huggingface.co/briaai/RMBG-1.4/resolve/main/onnx/model.onnx",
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
    badge: "Optional Download",
    fileName: "modnet.onnx",
    bundled: false,
    publicPath: "/models/modnet.onnx",
    downloadUrl:
      "https://huggingface.co/Xenova/modnet/resolve/main/onnx/model.onnx",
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
    badge: "Optional Download",
    fileName: "u2netp.onnx",
    bundled: false,
    publicPath: "/models/u2netp.onnx",
    downloadUrl:
      "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx",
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

export const ATTIRE_MODELS: AttireModelSpec[] = [
  {
    id: "segformer-b0-clothes",
    name: "SegFormer-B0 Clothes (Quantized)",
    shortName: "SegFormer-B0 Light",
    badge: "Hugging Face · 4.4 MB",
    repoId: "Xenova/segformer_b0_clothes",
    fileName: "segformer-b0-clothes-quantized.onnx",
    bundled: false,
    downloadUrl:
      "https://huggingface.co/Xenova/segformer_b0_clothes/resolve/main/onnx/model_quantized.onnx",
    sizeLabel: "4.4 MB",
    minExpectedBytes: 3_500_000,
    inputSize: 512,
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    description:
      "Ultra-lightweight 4.4 MB Hugging Face human-parsing model. Segments face, hair, and upper clothing so formal attire fits cleanly without altering your face.",
  },
  {
    id: "segformer-b2-clothes",
    name: "SegFormer-B2 Clothes (Quantized)",
    shortName: "SegFormer-B2 Studio",
    badge: "Hugging Face · 28 MB",
    repoId: "Xenova/segformer_b2_clothes",
    fileName: "segformer-b2-clothes-quantized.onnx",
    bundled: false,
    downloadUrl:
      "https://huggingface.co/Xenova/segformer_b2_clothes/resolve/main/onnx/model_quantized.onnx",
    sizeLabel: "28 MB",
    minExpectedBytes: 20_000_000,
    inputSize: 512,
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    description:
      "Higher-precision 28 MB Hugging Face SegFormer-B2 clothes parser for complex collars, scarves, and shoulder contours.",
  },
];

export const DEFAULT_MODEL_ID: BgModelId = "rmbg-1.4-quantized";
export const DEFAULT_ATTIRE_MODEL_ID: AttireModelId = "segformer-b0-clothes";

export function getModelSpec(id: BgModelId): BgModelSpec {
  return BUNDLED_MODELS.find((m) => m.id === id) ?? BUNDLED_MODELS[0];
}

export function getAttireModelSpec(id: AttireModelId): AttireModelSpec {
  return ATTIRE_MODELS.find((m) => m.id === id) ?? ATTIRE_MODELS[0];
}

export function getAnyModelSpec(id: AnyModelId): AnyModelSpec {
  return (
    BUNDLED_MODELS.find((m) => m.id === id) ??
    ATTIRE_MODELS.find((m) => m.id === id) ??
    BUNDLED_MODELS[0]
  );
}
