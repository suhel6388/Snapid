import React from "react";
import MotionReveal from "./MotionReveal";
import ReleaseVersionBanner from "./ReleaseVersionBanner";
import DownloadCards from "./DownloadCards";

export default function DownloadSection() {
  return (
    <section
      id="downloads"
      aria-labelledby="downloads-heading"
      className="border-b py-12 sm:py-16 md:py-24"
      style={{
        backgroundColor: "var(--land-bg)",
        borderColor: "var(--land-border-strong)",
      }}
    >
      <div className="landing-container flex flex-col gap-10">
        <MotionReveal>
          <div className="flex flex-col gap-3 max-w-2xl">
            <h2
              id="downloads-heading"
              className="min-w-0 break-words text-3xl font-bold tracking-tight sm:text-4xl"
              style={{
                fontFamily: "var(--land-font-display)",
                color: "var(--land-ink)",
              }}
            >
              Ready to create your perfect photo?
            </h2>
            <p
              className="text-base leading-relaxed sm:text-lg"
              style={{ color: "var(--land-ink-muted)" }}
            >
              Get Snapid for your operating system. Free to use, source-available,
              and ready offline.
            </p>
          </div>
        </MotionReveal>

        <ReleaseVersionBanner />

        <DownloadCards />
      </div>
    </section>
  );
}
