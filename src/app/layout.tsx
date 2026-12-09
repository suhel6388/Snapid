import type { Metadata } from "next";
import "./globals.css";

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Lekton:ital,wght@0,400;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#0B0E13] text-[#E0E2EA] selection:bg-[#3595EA] selection:text-[#00152A]">
        {children}
      </body>
    </html>
  );
}
