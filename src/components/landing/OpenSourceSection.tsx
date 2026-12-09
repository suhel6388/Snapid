import React from "react";
import { Bug, Code2, FolderGit2, GitBranch } from "lucide-react";
import MotionReveal from "./MotionReveal";

const STACK_TAGS = ["Tauri 2", "Next.js", "Rust", "TypeScript", "ONNX Runtime Web"];

export default function OpenSourceSection() {
  return (
    <section
      id="open-source"
      aria-labelledby="opensource-heading"
      className="border-b py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-surface)",
        borderColor: "var(--land-border-strong)",
      }}
    >
      <div className="landing-container">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <MotionReveal>
              <div className="flex flex-col gap-4">
                <h2
                  id="opensource-heading"
                  className="min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
                  style={{
                    fontFamily: "var(--land-font-display)",
                    color: "var(--land-ink)",
                  }}
                >
                  Built in the open. Made for everyone.
                </h2>

                <p
                  className="max-w-xl text-base leading-relaxed sm:text-lg"
                  style={{ color: "var(--land-ink-muted)" }}
                >
                  Snapid is free and open-source software. Explore the code,
                  report issues, contribute improvements, and help make passport
                  photo creation easier for everyone.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <a
                    href="https://github.com/suhel6388/Snapid"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-md px-5 text-sm font-semibold hover:-translate-y-0.5 active:scale-[0.98]"
                    style={{
                      backgroundColor: "var(--land-accent)",
                      color: "var(--land-on-accent)",
                      transition:
                        "transform 240ms var(--land-ease-spring), opacity 200ms ease-out",
                    }}
                  >
                    <Code2 className="h-4 w-4" />
                    <span>View Source Code</span>
                  </a>

                  <a
                    href="https://github.com/suhel6388/Snapid/issues"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-md border px-5 text-sm font-semibold hover:-translate-y-0.5 hover:bg-[var(--land-surface-highest)] active:scale-[0.98]"
                    style={{
                      backgroundColor: "var(--land-surface-high)",
                      borderColor: "var(--land-border-strong)",
                      color: "var(--land-ink)",
                      transition:
                        "transform 240ms var(--land-ease-spring), background-color 200ms ease-out",
                    }}
                  >
                    <Bug className="h-4 w-4" />
                    <span>Report an Issue</span>
                  </a>
                </div>
              </div>
            </MotionReveal>
          </div>

          {/* Right GitHub-inspired Repository Card */}
          <div className="lg:col-span-6">
            <MotionReveal delayMs={100}>
              <article
                className="snapid-card-hover rounded-xl border p-6 flex flex-col gap-4"
                style={{
                  backgroundColor: "var(--land-bg)",
                  borderColor: "var(--land-border-strong)",
                  boxShadow: "var(--land-shadow-md)",
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FolderGit2
                      className="h-5 w-5 shrink-0"
                      style={{ color: "var(--land-primary)" }}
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
                      fontFamily: "var(--land-font-mono)",
                      backgroundColor: "var(--land-surface-mid)",
                      borderColor: "var(--land-border-strong)",
                      color: "var(--land-primary)",
                    }}
                  >
                    Public
                  </span>
                </div>

                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--land-ink-muted)" }}
                >
                  Offline-first cross-platform desktop studio for Indian and
                  international passport &amp; ID photos.
                </p>

                <div className="flex flex-wrap gap-2">
                  {STACK_TAGS.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md px-2.5 py-1 text-xs font-medium"
                      style={{
                        fontFamily: "var(--land-font-mono)",
                        backgroundColor: "var(--land-surface-mid)",
                        color: "var(--land-ink)",
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div
                  className="pt-3 flex items-center justify-between border-t text-xs"
                  style={{
                    fontFamily: "var(--land-font-mono)",
                    borderColor: "var(--land-border-strong)",
                    color: "var(--land-ink-muted)",
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <GitBranch className="h-3.5 w-3.5" />
                    <span>branch: main</span>
                  </span>
                  <a
                    href="https://github.com/suhel6388/Snapid/pulls"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium hover:underline underline-offset-4"
                    style={{ color: "var(--land-signal)" }}
                  >
                    Contributions welcome
                  </a>
                </div>
              </article>
            </MotionReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
