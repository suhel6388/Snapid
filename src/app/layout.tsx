import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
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
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
