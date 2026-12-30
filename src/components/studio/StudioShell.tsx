"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { computeBorderedDimensions } from "@/lib/border";
import {
  buildProcessedSubjectCanvas,
  canvasToExportBytes,
  loadImageFromBlob,
  loadImageFromBytes,
  renderPrintSheetCanvas,
  renderSinglePassportCanvas,
} from "@/lib/image-processing";
import {
  type AppRuntimeInfo,
  getRuntimeInfo,
  isTauriEnvironment,
  openExportedFileNative,
  openPhotoNative,
  pickOutputFolderNative,
  revealInFolderNative,
  saveExportNative,
  sendDesktopNotification,
} from "@/lib/tauri-bridge";
import {
  hasNotifiedVersion,
  markVersionNotified,
} from "@/lib/version";
import {
  getActivePaperPreset,
  getActiveTemplateSpec,
  useStudioStore,
} from "@/store/studio-store";
import LeftToolbar from "./LeftToolbar";
import PrintSheetCanvas from "./PrintSheetCanvas";
import RightInspector from "./RightInspector";
import ShortcutsModal from "./ShortcutsModal";
import TopHeader from "./TopHeader";
import UpdateModal from "./UpdateModal";

const EditorCanvas = dynamic(() => import("./EditorCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-1 items-center justify-center bg-zinc-100 text-xs text-zinc-500 dark:bg-[#0b0d11] dark:text-zinc-500">
      Initializing studio canvas...
    </div>
  ),
});

export default function StudioShell() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [runtimeInfo, setRuntimeInfo] = useState<AppRuntimeInfo>({
    isTauri: false,
    appName: "Passport Photo Studio",
    version: "1.0.0",
    platform: "desktop",
    arch: "x64",
  });

  const viewMode = useStudioStore((s) => s.viewMode);
  const setPhoto = useStudioStore((s) => s.setPhoto);
  const setExportSettings = useStudioStore((s) => s.setExportSettings);

  useEffect(() => {
    let active = true;
    getRuntimeInfo().then(async (info) => {
      if (!active) return;
      setRuntimeInfo(info);
      const result = await useStudioStore.getState().checkForUpdates({
        currentVersion: info.version,
        platform: info.platform,
      });
      if (
        active &&
        result.status === "update-available" &&
        !result.skipped &&
        result.latestVersion &&
        !hasNotifiedVersion(result.latestVersion)
      ) {
        markVersionNotified(result.latestVersion);
        useStudioStore.getState().setShowUpdateModal(true);
        await sendDesktopNotification(
          "Snapid Update Available",
          `Version v${result.latestVersion} is ready to download (installed: v${result.currentVersion}).`
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const pickImageFile = useCallback(
    async (
      onLoaded: (loaded: Awaited<ReturnType<typeof loadImageFromBlob>>) => void,
      browserRef: React.RefObject<HTMLInputElement | null>
    ) => {
      try {
        if (isTauriEnvironment()) {
          const picked = await openPhotoNative();
          if (!picked) return;
          const loaded = await loadImageFromBytes(
            picked.bytes,
            picked.fileName,
            picked.mimeType
          );
          onLoaded(loaded);
        } else {
          browserRef.current?.click();
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to open photo.";
        setExportSettings({ statusMessage: msg });
      }
    },
    [setExportSettings]
  );

  const handleOpenFile = useCallback(
    () => pickImageFile(setPhoto, fileInputRef),
    [pickImageFile, setPhoto]
  );

  const handleBrowserInput = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoaded: (loaded: Awaited<ReturnType<typeof loadImageFromBlob>>) => void
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const loaded = await loadImageFromBlob(file, file.name);
      onLoaded(loaded);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to open photo.";
      setExportSettings({ statusMessage: msg });
    }
  };

  const handleExportSingle = useCallback(async () => {
    const state = useStudioStore.getState();
    if (!state.photo || state.isExporting) return;

    state.setExportSettings({ isExporting: true, statusMessage: "Rendering high-DPI photo..." });
    const spec = getActiveTemplateSpec(state);
    const bordered = computeBorderedDimensions({
      widthPx: spec.widthPx,
      heightPx: spec.heightPx,
      widthMm: spec.widthMm,
      heightMm: spec.heightMm,
      dpi: spec.dpi,
      border: state.border,
    });

    let subject: HTMLCanvasElement | null = null;
    let single: HTMLCanvasElement | null = null;
    try {
      subject = buildProcessedSubjectCanvas({
        sourceCanvas: state.photo.workingCanvas,
        alphaMask: state.bgRemoved ? state.alphaMask : null,
        maskThreshold: state.maskThreshold,
        maskFeather: state.maskFeather,
        adjustments: state.adjustments,
        attire: state.attireSettings,
        attireSegmentation: state.attireSegmentation,
        customGarment: state.extractedGarment,
      });

      single = renderSinglePassportCanvas({
        subjectCanvas: subject,
        targetWidthPx: spec.widthPx,
        targetHeightPx: spec.heightPx,
        backgroundColor: state.backgroundColor,
        transform: state.transform,
        border: state.border,
        dpi: spec.dpi,
      });

      const { bytes, extension } = await canvasToExportBytes({
        canvas: single,
        format: state.exportFormat,
        jpegQuality: state.jpegQuality,
        physicalWidthMm: bordered.outerWidthMm,
        physicalHeightMm: bordered.outerHeightMm,
      });

      const baseName = state.photo.fileName.replace(/\.[^.]+$/, "");
      const borderSuffix = bordered.borderPx > 0 ? "_bordered" : "";
      const fileName = `${baseName}_${spec.template.id}_${bordered.outerWidthPx}x${bordered.outerHeightPx}${borderSuffix}.${extension}`;
      const savedPath = await saveExportNative({
        bytes,
        defaultFileName: fileName,
        extension,
        targetDirectory: state.defaultOutputDir,
      });

      if (savedPath) {
        state.setExportSettings({
          lastExportPath: savedPath,
          statusMessage: `Exported ${fileName}`,
        });
        await sendDesktopNotification(
          "Passport Photo Exported",
          `Saved ${spec.template.name} (${bordered.outerWidthPx}×${bordered.outerHeightPx} px) to ${savedPath}`
        );
      } else {
        state.setExportSettings({ statusMessage: "Export cancelled" });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Export failed.";
      state.setExportSettings({ statusMessage: `Export error: ${msg}` });
    } finally {
      if (subject) {
        subject.width = 0;
        subject.height = 0;
      }
      if (single) {
        single.width = 0;
        single.height = 0;
      }
      state.setExportSettings({ isExporting: false });
    }
  }, []);

  const handleExportSheet = useCallback(async () => {
    const state = useStudioStore.getState();
    if (!state.photo || state.isExporting) return;

    state.setExportSettings({ isExporting: true, statusMessage: "Rendering 300-DPI print sheet..." });
    const spec = getActiveTemplateSpec(state);
    const paper = getActivePaperPreset(state.paperId);
    const bordered = computeBorderedDimensions({
      widthPx: spec.widthPx,
      heightPx: spec.heightPx,
      widthMm: spec.widthMm,
      heightMm: spec.heightMm,
      dpi: spec.dpi,
      border: state.border,
    });

    let subject: HTMLCanvasElement | null = null;
    let single: HTMLCanvasElement | null = null;
    let sheet: HTMLCanvasElement | null = null;
    try {
      subject = buildProcessedSubjectCanvas({
        sourceCanvas: state.photo.workingCanvas,
        alphaMask: state.bgRemoved ? state.alphaMask : null,
        maskThreshold: state.maskThreshold,
        maskFeather: state.maskFeather,
        adjustments: state.adjustments,
        attire: state.attireSettings,
        attireSegmentation: state.attireSegmentation,
        customGarment: state.extractedGarment,
      });

      single = renderSinglePassportCanvas({
        subjectCanvas: subject,
        targetWidthPx: spec.widthPx,
        targetHeightPx: spec.heightPx,
        backgroundColor:
          state.backgroundColor === "transparent" ? "#FFFFFF" : state.backgroundColor,
        transform: state.transform,
        border: state.border,
        dpi: spec.dpi,
      });

      const rendered = renderPrintSheetCanvas({
        singlePhotoCanvas: single,
        paper,
        landscape: state.paperLandscape,
        photoWidthMm: bordered.outerWidthMm,
        photoHeightMm: bordered.outerHeightMm,
        dpi: spec.dpi,
        marginMm: state.sheetMarginMm,
        gapMm: state.sheetGapMm,
        requestedCopies: state.requestedCopies,
        showCutMarks: state.showCutMarks,
        borderEnabled: bordered.borderPx > 0,
      });
      sheet = rendered.canvas;

      const { bytes, extension } = await canvasToExportBytes({
        canvas: sheet,
        format: state.exportFormat,
        jpegQuality: state.jpegQuality,
        physicalWidthMm: rendered.layout.paperWidthMm,
        physicalHeightMm: rendered.layout.paperHeightMm,
      });

      const baseName = state.photo.fileName.replace(/\.[^.]+$/, "");
      const fileName = `${baseName}_${paper.id}_sheet_${rendered.layout.placements.length}up.${extension}`;
      const savedPath = await saveExportNative({
        bytes,
        defaultFileName: fileName,
        extension,
        targetDirectory: state.defaultOutputDir,
      });

      if (savedPath) {
        state.setExportSettings({
          lastExportPath: savedPath,
          statusMessage: `Exported print sheet (${rendered.layout.placements.length} copies)`,
        });
        await sendDesktopNotification(
          "Print Sheet Exported",
          `Saved ${paper.name} sheet (${rendered.layout.placements.length} photos) to ${savedPath}`
        );
      } else {
        state.setExportSettings({ statusMessage: "Sheet export cancelled" });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sheet export failed.";
      state.setExportSettings({ statusMessage: `Export error: ${msg}` });
    } finally {
      if (subject) {
        subject.width = 0;
        subject.height = 0;
      }
      if (single) {
        single.width = 0;
        single.height = 0;
      }
      if (sheet) {
        sheet.width = 0;
        sheet.height = 0;
      }
      state.setExportSettings({ isExporting: false });
    }
  }, []);

  const handleExportActive = useCallback(() => {
    const mode = useStudioStore.getState().viewMode;
    if (mode === "sheet") {
      void handleExportSheet();
    } else {
      void handleExportSingle();
    }
  }, [handleExportSheet, handleExportSingle]);

  const handlePickOutputFolder = useCallback(async () => {
    const folder = await pickOutputFolderNative();
    if (folder) {
      setExportSettings({
        defaultOutputDir: folder,
        statusMessage: `Output folder set: ${folder}`,
      });
    }
  }, [setExportSettings]);

  const handleOpenLastExport = useCallback(async () => {
    const path = useStudioStore.getState().lastExportPath;
    if (!path) return;
    await openExportedFileNative(path);
  }, []);

  const handleRevealLastExport = useCallback(async () => {
    const path = useStudioStore.getState().lastExportPath;
    if (!path) return;
    await revealInFolderNative(path);
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT");

      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (mod && key === "o") {
        e.preventDefault();
        void handleOpenFile();
        return;
      }
      if (mod && key === "b") {
        e.preventDefault();
        void useStudioStore.getState().runBackgroundRemoval();
        return;
      }
      if (mod && e.shiftKey && key === "e") {
        e.preventDefault();
        void handleExportSheet();
        return;
      }
      if (mod && key === "e") {
        e.preventDefault();
        void handleExportSingle();
        return;
      }
      if (mod && e.shiftKey && key === "z") {
        e.preventDefault();
        useStudioStore.getState().redoMask();
        return;
      }
      if (mod && key === "z") {
        e.preventDefault();
        useStudioStore.getState().undoMask();
        return;
      }

      if (isEditingInput) return;

      if (e.key === "?") {
        e.preventDefault();
        const s = useStudioStore.getState();
        s.setShowShortcutsModal(!s.showShortcutsModal);
      } else if (key === "v") {
        useStudioStore.getState().setActiveTool("move");
      } else if (key === "b") {
        useStudioStore.getState().setActiveTool("ai-bg");
        useStudioStore.getState().setInspectorTab("background");
      } else if (key === "e") {
        useStudioStore.getState().setActiveTool("brush-erase");
        useStudioStore.getState().setInspectorTab("background");
      } else if (key === "r") {
        useStudioStore.getState().setActiveTool("brush-restore");
        useStudioStore.getState().setInspectorTab("background");
      } else if (key === "a") {
        useStudioStore.getState().setActiveTool("adjust");
        useStudioStore.getState().setInspectorTab("adjust");
      } else if (key === "g") {
        const s = useStudioStore.getState();
        s.setShowGuides(!s.showGuides);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleExportSheet, handleExportSingle, handleOpenFile]);

  // Listen to native Tauri application menu actions
  useEffect(() => {
    if (!isTauriEnvironment()) return;
    let unlisten: (() => void) | null = null;

    (async () => {
      const { listen } = await import("@tauri-apps/api/event");
      unlisten = await listen<string>("studio-menu", (event) => {
        const action = event.payload;
        const s = useStudioStore.getState();
        switch (action) {
          case "open":
            void handleOpenFile();
            break;
          case "export-single":
            void handleExportSingle();
            break;
          case "export-sheet":
            void handleExportSheet();
            break;
          case "reveal-last":
            void handleRevealLastExport();
            break;
          case "remove-bg":
            void s.runBackgroundRemoval();
            break;
          case "undo":
            s.undoMask();
            break;
          case "redo":
            s.redoMask();
            break;
          case "reset":
            s.resetTransform();
            s.resetAdjustments();
            break;
          case "toggle-guides":
            s.setShowGuides(!s.showGuides);
            break;
          case "zoom-in":
            s.setCanvasZoom(s.canvasZoom + 0.15);
            break;
          case "zoom-out":
            s.setCanvasZoom(s.canvasZoom - 0.15);
            break;
          case "zoom-fit":
            s.setCanvasZoom(1);
            break;
          case "shortcuts":
            s.setShowShortcutsModal(true);
            break;
          case "check-updates":
            s.setShowUpdateModal(true);
            void s.checkForUpdates({
              force: true,
              currentVersion: runtimeInfo.version,
              platform: runtimeInfo.platform,
            });
            break;
        }
      });
    })();

    return () => {
      if (unlisten) unlisten();
    };
  }, [
    handleExportSheet,
    handleExportSingle,
    handleOpenFile,
    handleRevealLastExport,
    runtimeInfo.platform,
    runtimeInfo.version,
  ]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-zinc-50 text-zinc-900 dark:bg-[#090a0e] dark:text-zinc-100">
      {/* Hidden browser file picker fallback */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/bmp"
        onChange={(e) => handleBrowserInput(e, setPhoto)}
        className="hidden"
      />

      <TopHeader
        runtimeInfo={runtimeInfo}
        onOpenFile={handleOpenFile}
        onExportActive={handleExportActive}
      />

      <main className="flex flex-1 min-h-0 overflow-hidden">
        <LeftToolbar />

        {viewMode === "editor" ? (
          <EditorCanvas onRequestOpenFile={handleOpenFile} />
        ) : (
          <PrintSheetCanvas onRequestOpenFile={handleOpenFile} />
        )}

        <RightInspector
          onExportSingle={handleExportSingle}
          onExportSheet={handleExportSheet}
          onPickOutputFolder={handlePickOutputFolder}
          onOpenLastExport={handleOpenLastExport}
          onRevealLastExport={handleRevealLastExport}
          isDesktop={runtimeInfo.isTauri}
        />
      </main>

      <ShortcutsModal />
      <UpdateModal runtimeInfo={runtimeInfo} />
    </div>
  );
}
