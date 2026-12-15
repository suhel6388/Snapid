"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, GitBranch } from "lucide-react";
import { IslandSurface } from "@/components/smoothui/dynamic-island/island-surface";
import { PALETTES, type Press } from "@/components/smoothui/dynamic-island/press-glow";

const REPO_URL = "https://github.com/suhel6388/Snapid";
const ISSUES_URL = "https://github.com/suhel6388/Snapid/issues";
const LEAVE_DWELL_MS = 220;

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
  const [expanded, setExpanded] = useState(false);
  const [press, setPress] = useState<Press | null>(null);
  const pressId = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hovered = useRef(false);
  const focused = useRef(false);

  const cancelClose = useCallback(() => {
    if (closeTimer.current !== null) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const triggerGlow = useCallback((x = 50, y = 18) => {
    pressId.current += 1;
    setPress({ id: pressId.current, x, y });
  }, []);

  const openIsland = useCallback(() => {
    cancelClose();
    setExpanded((prev) => {
      if (!prev) {
        triggerGlow(54, 18);
      }
      return true;
    });
  }, [cancelClose, triggerGlow]);

  const scheduleClose = useCallback(() => {
    cancelClose();
    if (!hovered.current && !focused.current) {
      closeTimer.current = setTimeout(() => {
        setExpanded(false);
      }, LEAVE_DWELL_MS);
    }
  }, [cancelClose]);

  useEffect(() => cancelClose, [cancelClose]);

  return (
    <div className="relative h-9 w-[108px] shrink-0">
      <IslandSurface
        contentKey={expanded ? "github-expanded" : "github-pill"}
        glow={{ palette: PALETTES.night, press }}
        className="absolute right-0 top-0 z-[60] [--island-width:276px]"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") {
            hovered.current = true;
            openIsland();
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") {
            hovered.current = false;
            scheduleClose();
          }
        }}
        onFocus={() => {
          focused.current = true;
          openIsland();
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            focused.current = false;
            scheduleClose();
          }
        }}
        onKeyDown={(e) => {
          if (expanded && e.key === "Escape") {
            e.stopPropagation();
            hovered.current = false;
            focused.current = false;
            setExpanded(false);
          }
        }}
      >
        {expanded ? (
          <div className="flex w-[264px] flex-col gap-2.5 p-2 text-left">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-white/10 text-white">
                  <GitHubLogo className="size-3.5" />
                </span>
                <span className="truncate text-xs font-semibold text-white">
                  suhel6388/Snapid
                </span>
              </div>
              <span
                className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                style={{ fontFamily: "var(--land-font-mono)" }}
              >
                Open Source
              </span>
            </div>

            <p className="text-xs leading-snug text-slate-300">
              Free offline passport &amp; ID photo desktop studio.
            </p>

            <div className="flex items-center gap-2 pt-0.5">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  const box = e.currentTarget.getBoundingClientRect();
                  triggerGlow(e.clientX ? e.clientX - box.left : 50, 20);
                }}
                className="state-transition inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md bg-[#f8fafc] px-2.5 text-xs font-semibold text-[#090d16] hover:bg-[#e2e8f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
              >
                <GitHubLogo className="size-3.5 shrink-0" />
                <span>View Repo</span>
                <ArrowUpRight className="size-3 shrink-0" />
              </a>

              <a
                href={ISSUES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="state-transition inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-white/15 bg-white/[0.07] px-2.5 text-xs font-medium text-white hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
              >
                <GitBranch className="size-3.5 shrink-0" />
                <span>Issues</span>
              </a>
            </div>
          </div>
        ) : (
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Snapid on GitHub"
            onClick={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              triggerGlow(e.clientX ? e.clientX - box.left : 48, 16);
            }}
            className="state-transition flex h-[26px] items-center justify-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
          >
            <GitHubLogo className="size-4 shrink-0" />
            <span>GitHub</span>
          </a>
        )}
      </IslandSurface>
    </div>
  );
}
