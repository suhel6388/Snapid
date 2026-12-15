"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { type ThemePreference, useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";

export interface ThemeToggleButtonProps {
  className?: string;
}

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  icon: typeof Monitor;
}[] = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

/**
 * Adapted from @reui/c-button-61 with a transparent surface so it blends
 * cleanly into both the landing navbar and the desktop studio header,
 * offering System (default), Light, and Dark theme selection.
 */
export function ThemeToggleButton({ className }: ThemeToggleButtonProps) {
  const { theme, preference, setThemePreference } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const currentLabel =
    preference === "system"
      ? `System (${theme === "dark" ? "Dark" : "Light"})`
      : preference === "dark"
        ? "Dark"
        : "Light";

  return (
    <div ref={containerRef} className="relative inline-flex">
      <Button
        ref={triggerRef}
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Theme: ${currentLabel}. Open theme menu`}
        aria-haspopup="menu"
        aria-expanded={open}
        title={`Theme: ${currentLabel}`}
        className={cn(
          "relative bg-transparent hover:bg-transparent border border-transparent shadow-none text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white",
          className
        )}
      >
        <Monitor
          className={cn(
            "size-4 transition-[transform,opacity] duration-200",
            preference === "system"
              ? "scale-100 rotate-0 opacity-100"
              : "scale-0 -rotate-90 opacity-0"
          )}
        />
        <Sun
          className={cn(
            "absolute size-4 transition-[transform,opacity] duration-200",
            preference === "light"
              ? "scale-100 rotate-0 opacity-100"
              : "scale-0 -rotate-90 opacity-0"
          )}
        />
        <Moon
          className={cn(
            "absolute size-4 transition-[transform,opacity] duration-200",
            preference === "dark"
              ? "scale-100 rotate-0 opacity-100"
              : "scale-0 rotate-90 opacity-0"
          )}
        />
        <span className="sr-only">Toggle theme</span>
      </Button>

      {open && (
        <div
          role="menu"
          aria-label="Theme preference"
          className="absolute right-0 top-full z-[350] mt-2 min-w-[152px] rounded-lg border border-slate-200 bg-white/95 p-1 shadow-lg backdrop-blur-md dark:border-slate-700/80 dark:bg-[#0d1117]/95"
        >
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = preference === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  setThemePreference(option.value);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-500",
                  isSelected
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80"
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="size-3.5 shrink-0" />
                  <span>{option.label}</span>
                </span>
                {isSelected && <Check className="size-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ThemeToggleButton;
