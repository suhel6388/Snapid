"use client";

import React, { useEffect, useState } from "react";
import ExportCard from "./ExportCard";
import ProcessingCard from "./ProcessingCard";
import UploadCard from "./UploadCard";

const STAGES = [
  { id: 0, label: "1. Upload" },
  { id: 1, label: "2. AI Process" },
  { id: 2, label: "3. Export & Print" },
] as const;

function HorizontalConnector({
  id,
  color,
  glowColor,
  curveDir,
  isActive,
}: {
  id: string;
  color: string;
  glowColor: string;
  curveDir: "up" | "down";
  isActive: boolean;
}) {
  const pathD =
    curveDir === "up"
      ? "M 2 64 C 22 64, 22 36, 62 36"
      : "M 2 36 C 28 36, 32 64, 62 64";

  return (
    <div
      aria-hidden="true"
      className="hidden lg:flex items-center justify-center self-center"
    >
      <svg viewBox="0 0 64 100" className="h-24 w-14 overflow-visible">
        <defs>
          <filter id={`glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle static track */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeOpacity={isActive ? "0.35" : "0.18"}
          strokeWidth={isActive ? "2.25" : "1.75"}
          style={{
            transition:
              "stroke-opacity 320ms var(--land-ease-spring), stroke-width 320ms var(--land-ease-spring)",
          }}
        />

        {/* Animated dashed flow */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeOpacity={isActive ? "0.95" : "0.55"}
          strokeWidth={isActive ? "2.25" : "1.75"}
          strokeLinecap="round"
          className="animate-snapid-dash"
          style={{
            transition:
              "stroke-opacity 320ms var(--land-ease-spring), stroke-width 320ms var(--land-ease-spring)",
          }}
        />

        {/* Moving glowing dot */}
        <circle
          r={isActive ? "4.75" : "3.5"}
          fill={glowColor}
          filter={`url(#glow-${id})`}
          opacity={isActive ? 1 : 0.7}
        >
          <animateMotion dur="2.2s" repeatCount="indefinite" path={pathD} />
        </circle>
      </svg>
    </div>
  );
}

function VerticalConnector({
  color,
  isActive,
}: {
  color: string;
  isActive: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center py-1 lg:hidden"
    >
      <svg viewBox="0 0 24 44" className="h-10 w-6 overflow-visible">
        <line
          x1="12"
          y1="2"
          x2="12"
          y2="42"
          stroke={color}
          strokeOpacity={isActive ? "0.35" : "0.2"}
          strokeWidth={isActive ? "2.25" : "1.75"}
        />
        <line
          x1="12"
          y1="2"
          x2="12"
          y2="42"
          stroke={color}
          strokeOpacity={isActive ? "0.95" : "0.6"}
          strokeWidth={isActive ? "2.25" : "1.75"}
          strokeLinecap="round"
          className="animate-snapid-dash"
        />
        <circle r={isActive ? "4" : "3.2"} fill={color} opacity={isActive ? 1 : 0.75}>
          <animateMotion dur="1.8s" repeatCount="indefinite" path="M 12 2 L 12 42" />
        </circle>
      </svg>
    </div>
  );
}

export default function WorkflowAnimation() {
  const [stage, setStage] = useState<number>(1);
  const [paused, setPaused] = useState<boolean>(false);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setStage((prev) => (prev + 1) % STAGES.length);
    }, 3500);

    return () => window.clearInterval(timer);
  }, [paused]);

  const handleSelectStage = (nextStage: number) => {
    setStage(nextStage);
    setPaused(true);
  };

  return (
    <div className="mt-10 md:mt-12">
      {/* Interactive Stage Pill Bar */}
      <div
        role="tablist"
        aria-label="Workflow stages"
        className="mb-6 flex flex-wrap items-center justify-center gap-2"
      >
        {STAGES.map((item) => {
          const active = stage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectStage(item.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--land-signal)] ${
                active
                  ? "border-[var(--land-ink)] bg-[var(--land-ink)] text-white shadow-[var(--land-shadow-sm)]"
                  : "border-[var(--land-border)] bg-[var(--land-surface)] text-[var(--land-ink-muted)] hover:border-[var(--land-border-strong)] hover:text-[var(--land-ink)]"
              }`}
              style={{
                transition:
                  "transform 240ms var(--land-ease-spring), background-color 240ms var(--land-ease-spring), border-color 240ms var(--land-ease-spring), color 240ms var(--land-ease-spring), box-shadow 240ms var(--land-ease-spring)",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 items-center gap-2 lg:grid-cols-[minmax(0,1fr)_56px_minmax(0,1.28fr)_56px_minmax(0,1fr)] lg:gap-0">
        <div
          onClick={() => handleSelectStage(0)}
          className={`mx-auto w-full max-w-[300px] cursor-pointer rounded-[22px] lg:max-w-none ${
            stage === 0
              ? "-translate-y-1 ring-2 ring-[var(--land-accent)]/35 shadow-[var(--land-shadow-lg)]"
              : "opacity-95 hover:-translate-y-0.5"
          }`}
          style={{
            transition:
              "transform 420ms var(--land-ease-spring), opacity 320ms var(--land-ease-spring), box-shadow 420ms var(--land-ease-spring)",
          }}
        >
          <UploadCard />
        </div>

        <HorizontalConnector
          id="upload-to-process"
          color="#ea580c"
          glowColor="#ea580c"
          curveDir="up"
          isActive={stage === 0 || stage === 1}
        />
        <VerticalConnector color="#ea580c" isActive={stage === 0 || stage === 1} />

        <div
          onClick={() => handleSelectStage(1)}
          className={`mx-auto w-full max-w-[340px] cursor-pointer rounded-[26px] lg:max-w-none ${
            stage === 1 ? "-translate-y-1.5" : "opacity-95 hover:-translate-y-0.5"
          }`}
          style={{
            transition:
              "transform 420ms var(--land-ease-spring), opacity 320ms var(--land-ease-spring)",
          }}
        >
          <ProcessingCard isActive={stage === 1} />
        </div>

        <HorizontalConnector
          id="process-to-export"
          color="#2563eb"
          glowColor="#2563eb"
          curveDir="down"
          isActive={stage === 1 || stage === 2}
        />
        <VerticalConnector color="#2563eb" isActive={stage === 1 || stage === 2} />

        <div
          onClick={() => handleSelectStage(2)}
          className={`mx-auto w-full max-w-[300px] cursor-pointer rounded-[22px] lg:max-w-none ${
            stage === 2
              ? "-translate-y-1 ring-2 ring-[var(--land-signal)]/35 shadow-[var(--land-shadow-lg)]"
              : "opacity-95 hover:-translate-y-0.5"
          }`}
          style={{
            transition:
              "transform 420ms var(--land-ease-spring), opacity 320ms var(--land-ease-spring), box-shadow 420ms var(--land-ease-spring)",
          }}
        >
          <ExportCard />
        </div>
      </div>
    </div>
  );
}
