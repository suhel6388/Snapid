import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Sora } from "next/font/google";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-ibm-plex-sans",
});

const sora = Sora({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sora",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-ibm-plex-mono",
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://snapid.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Snapid — Free Open-Source Passport Photo Studio",
  description:
    "Your passport photos. Perfectly prepared. Completely private. Create compliant Indian and international passport photos and 300 DPI print sheets offline on Windows, macOS, and Linux.",
  openGraph: {
    title: "Snapid — Free Open-Source Passport Photo Studio",
    description:
      "Create professional passport and ID photos right from your desktop. Remove backgrounds, align portraits, and export print-ready sheets — all privately on your device.",
    type: "website",
    siteName: "Snapid",
    images: [
      {
        url: "/brand-banner.png",
        width: 900,
        height: 570,
        alt: "Snapid — Passport Photo Studio",
      },
    ],
  },
  icons: {
    icon: "/brand-mark.png",
    shortcut: "/brand-mark.png",
    apple: "/brand-mark.png",
  },
};

const themeInitScript = `(() => {
  try {
    const saved = window.localStorage.getItem("snapid-theme");
    const preference =
      saved === "light" || saved === "dark" || saved === "system"
        ? saved
        : "system";
    const systemDark =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme =
      preference === "system" ? (systemDark ? "dark" : "light") : preference;
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.dataset.theme = theme;
    root.dataset.themePreference = preference;
    root.style.colorScheme = theme;
  } catch {}
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${ibmPlexSans.variable} ${sora.variable} ${ibmPlexMono.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased bg-[#f8fafc] text-[#0f172a] dark:bg-[#0B0E13] dark:text-[#E0E2EA] selection:bg-[#3595EA] selection:text-white dark:selection:text-[#00152A]">
        {children}
      </body>
    </html>
  );
}
