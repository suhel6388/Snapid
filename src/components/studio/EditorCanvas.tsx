"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import NextImage from "next/image";
import { Stage, Layer, Rect, Image as KonvaImage, Group, Line, Ellipse, Text, Circle } from "react-konva";
import type Konva from "konva";
import {
  FolderOpen,
  Loader2,
  ShieldCheck,
  Sparkles,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from "lucide-react";
import {
  computeBorderedDimensions,
  computePreviewBorderPx,
  DEFAULT_BORDER_COLOR,
} from "@/lib/border";
import {
  buildProcessedSubjectCanvas,
  createSubjectPreviewProcessor,
  loadImageFromBlob,
  type SubjectPreviewProcessor,
} from "@/lib/image-processing";

const PREVIEW_MAX_DIMENSION = 960;
const FULL_RES_REFINE_DELAY_MS = 180;
import { getActiveTemplateSpec, useStudioStore } from "@/store/studio-store";
import { Button } from "@/components/ui/primitives";

interface EditorCanvasProps {
  onRequestOpenFile: () => void;
}

export default function EditorCanvas({ onRequestOpenFile }: EditorCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const konvaImageRef = useRef<Konva.Image>(null);
  const previewProcessorRef = useRef<SubjectPreviewProcessor | null>(null);
  const fullResCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [displayCanvas, setDisplayCanvas] = useState<HTMLCanvasElement | null>(
    null
  );
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isPainting, setIsPainting] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const lastPaintPtRef = useRef<{ x: number; y: number } | null>(null);

  const photo = useStudioStore((s) => s.photo);
  const transform = useStudioStore((s) => s.transform);
  const border = useStudioStore((s) => s.border);
  const backgroundColor = useStudioStore((s) => s.backgroundColor);
  const activeTool = useStudioStore((s) => s.activeTool);
  const brushSize = useStudioStore((s) => s.brushSize);
  const showGuides = useStudioStore((s) => s.showGuides);
  const canvasZoom = useStudioStore((s) => s.canvasZoom);
  const isProcessingBg = useStudioStore((s) => s.isProcessingBg);
  const bgProgress = useStudioStore((s) => s.bgProgress);
  const isProcessingAttire = useStudioStore((s) => s.isProcessingAttire);
  const attireProgress = useStudioStore((s) => s.attireProgress);

  const templateId = useStudioStore((s) => s.templateId);
  const customWidth = useStudioStore((s) => s.customWidth);
  const customHeight = useStudioStore((s) => s.customHeight);
  const customUnit = useStudioStore((s) => s.customUnit);
  const customDpi = useStudioStore((s) => s.customDpi);

  const setPhoto = useStudioStore((s) => s.setPhoto);
  const updateTransform = useStudioStore((s) => s.updateTransform);
  const setCanvasZoom = useStudioStore((s) => s.setCanvasZoom);
  const pushMaskSnapshot = useStudioStore((s) => s.pushMaskSnapshot);
  const commitMaskArray = useStudioStore((s) => s.commitMaskArray);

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

  // Track container dimensions smoothly for high-DPI Stage sizing
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setStageSize({ width: Math.floor(width), height: Math.floor(height) });
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Render interactive adjustments/mask updates via a staged preview processor
  // coalesced to requestAnimationFrame (zero React re-renders during slider drag),
  // then refine to full working resolution once idle.
  useEffect(() => {
    const processor = createSubjectPreviewProcessor(PREVIEW_MAX_DIMENSION);
    previewProcessorRef.current = processor;

    let rafId: number | null = null;
    let refineTimer: number | null = null;
    let disposed = false;

    const releaseFullRes = () => {
      const prev = fullResCanvasRef.current;
      if (prev) {
        prev.width = 0;
        prev.height = 0;
        fullResCanvasRef.current = null;
      }
    };

    const applyCanvasToStage = (canvas: HTMLCanvasElement | null) => {
      const node = konvaImageRef.current;
      if (node && canvas) {
        node.image(canvas);
        node.getLayer()?.draw();
      }
      if (displayCanvasRef.current !== canvas) {
        displayCanvasRef.current = canvas;
        setDisplayCanvas(canvas);
      }
    };

    const cancelPending = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (refineTimer !== null) {
        window.clearTimeout(refineTimer);
        refineTimer = null;
      }
    };

    const renderPreviewNow = () => {
      rafId = null;
      if (disposed) return;

      const s = useStudioStore.getState();
      if (!s.photo) {
        releaseFullRes();
        applyCanvasToStage(null);
        return;
      }

      const result = processor.render({
        sourceCanvas: s.photo.workingCanvas,
        alphaMask: s.bgRemoved ? s.alphaMask : null,
        maskThreshold: s.maskThreshold,
        maskFeather: s.maskFeather,
        adjustments: s.adjustments,
        attire: s.attireSettings,
        attireSegmentation: s.attireSegmentation,
        customGarment: s.extractedGarment,
      });

      applyCanvasToStage(result.canvas);

      // Schedule a full-resolution refinement only when preview was downscaled
      const needsFullRes =
        !s.attireSettings.enabled &&
        Math.max(s.photo.workingWidth, s.photo.workingHeight) >
          PREVIEW_MAX_DIMENSION;

      if (needsFullRes) {
        const expectedPhoto = s.photo;
        const expectedMask = s.bgRemoved ? s.alphaMask : null;
        const expectedThreshold = s.maskThreshold;
        const expectedFeather = s.maskFeather;
        const expectedAdjustments = s.adjustments;
        const expectedAttire = s.attireSettings;
        const expectedSeg = s.attireSegmentation;
        const expectedGarment = s.extractedGarment;

        refineTimer = window.setTimeout(() => {
          refineTimer = null;
          if (disposed) return;
          const cur = useStudioStore.getState();
          if (
            cur.photo !== expectedPhoto ||
            (cur.bgRemoved ? cur.alphaMask : null) !== expectedMask ||
            cur.maskThreshold !== expectedThreshold ||
            cur.maskFeather !== expectedFeather ||
            cur.adjustments !== expectedAdjustments ||
            cur.attireSettings !== expectedAttire ||
            cur.attireSegmentation !== expectedSeg ||
            cur.extractedGarment !== expectedGarment
          ) {
            return;
          }

          const fullCanvas = buildProcessedSubjectCanvas({
            sourceCanvas: expectedPhoto.workingCanvas,
            alphaMask: expectedMask,
            maskThreshold: expectedThreshold,
            maskFeather: expectedFeather,
            adjustments: expectedAdjustments,
            attire: expectedAttire,
            attireSegmentation: expectedSeg,
            customGarment: expectedGarment,
          });
          releaseFullRes();
          fullResCanvasRef.current = fullCanvas;
          applyCanvasToStage(fullCanvas);
        }, FULL_RES_REFINE_DELAY_MS);
      } else {
        releaseFullRes();
      }
    };

    const scheduleRender = (immediate = false) => {
      if (refineTimer !== null) {
        window.clearTimeout(refineTimer);
        refineTimer = null;
      }
      if (immediate) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        renderPreviewNow();
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(renderPreviewNow);
      }
    };

    let prev = useStudioStore.getState();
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
        next.extractedGarment !== prev.extractedGarment;

      const photoChanged = next.photo !== prev.photo;
      prev = next;

      if (changed) {
        scheduleRender(photoChanged);
      }
    });

    return () => {
      disposed = true;
      unsubscribe();
      cancelPending();
      releaseFullRes();
      processor.dispose();
      previewProcessorRef.current = null;
      displayCanvasRef.current = null;
    };
  }, []);

  // Checkerboard pattern canvas for transparent background preview
  const checkerPatternImage = useMemo(() => {
    if (typeof document === "undefined") return undefined;
    const c = document.createElement("canvas");
    c.width = 20;
    c.height = 20;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#1f232b";
      ctx.fillRect(0, 0, 20, 20);
      ctx.fillStyle = "#2a2f3a";
      ctx.fillRect(0, 0, 10, 10);
      ctx.fillRect(10, 10, 10, 10);
    }
    return c;
  }, []);

  // Compute passport frame geometry centered inside the stage (reserving room for any outside border)
  const frameGeometry = useMemo(() => {
    const pad = 72;
    const availW = Math.max(180, stageSize.width - pad * 2);
    const availH = Math.max(180, stageSize.height - pad * 2);
    const borderMm = border.enabled ? Math.max(0, border.thicknessMm) : 0;
    const outerMmW = templateSpec.widthMm + borderMm * 2;
    const outerMmH = templateSpec.heightMm + borderMm * 2;
    const outerAspect = outerMmW / outerMmH;

    let baseOuterW = availW;
    let baseOuterH = baseOuterW / outerAspect;
    if (baseOuterH > availH) {
      baseOuterH = availH;
      baseOuterW = baseOuterH * outerAspect;
    }

    const baseFrameW = baseOuterW * (templateSpec.widthMm / outerMmW);
    const baseFrameH = baseOuterH * (templateSpec.heightMm / outerMmH);

    const frameW = Math.round(baseFrameW * canvasZoom);
    const frameH = Math.round(baseFrameH * canvasZoom);
    const frameX = Math.round((stageSize.width - frameW) / 2);
    const frameY = Math.round((stageSize.height - frameH) / 2);
    const borderPx = computePreviewBorderPx(
      border,
      frameW,
      templateSpec.widthMm
    );

    return { frameX, frameY, frameW, frameH, borderPx };
  }, [
    stageSize,
    templateSpec.widthMm,
    templateSpec.heightMm,
    canvasZoom,
    border,
  ]);

  const borderedOutput = useMemo(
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

  const subjectLayout = useMemo(() => {
    if (!photo) return null;
    const { frameX, frameY, frameW, frameH } = frameGeometry;
    const coverScale = Math.max(
      frameW / photo.workingWidth,
      frameH / photo.workingHeight
    );
    const effectiveScale = coverScale * transform.scale;
    const centerX = frameX + frameW / 2 + transform.offsetX * frameW;
    const centerY = frameY + frameH / 2 + transform.offsetY * frameH;
    return {
      effectiveScale,
      centerX,
      centerY,
    };
  }, [photo, frameGeometry, transform]);

  const isBrushActive =
    activeTool === "brush-erase" || activeTool === "brush-restore";

  // Map a Stage pointer coordinate into working-image pixel coordinates for mask brushing
  const stagePointToImagePoint = useCallback(
    (sx: number, sy: number) => {
      if (!photo || !subjectLayout) return null;
      const dx = sx - subjectLayout.centerX;
      const dy = sy - subjectLayout.centerY;
      const rad = (-transform.rotation * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;
      const scaleX = transform.flipX
        ? -subjectLayout.effectiveScale
        : subjectLayout.effectiveScale;
      const scaleY = subjectLayout.effectiveScale;
      const ix = rx / scaleX + photo.workingWidth / 2;
      const iy = ry / scaleY + photo.workingHeight / 2;
      return { x: ix, y: iy };
    },
    [photo, subjectLayout, transform.rotation, transform.flipX]
  );

  const paintStroke = useCallback(
    (fromPt: { x: number; y: number }, toPt: { x: number; y: number }) => {
      if (!photo || !subjectLayout) return;
      const w = photo.workingWidth;
      const h = photo.workingHeight;
      const currentMask = useStudioStore.getState().alphaMask;
      const mask = currentMask
        ? new Uint8ClampedArray(currentMask)
        : new Uint8ClampedArray(w * h).fill(255);

      const radius = Math.max(
        2,
        (brushSize / 2) / subjectLayout.effectiveScale
      );
      const targetValue = activeTool === "brush-restore" ? 255 : 0;

      const dist = Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y);
      const steps = Math.max(1, Math.ceil(dist / Math.max(1, radius * 0.25)));

      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const cx = fromPt.x + (toPt.x - fromPt.x) * t;
        const cy = fromPt.y + (toPt.y - fromPt.y) * t;

        const minX = Math.max(0, Math.floor(cx - radius));
        const maxX = Math.min(w - 1, Math.ceil(cx + radius));
        const minY = Math.max(0, Math.floor(cy - radius));
        const maxY = Math.min(h - 1, Math.ceil(cy + radius));

        for (let y = minY; y <= maxY; y++) {
          for (let x = minX; x <= maxX; x++) {
            const d = Math.hypot(x - cx, y - cy);
            if (d <= radius) {
              // Soft brush edge in outer 30%
              const edgeStart = radius * 0.7;
              const strength =
                d <= edgeStart ? 1 : 1 - (d - edgeStart) / (radius - edgeStart);
              const idx = y * w + x;
              mask[idx] = Math.round(
                mask[idx] * (1 - strength) + targetValue * strength
              );
            }
          }
        }
      }

      commitMaskArray(mask);
    },
    [photo, subjectLayout, brushSize, activeTool, commitMaskArray]
  );

  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isBrushActive || !photo) return;
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    const imgPt = stagePointToImagePoint(pos.x, pos.y);
    if (!imgPt) return;
    pushMaskSnapshot();
    setIsPainting(true);
    lastPaintPtRef.current = imgPt;
    paintStroke(imgPt, imgPt);
  };

  const handleStageMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    setCursorPos(pos);
    if (!isPainting || !isBrushActive) return;
    const imgPt = stagePointToImagePoint(pos.x, pos.y);
    if (!imgPt) return;
    const prev = lastPaintPtRef.current ?? imgPt;
    paintStroke(prev, imgPt);
    lastPaintPtRef.current = imgPt;
  };

  const handleStageMouseUp = () => {
    setIsPainting(false);
    lastPaintPtRef.current = null;
  };

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    if (!photo) return;
    e.evt.preventDefault();
    if (e.evt.ctrlKey || e.evt.metaKey) {
      const delta = e.evt.deltaY > 0 ? -0.1 : 0.1;
      setCanvasZoom(canvasZoom + delta);
    } else {
      const scaleFactor = e.evt.deltaY > 0 ? 0.95 : 1.05;
      const nextScale = Math.min(4, Math.max(0.4, transform.scale * scaleFactor));
      updateTransform({ scale: Number(nextScale.toFixed(3)) });
    }
  };

  const handleDropFile = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    try {
      const loaded = await loadImageFromBlob(file, file.name);
      setPhoto(loaded);
    } catch (err) {
      console.error(err);
    }
  };

  const { frameX, frameY, frameW, frameH, borderPx } = frameGeometry;
  const { template } = templateSpec;

  const crownY = frameY + frameH * template.crownTopRatio;
  const eyeY = frameY + frameH * template.eyeLineFromTop;
  const chinMaxY =
    frameY + frameH * (template.crownTopRatio + template.headHeightRatio[1]);
  const headCenterY = (crownY + chinMaxY) / 2;
  const headRadiusY = Math.max(24, (chinMaxY - crownY) / 2);
  const headRadiusX = headRadiusY * 0.72;

  return (
    <div
      ref={containerRef}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={handleDropFile}
      className="relative flex-1 h-full overflow-hidden bg-zinc-100 select-none dark:bg-[#0b0d11]"
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 45%, rgba(99,102,241,0.08), transparent 65%)",
      }}
    >
      {/* Empty state when no photo is loaded */}
      {!photo && (
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div
            className={`w-full max-w-md rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
              isDraggingFile
                ? "border-indigo-400 bg-indigo-500/10 scale-[1.01]"
                : "border-zinc-300 bg-white/90 dark:border-zinc-800 dark:bg-zinc-900/60"
            }`}
          >
            <div className="mx-auto mb-5 w-44 overflow-hidden rounded-xl border border-zinc-200 bg-[#121212] p-2.5 shadow-lg dark:border-zinc-800/90">
              <NextImage
                src="/brand-banner.png"
                alt="Snapid Logo"
                width={200}
                height={127}
                priority
                className="h-auto w-full rounded-lg object-contain"
              />
            </div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Open a Portrait Photograph
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Drag and drop a JPG, PNG, or WebP photo here, or open one from your
              computer. All AI processing stays 100% offline on this device.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <Button size="lg" onClick={onRequestOpenFile}>
                <FolderOpen className="h-4 w-4" />
                Open Photograph
              </Button>
            </div>
            <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Local ONNX Runtime · Zero Uploads · No Cloud APIs</span>
            </div>
          </div>
        </div>
      )}

      {/* Interactive React Konva Stage */}
      {photo && displayCanvas && subjectLayout && (
        <Stage
          ref={stageRef}
          width={stageSize.width}
          height={stageSize.height}
          onMouseDown={handleStageMouseDown}
          onMouseMove={handleStageMouseMove}
          onMouseUp={handleStageMouseUp}
          onMouseLeave={() => {
            handleStageMouseUp();
            setCursorPos(null);
          }}
          onWheel={handleWheel}
          className={
            isBrushActive
              ? "cursor-none"
              : "cursor-grab active:cursor-grabbing"
          }
        >
          <Layer>
            {/* Subtle dimmed canvas backdrop */}
            <Rect
              x={0}
              y={0}
              width={stageSize.width}
              height={stageSize.height}
              fill="transparent"
            />

            {/* Clipped Passport Frame */}
            <Group
              clipX={frameX}
              clipY={frameY}
              clipWidth={frameW}
              clipHeight={frameH}
            >
              {/* Checkerboard under-layer */}
              <Rect
                x={frameX}
                y={frameY}
                width={frameW}
                height={frameH}
                fillPatternImage={checkerPatternImage as unknown as HTMLImageElement}
                fillPatternRepeat="repeat"
              />

              {/* Background replacement color */}
              {backgroundColor !== "transparent" && (
                <Rect
                  x={frameX}
                  y={frameY}
                  width={frameW}
                  height={frameH}
                  fill={backgroundColor}
                />
              )}

              {/* Subject Bitmap */}
              <KonvaImage
                ref={konvaImageRef}
                image={displayCanvas}
                width={photo.workingWidth}
                height={photo.workingHeight}
                x={subjectLayout.centerX}
                y={subjectLayout.centerY}
                offsetX={photo.workingWidth / 2}
                offsetY={photo.workingHeight / 2}
                scaleX={
                  transform.flipX
                    ? -subjectLayout.effectiveScale
                    : subjectLayout.effectiveScale
                }
                scaleY={subjectLayout.effectiveScale}
                rotation={transform.rotation}
                draggable={!isBrushActive}
                onDragEnd={(evt) => {
                  const nx = (evt.target.x() - (frameX + frameW / 2)) / frameW;
                  const ny = (evt.target.y() - (frameY + frameH / 2)) / frameH;
                  updateTransform({ offsetX: nx, offsetY: ny });
                }}
              />
            </Group>

            {/* Outside Solid Border (4 non-overlapping edge rects keep interior & transparency intact) */}
            {borderPx > 0 ? (
              <Group listening={false}>
                <Rect
                  x={frameX - borderPx}
                  y={frameY - borderPx}
                  width={frameW + borderPx * 2}
                  height={borderPx}
                  fill={border.color || DEFAULT_BORDER_COLOR}
                />
                <Rect
                  x={frameX - borderPx}
                  y={frameY + frameH}
                  width={frameW + borderPx * 2}
                  height={borderPx}
                  fill={border.color || DEFAULT_BORDER_COLOR}
                />
                <Rect
                  x={frameX - borderPx}
                  y={frameY}
                  width={borderPx}
                  height={frameH}
                  fill={border.color || DEFAULT_BORDER_COLOR}
                />
                <Rect
                  x={frameX + frameW}
                  y={frameY}
                  width={borderPx}
                  height={frameH}
                  fill={border.color || DEFAULT_BORDER_COLOR}
                />
              </Group>
            ) : (
              <Rect
                x={frameX}
                y={frameY}
                width={frameW}
                height={frameH}
                stroke="#6366f1"
                strokeWidth={1.5}
                listening={false}
              />
            )}

            {/* Biometric Passport Alignment Overlay Guides */}
            {showGuides && (
              <Group listening={false}>
                {/* Center vertical axis */}
                <Line
                  points={[
                    frameX + frameW / 2,
                    frameY,
                    frameX + frameW / 2,
                    frameY + frameH,
                  ]}
                  stroke="rgba(99, 102, 241, 0.5)"
                  strokeWidth={1}
                  dash={[5, 5]}
                />
                {/* Head zone oval */}
                <Ellipse
                  x={frameX + frameW / 2}
                  y={headCenterY}
                  radiusX={headRadiusX}
                  radiusY={headRadiusY}
                  stroke="rgba(52, 211, 153, 0.7)"
                  strokeWidth={1.25}
                  dash={[6, 4]}
                />
                {/* Crown line */}
                <Line
                  points={[frameX, crownY, frameX + frameW, crownY]}
                  stroke="rgba(52, 211, 153, 0.55)"
                  strokeWidth={1}
                  dash={[3, 3]}
                />
                <Text
                  x={frameX + 8}
                  y={crownY - 14}
                  text="Crown"
                  fontSize={10}
                  fill="rgba(52, 211, 153, 0.9)"
                />
                {/* Eye line */}
                <Line
                  points={[frameX, eyeY, frameX + frameW, eyeY]}
                  stroke="rgba(56, 189, 248, 0.7)"
                  strokeWidth={1}
                  dash={[4, 3]}
                />
                <Text
                  x={frameX + 8}
                  y={eyeY - 14}
                  text="Eye Line"
                  fontSize={10}
                  fill="rgba(56, 189, 248, 0.95)"
                />
                {/* Chin line */}
                <Line
                  points={[frameX, chinMaxY, frameX + frameW, chinMaxY]}
                  stroke="rgba(251, 191, 36, 0.6)"
                  strokeWidth={1}
                  dash={[3, 3]}
                />
                <Text
                  x={frameX + 8}
                  y={chinMaxY + 4}
                  text="Chin Zone"
                  fontSize={10}
                  fill="rgba(251, 191, 36, 0.9)"
                />
              </Group>
            )}

            {/* Brush Cursor Indicator */}
            {isBrushActive && cursorPos && (
              <Circle
                x={cursorPos.x}
                y={cursorPos.y}
                radius={brushSize / 2}
                stroke={
                  activeTool === "brush-restore" ? "#34d399" : "#f87171"
                }
                strokeWidth={1.5}
                listening={false}
              />
            )}
          </Layer>
        </Stage>
      )}

      {/* Top-Left Dimensions HUD */}
      {photo && (
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-lg border border-zinc-200 bg-white/90 px-2.5 py-1.5 text-[11px] text-zinc-700 shadow-xs backdrop-blur dark:border-zinc-800/90 dark:bg-zinc-950/85 dark:text-zinc-300 dark:shadow-none">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">{template.name}</span>
          <span className="text-zinc-400 dark:text-zinc-600">•</span>
          <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
            {borderedOutput.outerWidthPx} × {borderedOutput.outerHeightPx} px @ {templateSpec.dpi} DPI
          </span>
          {border.enabled && (
            <>
              <span className="text-zinc-400 dark:text-zinc-600">•</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-indigo-600 dark:text-indigo-300 font-medium">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-[2px] border border-zinc-400/70"
                  style={{ backgroundColor: border.color }}
                />
                +{borderedOutput.borderMm.toFixed(1)}mm border
              </span>
            </>
          )}
        </div>
      )}

      {/* Bottom Floating Canvas Zoom Controls */}
      {photo && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-xl border border-zinc-200 bg-white/90 px-2 py-1 shadow-lg backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
          <button
            type="button"
            title="Zoom Out View"
            onClick={() => setCanvasZoom(canvasZoom - 0.15)}
            className="rounded-md p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-11 text-center text-[11px] tabular-nums text-zinc-700 dark:text-zinc-300">
            {Math.round(canvasZoom * 100)}%
          </span>
          <button
            type="button"
            title="Zoom In View"
            onClick={() => setCanvasZoom(canvasZoom + 0.15)}
            className="rounded-md p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <div className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />
          <button
            type="button"
            title="Fit View"
            onClick={() => setCanvasZoom(1)}
            className="rounded-md p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* AI Inference Progress Overlay */}
      {((isProcessingBg && bgProgress) || (isProcessingAttire && attireProgress)) && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 backdrop-blur-sm dark:bg-zinc-950/70">
          <div className="w-80 rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-500 dark:text-indigo-400" />
              <span>
                {isProcessingAttire
                  ? "Local AI Cloth Detection"
                  : "Local AI Background Removal"}
              </span>
            </div>
            <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
              {(isProcessingAttire ? attireProgress : bgProgress)?.message}
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                style={{
                  width: `${(isProcessingAttire ? attireProgress : bgProgress)?.percent ?? 0}%`,
                }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-indigo-400" />
                Running 100% offline
              </span>
              <span className="tabular-nums">
                {(isProcessingAttire ? attireProgress : bgProgress)?.percent ?? 0}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
