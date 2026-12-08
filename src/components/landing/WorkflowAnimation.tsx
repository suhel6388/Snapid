import React from "react";
import ExportCard from "./ExportCard";
import ProcessingCard from "./ProcessingCard";
import UploadCard from "./UploadCard";

function HorizontalConnector({
  id,
  color,
  glowColor,
  curveDir,
}: {
  id: string;
  color: string;
  glowColor: string;
  curveDir: "up" | "down";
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
          strokeOpacity="0.2"
          strokeWidth="1.75"
        />

        {/* Animated dashed flow */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeOpacity="0.65"
          strokeWidth="1.75"
          strokeLinecap="round"
          className="animate-snapid-dash"
        />

        {/* Moving glowing dot */}
        <circle r="4" fill={glowColor} filter={`url(#glow-${id})`}>
          <animateMotion dur="2.2s" repeatCount="indefinite" path={pathD} />
        </circle>
      </svg>
    </div>
  );
}

function VerticalConnector({
  color,
}: {
  color: string;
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
          strokeOpacity="0.22"
          strokeWidth="1.75"
        />
        <line
          x1="12"
          y1="2"
          x2="12"
          y2="42"
          stroke={color}
          strokeOpacity="0.7"
          strokeWidth="1.75"
          strokeLinecap="round"
          className="animate-snapid-dash"
        />
        <circle r="3.5" fill={color}>
          <animateMotion dur="1.8s" repeatCount="indefinite" path="M 12 2 L 12 42" />
        </circle>
      </svg>
    </div>
  );
}

export default function WorkflowAnimation() {
  return (
    <div className="mt-10 md:mt-12">
      <div className="grid grid-cols-1 items-center gap-2 lg:grid-cols-[minmax(0,1fr)_56px_minmax(0,1.28fr)_56px_minmax(0,1fr)] lg:gap-0">
        <div className="mx-auto w-full max-w-[300px] lg:max-w-none">
          <UploadCard />
        </div>

        <HorizontalConnector
          id="upload-to-process"
          color="#ea580c"
          glowColor="#ea580c"
          curveDir="up"
        />
        <VerticalConnector color="#ea580c" />

        <div className="mx-auto w-full max-w-[340px] lg:max-w-none">
          <ProcessingCard />
        </div>

        <HorizontalConnector
          id="process-to-export"
          color="#2563eb"
          glowColor="#2563eb"
          curveDir="down"
        />
        <VerticalConnector color="#2563eb" />

        <div className="mx-auto w-full max-w-[300px] lg:max-w-none">
          <ExportCard />
        </div>
      </div>
    </div>
  );
}
