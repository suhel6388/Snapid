"use client";

import React from "react";
import {
  Move,
  Sparkles,
  Eraser,
  Paintbrush,
  SlidersHorizontal,
  Shirt,
  Grid3X3,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  RefreshCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { type StudioTool, useStudioStore } from "@/store/studio-store";

export default function LeftToolbar() {
  const photo = useStudioStore((s) => s.photo);
  const activeTool = useStudioStore((s) => s.activeTool);
  const showGuides = useStudioStore((s) => s.showGuides);
  const transform = useStudioStore((s) => s.transform);

  const setActiveTool = useStudioStore((s) => s.setActiveTool);
  const setInspectorTab = useStudioStore((s) => s.setInspectorTab);
  const setShowGuides = useStudioStore((s) => s.setShowGuides);
  const setViewMode = useStudioStore((s) => s.setViewMode);
  const updateTransform = useStudioStore((s) => s.updateTransform);
  const resetTransform = useStudioStore((s) => s.resetTransform);

  const tools: {
    id: StudioTool;
    label: string;
    shortcut: string;
    icon: React.ComponentType<{ className?: string }>;
    onClickExtra?: () => void;
  }[] = [
    {
      id: "move",
      label: "Crop",
      shortcut: "V",
      icon: Move,
      onClickExtra: () => setViewMode("editor"),
    },
    {
      id: "ai-bg",
      label: "AI BG",
      shortcut: "B",
      icon: Sparkles,
      onClickExtra: () => {
        setViewMode("editor");
        setInspectorTab("background");
      },
    },
    {
      id: "brush-erase",
      label: "Erase",
      shortcut: "E",
      icon: Eraser,
      onClickExtra: () => {
        setViewMode("editor");
        setInspectorTab("background");
      },
    },
    {
      id: "brush-restore",
      label: "Restore",
      shortcut: "R",
      icon: Paintbrush,
      onClickExtra: () => {
        setViewMode("editor");
        setInspectorTab("background");
      },
    },
    {
      id: "attire",
      label: "Cloth",
      shortcut: "C",
      icon: Shirt,
      onClickExtra: () => {
        setViewMode("editor");
        setInspectorTab("attire");
      },
    },
    {
      id: "adjust",
      label: "Adjust",
      shortcut: "A",
      icon: SlidersHorizontal,
      onClickExtra: () => {
        setViewMode("editor");
        setInspectorTab("adjust");
      },
    },
  ];

  return (
    <aside className="flex w-16 shrink-0 flex-col items-center justify-between border-r border-zinc-200 bg-white py-3 select-none dark:border-zinc-800/90 dark:bg-[#101217]">
      <div className="flex flex-col items-center gap-1.5">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              title={`${tool.label} (${tool.shortcut})`}
              onClick={() => {
                setActiveTool(tool.id);
                tool.onClickExtra?.();
              }}
              className={cn(
                "flex w-12 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] font-medium transition-colors cursor-pointer",
                active
                  ? "bg-indigo-500/15 text-indigo-700 border border-indigo-500/35 dark:bg-indigo-600/20 dark:text-indigo-300 dark:border-indigo-500/40"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 border border-transparent dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tool.label}</span>
            </button>
          );
        })}

        <div className="my-1.5 h-px w-8 bg-zinc-200 dark:bg-zinc-800" />

        <button
          type="button"
          title="Toggle Alignment Guides (G)"
          onClick={() => setShowGuides(!showGuides)}
          className={cn(
            "flex w-12 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] font-medium transition-colors cursor-pointer",
            showGuides
              ? "bg-emerald-500/15 text-emerald-700 border border-emerald-500/35 dark:text-emerald-300"
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 border border-transparent dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100"
          )}
        >
          <Grid3X3 className="h-4 w-4" />
          <span>Guides</span>
        </button>
      </div>

      {/* Quick Geometry Actions */}
      <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          disabled={!photo}
          title="Rotate Left 90°"
          onClick={() =>
            updateTransform({ rotation: ((transform.rotation - 90 + 180) % 360) - 180 })
          }
          className="flex h-9 w-10 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-35 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={!photo}
          title="Rotate Right 90°"
          onClick={() =>
            updateTransform({ rotation: ((transform.rotation + 90 + 180) % 360) - 180 })
          }
          className="flex h-9 w-10 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-35 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <RotateCw className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={!photo}
          title="Flip Horizontal"
          onClick={() => updateTransform({ flipX: !transform.flipX })}
          className={cn(
            "flex h-9 w-10 items-center justify-center rounded-lg hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-35 cursor-pointer dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
            transform.flipX ? "text-indigo-600 bg-indigo-500/10 dark:text-indigo-400" : "text-zinc-600 dark:text-zinc-400"
          )}
        >
          <FlipHorizontal className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={!photo}
          title="Reset Framing"
          onClick={resetTransform}
          className="flex h-9 w-10 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-35 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <RefreshCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
