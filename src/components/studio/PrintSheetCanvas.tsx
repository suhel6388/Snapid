"use client";

import React, { useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { Printer } from "lucide-react";
import {
  buildProcessedSubjectCanvas,
  renderPrintSheetCanvas,
  renderSinglePassportCanvas,
} from "@/lib/image-processing";
import { computePrintSheetLayout } from "@/lib/templates";
import {
  getActivePaperPreset,
  getActiveTemplateSpec,
  useStudioStore,
} from "@/store/studio-store";

export default function PrintSheetCanvas({
  onRequestOpenFile,
}: {
  onRequestOpenFile: () => void;
}) {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  const photo = useStudioStore((s) => s.photo);
  const alphaMask = useStudioStore((s) => s.alphaMask);
  const bgRemoved = useStudioStore((s) => s.bgRemoved);
  const maskThreshold = useStudioStore((s) => s.maskThreshold);
  const maskFeather = useStudioStore((s) => s.maskFeather);
  const adjustments = useStudioStore((s) => s.adjustments);
  const attireSettings = useStudioStore((s) => s.attireSettings);
  const attireSegmentation = useStudioStore((s) => s.attireSegmentation);
  const extractedGarment = useStudioStore((s) => s.extractedGarment);
  const transform = useStudioStore((s) => s.transform);
  const backgroundColor = useStudioStore((s) => s.backgroundColor);

  const templateId = useStudioStore((s) => s.templateId);
  const customWidth = useStudioStore((s) => s.customWidth);
  const customHeight = useStudioStore((s) => s.customHeight);
  const customUnit = useStudioStore((s) => s.customUnit);
  const customDpi = useStudioStore((s) => s.customDpi);

  const paperId = useStudioStore((s) => s.paperId);
  const paperLandscape = useStudioStore((s) => s.paperLandscape);
  const sheetMarginMm = useStudioStore((s) => s.sheetMarginMm);
  const sheetGapMm = useStudioStore((s) => s.sheetGapMm);
  const requestedCopies = useStudioStore((s) => s.requestedCopies);
  const showCutMarks = useStudioStore((s) => s.showCutMarks);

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

  const layout = useMemo(
    () =>
      computePrintSheetLayout({
        paperWidthMm: paper.widthMm,
        paperHeightMm: paper.heightMm,
        landscape: paperLandscape,
        photoWidthMm: templateSpec.widthMm,
        photoHeightMm: templateSpec.heightMm,
        dpi: 150, // Lightweight preview DPI; full export renders at templateSpec.dpi (300/600)
        marginMm: sheetMarginMm,
        gapMm: sheetGapMm,
        requestedCopies,
      }),
    [
      paper,
      paperLandscape,
      templateSpec.widthMm,
      templateSpec.heightMm,
      sheetMarginMm,
      sheetGapMm,
      requestedCopies,
    ]
  );

  useEffect(() => {
    const dest = previewCanvasRef.current;
    if (!photo || !dest) return;

    const subject = buildProcessedSubjectCanvas({
      sourceCanvas: photo.workingCanvas,
      alphaMask: bgRemoved ? alphaMask : null,
      maskThreshold,
      maskFeather,
      adjustments,
      attire: attireSettings,
      attireSegmentation,
      customGarment: extractedGarment,
    });

    const single = renderSinglePassportCanvas({
      subjectCanvas: subject,
      targetWidthPx: Math.max(120, Math.round(templateSpec.widthPx / 2)),
      targetHeightPx: Math.max(120, Math.round(templateSpec.heightPx / 2)),
      backgroundColor:
        backgroundColor === "transparent" ? "#FFFFFF" : backgroundColor,
      transform,
    });

    const { canvas: sheet } = renderPrintSheetCanvas({
      singlePhotoCanvas: single,
      paper,
      landscape: paperLandscape,
      photoWidthMm: templateSpec.widthMm,
      photoHeightMm: templateSpec.heightMm,
      dpi: 150,
      marginMm: sheetMarginMm,
      gapMm: sheetGapMm,
      requestedCopies,
      showCutMarks,
    });

    dest.width = sheet.width;
    dest.height = sheet.height;
    const ctx = dest.getContext("2d");
    if (ctx) {
      ctx.drawImage(sheet, 0, 0);
    }

    // Clean up offscreen canvases
    subject.width = 0;
    subject.height = 0;
    single.width = 0;
    single.height = 0;
    sheet.width = 0;
    sheet.height = 0;
  }, [
    photo,
    alphaMask,
    bgRemoved,
    maskThreshold,
    maskFeather,
    adjustments,
    attireSettings,
    attireSegmentation,
    extractedGarment,
    transform,
    backgroundColor,
    templateSpec,
    paper,
    paperLandscape,
    sheetMarginMm,
    sheetGapMm,
    requestedCopies,
    showCutMarks,
  ]);

  if (!photo) {
    return (
      <div className="flex flex-1 items-center justify-center bg-zinc-100 p-6 dark:bg-[#0b0d11]">
        <div className="text-center">
          <Image
            src="/brand-mark.png"
            alt="Snapid Logo"
            width={48}
            height={48}
            className="mx-auto mb-3 h-12 w-12 object-contain"
          />
          <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Load a portrait to preview the printable sheet
          </p>
          <button
            type="button"
            onClick={onRequestOpenFile}
            className="mt-3 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-500 cursor-pointer"
          >
            Open Photograph
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-auto bg-zinc-100 p-8 dark:bg-[#0b0d11]">
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-lg border border-zinc-200 bg-white/90 px-2.5 py-1.5 text-[11px] text-zinc-700 shadow-xs dark:border-zinc-800 dark:bg-zinc-950/85 dark:text-zinc-300 dark:shadow-none">
        <Printer className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{paper.name}</span>
        <span className="text-zinc-400 dark:text-zinc-600">•</span>
        <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
          {layout.paperWidthMm.toFixed(1)} × {layout.paperHeightMm.toFixed(1)} mm ·{" "}
          {layout.placements.length} / {layout.maxCopies} photos ({layout.columns}×
          {layout.rows})
        </span>
      </div>

      <div className="flex items-center justify-center rounded-xl border border-zinc-200 bg-white/80 p-4 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950/60">
        <canvas
          ref={previewCanvasRef}
          className="max-h-[calc(100vh-12rem)] max-w-full rounded bg-white shadow-xl"
          style={{ width: "auto", height: "auto" }}
        />
      </div>
    </div>
  );
}
