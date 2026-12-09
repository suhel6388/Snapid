import type { Metadata } from "next";
import { Instrument_Sans, Red_Hat_Text, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";

const redHatText = Red_Hat_Text({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${redHatText.variable} ${instrumentSans.variable} ${splineSansMono.variable}`}
    >
      <body className="antialiased bg-[#0B0E13] text-[#E0E2EA] selection:bg-[#3595EA] selection:text-[#00152A]">
        {children}
      </body>
    </html>
  );
}
