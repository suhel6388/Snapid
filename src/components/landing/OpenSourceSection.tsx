import React from "react";
import { Bug, ExternalLink, FolderGit2, GitBranch } from "lucide-react";
import MotionReveal from "./MotionReveal";

const STACK_TAGS = ["Tauri 2", "Next.js", "Rust", "TypeScript", "ONNX Runtime Web"];

export default function OpenSourceSection() {
  return (
    <section
      aria-labelledby="opensource-heading"
      className="border-t py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-bg)",
        borderColor: "var(--land-border)",
      }}
    >
      <div className="landing-container">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* Left Copy */}
          <MotionReveal>
            <div>
              <h2
                id="opensource-heading"
                className="min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ color: "var(--land-ink)" }}
              >
                Built in the open. Made for everyone.
              </h2>

              <p
                className="mt-4 max-w-xl text-base leading-relaxed"
                style={{ color: "var(--land-ink-muted)" }}
              >
                Snapid is free and open-source software. Explore the code, report
                issues, contribute improvements, and help make passport photo
                creation easier for everyone.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="https://github.com/suhel6388/Snapid"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white hover:-translate-y-0.5 active:scale-[0.98]"
                  style={{
                    backgroundColor: "var(--land-ink)",
                    transition:
                      "transform 240ms var(--land-ease-spring), box-shadow 240ms var(--land-ease-spring)",
                  }}
                >
                  <span>View Source Code</span>
                  <ExternalLink className="h-4 w-4" />
                </a>

                <a
                  href="https://github.com/suhel6388/Snapid/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border px-5 text-sm font-semibold hover:-translate-y-0.5 active:scale-[0.98]"
                  style={{
                    backgroundColor: "var(--land-surface)",
                    borderColor: "var(--land-border-strong)",
                    color: "var(--land-ink)",
                    transition:
                      "transform 240ms var(--land-ease-spring), border-color 240ms var(--land-ease-spring)",
                  }}
                >
                  <Bug className="h-4 w-4" />
                  <span>Report an Issue</span>
                </a>
              </div>
            </div>
          </MotionReveal>

          {/* Right GitHub-inspired Repository Card (real repository info only) */}
          <MotionReveal delayMs={100}>
            <div
              className="snapid-card-hover rounded-2xl border p-6"
              style={{
                backgroundColor: "var(--land-surface)",
                borderColor: "var(--land-border)",
                boxShadow: "var(--land-shadow-md)",
              }}
            >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FolderGit2
                  className="h-5 w-5 shrink-0"
                  style={{ color: "var(--land-accent)" }}
                />
                <span
                  className="truncate text-base font-semibold"
                  style={{
                    fontFamily: "var(--land-font-mono)",
                    color: "var(--land-ink)",
                  }}
                >
                  suhel6388/Snapid
                </span>
              </div>
              <span
                className="shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: "var(--land-surface-muted)",
                  borderColor: "var(--land-border)",
                  color: "var(--land-ink-muted)",
                }}
              >
                Public
              </span>
            </div>

            <p
              className="mt-3 text-sm leading-relaxed"
              style={{ color: "var(--land-ink-muted)" }}
            >
              Offline-first cross-platform desktop studio for Indian and
              international passport &amp; ID photos.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {STACK_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: "var(--land-bg)",
                    borderColor: "var(--land-border)",
                    color: "var(--land-ink)",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>

            <div
              className="mt-5 flex items-center justify-between border-t pt-4 text-xs"
              style={{
                borderColor: "var(--land-border)",
                color: "var(--land-ink-muted)",
              }}
            >
              <span className="inline-flex items-center gap-1.5">
                <GitBranch className="h-3.5 w-3.5" />
                <span>main</span>
              </span>
              <a
                href="https://github.com/suhel6388/Snapid/pulls"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium hover:underline underline-offset-4"
                style={{ color: "var(--land-accent)" }}
              >
                Contributions welcome
              </a>
            </div>
            </div>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
