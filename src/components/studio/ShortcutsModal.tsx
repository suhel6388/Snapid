"use client";

import React from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { useStudioStore } from "@/store/studio-store";

const SHORTCUTS = [
  { keys: "Ctrl / Cmd + O", action: "Open photograph from disk" },
  { keys: "Ctrl / Cmd + B", action: "Run local AI background removal" },
  { keys: "Ctrl / Cmd + E", action: "Export single passport photo" },
  { keys: "Ctrl / Cmd + Shift + E", action: "Export 4×6 / A4 print sheet" },
  { keys: "Ctrl / Cmd + Z", action: "Undo mask refinement stroke" },
  { keys: "Ctrl / Cmd + Shift + Z", action: "Redo mask refinement stroke" },
  { keys: "V / B / E / R / C / A", action: "Switch Crop / AI BG / Erase / Restore / Cloth / Adjust" },
  { keys: "G", action: "Toggle passport alignment guides" },
  { keys: "Scroll Wheel", action: "Zoom photograph in/out" },
  { keys: "Ctrl / Cmd + Wheel", action: "Zoom canvas viewport" },
];

export default function ShortcutsModal() {
  const open = useStudioStore((s) => s.showShortcutsModal);
  const setOpen = useStudioStore((s) => s.setShowShortcutsModal);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-[#12151c]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Image
              src="/brand-mark.png"
              alt="Snapid"
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
            />
            <span>Snapid Shortcuts</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800/80">
          {SHORTCUTS.map((s) => (
            <div
              key={s.keys}
              className="flex items-center justify-between py-2 text-xs"
            >
              <span className="text-zinc-700 dark:text-zinc-300">{s.action}</span>
              <kbd className="rounded border border-zinc-300 bg-zinc-100 px-2 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
