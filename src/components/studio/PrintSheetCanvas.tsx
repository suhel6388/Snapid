"use client";

import React, { useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { Printer } from "lucide-react";
import { computeBorderedDimensions } from "@/lib/border";
import {
  createSubjectPreviewProcessor,
  renderPrintSheetCanvas,
  renderSinglePassportCanvas,
} from "@/lib/image-processing";

const SHEET_PREVIEW_MAX_DIMENSION = 960;
import { computePrintSheetLayout, mmToPixels } from "@/lib/templates";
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
  const triggerSheetRenderRef = useRef<(() => void) | null>(null);

  const photo = useStudioStore((s) => s.photo);
  const border = useStudioStore((s) => s.border);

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

  const borderedDims = useMemo(
    () =>
      computeBorderedDimensions({
        widthPx: templateSpec.widthPx,
        heightPx: templateSpec.heightPx,
        widthMm: templateSpec.widthMm,
        heightMm: templateSpec.heightMm,
        dpi: templateSpec.dpi,
        border,
      }),
    [templateSpec, border]
  );

  const layout = useMemo(
    () =>
      computePrintSheetLayout({
        paperWidthMm: paper.widthMm,
        paperHeightMm: paper.heightMm,
        landscape: paperLandscape,
        photoWidthMm: borderedDims.outerWidthMm,
        photoHeightMm: borderedDims.outerHeightMm,
        dpi: 150, // Lightweight preview DPI; full export renders at templateSpec.dpi (300/600)
        marginMm: sheetMarginMm,
        gapMm: sheetGapMm,
        requestedCopies,
      }),
    [
      paper,
      paperLandscape,
      borderedDims.outerWidthMm,
      borderedDims.outerHeightMm,
      sheetMarginMm,
      sheetGapMm,
      requestedCopies,
    ]
  );

  // Coalesce print-sheet preview renders through a reusable staged processor on rAF
  // so dragging adjustment sliders stays smooth in sheet view as well.
  useEffect(() => {
    const processor = createSubjectPreviewProcessor(SHEET_PREVIEW_MAX_DIMENSION);
    let rafId: number | null = null;
    let disposed = false;

    const renderNow = () => {
      rafId = null;
      if (disposed) return;

      const dest = previewCanvasRef.current;
      const s = useStudioStore.getState();
      if (!s.photo || !dest) return;

      const spec = getActiveTemplateSpec({
        templateId: s.templateId,
        customWidth: s.customWidth,
        customHeight: s.customHeight,
        customUnit: s.customUnit,
        customDpi: s.customDpi,
      });
      const activePaper = getActivePaperPreset(s.paperId);

      const { canvas: subject } = processor.render({
        sourceCanvas: s.photo.workingCanvas,
        alphaMask: s.bgRemoved ? s.alphaMask : null,
        maskThreshold: s.maskThreshold,
        maskFeather: s.maskFeather,
        adjustments: s.adjustments,
        attire: s.attireSettings,
        attireSegmentation: s.attireSegmentation,
        customGarment: s.extractedGarment,
      });

      const previewDpi = 150;
      const previewPhotoW = mmToPixels(spec.widthMm, previewDpi);
      const previewPhotoH = mmToPixels(spec.heightMm, previewDpi);
      const previewBordered = computeBorderedDimensions({
        widthPx: previewPhotoW,
        heightPx: previewPhotoH,
        widthMm: spec.widthMm,
        heightMm: spec.heightMm,
        dpi: previewDpi,
        border: s.border,
      });

      const single = renderSinglePassportCanvas({
        subjectCanvas: subject,
        targetWidthPx: previewPhotoW,
        targetHeightPx: previewPhotoH,
        backgroundColor:
          s.backgroundColor === "transparent" ? "#FFFFFF" : s.backgroundColor,
        transform: s.transform,
        border: s.border,
        dpi: previewDpi,
      });

      const { canvas: sheet } = renderPrintSheetCanvas({
        singlePhotoCanvas: single,
        paper: activePaper,
        landscape: s.paperLandscape,
        photoWidthMm: previewBordered.outerWidthMm,
        photoHeightMm: previewBordered.outerHeightMm,
        dpi: previewDpi,
        marginMm: s.sheetMarginMm,
        gapMm: s.sheetGapMm,
        requestedCopies: s.requestedCopies,
        showCutMarks: s.showCutMarks,
        borderEnabled: previewBordered.borderPx > 0,
      });

      if (dest.width !== sheet.width || dest.height !== sheet.height) {
        dest.width = sheet.width;
        dest.height = sheet.height;
      }
      const ctx = dest.getContext("2d");
      if (ctx) {
        ctx.drawImage(sheet, 0, 0);
      }

      single.width = 0;
      single.height = 0;
      sheet.width = 0;
      sheet.height = 0;
    };

    const scheduleRender = (immediate = false) => {
      if (immediate) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        renderNow();
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(renderNow);
      }
    };

    let prev = useStudioStore.getState();
    triggerSheetRenderRef.current = () => scheduleRender(true);
    scheduleRender(true);

    const unsubscribe = useStudioStore.subscribe((next) => {
      const changed =
        next.photo !== prev.photo ||
        next.alphaMask !== prev.alphaMask ||
        next.bgRemoved !== prev.bgRemoved ||
        next.maskThreshold !== prev.maskThreshold ||
        next.maskFeather !== prev.maskFeather ||
        next.adjustments !== prev.adjustments ||
        next.attireSettings !== prev.attireSettings ||
        next.attireSegmentation !== prev.attireSegmentation ||
        next.extractedGarment !== prev.extractedGarment ||
        next.transform !== prev.transform ||
        next.border !== prev.border ||
        next.backgroundColor !== prev.backgroundColor ||
        next.templateId !== prev.templateId ||
        next.customWidth !== prev.customWidth ||
        next.customHeight !== prev.customHeight ||
        next.customUnit !== prev.customUnit ||
        next.customDpi !== prev.customDpi ||
        next.paperId !== prev.paperId ||
        next.paperLandscape !== prev.paperLandscape ||
        next.sheetMarginMm !== prev.sheetMarginMm ||
        next.sheetGapMm !== prev.sheetGapMm ||
        next.requestedCopies !== prev.requestedCopies ||
        next.showCutMarks !== prev.showCutMarks;

      const photoChanged = next.photo !== prev.photo;
      prev = next;

      if (changed) {
        scheduleRender(photoChanged);
      }
    });

    return () => {
      disposed = true;
      unsubscribe();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      processor.dispose();
      triggerSheetRenderRef.current = null;
    };
  }, []);

  // Ensure newly mounted canvas paints immediately when a photo is first loaded
  const hasPhoto = Boolean(photo);
  useEffect(() => {
    if (hasPhoto) {
      triggerSheetRenderRef.current?.();
    }
  }, [hasPhoto]);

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
