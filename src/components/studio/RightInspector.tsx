"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  CheckCircle2,
  CloudDownload,
  Cpu,
  Download,
  ExternalLink,
  FolderCheck,
  FolderOpen,
  Layers,
  Loader2,
  Palette,
  Printer,
  RotateCcw,
  Shirt,
  Sliders,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import {
  ATTIRE_PRESETS,
  type AttirePresetId,
  getAttirePreset,
} from "@/lib/attire-presets";
import { isWebGpuSupported } from "@/lib/bg-removal";
import { ADJUSTMENT_PRESETS } from "@/lib/image-processing";
import {
  ATTIRE_MODELS,
  type AttireModelId,
  BUNDLED_MODELS,
  type BgModelId,
  type ExecutionBackend,
  getAttireModelSpec,
  getModelSpec,
} from "@/lib/models";
import {
  BACKGROUND_SWATCHES,
  PASSPORT_TEMPLATES,
  PRINT_PAPERS,
  type Unit,
  computePrintSheetLayout,
} from "@/lib/templates";
import { cn } from "@/lib/utils";
import {
  getActivePaperPreset,
  getActiveTemplateSpec,
  type InspectorTab,
  useStudioStore,
} from "@/store/studio-store";
import {
  Badge,
  Button,
  Input,
  Label,
  Separator,
  SliderControl,
  SwitchControl,
} from "@/components/ui/primitives";

interface RightInspectorProps {
  onOpenSubjectFile?: () => void;
  onOpenClothFile?: () => void;
  onExportSingle: () => void;
  onExportSheet: () => void;
  onPickOutputFolder: () => void;
  onOpenLastExport: () => void;
  onRevealLastExport: () => void;
  isDesktop: boolean;
}

export default function RightInspector({
  onOpenSubjectFile,
  onOpenClothFile,
  onExportSingle,
  onExportSheet,
  onPickOutputFolder,
  onOpenLastExport,
  onRevealLastExport,
  isDesktop,
}: RightInspectorProps) {
  const [templateFilter, setTemplateFilter] = useState<
    "all" | "india" | "international" | "custom"
  >("all");
  const [webGpuAvailable, setWebGpuAvailable] = useState<boolean | null>(null);

  const photo = useStudioStore((s) => s.photo);
  const inspectorTab = useStudioStore((s) => s.inspectorTab);
  const setInspectorTab = useStudioStore((s) => s.setInspectorTab);
  const setViewMode = useStudioStore((s) => s.setViewMode);
  const viewMode = useStudioStore((s) => s.viewMode);

  // Template & Background
  const templateId = useStudioStore((s) => s.templateId);
  const customWidth = useStudioStore((s) => s.customWidth);
  const customHeight = useStudioStore((s) => s.customHeight);
  const customUnit = useStudioStore((s) => s.customUnit);
  const customDpi = useStudioStore((s) => s.customDpi);
  const backgroundColor = useStudioStore((s) => s.backgroundColor);
  const setTemplateId = useStudioStore((s) => s.setTemplateId);
  const setCustomDimensions = useStudioStore((s) => s.setCustomDimensions);
  const setBackgroundColor = useStudioStore((s) => s.setBackgroundColor);

  // AI BG state
  const modelId = useStudioStore((s) => s.modelId);
  const executionBackend = useStudioStore((s) => s.executionBackend);
  const lastUsedBackend = useStudioStore((s) => s.lastUsedBackend);
  const lastInferenceMs = useStudioStore((s) => s.lastInferenceMs);
  const isProcessingBg = useStudioStore((s) => s.isProcessingBg);
  const bgError = useStudioStore((s) => s.bgError);
  const alphaMask = useStudioStore((s) => s.alphaMask);
  const bgRemoved = useStudioStore((s) => s.bgRemoved);
  const modelAvailability = useStudioStore((s) => s.modelAvailability);
  const downloadingModelId = useStudioStore((s) => s.downloadingModelId);
  const downloadProgress = useStudioStore((s) => s.downloadProgress);
  const downloadError = useStudioStore((s) => s.downloadError);
  const maskThreshold = useStudioStore((s) => s.maskThreshold);
  const maskFeather = useStudioStore((s) => s.maskFeather);
  const activeTool = useStudioStore((s) => s.activeTool);
  const brushSize = useStudioStore((s) => s.brushSize);

  const setModelId = useStudioStore((s) => s.setModelId);
  const setExecutionBackend = useStudioStore((s) => s.setExecutionBackend);
  const setMaskThreshold = useStudioStore((s) => s.setMaskThreshold);
  const setMaskFeather = useStudioStore((s) => s.setMaskFeather);
  const setBgRemoved = useStudioStore((s) => s.setBgRemoved);
  const setBrushSize = useStudioStore((s) => s.setBrushSize);
  const setActiveTool = useStudioStore((s) => s.setActiveTool);
  const runBackgroundRemoval = useStudioStore((s) => s.runBackgroundRemoval);
  const checkModels = useStudioStore((s) => s.checkModels);
  const downloadModel = useStudioStore((s) => s.downloadModel);
  const deleteDownloadedModel = useStudioStore((s) => s.deleteDownloadedModel);

  // Attire AI state
  const attireModelId = useStudioStore((s) => s.attireModelId);
  const attireModelAvailability = useStudioStore((s) => s.attireModelAvailability);
  const downloadingAttireModelId = useStudioStore((s) => s.downloadingAttireModelId);
  const attireDownloadProgress = useStudioStore((s) => s.attireDownloadProgress);
  const attireDownloadError = useStudioStore((s) => s.attireDownloadError);
  const isProcessingAttire = useStudioStore((s) => s.isProcessingAttire);
  const attireError = useStudioStore((s) => s.attireError);
  const attireLastBackend = useStudioStore((s) => s.attireLastBackend);
  const attireLastMs = useStudioStore((s) => s.attireLastMs);
  const attireSegmentation = useStudioStore((s) => s.attireSegmentation);
  const customClothPhoto = useStudioStore((s) => s.customClothPhoto);
  const extractedGarment = useStudioStore((s) => s.extractedGarment);
  const attireSettings = useStudioStore((s) => s.attireSettings);

  const setAttireModelId = useStudioStore((s) => s.setAttireModelId);
  const clearCustomClothPhoto = useStudioStore((s) => s.clearCustomClothPhoto);
  const checkAttireModels = useStudioStore((s) => s.checkAttireModels);
  const downloadAttireModel = useStudioStore((s) => s.downloadAttireModel);
  const deleteDownloadedAttireModel = useStudioStore(
    (s) => s.deleteDownloadedAttireModel
  );
  const runAttireAutoFit = useStudioStore((s) => s.runAttireAutoFit);
  const runUploadedClothTryOn = useStudioStore((s) => s.runUploadedClothTryOn);
  const selectAttirePreset = useStudioStore((s) => s.selectAttirePreset);
  const updateAttireSettings = useStudioStore((s) => s.updateAttireSettings);
  const resetAttirePlacement = useStudioStore((s) => s.resetAttirePlacement);

  // Adjustments & Transform
  const transform = useStudioStore((s) => s.transform);
  const adjustments = useStudioStore((s) => s.adjustments);
  const updateTransform = useStudioStore((s) => s.updateTransform);
  const resetTransform = useStudioStore((s) => s.resetTransform);
  const updateAdjustments = useStudioStore((s) => s.updateAdjustments);
  const applyAdjustmentPreset = useStudioStore((s) => s.applyAdjustmentPreset);
  const resetAdjustments = useStudioStore((s) => s.resetAdjustments);

  // Print sheet & Export
  const paperId = useStudioStore((s) => s.paperId);
  const paperLandscape = useStudioStore((s) => s.paperLandscape);
  const sheetMarginMm = useStudioStore((s) => s.sheetMarginMm);
  const sheetGapMm = useStudioStore((s) => s.sheetGapMm);
  const requestedCopies = useStudioStore((s) => s.requestedCopies);
  const showCutMarks = useStudioStore((s) => s.showCutMarks);
  const exportFormat = useStudioStore((s) => s.exportFormat);
  const jpegQuality = useStudioStore((s) => s.jpegQuality);
  const defaultOutputDir = useStudioStore((s) => s.defaultOutputDir);
  const lastExportPath = useStudioStore((s) => s.lastExportPath);
  const isExporting = useStudioStore((s) => s.isExporting);

  const setPaperId = useStudioStore((s) => s.setPaperId);
  const setPaperLandscape = useStudioStore((s) => s.setPaperLandscape);
  const setSheetSettings = useStudioStore((s) => s.setSheetSettings);
  const setExportSettings = useStudioStore((s) => s.setExportSettings);

  useEffect(() => {
    checkModels();
    checkAttireModels();
    isWebGpuSupported().then(setWebGpuAvailable);
  }, [checkModels, checkAttireModels]);

  const templateSpec = useMemo(
    () =>
      getActiveTemplateSpec({
        templateId,
        customWidth,
        customHeight,
        customUnit,
        customDpi,
      }),
    [templateId, customWidth, customHeight, customUnit, customDpi]
  );

  const paper = useMemo(() => getActivePaperPreset(paperId), [paperId]);
  const sheetLayout = useMemo(
    () =>
      computePrintSheetLayout({
        paperWidthMm: paper.widthMm,
        paperHeightMm: paper.heightMm,
        landscape: paperLandscape,
        photoWidthMm: templateSpec.widthMm,
        photoHeightMm: templateSpec.heightMm,
        dpi: templateSpec.dpi,
        marginMm: sheetMarginMm,
        gapMm: sheetGapMm,
        requestedCopies,
      }),
    [
      paper,
      paperLandscape,
      templateSpec.widthMm,
      templateSpec.heightMm,
      templateSpec.dpi,
      sheetMarginMm,
      sheetGapMm,
      requestedCopies,
    ]
  );

  const filteredTemplates = useMemo(() => {
    if (templateFilter === "all") return PASSPORT_TEMPLATES;
    return PASSPORT_TEMPLATES.filter((t) => t.category === templateFilter);
  }, [templateFilter]);

  const tabs: {
    id: InspectorTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "template", label: "Size", icon: Layers },
    { id: "background", label: "AI BG", icon: Sparkles },
    { id: "attire", label: "Cloth", icon: Shirt },
    { id: "adjust", label: "Adjust", icon: Sliders },
    { id: "export", label: "Export", icon: Download },
  ];

  const activeModelSpec = getModelSpec(modelId);
  const activeModelStatus = modelAvailability?.[modelId];
  const isDownloadingActive = downloadingModelId === modelId;
  const isModelReady = activeModelStatus?.available ?? activeModelSpec.bundled;

  const activeAttireModelSpec = getAttireModelSpec(attireModelId);
  const activeAttireModelStatus = attireModelAvailability?.[attireModelId];
  const isDownloadingAttire = downloadingAttireModelId === attireModelId;
  const isAttireModelReady = activeAttireModelStatus?.available ?? false;
  const activeAttirePreset = getAttirePreset(attireSettings.presetId);

  return (
    <aside className="flex w-80 lg:w-[356px] shrink-0 flex-col border-l border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#101217]">
      {/* Tab Bar */}
      <div className="grid grid-cols-5 border-b border-zinc-200 dark:border-zinc-800/90 bg-zinc-100 dark:bg-[#0d0f13] p-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = inspectorTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setInspectorTab(tab.id)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-medium transition-colors cursor-pointer",
                active
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Inspector Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* ================= TEMPLATE TAB ================= */}
        {inspectorTab === "template" && (
          <>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label>Country / Standard</Label>
                <span className="text-[11px] tabular-nums text-indigo-600 dark:text-indigo-300">
                  {templateSpec.widthPx} × {templateSpec.heightPx} px
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1 rounded-lg bg-white dark:bg-zinc-900 p-1 border border-zinc-200 dark:border-zinc-800">
                {(["all", "india", "international", "custom"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setTemplateFilter(cat)}
                    className={cn(
                      "rounded-md py-1 text-[10px] font-medium capitalize transition-colors cursor-pointer",
                      templateFilter === cat
                        ? "bg-indigo-600 text-white"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                    )}
                  >
                    {cat === "international" ? "Global" : cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              {filteredTemplates.map((tpl) => {
                const selected = tpl.id === templateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={cn(
                      "w-full rounded-xl border p-2.5 text-left transition-all cursor-pointer",
                      selected
                        ? "border-indigo-500/70 bg-indigo-500/10"
                        : "border-zinc-200 dark:border-zinc-800/90 bg-zinc-50/90 dark:bg-zinc-900/50 hover:border-zinc-300 dark:hover:border-zinc-700"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {tpl.name}
                      </span>
                      <Badge variant={tpl.category === "india" ? "warning" : "muted"}>
                        {tpl.id === "custom"
                          ? `${customWidth}×${customHeight} ${customUnit}`
                          : `${tpl.width}×${tpl.height} ${tpl.unit}`}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
                      {tpl.notes}
                    </p>
                  </button>
                );
              })}
            </div>

            {templateId === "custom" && (
              <div className="space-y-3 rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-3">
                <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-200">
                  Custom Dimensions
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <Label>Width</Label>
                    <Input
                      type="number"
                      min={10}
                      max={4000}
                      value={customWidth}
                      onChange={(e) =>
                        setCustomDimensions({
                          customWidth: Math.max(1, Number(e.target.value) || 35),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Height</Label>
                    <Input
                      type="number"
                      min={10}
                      max={4000}
                      value={customHeight}
                      onChange={(e) =>
                        setCustomDimensions({
                          customHeight: Math.max(1, Number(e.target.value) || 45),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Unit</Label>
                    <select
                      value={customUnit}
                      onChange={(e) =>
                        setCustomDimensions({ customUnit: e.target.value as Unit })
                      }
                      className="h-8 w-full rounded-md border border-zinc-300 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 px-2 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="mm">Millimeters (mm)</option>
                      <option value="in">Inches (in)</option>
                      <option value="px">Pixels (px)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>DPI</Label>
                    <select
                      value={customDpi}
                      onChange={(e) =>
                        setCustomDimensions({ customDpi: Number(e.target.value) })
                      }
                      className="h-8 w-full rounded-md border border-zinc-300 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 px-2 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value={300}>300 DPI (Print)</option>
                      <option value={600}>600 DPI (Ultra)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ================= AI & BACKGROUND TAB ================= */}
        {inspectorTab === "background" && (
          <>
            {/* Local AI Model Dropdown Picker */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="ai-model-select">AI Background Model</Label>
                {isModelReady ? (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    {activeModelSpec.bundled ? "Bundled Offline" : "Downloaded Offline"}
                  </Badge>
                ) : (
                  <Badge variant="warning">
                    <AlertTriangle className="h-3 w-3" />
                    Not Downloaded
                  </Badge>
                )}
              </div>

              <select
                id="ai-model-select"
                value={modelId}
                onChange={(e) => setModelId(e.target.value as BgModelId)}
                className="h-9 w-full rounded-lg border border-zinc-300 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 px-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
              >
                {BUNDLED_MODELS.map((m) => {
                  const st = modelAvailability?.[m.id];
                  const tag = m.bundled
                    ? "Bundled"
                    : st?.available
                    ? "Downloaded"
                    : `Download ${m.sizeLabel}`;
                  return (
                    <option key={m.id} value={m.id}>
                      {m.name} ({tag})
                    </option>
                  );
                })}
              </select>

              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800/90 bg-zinc-50/90 dark:bg-zinc-900/50 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {activeModelSpec.shortName}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={activeModelSpec.bundled ? "default" : "muted"}>
                      {activeModelSpec.badge}
                    </Badge>
                    <span className="text-[10px] tabular-nums text-zinc-600 dark:text-zinc-400">
                      {activeModelSpec.sizeLabel}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
                  {activeModelSpec.description}
                </p>

                {/* Download / Delete optional model controls */}
                {!activeModelSpec.bundled && !isModelReady && (
                  <div className="space-y-2 pt-0.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      disabled={Boolean(downloadingModelId)}
                      onClick={() => downloadModel(modelId)}
                    >
                      {isDownloadingActive ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CloudDownload className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isDownloadingActive
                          ? `Downloading (${downloadProgress?.percent ?? 0}%)...`
                          : `Download ${activeModelSpec.shortName} (${activeModelSpec.sizeLabel})`}
                      </span>
                    </Button>

                    {isDownloadingActive && downloadProgress && (
                      <div className="space-y-1">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-indigo-500 transition-all duration-200"
                            style={{ width: `${downloadProgress.percent}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] tabular-nums text-zinc-600 dark:text-zinc-400">
                          <span>
                            {(downloadProgress.downloadedBytes / 1024 / 1024).toFixed(1)} MB
                            {downloadProgress.totalBytes
                              ? ` / ${(downloadProgress.totalBytes / 1024 / 1024).toFixed(1)} MB`
                              : ""}
                          </span>
                          <span>{downloadProgress.percent}%</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {!activeModelSpec.bundled && isModelReady && (
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                      Saved locally for offline use
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteDownloadedModel(modelId)}
                      className="inline-flex items-center gap-1 text-[10px] text-zinc-600 dark:text-zinc-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                )}

                {downloadError && (
                  <p className="text-[11px] text-red-600 dark:text-red-400">{downloadError}</p>
                )}
              </div>
            </div>

            {/* Execution Provider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5" />
                  ONNX Acceleration
                </Label>
                <span className="text-[10px] text-zinc-600 dark:text-zinc-400">
                  WebGPU: {webGpuAvailable === null ? "..." : webGpuAvailable ? "Available" : "CPU Fallback"}
                </span>
              </div>
              <select
                value={executionBackend}
                onChange={(e) =>
                  setExecutionBackend(e.target.value as ExecutionBackend)
                }
                className="h-8 w-full rounded-md border border-zinc-300 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 px-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
              >
                <option value="auto">Auto (WebGPU with WASM fallback)</option>
                <option value="webgpu" disabled={webGpuAvailable === false}>
                  WebGPU (GPU Accelerated)
                </option>
                <option value="wasm">WASM CPU (Maximum Compatibility)</option>
              </select>
            </div>

            <div className="space-y-2">
              <Button
                className="w-full h-9 text-xs font-semibold"
                disabled={!photo || isProcessingBg || !isModelReady}
                onClick={() => runBackgroundRemoval()}
              >
                <Sparkles className="h-4 w-4" />
                {alphaMask ? "Re-run AI Background Removal" : "Remove Background Locally"}
              </Button>

              {lastUsedBackend && lastInferenceMs !== null && (
                <div className="flex items-center justify-between rounded-lg bg-zinc-100 dark:bg-zinc-900/80 px-2.5 py-1.5 text-[11px] text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800">
                  <span>Last run: {lastUsedBackend.toUpperCase()}</span>
                  <span className="tabular-nums">{lastInferenceMs} ms</span>
                </div>
              )}

              {bgError && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-2.5 text-[11px] text-red-700 dark:text-red-300">
                  {bgError}
                </div>
              )}
            </div>

            {alphaMask && (
              <div className="space-y-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/90 dark:bg-zinc-900/50 p-3">
                <SwitchControl
                  label="Apply Cutout Mask"
                  description="Toggle original vs removed background"
                  checked={bgRemoved}
                  onChange={setBgRemoved}
                />
                <SliderControl
                  label="Edge Threshold"
                  value={maskThreshold}
                  min={10}
                  max={90}
                  onChange={setMaskThreshold}
                  onReset={() => setMaskThreshold(50)}
                />
                <SliderControl
                  label="Edge Feathering"
                  value={maskFeather}
                  min={0}
                  max={8}
                  unit=" px"
                  onChange={setMaskFeather}
                  onReset={() => setMaskFeather(1)}
                />
              </div>
            )}

            {(activeTool === "brush-erase" || activeTool === "brush-restore") && (
              <div className="space-y-2 rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-3">
                <div className="flex items-center justify-between text-xs font-medium text-indigo-700 dark:text-indigo-200">
                  <span>
                    {activeTool === "brush-erase"
                      ? "Erase Mask Brush"
                      : "Restore Mask Brush"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTool("move")}
                    className="text-[10px] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                  >
                    Done
                  </button>
                </div>
                <SliderControl
                  label="Brush Diameter"
                  value={brushSize}
                  min={6}
                  max={100}
                  unit=" px"
                  onChange={setBrushSize}
                />
              </div>
            )}

            <Separator />

            {/* Background Color Replacement */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-1.5">
                  <Palette className="h-3.5 w-3.5" />
                  Background Color
                </Label>
                <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 uppercase">
                  {backgroundColor}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {BACKGROUND_SWATCHES.map((swatch) => {
                  const active = backgroundColor === swatch.color;
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      title={swatch.name}
                      onClick={() => setBackgroundColor(swatch.color)}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-lg border p-1.5 transition-all cursor-pointer",
                        active
                          ? "border-indigo-400 bg-indigo-500/15"
                          : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700"
                      )}
                    >
                      <span
                        className="h-5 w-full rounded border border-zinc-300 dark:border-zinc-700/80"
                        style={
                          swatch.color === "transparent"
                            ? {
                                backgroundImage:
                                  "linear-gradient(45deg, #333 25%, transparent 25%), linear-gradient(-45deg, #333 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #333 75%), linear-gradient(-45deg, transparent 75%, #333 75%)",
                                backgroundSize: "8px 8px",
                                backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0",
                              }
                            : { backgroundColor: swatch.color }
                        }
                      />
                      <span className="text-[9px] text-zinc-600 dark:text-zinc-400 truncate w-full text-center">
                        {swatch.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="color"
                  aria-label="Custom Background Color"
                  value={backgroundColor === "transparent" ? "#ffffff" : backgroundColor}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5"
                />
                <Input
                  value={backgroundColor}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                  placeholder="#FFFFFF"
                />
              </div>
            </div>
          </>
        )}

        {/* ================= CLOTH / ATTIRE TAB ================= */}
        {inspectorTab === "attire" && (
          <>
            {/* Hugging Face Optional Cloth Model Picker */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="attire-model-select">Hugging Face Cloth Model</Label>
                {isAttireModelReady ? (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    Downloaded
                  </Badge>
                ) : (
                  <Badge variant="warning">
                    <AlertTriangle className="h-3 w-3" />
                    Not Downloaded
                  </Badge>
                )}
              </div>

              <select
                id="attire-model-select"
                value={attireModelId}
                onChange={(e) => setAttireModelId(e.target.value as AttireModelId)}
                className="h-9 w-full rounded-lg border border-zinc-300 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 px-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
              >
                {ATTIRE_MODELS.map((m) => {
                  const st = attireModelAvailability?.[m.id];
                  const tag = st?.available
                    ? "Downloaded"
                    : `Download ${m.sizeLabel}`;
                  return (
                    <option key={m.id} value={m.id}>
                      {m.name} ({tag})
                    </option>
                  );
                })}
              </select>

              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800/90 bg-zinc-50/90 dark:bg-zinc-900/50 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {activeAttireModelSpec.shortName}
                  </span>
                  <Badge variant="muted">{activeAttireModelSpec.badge}</Badge>
                </div>
                <p className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
                  {activeAttireModelSpec.description}
                </p>
                <div className="text-[10px] font-mono text-zinc-500">
                  hf.co/{activeAttireModelSpec.repoId}
                </div>

                {!isAttireModelReady && (
                  <div className="space-y-2 pt-0.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      disabled={Boolean(downloadingAttireModelId)}
                      onClick={() => downloadAttireModel(attireModelId)}
                    >
                      {isDownloadingAttire ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CloudDownload className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isDownloadingAttire
                          ? `Downloading (${attireDownloadProgress?.percent ?? 0}%)...`
                          : `Download from Hugging Face (${activeAttireModelSpec.sizeLabel})`}
                      </span>
                    </Button>

                    {isDownloadingAttire && attireDownloadProgress && (
                      <div className="space-y-1">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-indigo-500 transition-all duration-200"
                            style={{ width: `${attireDownloadProgress.percent}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] tabular-nums text-zinc-600 dark:text-zinc-400">
                          <span>
                            {(attireDownloadProgress.downloadedBytes / 1024 / 1024).toFixed(1)} MB
                            {attireDownloadProgress.totalBytes
                              ? ` / ${(attireDownloadProgress.totalBytes / 1024 / 1024).toFixed(1)} MB`
                              : ""}
                          </span>
                          <span>{attireDownloadProgress.percent}%</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {isAttireModelReady && (
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                      Saved locally for offline cloth detection
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteDownloadedAttireModel(attireModelId)}
                      className="inline-flex items-center gap-1 text-[10px] text-zinc-600 dark:text-zinc-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                )}

                {attireDownloadError && (
                  <p className="text-[11px] text-red-600 dark:text-red-400">{attireDownloadError}</p>
                )}
              </div>
            </div>

            <Separator />

            {/* Subject & Cloth Image Upload */}
            <div className="space-y-3">
              <Label>1. Subject & Cloth Images</Label>

              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800/90 bg-zinc-50/90 dark:bg-zinc-900/50 p-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                    Subject Photo
                  </div>
                  <div className="text-[10px] text-zinc-600 dark:text-zinc-400 truncate">
                    {photo ? photo.fileName : "No subject photo uploaded"}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onOpenSubjectFile?.()}
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>{photo ? "Change" : "Upload"}</span>
                </Button>
              </div>

              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800/90 bg-zinc-50/90 dark:bg-zinc-900/50 p-2.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {customClothPhoto ? (
                      <Image
                        src={customClothPhoto.objectUrl}
                        alt="Uploaded Cloth"
                        width={40}
                        height={40}
                        unoptimized
                        className="h-10 w-10 shrink-0 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-950 object-contain"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-950 text-zinc-500">
                        <Shirt className="h-4 w-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                        Cloth / Garment Image
                      </div>
                      <div className="text-[10px] text-zinc-600 dark:text-zinc-400 truncate">
                        {customClothPhoto
                          ? customClothPhoto.fileName
                          : "Upload suit, shirt, blazer, or kurta"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onOpenClothFile?.()}
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>{customClothPhoto ? "Change" : "Upload"}</span>
                    </Button>
                    {customClothPhoto && (
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Remove Cloth Image"
                        onClick={clearCustomClothPhoto}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-zinc-600 dark:text-zinc-400 hover:text-red-400" />
                      </Button>
                    )}
                  </div>
                </div>

                {extractedGarment && (
                  <div className="flex items-center justify-between rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 text-[10px] text-emerald-700 dark:text-emerald-300">
                    <span>Garment cutout extracted ({extractedGarment.method})</span>
                    <span className="tabular-nums">
                      {extractedGarment.width}×{extractedGarment.height}
                    </span>
                  </div>
                )}
              </div>

              {/* Source Mode Switch */}
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-white dark:bg-zinc-900 p-1 border border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => updateAttireSettings({ sourceMode: "custom" })}
                  className={cn(
                    "rounded-lg py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                    attireSettings.sourceMode === "custom"
                      ? "bg-indigo-600 text-white"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                  )}
                >
                  Uploaded Cloth
                </button>
                <button
                  type="button"
                  onClick={() => updateAttireSettings({ sourceMode: "preset" })}
                  className={cn(
                    "rounded-lg py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                    attireSettings.sourceMode !== "custom"
                      ? "bg-indigo-600 text-white"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                  )}
                >
                  Built-in Suits
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {attireSettings.sourceMode === "custom" ? (
                <Button
                  className="w-full h-9 text-xs font-semibold"
                  disabled={
                    !photo ||
                    !customClothPhoto ||
                    isProcessingAttire ||
                    !isAttireModelReady
                  }
                  onClick={() => runUploadedClothTryOn()}
                >
                  <Wand2 className="h-4 w-4" />
                  {extractedGarment
                    ? "Re-fit Uploaded Cloth (Offline AI)"
                    : "Try On Uploaded Cloth (Offline AI)"}
                </Button>
              ) : (
                <Button
                  className="w-full h-9 text-xs font-semibold"
                  disabled={!photo || isProcessingAttire || !isAttireModelReady}
                  onClick={() => runAttireAutoFit()}
                >
                  <Wand2 className="h-4 w-4" />
                  {attireSegmentation
                    ? "Re-detect Clothes & Auto-Fit"
                    : "Auto-Detect Clothes & Fit Suit"}
                </Button>
              )}

              {!isAttireModelReady && (
                <p className="text-[10px] text-amber-700 dark:text-amber-300/90">
                  Download the Hugging Face SegFormer cloth model above first to run AI cloth extraction & fitting.
                </p>
              )}

              {attireLastBackend && attireLastMs !== null && (
                <div className="flex items-center justify-between rounded-lg bg-zinc-100 dark:bg-zinc-900/80 px-2.5 py-1.5 text-[11px] text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800">
                  <span>Last cloth parse: {attireLastBackend.toUpperCase()}</span>
                  <span className="tabular-nums">{attireLastMs} ms</span>
                </div>
              )}

              {attireError && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-2.5 text-[11px] text-red-700 dark:text-red-300">
                  {attireError}
                </div>
              )}
            </div>

            <Separator />

            {/* Outfit Toggle & Presets */}
            <div className="space-y-3">
              <SwitchControl
                label="Apply Cloth Overlay"
                description="Keep your real face & hair while wearing the fitted cloth"
                checked={attireSettings.enabled}
                onChange={(enabled) => updateAttireSettings({ enabled })}
              />

              {attireSegmentation && (
                <SwitchControl
                  label="Hide Original Clothing"
                  description="Suppress segmented old shirt/hoodie (best with AI BG removed)"
                  checked={attireSettings.hideOriginalClothes}
                  onChange={(hideOriginalClothes) =>
                    updateAttireSettings({ hideOriginalClothes })
                  }
                />
              )}

              {attireSettings.sourceMode !== "custom" && (
                <div className="space-y-1.5">
                  <Label>Formal Outfit Style</Label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {ATTIRE_PRESETS.map((preset) => {
                      const selected =
                        attireSettings.enabled && attireSettings.presetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => selectAttirePreset(preset.id as AttirePresetId)}
                          className={cn(
                            "rounded-xl border p-2 text-left transition-all cursor-pointer",
                            selected
                              ? "border-indigo-500/75 bg-indigo-500/15"
                              : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700"
                          )}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                              {preset.shortName}
                            </span>
                            <span
                              className="h-3 w-3 shrink-0 rounded-full border border-zinc-300 dark:border-zinc-600"
                              style={{ backgroundColor: preset.defaultSuitColor }}
                            />
                          </div>
                          <span className="mt-0.5 block text-[10px] capitalize text-zinc-600 dark:text-zinc-400">
                            {preset.category}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {attireSettings.enabled && (
              <>
                {attireSettings.sourceMode !== "custom" && (
                  <>
                    <Separator />
                    {/* Outfit Fabric Colors */}
                    <div className="space-y-2.5">
                      <Label>Garment Colors</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {(activeAttirePreset.hasJacket ||
                          activeAttirePreset.necklineStyle === "turtleneck") && (
                          <div className="space-y-1">
                            <span className="text-[10px] text-zinc-600 dark:text-zinc-400 block">
                              {activeAttirePreset.necklineStyle === "turtleneck"
                                ? "Knit"
                                : "Jacket"}
                            </span>
                            <input
                              type="color"
                              aria-label="Suit Color"
                              value={attireSettings.suitColor}
                              onChange={(e) =>
                                updateAttireSettings({ suitColor: e.target.value })
                              }
                              className="h-8 w-full cursor-pointer rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5"
                            />
                          </div>
                        )}
                        {activeAttirePreset.necklineStyle !== "turtleneck" && (
                          <div className="space-y-1">
                            <span className="text-[10px] text-zinc-600 dark:text-zinc-400 block">Shirt</span>
                            <input
                              type="color"
                              aria-label="Shirt Color"
                              value={attireSettings.shirtColor}
                              onChange={(e) =>
                                updateAttireSettings({ shirtColor: e.target.value })
                              }
                              className="h-8 w-full cursor-pointer rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5"
                            />
                          </div>
                        )}
                        {activeAttirePreset.hasTie && (
                          <div className="space-y-1">
                            <span className="text-[10px] text-zinc-600 dark:text-zinc-400 block">Tie</span>
                            <input
                              type="color"
                              aria-label="Tie Color"
                              value={attireSettings.tieColor}
                              onChange={(e) =>
                                updateAttireSettings({ tieColor: e.target.value })
                              }
                              className="h-8 w-full cursor-pointer rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                <Separator />

                {/* Fine-tune placement */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Fit & Alignment</Label>
                    <button
                      type="button"
                      onClick={resetAttirePlacement}
                      className="inline-flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset Fit
                    </button>
                  </div>
                  {attireSettings.sourceMode === "custom" && (
                    <SliderControl
                      label="Neck Opening Scoop"
                      value={attireSettings.neckScoop ?? 8}
                      min={0}
                      max={30}
                      unit="%"
                      onChange={(neckScoop) => updateAttireSettings({ neckScoop })}
                      onReset={() => updateAttireSettings({ neckScoop: 8 })}
                    />
                  )}
                  <SliderControl
                    label="Vertical Position"
                    value={Math.round(attireSettings.offsetY * 100)}
                    min={-30}
                    max={30}
                    unit="%"
                    onChange={(v) => updateAttireSettings({ offsetY: v / 100 })}
                    onReset={() => updateAttireSettings({ offsetY: 0 })}
                  />
                  <SliderControl
                    label="Horizontal Shift"
                    value={Math.round(attireSettings.offsetX * 100)}
                    min={-30}
                    max={30}
                    unit="%"
                    onChange={(v) => updateAttireSettings({ offsetX: v / 100 })}
                    onReset={() => updateAttireSettings({ offsetX: 0 })}
                  />
                  <SliderControl
                    label="Overall Scale"
                    value={Number(attireSettings.scale.toFixed(2))}
                    min={0.6}
                    max={1.6}
                    step={0.02}
                    unit="×"
                    onChange={(scale) => updateAttireSettings({ scale })}
                    onReset={() => updateAttireSettings({ scale: 1 })}
                  />
                  <SliderControl
                    label="Shoulder Width"
                    value={Number(attireSettings.widthScale.toFixed(2))}
                    min={0.75}
                    max={1.35}
                    step={0.02}
                    unit="×"
                    onChange={(widthScale) => updateAttireSettings({ widthScale })}
                    onReset={() => updateAttireSettings({ widthScale: 1 })}
                  />
                  <SliderControl
                    label="Collar Tilt"
                    value={Math.round(attireSettings.rotation)}
                    min={-20}
                    max={20}
                    unit="°"
                    onChange={(rotation) => updateAttireSettings({ rotation })}
                    onReset={() => updateAttireSettings({ rotation: 0 })}
                  />
                </div>
              </>
            )}

            <Separator />

            {/* Direct Save Option inside Cloth Tab */}
            <div className="space-y-2">
              <Label>Save Result</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  className="w-full"
                  disabled={!photo || isExporting}
                  onClick={onExportSingle}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Save Photo</span>
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full"
                  disabled={!photo || isExporting || sheetLayout.maxCopies === 0}
                  onClick={onExportSheet}
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Save Sheet</span>
                </Button>
              </div>
            </div>
          </>
        )}

        {/* ================= ADJUST TAB ================= */}
        {inspectorTab === "adjust" && (
          <>
            {/* One-Click Retouch Presets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Studio Retouch Presets</Label>
                <button
                  type="button"
                  onClick={resetAdjustments}
                  className="inline-flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset All
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {ADJUSTMENT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyAdjustmentPreset(preset.values)}
                    className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/70 px-2 py-1.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-200 hover:border-indigo-500/60 hover:bg-indigo-500/10 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Skin & Detail Retouch */}
            <div className="space-y-3">
              <Label>Skin & Detail Retouch</Label>
              <SliderControl
                label="Skin Smoothness"
                value={adjustments.skinSmoothness}
                min={0}
                max={100}
                onChange={(skinSmoothness) =>
                  updateAdjustments({ skinSmoothness })
                }
                onReset={() => updateAdjustments({ skinSmoothness: 0 })}
              />
              <SliderControl
                label="Sharpness"
                value={adjustments.sharpness}
                min={0}
                max={100}
                onChange={(sharpness) => updateAdjustments({ sharpness })}
                onReset={() => updateAdjustments({ sharpness: 0 })}
              />
              <SliderControl
                label="Clarity"
                value={adjustments.clarity}
                min={-40}
                max={40}
                onChange={(clarity) => updateAdjustments({ clarity })}
                onReset={() => updateAdjustments({ clarity: 0 })}
              />
              <SliderControl
                label="Noise Reduction"
                value={adjustments.denoise}
                min={0}
                max={100}
                onChange={(denoise) => updateAdjustments({ denoise })}
                onReset={() => updateAdjustments({ denoise: 0 })}
              />
            </div>

            <Separator />

            {/* Lighting & Tone */}
            <div className="space-y-3">
              <Label>Lighting & Tone</Label>
              <SliderControl
                label="Exposure"
                value={adjustments.exposure}
                min={-50}
                max={50}
                onChange={(exposure) => updateAdjustments({ exposure })}
                onReset={() => updateAdjustments({ exposure: 0 })}
              />
              <SliderControl
                label="Brightness"
                value={adjustments.brightness}
                min={-40}
                max={40}
                onChange={(brightness) => updateAdjustments({ brightness })}
                onReset={() => updateAdjustments({ brightness: 0 })}
              />
              <SliderControl
                label="Contrast"
                value={adjustments.contrast}
                min={-40}
                max={40}
                onChange={(contrast) => updateAdjustments({ contrast })}
                onReset={() => updateAdjustments({ contrast: 0 })}
              />
              <SliderControl
                label="Highlights"
                value={adjustments.highlights}
                min={-50}
                max={50}
                onChange={(highlights) => updateAdjustments({ highlights })}
                onReset={() => updateAdjustments({ highlights: 0 })}
              />
              <SliderControl
                label="Shadows"
                value={adjustments.shadows}
                min={-50}
                max={50}
                onChange={(shadows) => updateAdjustments({ shadows })}
                onReset={() => updateAdjustments({ shadows: 0 })}
              />
            </div>

            <Separator />

            {/* Color & White Balance */}
            <div className="space-y-3">
              <Label>Color & White Balance</Label>
              <SliderControl
                label="Saturation"
                value={adjustments.saturation}
                min={-50}
                max={50}
                onChange={(saturation) => updateAdjustments({ saturation })}
                onReset={() => updateAdjustments({ saturation: 0 })}
              />
              <SliderControl
                label="Vibrance"
                value={adjustments.vibrance}
                min={-50}
                max={50}
                onChange={(vibrance) => updateAdjustments({ vibrance })}
                onReset={() => updateAdjustments({ vibrance: 0 })}
              />
              <SliderControl
                label="Warmth"
                value={adjustments.warmth}
                min={-40}
                max={40}
                onChange={(warmth) => updateAdjustments({ warmth })}
                onReset={() => updateAdjustments({ warmth: 0 })}
              />
              <SliderControl
                label="Tint (Green ↔ Magenta)"
                value={adjustments.tint}
                min={-40}
                max={40}
                onChange={(tint) => updateAdjustments({ tint })}
                onReset={() => updateAdjustments({ tint: 0 })}
              />
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Framing & Alignment</Label>
                <button
                  type="button"
                  onClick={resetTransform}
                  className="inline-flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              </div>
              <SliderControl
                label="Photo Scale"
                value={Number(transform.scale.toFixed(2))}
                min={0.5}
                max={3}
                step={0.02}
                unit="×"
                onChange={(scale) => updateTransform({ scale })}
                onReset={() => updateTransform({ scale: 1 })}
              />
              <SliderControl
                label="Straighten"
                value={Math.round(transform.rotation)}
                min={-45}
                max={45}
                step={1}
                unit="°"
                onChange={(rotation) => updateTransform({ rotation })}
                onReset={() => updateTransform({ rotation: 0 })}
              />
            </div>
          </>
        )}

        {/* ================= EXPORT & PRINT TAB ================= */}
        {inspectorTab === "export" && (
          <>
            {/* Mode Switch */}
            <div className="space-y-2">
              <Label>Layout Mode</Label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-white dark:bg-zinc-900 p-1 border border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setViewMode("editor")}
                  className={cn(
                    "rounded-lg py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    viewMode === "editor"
                      ? "bg-indigo-600 text-white"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                  )}
                >
                  Single Photo
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("sheet")}
                  className={cn(
                    "rounded-lg py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    viewMode === "sheet"
                      ? "bg-indigo-600 text-white"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                  )}
                >
                  Print Sheet (4×6 / A4)
                </button>
              </div>
            </div>

            {/* Print Sheet Config */}
            <div className="space-y-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/90 dark:bg-zinc-900/50 p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  <Printer className="h-3.5 w-3.5 text-indigo-400" />
                  Print Sheet Setup
                </span>
                <Badge variant="default">
                  {sheetLayout.placements.length} / {sheetLayout.maxCopies} fit
                </Badge>
              </div>

              <div className="space-y-1">
                <Label>Paper Size</Label>
                <select
                  value={paperId}
                  onChange={(e) => {
                    setPaperId(e.target.value);
                    setViewMode("sheet");
                  }}
                  className="h-8 w-full rounded-md border border-zinc-300 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 px-2 text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 focus:outline-none"
                >
                  {PRINT_PAPERS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <SwitchControl
                label="Landscape Orientation"
                checked={paperLandscape}
                onChange={(v) => {
                  setPaperLandscape(v);
                  setViewMode("sheet");
                }}
              />

              <SliderControl
                label="Copies on Sheet"
                value={Math.min(requestedCopies, Math.max(1, sheetLayout.maxCopies))}
                min={1}
                max={Math.max(1, sheetLayout.maxCopies)}
                onChange={(requestedCopies) =>
                  setSheetSettings({ requestedCopies })
                }
              />

              <div className="grid grid-cols-2 gap-2">
                <SliderControl
                  label="Margin"
                  value={sheetMarginMm}
                  min={0}
                  max={20}
                  step={0.5}
                  unit=" mm"
                  onChange={(sheetMarginMm) => setSheetSettings({ sheetMarginMm })}
                />
                <SliderControl
                  label="Gap"
                  value={sheetGapMm}
                  min={0}
                  max={10}
                  step={0.5}
                  unit=" mm"
                  onChange={(sheetGapMm) => setSheetSettings({ sheetGapMm })}
                />
              </div>

              <SwitchControl
                label="Cut Lines & Crop Marks"
                checked={showCutMarks}
                onChange={(showCutMarks) => setSheetSettings({ showCutMarks })}
              />
            </div>

            <Separator />

            {/* File Format & Folder */}
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Output Format</Label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["jpeg", "png", "pdf"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setExportSettings({ exportFormat: fmt })}
                      className={cn(
                        "rounded-lg border py-1.5 text-xs font-semibold uppercase transition-colors cursor-pointer",
                        exportFormat === fmt
                          ? "border-indigo-500 bg-indigo-600/20 text-indigo-700 dark:text-indigo-200"
                          : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                      )}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              {exportFormat !== "png" && (
                <SliderControl
                  label="JPEG Quality"
                  value={Math.round(jpegQuality * 100)}
                  min={70}
                  max={100}
                  unit="%"
                  onChange={(v) => setExportSettings({ jpegQuality: v / 100 })}
                />
              )}

              {isDesktop && (
                <div className="space-y-1.5">
                  <Label>Quick-Save Folder (Optional)</Label>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 justify-start truncate"
                      onClick={onPickOutputFolder}
                    >
                      <FolderOpen className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {defaultOutputDir || "Ask location each export"}
                      </span>
                    </Button>
                    {defaultOutputDir && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setExportSettings({ defaultOutputDir: null })
                        }
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Export Actions */}
            <div className="space-y-2 pt-1">
              <Button
                className="w-full h-9"
                disabled={!photo || isExporting}
                onClick={onExportSingle}
              >
                <Download className="h-4 w-4" />
                Export Single Photo ({templateSpec.widthPx}×{templateSpec.heightPx})
              </Button>
              <Button
                variant="secondary"
                className="w-full h-9"
                disabled={!photo || isExporting || sheetLayout.maxCopies === 0}
                onClick={onExportSheet}
              >
                <Printer className="h-4 w-4" />
                Export {paper.name} Sheet ({sheetLayout.placements.length} copies)
              </Button>
            </div>

            {/* Post-export native file actions */}
            {lastExportPath && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  <FolderCheck className="h-4 w-4 shrink-0" />
                  <span>Saved locally</span>
                </div>
                <p className="text-[11px] text-zinc-700 dark:text-zinc-300 break-all font-mono">
                  {lastExportPath}
                </p>
                {isDesktop && (
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                      onClick={onOpenLastExport}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open File
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={onRevealLastExport}
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      Show Folder
                    </Button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
