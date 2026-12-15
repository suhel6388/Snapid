"use client";

import React from "react";
import Image from "next/image";
import {
  ArrowUpCircle,
  Download,
  FolderOpen,
  HelpCircle,
  Printer,
  Redo2,
  ShieldCheck,
  Sparkles,
  Undo2,
} from "lucide-react";
import { type AppRuntimeInfo } from "@/lib/tauri-bridge";
import { cn } from "@/lib/utils";
import { useStudioStore } from "@/store/studio-store";
import ThemeToggleButton from "@/components/reui/c-button-61";
import { Badge, Button } from "@/components/ui/primitives";

interface TopHeaderProps {
  runtimeInfo: AppRuntimeInfo;
  onOpenFile: () => void;
  onExportActive: () => void;
}

export default function TopHeader({
  runtimeInfo,
  onOpenFile,
  onExportActive,
}: TopHeaderProps) {
  const photo = useStudioStore((s) => s.photo);
  const viewMode = useStudioStore((s) => s.viewMode);
  const isProcessingBg = useStudioStore((s) => s.isProcessingBg);
  const isExporting = useStudioStore((s) => s.isExporting);
  const maskHistory = useStudioStore((s) => s.maskHistory);
  const maskFuture = useStudioStore((s) => s.maskFuture);
  const statusMessage = useStudioStore((s) => s.statusMessage);
  const updateInfo = useStudioStore((s) => s.updateInfo);

  const setViewMode = useStudioStore((s) => s.setViewMode);
  const setShowShortcutsModal = useStudioStore((s) => s.setShowShortcutsModal);
  const setShowUpdateModal = useStudioStore((s) => s.setShowUpdateModal);
  const runBackgroundRemoval = useStudioStore((s) => s.runBackgroundRemoval);
  const undoMask = useStudioStore((s) => s.undoMask);
  const redoMask = useStudioStore((s) => s.redoMask);
  const hasVisibleUpdate =
    updateInfo?.status === "update-available" && !updateInfo.skipped;

  return (
    <header className="flex h-13 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-3.5 select-none dark:border-zinc-800/90 dark:bg-[#0d0f14]">
      {/* Brand + Open */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2.5">
          <Image
            src="/brand-mark.png"
            alt="Snapid Logo"
            width={34}
            height={34}
            priority
            className="h-8 w-8 object-contain"
          />
          <div className="leading-tight hidden sm:block">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
              <span>Snapid · Passport Studio</span>
              <button
                type="button"
                onClick={() => setShowUpdateModal(true)}
                title="App version & updates"
                className="rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 cursor-pointer dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200"
              >
                v{runtimeInfo.version}
              </button>
            </div>
            <div className="text-[10px] text-zinc-500 flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-emerald-500 dark:text-emerald-400" />
              <span>
                {runtimeInfo.isTauri
                  ? `Desktop · ${runtimeInfo.platform}`
                  : "Offline Studio"}
              </span>
            </div>
          </div>
        </div>

        <div className="h-5 w-px bg-zinc-200 dark:bg-zinc-800" />

        <Button variant="secondary" size="sm" onClick={onOpenFile}>
          <FolderOpen className="h-3.5 w-3.5" />
          <span>Open Photo</span>
        </Button>

        <div className="hidden md:flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            title="Undo Brush Stroke (Ctrl+Z)"
            disabled={maskHistory.length === 0}
            onClick={undoMask}
          >
            <Undo2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title="Redo Brush Stroke (Ctrl+Shift+Z)"
            disabled={maskFuture.length === 0}
            onClick={redoMask}
          >
            <Redo2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Center View Mode Switcher */}
      <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-950/90">
        <button
          type="button"
          onClick={() => setViewMode("editor")}
          className={cn(
            "rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
            viewMode === "editor"
              ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-white dark:shadow-none"
              : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
          )}
        >
          Photo Editor
        </button>
        <button
          type="button"
          onClick={() => setViewMode("sheet")}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
            viewMode === "sheet"
              ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-white dark:shadow-none"
              : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
          )}
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Print Sheet (4×6 / A4)</span>
        </button>
      </div>

      {/* Right Quick Actions */}
      <div className="flex items-center gap-2">
        {hasVisibleUpdate && updateInfo?.latestVersion && (
          <button
            type="button"
            onClick={() => setShowUpdateModal(true)}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-indigo-500/35 bg-indigo-500/12 px-2.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-500/20 transition-colors cursor-pointer dark:border-indigo-400/35 dark:bg-indigo-500/20 dark:text-indigo-200 dark:hover:bg-indigo-500/30"
          >
            <ArrowUpCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Update v{updateInfo.latestVersion}</span>
          </button>
        )}

        {statusMessage && (
          <Badge variant="muted" className="hidden xl:inline-flex max-w-60 truncate">
            {statusMessage}
          </Badge>
        )}

        <Button
          variant="outline"
          size="sm"
          disabled={!photo || isProcessingBg}
          onClick={() => runBackgroundRemoval()}
        >
        
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
          <span className="hidden sm:inline">Remove BG</span>
        </Button>

        <Button
          size="sm"
          disabled={!photo || isExporting}
          onClick={onExportActive}
        >
          <Download className="h-3.5 w-3.5" />
          <span>{viewMode === "sheet" ? "Export Sheet" : "Export Photo"}</span>
        </Button>

        <ThemeToggleButton className="h-8 w-8 text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white" />

        <Button
          variant="ghost"
          size="icon"
          title="Keyboard Shortcuts (?)"
          onClick={() => setShowShortcutsModal(true)}
        >
          <HelpCircle className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
