"use client";

import React from "react";
import { RotateCcw, Square, Trash2 } from "lucide-react";
import {
  BORDER_COLOR_SWATCHES,
  BORDER_MAX_MM,
  BORDER_MIN_MM,
  BORDER_STEP_MM,
  BORDER_THICKNESS_PRESETS,
  DEFAULT_BORDER_COLOR,
  DEFAULT_BORDER_THICKNESS_MM,
  computeBorderedDimensions,
} from "@/lib/border";
import { cn } from "@/lib/utils";
import { useStudioStore } from "@/store/studio-store";
import {
  Badge,
  Button,
  Input,
  Label,
  SliderControl,
  SwitchControl,
} from "@/components/ui/primitives";

interface PhotoBorderControlProps {
  widthPx: number;
  heightPx: number;
  widthMm: number;
  heightMm: number;
  dpi: number;
}

export function PhotoBorderControl({
  widthPx,
  heightPx,
  widthMm,
  heightMm,
  dpi,
}: PhotoBorderControlProps) {
  const border = useStudioStore((s) => s.border);
  const updateBorder = useStudioStore((s) => s.updateBorder);
  const toggleBorder = useStudioStore((s) => s.toggleBorder);
  const resetBorder = useStudioStore((s) => s.resetBorder);

  const dims = computeBorderedDimensions({
    widthPx,
    heightPx,
    widthMm,
    heightMm,
    dpi,
    border,
  });

  return (
    <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/90 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          <Square className="h-3.5 w-3.5 text-zinc-900 dark:text-zinc-100" />
          Outside Photo Border
        </span>
        {border.enabled ? (
          <Badge variant="default" className="tabular-nums">
            {dims.borderMm.toFixed(1)} mm · {dims.borderPx} px
          </Badge>
        ) : (
          <Badge variant="muted">Off</Badge>
        )}
      </div>

      <SwitchControl
        label={border.enabled ? "Border Active" : "Add Black Border"}
        description="Expands evenly outside all 4 edges without cropping"
        checked={border.enabled}
        onChange={(enabled) => updateBorder({ enabled })}
      />

      {!border.enabled ? (
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={toggleBorder}
        >
          <Square className="h-3.5 w-3.5" />
          Add Black Border ({DEFAULT_BORDER_THICKNESS_MM} mm)
        </Button>
      ) : (
        <div className="space-y-3 pt-0.5">
          {/* Quick Thickness Presets */}
          <div className="space-y-1.5">
            <Label>Thickness Presets</Label>
            <div className="grid grid-cols-4 gap-1.5">
              {BORDER_THICKNESS_PRESETS.map((preset) => {
                const active =
                  Math.abs(border.thicknessMm - preset.thicknessMm) < 0.05;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      updateBorder({ thicknessMm: preset.thicknessMm })
                    }
                    className={cn(
                      "rounded-lg border px-1.5 py-1 text-center transition-colors cursor-pointer",
                      active
                        ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200"
                        : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700"
                    )}
                  >
                    <div className="text-[10px] font-semibold">
                      {preset.label}
                    </div>
                    <div className="text-[9px] tabular-nums text-zinc-500 dark:text-zinc-400">
                      {preset.thicknessMm.toFixed(1)}mm
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fine Thickness Slider */}
          <SliderControl
            label="Border Thickness"
            value={border.thicknessMm}
            min={BORDER_MIN_MM}
            max={BORDER_MAX_MM}
            step={BORDER_STEP_MM}
            unit=" mm"
            onChange={(thicknessMm) => updateBorder({ thicknessMm })}
            onReset={() =>
              updateBorder({ thicknessMm: DEFAULT_BORDER_THICKNESS_MM })
            }
          />

          {/* Border Color (Black Default + Neutral Swatches + Picker) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>Border Color</Label>
              <button
                type="button"
                onClick={() => updateBorder({ color: DEFAULT_BORDER_COLOR })}
                className="inline-flex items-center gap-1 text-[10px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 cursor-pointer"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                Black
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {BORDER_COLOR_SWATCHES.map((swatch) => {
                const active =
                  border.color.toLowerCase() === swatch.color.toLowerCase();
                return (
                  <button
                    key={swatch.color}
                    type="button"
                    title={swatch.name}
                    onClick={() => updateBorder({ color: swatch.color })}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-lg border p-1 transition-all cursor-pointer",
                      active
                        ? "border-indigo-500 bg-indigo-500/15"
                        : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                    )}
                  >
                    <span
                      className="h-4 w-full rounded border border-zinc-300 dark:border-zinc-700"
                      style={{ backgroundColor: swatch.color }}
                    />
                    <span className="text-[9px] text-zinc-600 dark:text-zinc-400">
                      {swatch.name.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 pt-0.5">
              <input
                type="color"
                aria-label="Custom Border Color"
                value={border.color}
                onChange={(e) => updateBorder({ color: e.target.value })}
                className="h-7 w-9 cursor-pointer rounded border border-zinc-300 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-900"
              />
              <Input
                value={border.color}
                onChange={(e) => updateBorder({ color: e.target.value })}
                placeholder="#000000"
                className="h-7 font-mono text-[11px] uppercase"
              />
            </div>
          </div>

          {/* Exact Output Dimension Summary */}
          <div className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[10px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-400">
            <div className="flex items-center justify-between">
              <span>Inner photo</span>
              <span className="tabular-nums font-medium text-zinc-800 dark:text-zinc-200">
                {widthMm.toFixed(1)}×{heightMm.toFixed(1)} mm · {widthPx}×{heightPx} px
              </span>
            </div>
            <div className="mt-0.5 flex items-center justify-between">
              <span>With border</span>
              <span className="tabular-nums font-semibold text-indigo-600 dark:text-indigo-300">
                {dims.outerWidthMm.toFixed(1)}×{dims.outerHeightMm.toFixed(1)} mm ·{" "}
                {dims.outerWidthPx}×{dims.outerHeightPx} px
              </span>
            </div>
          </div>

          {/* Explicit Remove Action */}
          <Button
            variant="outline"
            size="sm"
            className="w-full text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40 dark:hover:text-red-300"
            onClick={resetBorder}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove Border
          </Button>
        </div>
      )}
    </div>
  );
}

/**
 * Compact border toggle + thickness control used inside the Export / Print Sheet setup panel.
 */
export function BorderQuickToggle({ dpi }: { dpi: number }) {
  const border = useStudioStore((s) => s.border);
  const updateBorder = useStudioStore((s) => s.updateBorder);

  const borderPx = border.enabled
    ? Math.max(1, Math.round((border.thicknessMm / 25.4) * dpi))
    : 0;

  return (
    <div className="space-y-2.5 rounded-lg border border-zinc-200 bg-white/80 p-2.5 dark:border-zinc-800/80 dark:bg-zinc-950/50">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="h-3.5 w-3.5 shrink-0 rounded-sm border border-zinc-400 dark:border-zinc-600"
            style={{
              backgroundColor: border.enabled ? border.color : "transparent",
            }}
          />
          <div className="min-w-0">
            <div className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
              Outside Photo Border
            </div>
            <div className="text-[10px] text-zinc-500">
              {border.enabled
                ? `${border.thicknessMm.toFixed(1)} mm (${borderPx} px @ ${dpi} DPI)`
                : "No border applied"}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => updateBorder({ enabled: !border.enabled })}
          className={cn(
            "rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer",
            border.enabled
              ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              : "border-indigo-500/40 bg-indigo-500/10 text-indigo-700 hover:bg-indigo-500/20 dark:text-indigo-300"
          )}
        >
          {border.enabled ? "Remove" : "Add"}
        </button>
      </div>

      {border.enabled && (
        <SliderControl
          label="Thickness"
          value={border.thicknessMm}
          min={BORDER_MIN_MM}
          max={BORDER_MAX_MM}
          step={BORDER_STEP_MM}
          unit=" mm"
          onChange={(thicknessMm) => updateBorder({ thicknessMm })}
          onReset={() =>
            updateBorder({ thicknessMm: DEFAULT_BORDER_THICKNESS_MM })
          }
        />
      )}
    </div>
  );
}
