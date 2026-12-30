import { create } from "zustand";
import { type AttirePresetId, getAttirePreset } from "@/lib/attire-presets";
import {
  DEFAULT_BORDER_SETTINGS,
  normalizeBorderThicknessMm,
  type PhotoBorderSettings,
} from "@/lib/border";
import {
  type BgRemovalProgress,
  type ModelAvailability,
  releaseCachedModel,
  removeBackgroundOffline,
  verifyAllBundledModels,
} from "@/lib/bg-removal";
import {
  type AttireModelAvailability,
  type AttireSegmentationProgress,
  type ExtractedGarmentData,
  disposeExtractedGarment,
  extractGarmentFromImageOffline,
  releaseCachedAttireModel,
  runClothSegmentationOffline,
  verifyAllAttireModels,
} from "@/lib/cloth-fitting";
import {
  downloadOptionalModelToLocal,
  type ModelDownloadProgressEvent,
  removeOptionalModelFromLocal,
} from "@/lib/model-storage";
import {
  type AttirePlacementSettings,
  type AttireSegmentationData,
  DEFAULT_ADJUSTMENTS,
  type ExportFormat,
  type ImageAdjustments,
  type LoadedPhoto,
  type PhotoTransform,
  disposeLoadedPhoto,
} from "@/lib/image-processing";
import {
  type AttireModelId,
  type BgModelId,
  DEFAULT_ATTIRE_MODEL_ID,
  DEFAULT_MODEL_ID,
  type ExecutionBackend,
} from "@/lib/models";
import {
  PASSPORT_TEMPLATES,
  type PassportTemplate,
  PRINT_PAPERS,
  type PrintPaperPreset,
  type Unit,
  toMillimeters,
  toPixels,
} from "@/lib/templates";
import { checkForAppUpdates } from "@/lib/tauri-bridge";
import {
  type UpdateCheckResult,
  setSkippedVersion,
} from "@/lib/version";

export type StudioTool =
  | "move"
  | "ai-bg"
  | "brush-erase"
  | "brush-restore"
  | "adjust"
  | "guides";

export type ViewMode = "editor" | "sheet";
export type InspectorTab = "template" | "background" | "adjust" | "export";

interface StudioState {
  // Image & AI mask state
  photo: LoadedPhoto | null;
  alphaMask: Uint8ClampedArray | null;
  maskHistory: Uint8ClampedArray[];
  maskFuture: Uint8ClampedArray[];
  bgRemoved: boolean;
  modelId: BgModelId;
  executionBackend: ExecutionBackend;
  lastUsedBackend: "webgpu" | "wasm" | null;
  lastInferenceMs: number | null;
  isProcessingBg: boolean;
  bgProgress: BgRemovalProgress | null;
  bgError: string | null;
  modelAvailability: Record<BgModelId, ModelAvailability> | null;
  downloadingModelId: BgModelId | null;
  downloadProgress: ModelDownloadProgressEvent | null;
  downloadError: string | null;
  maskThreshold: number;
  maskFeather: number;

  // Virtual Attire (Hugging Face optional cloth-parsing model + outfit fitting)
  attireModelId: AttireModelId;
  attireModelAvailability: Record<AttireModelId, AttireModelAvailability> | null;
  downloadingAttireModelId: AttireModelId | null;
  attireDownloadProgress: ModelDownloadProgressEvent | null;
  attireDownloadError: string | null;
  isProcessingAttire: boolean;
  attireProgress: AttireSegmentationProgress | null;
  attireError: string | null;
  attireLastBackend: "webgpu" | "wasm" | null;
  attireLastMs: number | null;
  attireSegmentation: AttireSegmentationData | null;
  customClothPhoto: LoadedPhoto | null;
  extractedGarment: ExtractedGarmentData | null;
  attireSettings: AttirePlacementSettings;

  // Tool & UI state
  activeTool: StudioTool;
  brushSize: number;
  viewMode: ViewMode;
  inspectorTab: InspectorTab;
  showGuides: boolean;
  showShortcutsModal: boolean;
  showUpdateModal: boolean;
  updateInfo: UpdateCheckResult | null;
  isCheckingUpdates: boolean;
  canvasZoom: number;

  // Template & Custom Dimensions
  templateId: string;
  customWidth: number;
  customHeight: number;
  customUnit: Unit;
  customDpi: number;
  backgroundColor: string;

  // Non-destructive transform, adjustments & outside border
  transform: PhotoTransform;
  adjustments: Required<ImageAdjustments>;
  border: PhotoBorderSettings;

  // Print sheet
  paperId: string;
  paperLandscape: boolean;
  sheetMarginMm: number;
  sheetGapMm: number;
  requestedCopies: number;
  showCutMarks: boolean;

  // Export
  exportFormat: ExportFormat;
  jpegQuality: number;
  defaultOutputDir: string | null;
  lastExportPath: string | null;
  isExporting: boolean;
  statusMessage: string | null;

  // Actions
  setPhoto: (photo: LoadedPhoto) => void;
  clearPhoto: () => void;
  setActiveTool: (tool: StudioTool) => void;
  setBrushSize: (size: number) => void;
  setViewMode: (mode: ViewMode) => void;
  setInspectorTab: (tab: InspectorTab) => void;
  setShowGuides: (show: boolean) => void;
  setShowShortcutsModal: (show: boolean) => void;
  setShowUpdateModal: (show: boolean) => void;
  checkForUpdates: (options?: {
    force?: boolean;
    currentVersion?: string;
    platform?: string;
  }) => Promise<UpdateCheckResult>;
  skipAvailableUpdate: () => void;
  setCanvasZoom: (zoom: number) => void;

  setTemplateId: (id: string) => void;
  setCustomDimensions: (patch: {
    customWidth?: number;
    customHeight?: number;
    customUnit?: Unit;
    customDpi?: number;
  }) => void;
  setBackgroundColor: (color: string) => void;

  updateTransform: (patch: Partial<PhotoTransform>) => void;
  resetTransform: () => void;
  updateAdjustments: (patch: Partial<ImageAdjustments>) => void;
  applyAdjustmentPreset: (values: Partial<ImageAdjustments>) => void;
  resetAdjustments: () => void;

  updateBorder: (patch: Partial<PhotoBorderSettings>) => void;
  toggleBorder: () => void;
  resetBorder: () => void;

  setModelId: (id: BgModelId) => void;
  setExecutionBackend: (backend: ExecutionBackend) => void;
  setMaskThreshold: (v: number) => void;
  setMaskFeather: (v: number) => void;
  setBgRemoved: (v: boolean) => void;
  checkModels: () => Promise<void>;
  downloadModel: (modelId: BgModelId) => Promise<void>;
  deleteDownloadedModel: (modelId: BgModelId) => Promise<void>;
  runBackgroundRemoval: (overrideModelId?: BgModelId) => Promise<void>;
  pushMaskSnapshot: () => void;
  commitMaskArray: (nextMask: Uint8ClampedArray) => void;
  undoMask: () => void;
  redoMask: () => void;

  // Attire actions
  setAttireModelId: (id: AttireModelId) => void;
  setCustomClothPhoto: (photo: LoadedPhoto) => void;
  clearCustomClothPhoto: () => void;
  checkAttireModels: () => Promise<void>;
  downloadAttireModel: (modelId: AttireModelId) => Promise<void>;
  deleteDownloadedAttireModel: (modelId: AttireModelId) => Promise<void>;
  runAttireAutoFit: (overrideModelId?: AttireModelId) => Promise<void>;
  runUploadedClothTryOn: (overrideModelId?: AttireModelId) => Promise<void>;
  selectAttirePreset: (presetId: AttirePresetId) => void;
  updateAttireSettings: (patch: Partial<AttirePlacementSettings>) => void;
  resetAttirePlacement: () => void;

  setPaperId: (id: string) => void;
  setPaperLandscape: (landscape: boolean) => void;
  setSheetSettings: (patch: {
    sheetMarginMm?: number;
    sheetGapMm?: number;
    requestedCopies?: number;
    showCutMarks?: boolean;
  }) => void;

  setExportSettings: (patch: {
    exportFormat?: ExportFormat;
    jpegQuality?: number;
    defaultOutputDir?: string | null;
    lastExportPath?: string | null;
    isExporting?: boolean;
    statusMessage?: string | null;
  }) => void;
}

const DEFAULT_TRANSFORM: PhotoTransform = {
  offsetX: 0,
  offsetY: 0,
  scale: 1,
  rotation: 0,
  flipX: false,
};

const initialAttirePreset = getAttirePreset("navy-suit-tie");

const DEFAULT_ATTIRE_SETTINGS: AttirePlacementSettings = {
  enabled: false,
  sourceMode: "preset",
  presetId: initialAttirePreset.id,
  offsetX: 0,
  offsetY: 0,
  scale: 1,
  widthScale: 1,
  rotation: 0,
  neckScoop: 8,
  suitColor: initialAttirePreset.defaultSuitColor,
  shirtColor: initialAttirePreset.defaultShirtColor,
  tieColor: initialAttirePreset.defaultTieColor,
  hideOriginalClothes: true,
};

export const useStudioStore = create<StudioState>((set, get) => ({
  photo: null,
  alphaMask: null,
  maskHistory: [],
  maskFuture: [],
  bgRemoved: false,
  modelId: DEFAULT_MODEL_ID,
  executionBackend: "auto",
  lastUsedBackend: null,
  lastInferenceMs: null,
  isProcessingBg: false,
  bgProgress: null,
  bgError: null,
  modelAvailability: null,
  downloadingModelId: null,
  downloadProgress: null,
  downloadError: null,
  maskThreshold: 50,
  maskFeather: 1,

  attireModelId: DEFAULT_ATTIRE_MODEL_ID,
  attireModelAvailability: null,
  downloadingAttireModelId: null,
  attireDownloadProgress: null,
  attireDownloadError: null,
  isProcessingAttire: false,
  attireProgress: null,
  attireError: null,
  attireLastBackend: null,
  attireLastMs: null,
  attireSegmentation: null,
  customClothPhoto: null,
  extractedGarment: null,
  attireSettings: { ...DEFAULT_ATTIRE_SETTINGS },

  activeTool: "move",
  brushSize: 28,
  viewMode: "editor",
  inspectorTab: "template",
  showGuides: true,
  showShortcutsModal: false,
  showUpdateModal: false,
  updateInfo: null,
  isCheckingUpdates: false,
  canvasZoom: 1,

  templateId: "india-passport",
  customWidth: 35,
  customHeight: 45,
  customUnit: "mm",
  customDpi: 300,
  backgroundColor: "#FFFFFF",

  transform: { ...DEFAULT_TRANSFORM },
  adjustments: { ...DEFAULT_ADJUSTMENTS },
  border: { ...DEFAULT_BORDER_SETTINGS },

  paperId: "4x6",
  paperLandscape: false,
  sheetMarginMm: 4,
  sheetGapMm: 2.5,
  requestedCopies: 8,
  showCutMarks: true,

  exportFormat: "jpeg",
  jpegQuality: 0.95,
  defaultOutputDir: null,
  lastExportPath: null,
  isExporting: false,
  statusMessage: null,

  setPhoto: (nextPhoto) => {
    const prev = get().photo;
    if (prev && prev !== nextPhoto) {
      disposeLoadedPhoto(prev);
    }
    set({
      photo: nextPhoto,
      alphaMask: null,
      maskHistory: [],
      maskFuture: [],
      bgRemoved: false,
      bgError: null,
      bgProgress: null,
      attireSegmentation: null,
      attireError: null,
      attireProgress: null,
      attireSettings: { ...DEFAULT_ATTIRE_SETTINGS },
      transform: { ...DEFAULT_TRANSFORM },
      adjustments: { ...DEFAULT_ADJUSTMENTS },
      viewMode: "editor",
      statusMessage: `Loaded ${nextPhoto.fileName} (${nextPhoto.originalWidth}×${nextPhoto.originalHeight})`,
    });
  },

  clearPhoto: () => {
    disposeLoadedPhoto(get().photo);
    disposeLoadedPhoto(get().customClothPhoto);
    disposeExtractedGarment(get().extractedGarment);
    set({
      photo: null,
      alphaMask: null,
      maskHistory: [],
      maskFuture: [],
      bgRemoved: false,
      bgError: null,
      bgProgress: null,
      attireSegmentation: null,
      customClothPhoto: null,
      extractedGarment: null,
      attireError: null,
      attireProgress: null,
      attireSettings: { ...DEFAULT_ATTIRE_SETTINGS },
      transform: { ...DEFAULT_TRANSFORM },
      adjustments: { ...DEFAULT_ADJUSTMENTS },
      statusMessage: null,
    });
  },

  setActiveTool: (activeTool) => set({ activeTool }),
  setBrushSize: (brushSize) => set({ brushSize }),
  setViewMode: (viewMode) => set({ viewMode }),
  setInspectorTab: (inspectorTab) => set({ inspectorTab }),
  setShowGuides: (showGuides) => set({ showGuides }),
  setShowShortcutsModal: (showShortcutsModal) => set({ showShortcutsModal }),
  setCanvasZoom: (canvasZoom) =>
    set({ canvasZoom: Math.min(3, Math.max(0.4, Number(canvasZoom.toFixed(2)))) }),

  setTemplateId: (templateId) => {
    const tpl = PASSPORT_TEMPLATES.find((t) => t.id === templateId);
    set((s) => ({
      templateId,
      backgroundColor: tpl ? tpl.defaultBgColor : s.backgroundColor,
    }));
  },

  setCustomDimensions: (patch) => set((s) => ({ ...s, ...patch })),
  setBackgroundColor: (backgroundColor) => set({ backgroundColor }),

  updateTransform: (patch) =>
    set((s) => ({ transform: { ...s.transform, ...patch } })),
  resetTransform: () => set({ transform: { ...DEFAULT_TRANSFORM } }),

  updateAdjustments: (patch) =>
    set((s) => ({ adjustments: { ...s.adjustments, ...patch } })),
  applyAdjustmentPreset: (values) =>
    set({ adjustments: { ...DEFAULT_ADJUSTMENTS, ...values } }),
  resetAdjustments: () => set({ adjustments: { ...DEFAULT_ADJUSTMENTS } }),

  updateBorder: (patch) =>
    set((s) => ({
      border: {
        ...s.border,
        ...patch,
        thicknessMm:
          patch.thicknessMm !== undefined
            ? normalizeBorderThicknessMm(patch.thicknessMm)
            : s.border.thicknessMm,
      },
    })),
  toggleBorder: () =>
    set((s) => ({
      border: { ...s.border, enabled: !s.border.enabled },
    })),
  resetBorder: () => set({ border: { ...DEFAULT_BORDER_SETTINGS } }),

  setModelId: (modelId) => set({ modelId }),
  setExecutionBackend: (executionBackend) => set({ executionBackend }),
  setMaskThreshold: (maskThreshold) => set({ maskThreshold }),
  setMaskFeather: (maskFeather) => set({ maskFeather }),
  setBgRemoved: (bgRemoved) => set({ bgRemoved }),

  checkModels: async () => {
    const modelAvailability = await verifyAllBundledModels();
    set({ modelAvailability });
  },

  downloadModel: async (targetModelId) => {
    if (get().downloadingModelId) return;
    set({
      downloadingModelId: targetModelId,
      downloadProgress: {
        modelId: targetModelId,
        downloadedBytes: 0,
        totalBytes: null,
        percent: 0,
      },
      downloadError: null,
      statusMessage: `Downloading ${targetModelId} for offline use...`,
    });

    try {
      await downloadOptionalModelToLocal(targetModelId, (p) => {
        set({ downloadProgress: p });
      });
      await get().checkModels();
      set({
        downloadingModelId: null,
        downloadProgress: null,
        statusMessage: `Downloaded ${targetModelId} — ready for offline use`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to download AI model.";
      set({
        downloadingModelId: null,
        downloadProgress: null,
        downloadError: msg,
        statusMessage: `Model download failed: ${msg}`,
      });
    }
  },

  deleteDownloadedModel: async (targetModelId) => {
    if (get().modelId === targetModelId) {
      await releaseCachedModel();
    }
    await removeOptionalModelFromLocal(targetModelId);
    await get().checkModels();
    set({ statusMessage: `Removed local copy of ${targetModelId}` });
  },

  runBackgroundRemoval: async (overrideModelId) => {
    const { photo, modelId, executionBackend, isProcessingBg } = get();
    if (!photo || isProcessingBg) return;

    const chosenModel = overrideModelId ?? modelId;
    set({
      modelId: chosenModel,
      isProcessingBg: true,
      bgError: null,
      bgProgress: {
        stage: "verifying",
        message: "Checking offline AI model...",
        percent: 5,
      },
    });

    try {
      const result = await removeBackgroundOffline({
        sourceImage: photo.workingCanvas,
        targetWidth: photo.workingWidth,
        targetHeight: photo.workingHeight,
        modelId: chosenModel,
        backend: executionBackend,
        onProgress: (bgProgress) => set({ bgProgress }),
      });

      set({
        alphaMask: result.alphaMask,
        maskHistory: [],
        maskFuture: [],
        bgRemoved: true,
        isProcessingBg: false,
        bgProgress: null,
        lastUsedBackend: result.backendUsed,
        lastInferenceMs: result.durationMs,
        statusMessage: `Background removed locally (${result.backendUsed.toUpperCase()} · ${result.durationMs} ms)`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Background removal failed unexpectedly.";
      set({
        isProcessingBg: false,
        bgProgress: null,
        bgError: msg,
        statusMessage: `AI Error: ${msg}`,
      });
    }
  },

  pushMaskSnapshot: () => {
    const { alphaMask, photo, maskHistory } = get();
    if (!photo) return;
    const base =
      alphaMask ?? new Uint8ClampedArray(photo.workingWidth * photo.workingHeight).fill(255);
    const snapshot = new Uint8ClampedArray(base);
    const nextHistory = [...maskHistory.slice(-19), snapshot];
    set({ maskHistory: nextHistory, maskFuture: [] });
  },

  commitMaskArray: (nextMask) => {
    set({ alphaMask: nextMask, bgRemoved: true });
  },

  undoMask: () => {
    const { maskHistory, alphaMask, maskFuture } = get();
    if (maskHistory.length === 0) return;
    const previous = maskHistory[maskHistory.length - 1];
    const nextHistory = maskHistory.slice(0, -1);
    const nextFuture = alphaMask ? [new Uint8ClampedArray(alphaMask), ...maskFuture] : maskFuture;
    set({
      alphaMask: previous,
      maskHistory: nextHistory,
      maskFuture: nextFuture.slice(0, 20),
      bgRemoved: true,
    });
  },

  redoMask: () => {
    const { maskFuture, alphaMask, maskHistory } = get();
    if (maskFuture.length === 0) return;
    const next = maskFuture[0];
    const remaining = maskFuture.slice(1);
    const nextHistory = alphaMask
      ? [...maskHistory.slice(-19), new Uint8ClampedArray(alphaMask)]
      : maskHistory;
    set({
      alphaMask: next,
      maskHistory: nextHistory,
      maskFuture: remaining,
      bgRemoved: true,
    });
  },

  setAttireModelId: (attireModelId) => set({ attireModelId }),

  setCustomClothPhoto: (nextCloth) => {
    const prevCloth = get().customClothPhoto;
    if (prevCloth && prevCloth !== nextCloth) {
      disposeLoadedPhoto(prevCloth);
    }
    disposeExtractedGarment(get().extractedGarment);
    set((s) => ({
      customClothPhoto: nextCloth,
      extractedGarment: null,
      attireError: null,
      attireSettings: {
        ...s.attireSettings,
        sourceMode: "custom",
      },
      statusMessage: `Loaded cloth image: ${nextCloth.fileName}`,
    }));
  },

  clearCustomClothPhoto: () => {
    disposeLoadedPhoto(get().customClothPhoto);
    disposeExtractedGarment(get().extractedGarment);
    set((s) => ({
      customClothPhoto: null,
      extractedGarment: null,
      attireError: null,
      attireSettings: {
        ...s.attireSettings,
        sourceMode: "preset",
        enabled: false,
      },
      statusMessage: "Cleared uploaded cloth image",
    }));
  },

  checkAttireModels: async () => {
    const attireModelAvailability = await verifyAllAttireModels();
    set({ attireModelAvailability });
  },

  downloadAttireModel: async (targetModelId) => {
    if (get().downloadingAttireModelId) return;
    set({
      downloadingAttireModelId: targetModelId,
      attireDownloadProgress: {
        modelId: targetModelId,
        downloadedBytes: 0,
        totalBytes: null,
        percent: 0,
      },
      attireDownloadError: null,
      statusMessage: `Downloading Hugging Face model (${targetModelId})...`,
    });

    try {
      await downloadOptionalModelToLocal(targetModelId, (p) => {
        set({ attireDownloadProgress: p });
      });
      await get().checkAttireModels();
      set({
        downloadingAttireModelId: null,
        attireDownloadProgress: null,
        statusMessage: `Downloaded ${targetModelId} — ready for local cloth detection`,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to download Hugging Face cloth model.";
      set({
        downloadingAttireModelId: null,
        attireDownloadProgress: null,
        attireDownloadError: msg,
        statusMessage: `Attire model download failed: ${msg}`,
      });
    }
  },

  deleteDownloadedAttireModel: async (targetModelId) => {
    if (get().attireModelId === targetModelId) {
      await releaseCachedAttireModel();
    }
    await removeOptionalModelFromLocal(targetModelId);
    await get().checkAttireModels();
    set({ statusMessage: `Removed local copy of ${targetModelId}` });
  },

  runAttireAutoFit: async (overrideModelId) => {
    const { photo, attireModelId, executionBackend, isProcessingAttire } = get();
    if (!photo || isProcessingAttire) return;

    const chosenModel = overrideModelId ?? attireModelId;
    set({
      attireModelId: chosenModel,
      isProcessingAttire: true,
      attireError: null,
      attireProgress: {
        stage: "verifying",
        message: "Checking Hugging Face clothes model...",
        percent: 5,
      },
    });

    try {
      const result = await runClothSegmentationOffline({
        sourceImage: photo.workingCanvas,
        targetWidth: photo.workingWidth,
        targetHeight: photo.workingHeight,
        modelId: chosenModel,
        backend: executionBackend,
        onProgress: (attireProgress) => set({ attireProgress }),
      });

      set((s) => ({
        attireSegmentation: {
          clothesMask: result.clothesMask,
          headProtectMask: result.headProtectMask,
          width: result.width,
          height: result.height,
          autoPlacement: result.autoPlacement,
        },
        attireSettings: {
          ...s.attireSettings,
          enabled: true,
          sourceMode: "preset",
          offsetX: 0,
          offsetY: 0,
          scale: 1,
          widthScale: 1,
          rotation: 0,
        },
        isProcessingAttire: false,
        attireProgress: null,
        attireLastBackend: result.backendUsed,
        attireLastMs: result.durationMs,
        statusMessage: `Formal attire auto-fitted (${result.backendUsed.toUpperCase()} · ${result.durationMs} ms)`,
      }));
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Cloth segmentation failed unexpectedly.";
      set({
        isProcessingAttire: false,
        attireProgress: null,
        attireError: msg,
        statusMessage: `Attire AI Error: ${msg}`,
      });
    }
  },

  runUploadedClothTryOn: async (overrideModelId) => {
    const {
      photo,
      customClothPhoto,
      attireModelId,
      executionBackend,
      isProcessingAttire,
    } = get();
    if (!photo || !customClothPhoto || isProcessingAttire) return;

    const chosenModel = overrideModelId ?? attireModelId;
    set({
      attireModelId: chosenModel,
      isProcessingAttire: true,
      attireError: null,
      attireProgress: {
        stage: "verifying",
        message: "Checking downloaded Hugging Face cloth model...",
        percent: 5,
      },
    });

    try {
      const subjectSeg = await runClothSegmentationOffline({
        sourceImage: photo.workingCanvas,
        targetWidth: photo.workingWidth,
        targetHeight: photo.workingHeight,
        modelId: chosenModel,
        backend: executionBackend,
        onProgress: (p) =>
          set({
            attireProgress: {
              ...p,
              message: `Subject: ${p.message}`,
              percent: Math.round(p.percent * 0.45),
            },
          }),
      });

      const garment = await extractGarmentFromImageOffline({
        sourceCanvas: customClothPhoto.workingCanvas,
        modelId: chosenModel,
        backend: executionBackend,
        onProgress: (p) =>
          set({
            attireProgress: {
              ...p,
              message: `Cloth: ${p.message}`,
              percent: 45 + Math.round(p.percent * 0.52),
            },
          }),
      });

      disposeExtractedGarment(get().extractedGarment);

      const totalMs = subjectSeg.durationMs + garment.durationMs;
      set((s) => ({
        attireSegmentation: {
          clothesMask: subjectSeg.clothesMask,
          headProtectMask: subjectSeg.headProtectMask,
          width: subjectSeg.width,
          height: subjectSeg.height,
          autoPlacement: subjectSeg.autoPlacement,
        },
        extractedGarment: garment,
        attireSettings: {
          ...s.attireSettings,
          enabled: true,
          sourceMode: "custom",
          offsetX: 0,
          offsetY: 0,
          scale: 1,
          widthScale: 1,
          rotation: 0,
        },
        isProcessingAttire: false,
        attireProgress: null,
        attireLastBackend: subjectSeg.backendUsed,
        attireLastMs: totalMs,
        statusMessage: `Uploaded cloth fitted offline (${subjectSeg.backendUsed.toUpperCase()} · ${totalMs} ms)`,
      }));
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Uploaded cloth try-on failed unexpectedly.";
      set({
        isProcessingAttire: false,
        attireProgress: null,
        attireError: msg,
        statusMessage: `Cloth Try-On Error: ${msg}`,
      });
    }
  },

  selectAttirePreset: (presetId) => {
    const preset = getAttirePreset(presetId);
    set((s) => ({
      attireSettings: {
        ...s.attireSettings,
        enabled: true,
        sourceMode: "preset",
        presetId: preset.id,
        suitColor: preset.defaultSuitColor,
        shirtColor: preset.defaultShirtColor,
        tieColor: preset.defaultTieColor,
      },
    }));
  },

  updateAttireSettings: (patch) =>
    set((s) => ({ attireSettings: { ...s.attireSettings, ...patch } })),

  resetAttirePlacement: () =>
    set((s) => ({
      attireSettings: {
        ...s.attireSettings,
        offsetX: 0,
        offsetY: 0,
        scale: 1,
        widthScale: 1,
        rotation: 0,
        neckScoop: 8,
      },
    })),

  setPaperId: (paperId) => set({ paperId }),
  setPaperLandscape: (paperLandscape) => set({ paperLandscape }),
  setSheetSettings: (patch) => set((s) => ({ ...s, ...patch })),
  setExportSettings: (patch) => set((s) => ({ ...s, ...patch })),
  setShowUpdateModal: (showUpdateModal) => set({ showUpdateModal }),
  checkForUpdates: async (options) => {
    set({ isCheckingUpdates: true });
    try {
      const result = await checkForAppUpdates(options);
      set({ updateInfo: result, isCheckingUpdates: false });
      return result;
    } catch {
      set({ isCheckingUpdates: false });
      return (
        get().updateInfo ?? {
          status: "offline",
          currentVersion: options?.currentVersion ?? "1.0.0",
          latestVersion: null,
          releaseName: null,
          releaseUrl: "https://github.com/suhel6388/Snapid/releases/latest",
          downloadUrl: "https://github.com/suhel6388/Snapid/releases/latest",
          releaseNotes: null,
          publishedAt: null,
          assets: [],
          checkedAt: Date.now(),
          skipped: false,
        }
      );
    }
  },
  skipAvailableUpdate: () => {
    const info = get().updateInfo;
    if (info?.latestVersion) {
      setSkippedVersion(info.latestVersion);
      set({
        updateInfo: { ...info, skipped: true },
        showUpdateModal: false,
      });
    } else {
      set({ showUpdateModal: false });
    }
  },
}));

export function getActiveTemplateSpec(state: Pick<
  StudioState,
  "templateId" | "customWidth" | "customHeight" | "customUnit" | "customDpi"
>): {
  template: PassportTemplate;
  widthMm: number;
  heightMm: number;
  widthPx: number;
  heightPx: number;
  dpi: number;
} {
  const base =
    PASSPORT_TEMPLATES.find((t) => t.id === state.templateId) ?? PASSPORT_TEMPLATES[0];

  const isCustom = base.id === "custom";
  const width = isCustom ? Math.max(10, state.customWidth) : base.width;
  const height = isCustom ? Math.max(10, state.customHeight) : base.height;
  const unit = isCustom ? state.customUnit : base.unit;
  const dpi = isCustom ? Math.min(1200, Math.max(72, state.customDpi)) : base.dpi;

  return {
    template: {
      ...base,
      width,
      height,
      unit,
      dpi,
    },
    widthMm: toMillimeters(width, unit, dpi),
    heightMm: toMillimeters(height, unit, dpi),
    widthPx: toPixels(width, unit, dpi),
    heightPx: toPixels(height, unit, dpi),
    dpi,
  };
}

export function getActivePaperPreset(paperId: string): PrintPaperPreset {
  return PRINT_PAPERS.find((p) => p.id === paperId) ?? PRINT_PAPERS[0];
}
