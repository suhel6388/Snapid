"use client";

import React, { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { IslandSurface } from "@/components/smoothui/dynamic-island/island-surface";
import { PALETTES, type Press } from "@/components/smoothui/dynamic-island/press-glow";

const REPO_URL = "https://github.com/suhel6388/Snapid";
const MORPH_INTERVAL_MS = 2400;

const MORPH_STATES = [
  { key: "github", label: "GitHub", showStar: false },
  { key: "opensource", label: "Open Source", showStar: false },
  { key: "star", label: "Star", showStar: true },
] as const;

export function GitHubLogo({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

export default function GithubDynamicIsland() {
  const reduceMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [press, setPress] = useState<Press | null>(null);
  const pressId = useRef(0);

  const triggerGlow = (x = 56, y = 18) => {
    pressId.current += 1;
    setPress({ id: pressId.current, x, y });
  };

  useEffect(() => {
    if (reduceMotion) return;

    const timer = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) {
        return;
      }
      setStepIndex((prev) => (prev + 1) % MORPH_STATES.length);
    }, MORPH_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const current = reduceMotion ? MORPH_STATES[0] : MORPH_STATES[stepIndex];

  return (
    <div className="relative flex h-8 w-[124px] shrink-0 items-center justify-center sm:h-9 sm:w-[148px]">
      <a
        href={REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Snapid on GitHub — Open Source, Star repository"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") {
            const box = e.currentTarget.getBoundingClientRect();
            triggerGlow(e.clientX - box.left, box.height / 2);
          }
        }}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          triggerGlow(
            e.clientX ? e.clientX - box.left : box.width / 2,
            box.height / 2
          );
        }}
        className="group inline-flex rounded-[var(--land-btn-radius)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--land-primary)]"
      >
        <IslandSurface
          contentKey={current.key}
          glow={{ palette: PALETTES.night, press }}
          className="rounded-[var(--land-btn-radius)] transition-transform duration-150 ease-out group-hover:scale-[1.02] group-active:scale-[0.98] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-active:scale-100"
        >
          <span className="flex h-[22px] items-center justify-center gap-1.5 px-2.5 text-xs font-semibold whitespace-nowrap text-white sm:h-[26px] sm:gap-2 sm:px-3 sm:text-sm">
            <GitHubLogo className="size-3.5 shrink-0 sm:size-4" />
            <span>{current.label}</span>
            {current.showStar && (
              <Star
                aria-hidden="true"
                className="size-3 shrink-0 fill-amber-300 text-amber-300 sm:size-3.5"
              />
            )}
          </span>
        </IslandSurface>
      </a>
    </div>
  );
}
